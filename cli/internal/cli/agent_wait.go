package cli

import (
	"context"
	"encoding/json"
	"errors"
	"os"
	"strconv"
	"sync"
	"time"

	"github.com/modelcontextprotocol/go-sdk/mcp"
)

// An agent that asks for something waits here for the person's answer, so it can carry on by itself. Many MCP clients
// give up on a tool after 60 seconds, so one call waits less than that and the agent is told to keep waiting.
const (
	answerPatience = 50 * time.Second
	answerLimit    = 30 * time.Minute // then the agent stops asking and tells the person instead
)

var answerPoll = 3 * time.Second

func answerWait() time.Duration {
	if seconds, err := strconv.Atoi(os.Getenv("ENVI_TASK_APPROVAL_TIMEOUT_SECONDS")); err == nil && seconds >= 0 && seconds <= 3600 {
		return time.Duration(seconds) * time.Second
	}
	return answerPatience
}

const (
	noteWaiting  = "A person has been told and hasn't answered yet. Call envi_wait now with the same environment or request, and keep calling it until the answer comes. Don't end your turn, don't ask in chat and don't send the request again."
	noteGivenUp  = "Nobody has answered for a long time. Tell the person what you are waiting for and that they can answer it from the bell in the Envi dashboard, then stop. When they reply, call envi_wait again."
	noteReady    = "Every required value is in place. Continue with your work now, without asking. To use the values, start the command with envi_task."
	noteDeclined = "A person removed the requests listed in declined, which means no. Don't request them again. Continue without them if you can, or tell the person what won't work. If missing_required still lists names, call envi_wait for those."
	noteNothing  = "No secrets have been requested in this environment. Request them with envi_placeholders."
	noteApproved = "A person approved this. Continue now. For access, check envi_connections first. A deployment has only been queued."
	noteDenied   = "A person said no. Don't request it again. Tell them what won't work without it."
	noteExpired  = "The request expired without an answer. Tell the person, and send it again only if they want that."
)

// waits remembers what this session asked for, so envi_wait can tell a removed request from one never made.
type waits struct {
	mu    sync.Mutex
	names map[string]map[string]bool // environment to required names
	since map[string]time.Time       // environment or request to when the waiting began
}

func newWaits() *waits {
	return &waits{names: map[string]map[string]bool{}, since: map[string]time.Time{}}
}

func (w *waits) add(environment string, names []string) {
	w.mu.Lock()
	defer w.mu.Unlock()
	if w.names[environment] == nil {
		w.names[environment] = map[string]bool{}
	}
	for _, name := range names {
		w.names[environment][name] = true
	}
	delete(w.since, environment)
}

// waitingNote starts the clock at the first unanswered wait. After the limit it gives up and starts the clock again.
func (w *waits) waitingNote(id string) string {
	w.mu.Lock()
	defer w.mu.Unlock()
	began, ok := w.since[id]
	if !ok {
		w.since[id] = time.Now()
		return noteWaiting
	}
	if time.Since(began) < answerLimit {
		return noteWaiting
	}
	delete(w.since, id)
	return noteGivenUp
}

// answered forgets a finished wait, so a later one starts afresh.
func (w *waits) answered(id string) {
	w.mu.Lock()
	defer w.mu.Unlock()
	delete(w.names, id)
	delete(w.since, id)
}

// check compares what was asked for with the environment's requests. A request that is gone was removed by a person.
func (w *waits) check(environment string, state map[string]any) (missing, declined []string) {
	var requests struct {
		Keys []struct {
			Name             string
			Optional, Filled bool
		}
	}
	if encoded, err := json.Marshal(state); err != nil || json.Unmarshal(encoded, &requests) != nil {
		return nil, nil
	}
	w.mu.Lock()
	defer w.mu.Unlock()
	seen := map[string]bool{}
	for _, key := range requests.Keys {
		seen[key.Name] = true
		if !key.Optional && !key.Filled {
			missing = append(missing, key.Name)
		}
	}
	for name := range w.names[environment] {
		if !seen[name] {
			declined = append(declined, name)
		}
	}
	return missing, declined
}

