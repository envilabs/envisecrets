import { INSTALL_CLI } from "./site";

// The commands that install the CLI and sign it in. On a self-hosted instance they name its API, because
// a plain install signs in to Envi Cloud. known is false when the instance hasn't said its API address.
export function cliSetup(server: { sign_in: string; api_url?: string }) {
  if (server.sign_in !== "password") return { install: INSTALL_CLI, signIn: "envi auth", known: true };
  const api = origin(server.api_url);
  return { install: INSTALL_CLI, signIn: `envi auth --url ${api ?? "https://your-api-address"}`, known: api !== null };
}

// Only the origin goes into a command people paste into a terminal.
function origin(url?: string) {
  try {
    const { protocol, origin } = new URL(url ?? "");
    return protocol === "https:" || protocol === "http:" ? origin : null;
  } catch {
    return null;
  }
}
