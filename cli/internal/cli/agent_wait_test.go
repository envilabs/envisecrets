package cli

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"slices"
	"testing"
	"time"
)

type wantedKey struct {
	Name     string `json:"name"`
	Optional bool   `json:"optional"`
	Filled   bool   `json:"filled"`
}

// environmentThat answers with one list of requests after another, and stays with the last.
func environmentThat(steps ...[]wantedKey) func() (map[string]any, error) {
	return func() (map[string]any, error) {
		now := steps[0]
		if len(steps) > 1 {
			steps = steps[1:]
		}
		return map[string]any{"keys": now}, nil
	}
}

func quickPolls(t *testing.T, seconds string) {
	t.Helper()
	before := answerPoll
	answerPoll = 5 * time.Millisecond
	t.Cleanup(func() { answerPoll = before })
	t.Setenv("ENVI_TASK_APPROVAL_TIMEOUT_SECONDS", seconds)
}

func TestWaitingForValues(t *testing.T) {
	empty, filled := wantedKey{Name: "DATABASE_URL"}, wantedKey{Name: "DATABASE_URL", Filled: true}
	optional := wantedKey{Name: "ANALYTICS_KEY", Optional: true}
	for _, test := range []struct {
		name, seconds, status string
		steps                 [][]wantedKey
	}{
		{"filled while waiting", "5", "ready", [][]wantedKey{{empty, optional}, {empty, optional}, {filled, optional}}},
		{"removed while waiting", "5", "declined", [][]wantedKey{{empty}, {empty}, {}}},
		{"no answer yet", "0", "waiting", [][]wantedKey{{empty}}},
		{"only optional", "5", "ready", [][]wantedKey{{optional, filled}}},
	} {
		t.Run(test.name, func(t *testing.T) {
			quickPolls(t, test.seconds)
			w := newWaits()
			w.add("dev", []string{"DATABASE_URL"})
			state, err := w.forValues(context.Background(), "dev", environmentThat(test.steps...))
			if err != nil || state["status"] != test.status || state["note"] == "" {
				t.Fatalf("%v %v", state, err)
			}
			if test.status == "declined" && !slices.Equal(state["declined"].([]string), []string{"DATABASE_URL"}) {
				t.Errorf("declined: %v", state["declined"])
			}
		})
	}
}

func TestWaitingGivesUpAfterTheLimit(t *testing.T) {
	w := newWaits()
	if w.waitingNote("dev") != noteWaiting {
		t.Error("gave up at once")
	}
	w.since["dev"] = time.Now().Add(-answerLimit)
	if w.waitingNote("dev") != noteGivenUp || w.waitingNote("dev") != noteWaiting {
		t.Error("should give up once, then wait again")
	}
}

func TestWaitingForARequest(t *testing.T) {
	for _, status := range []string{"approved", "denied", "pending", "gone"} {
		t.Run(status, func(t *testing.T) {
			quickPolls(t, "5")
			want, calls := map[string]string{"pending": "waiting", "gone": "expired"}[status], 0
			if want == "" {
				want = status
			}
			if status == "pending" {
				t.Setenv("ENVI_TASK_APPROVAL_TIMEOUT_SECONDS", "0")
			}
			server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
				calls++
				list := []map[string]string{{"id": "other", "status": "denied"}}
				if calls < 3 && status != "pending" {
					list = append(list, map[string]string{"id": "mine", "status": "pending"})
				} else if status != "gone" {
					list = append(list, map[string]string{"id": "mine", "status": status})
				}
				_ = json.NewEncoder(w).Encode(map[string]any{"requests": list})
			}))
			defer server.Close()
			got, err := newWaits().forRequest(context.Background(), agentToolClient{server.URL, "envi_agent_test", server.Client(), ""}, "mine")
			if err != nil || got.Status != want || got.Request != "mine" || got.Note == "" {
				t.Errorf("%+v %v", got, err)
			}
		})
	}
}

func TestWaitingSurvivesAShortOutage(t *testing.T) {
	quickPolls(t, "5")
	calls := 0
	err := until(context.Background(), func() (bool, error) {
		calls++
		if calls < 3 {
			return false, context.DeadlineExceeded
		}
		return true, nil
	})
	if err != nil || calls != 3 {
		t.Errorf("%v after %d calls", err, calls)
	}
}