// until asks again and again until done says so, the wait is over or the agent gives up on the call. A short
// connection problem doesn't end the wait.
func until(ctx context.Context, ask func() (done bool, err error)) error {
	deadline := time.Now().Add(answerWait())
	for failures := 0; ; {
		done, err := ask()
		if err != nil {
			if failures++; failures == 3 {
				return err
			}
		} else {
			failures = 0
		}
		if done || time.Now().Add(answerPoll).After(deadline) {
			return err
		}
		select {
		case <-ctx.Done():
			return ctx.Err()
		case <-time.After(answerPoll):
		}
	}
}

// forValues waits until every required value of an environment is filled in, or a person removed a request.
func (w *waits) forValues(ctx context.Context, environment string, read func() (map[string]any, error)) (map[string]any, error) {
	var state map[string]any
	err := until(ctx, func() (bool, error) {
		next, err := read()
		if err != nil {
			return false, err
		}
		state = next
		missing, declined := w.check(environment, state)
		switch {
		case len(declined) > 0:
			state["status"], state["note"], state["declined"] = "declined", noteDeclined, declined
		case state["inventory"] == "no_requests_declared":
			state["status"], state["note"] = "nothing_requested", noteNothing
		case len(missing) == 0:
			state["status"], state["note"] = "ready", noteReady
		default:
			return false, nil
		}
		w.answered(environment)
		return true, nil
	})
	if state == nil || ctx.Err() != nil {
		return nil, err
	}
	if state["status"] == nil {
		state["status"], state["note"] = "waiting", w.waitingNote(environment)
	}
	return state, nil
}

type requestAnswer struct {
	Request string `json:"request"`
	Status  string `json:"status"`
	Note    string `json:"note"`
}

// forRequest waits until a person approves or denies an access, capability or deployment request.
func (w *waits) forRequest(ctx context.Context, client agentToolClient, id string) (requestAnswer, error) {
	answer := requestAnswer{Request: id}
	err := until(ctx, func() (bool, error) {
		data, err := client.call(ctx, "requests", struct{}{})
		if err != nil {
			return false, err
		}
		var list struct {
			Requests []struct{ ID, Status string }
		}
		if json.Unmarshal(data, &list) != nil {
			return false, errors.New("invalid Envi response")
		}
		answer.Status, answer.Note = "expired", noteExpired
		for _, request := range list.Requests {
			if request.ID != id {
				continue
			}
			switch request.Status {
			case "approved":
				answer.Status, answer.Note = "approved", noteApproved
			case "denied":
				answer.Status, answer.Note = "denied", noteDenied
			default:
				answer.Status = "waiting"
				return false, nil
			}
		}
		w.answered(id)
		return true, nil
	})
	if answer.Status == "" || ctx.Err() != nil {
		return requestAnswer{}, err
	}
	if answer.Status == "waiting" {
		answer.Note = w.waitingNote(id)
	}
	return answer, nil
}

// requestTool sends a request and waits for its answer.
func requestTool[T any](s *mcp.Server, client agentToolClient, w *waits, action, description string) {
	mcp.AddTool(s, &mcp.Tool{Name: "envi_" + action, Description: description + " Sends the request at once and waits for the person's answer, so don't ask in chat first. If the answer is waiting, call envi_wait with the request."},
		func(ctx context.Context, _ *mcp.CallToolRequest, in T) (*mcp.CallToolResult, any, error) {
			data, err := client.call(ctx, action, in)
			if err != nil {
				return nil, nil, err
			}
			var sent struct{ ID, Request string }
			if json.Unmarshal(data, &sent) != nil || sent.ID+sent.Request == "" {
				return nil, nil, errors.New("invalid Envi response")
			}
			id := sent.Request
			if id == "" {
				id = sent.ID
			}
			answer, err := w.forRequest(ctx, client, id)
			if err != nil {
				// It was sent, so the agent must not send it again.
				return nil, requestAnswer{Request: id, Status: "waiting", Note: noteWaiting}, nil
			}
			return nil, answer, nil
		})
}

type waitInput struct {
	Environment string `json:"environment,omitempty" jsonschema:"Environment ID, to wait for requested secrets"`
	Request     string `json:"request,omitempty" jsonschema:"Request ID, to wait for an access, capability or deployment answer"`
}
