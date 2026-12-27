// Bump only when the CLI's tools or input fields change. Copy changes ship
// immediately on reconnect. Never interpolate account or project data here.
const latestRevision = 11;

const instructions = [
  "Never ask in chat whether you may request something. When you need a secret, access or a command, send the request at once and tell the owner in one line what you asked for and that it is in the bell. Their answer in Envi is the permission. A request changes nothing until they answer it.",
  "Check what you may already run before you expect a question. envi_readiness lists always_allowed, the exact commands the owner always allows here, and asks_before_running. Start an always-allowed command with exactly the same arguments, because a different spelling is a new command and asks again. When asks_before_running is false, the owner turned asking off: start commands straight away and never request permission for them. In both cases ignore blocked_required and runtime_ready, which only describe this session, and don't announce that you need approval. Envi asks the owner if an answer is needed.",
  "Then wait and continue by yourself. envi_placeholders, envi_request, envi_capability, envi_deploy and envi_task start wait for the answer. When one answers waiting, follow its note at once: call envi_wait with the environment or request, or start the same command again, and repeat until the status changes. Do not end your turn while waiting. When the answer comes, carry on with the work without asking. If you have other work that needs no answer, do it first and then wait. Stop only when the note tells you to.",
  "Simple workflow: request secrets with envi_placeholders; the owner is told by email and the bell in the dashboard. To use secrets, call envi_task start with command (exact argv) and description (plain English, what it does). The owner approves once or always allows this command from the bell. Changed code or production asks again, unless the owner turned asking off for you.",
  "Start with envi_whoami. Verify the expected agent ID and check mcp.update_available. Use envi_connections to match project and environment IDs. Ask about ambiguous targets. Stop on denied access.",
  "Reuse environments. Create a missing development environment with envi_environment when the connection allows it. Creating a production environment happens at once without a card, so do it only when the user asked for production. Deploy only when it is part of what the user asked for; the owner still approves each one.",
  "Use envi_expected to list previously declared names. If none were declared, inspect the app configuration to find requirements. Requests, values, and readiness are scoped to the environment ID. If dev and prod need the same key, use separate envi_placeholders calls with their respective IDs. Never copy a value between environments unless specifically requested and authorized. For each key provide name, description (purpose, up to 240 characters) and how_to_get (accurate plain-text steps, up to 480 characters). Set optional:true only when the app works without it. Never include credentials in these fields.",
  "Group required and optional names by project and environment. Saving a value in one environment leaves the other requests unchanged. If the owner removes a request, that means no: do not send it again.",
  "Use one MCP session for all your work and keep it open. Never open a short session to try something: closing it stops its commands, and a command allowed once has to be asked for again. Check envi_readiness before running a task. Required keys must be filled; approving the command seals them for this session. Skip unavailable optional keys. An always-allowed command stays allowed after a restart or a changed value. Do not replace another session's requests without permission.",
  "Use envi_task with list or preview to check project task access and session approval before starting. Readiness covers declared secrets and does not test infrastructure or service health. Start only authorized tasks. Starting fingerprints the command and working tree; a new task, changed code, a new secret, or a production run waits for a person to answer from the bell in the dashboard, unless asking is off, and start waits for that answer. Start answers with the result: waiting, completed, failed with an exit_code, or running. Output is never returned, because it could contain secrets, so do not wait for it, and do not start a command again to see it. Once it has run, check envi_task status with the same command before running it again. Never retry an uncertain write or deployment automatically.",
  "You cannot read, write or rotate a secret value directly. Ask for a value with envi_placeholders and use it through envi_task. If a project or permission is missing, call envi_request once without values and wait for the answer with envi_wait. Only perform explicitly requested changes. Never expose secret values or switch to a human login.",
].join("\n");

export function agentInstructions(revision: unknown) {
  const current = typeof revision === "number" && Number.isSafeInteger(revision) && revision >= 0 ? revision : 0;
  const outdated = current < latestRevision;
  return {
    revision: current,
    latest_revision: latestRevision,
    update_available: outdated,
    instructions: outdated
      ? "Tell the user that this Envi MCP binary is outdated. Update the CLI or rebuild local envii with make dev-cli, then restart the MCP connection. Do not assume newer tools are available.\n" + instructions
      : instructions,
  };
}
