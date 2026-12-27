import { afterAll, beforeAll, expect, test } from "bun:test";
import { call, newProject, testDeps, type TestDeps } from "./helpers";
import { ml_kem768_x25519 as xwing } from "@noble/post-quantum/hybrid.js";
import { newKeyPair, open } from "../src/envelope";
import { secretBound } from "../src/services/keys";
import { passwordUser } from "./passwords.test";

const setState = (deps: TestDeps, phase: string, postQuantum: boolean) =>
  deps.db.exec("UPDATE encryption_state SET phase=$1,post_quantum=$2 WHERE id=1", [phase, postQuantum]);
let before: { phase: string; post_quantum: boolean };
beforeAll(async () => {
  const deps = await testDeps();
  before = (await deps.db.one("SELECT phase,post_quantum FROM encryption_state WHERE id=1")) as typeof before;
  await setState(deps, "escrow", true);
});
afterAll(async () => setState(await testDeps(), before.phase, before.post_quantum));

// An agent with one secret in a development environment. The server's own copy of the data key is removed, as
// it will be after cutover, so only the owner and the agent can open the value.
async function setup(production = false) {
  const deps = await testDeps(), owner = await passwordUser(deps);
  const { project, env } = await newProject(deps, owner);
  const admin = (action: string, body: object) =>
    call(deps, "/agents", { token: owner.token, method: "POST", body: { org: owner.orgId, action, ...body } });
  const { id: agent, key: token } = (await admin("create", {
    name: "nikka", projects: [{ project: project.ID, runtime: true, production }],
  })).json;
  const tool = (action: string, body: object = {}) => call(deps, "/agent/" + action, { token, method: "POST", body });
  const connection = (await tool("connections")).json.projects[0].id;
  const box = async (id: string) => {
    const pair = newKeyPair(true);
    return { pair, ask: { environment: id, recipient: Buffer.from(pair.publicKey).toString("base64") } };
  };
  const put = (id: string, value: string) => call(deps, `/environments/${id}/secrets`, { method: "PUT", token: owner.token, body: { MAIL_KEY: value } });
  const prepare = async (id: string) => {
    expect((await put(id, "first")).status).toBe(204);
    await tool("placeholders", { environment: id, keys: [{ name: "MAIL_KEY" }], recipient: (await box(id)).ask.recipient });
    await deps.settle();
    expect(await deps.db.exec("DELETE FROM key_envelopes WHERE environment_id=$1 AND user_id IS NULL AND api_token_id IS NULL", [id])).toBe(1);
  };
  await prepare(env.ID);
  // run starts a command from a fresh agent process, and opens what it is given.
  const run = async (command = "npm run dev", fingerprint = "a", id = env.ID) => {
    const { pair, ask } = await box(id);
    const reply = await tool("runtime", { ...ask, task: { name: command, argv: command.split(" "), description: "Start it", fingerprint: fingerprint.repeat(64) } });
    if (reply.status !== 200) return reply.json.approval;
    return new TextDecoder().decode(await open(pair.privateKey, Buffer.from(reply.json.boxes[0].box, "base64"), secretBound(id, "MAIL_KEY")));
  };
  const approvals = `/environments/${env.ID}/task-approvals`;
  const decide = async (id: string, decision: string) =>
    (await call(deps, approvals, { token: owner.token, method: "POST", body: { id, decision } })).status;
  const copies = async () => (await deps.db.query("SELECT environment_id FROM agent_data_keys WHERE connection_id=$1", [connection])).length;
  return { deps, owner, env, project, admin, agent, connection, tool, run, decide, approvals, copies, put, prepare };
}

test("an always-allowed command keeps running after restarts and new values, until it is taken back", async () => {
  const { deps, owner, env, tool, run, decide, approvals, copies, put } = await setup();
  const card = await run();
  expect(card).toMatchObject({ status: "pending", reason: "new" });
  expect(await copies()).toBe(0);
  expect(await decide(card.id, "always")).toBe(200);
  expect(await copies()).toBe(1);

  expect(await run()).toBe("first");
  expect((await put(env.ID, "second")).status).toBe(204);
  expect(await run()).toBe("second");
  expect((await tool("readiness", { environment: env.ID })).json.always_allowed).toEqual([["npm", "run", "dev"]]);

  // It covers that command and that code only.
  expect(await run("npm run dev", "b")).toMatchObject({ reason: "changed" });
  expect(await run("npm run other")).toMatchObject({ reason: "new" });

  // Taking it back also takes the agent's copy of the key.
  const [allowed] = (await call(deps, approvals, { token: owner.token })).json.allowed;
  expect(await decide(allowed.id, "revoke")).toBe(200);
  expect(await copies()).toBe(0);
  expect(await run()).toMatchObject({ reason: "new" });
});

test("allowing once gives the agent no lasting key", async () => {
  const { run, decide, copies } = await setup();
  expect(await decide((await run()).id, "once")).toBe(200);
  expect(await copies()).toBe(0);
});

test("turning off asking lets every command run, and turning it on asks again", async () => {
  const { deps, owner, env, admin, agent, tool, run, approvals, copies } = await setup();
  const denied = await run("npm run seed");
  await call(deps, approvals, { token: owner.token, method: "POST", body: { id: denied.id, decision: "deny" } });
  await run(); // A card is waiting when asking is turned off.
  expect((await admin("edit_agent", { agent, name: "nikka", ask_before_running: "no" })).status).toBe(400);
  expect((await admin("edit_agent", { agent, name: "nikka", ask_before_running: false })).status).toBe(200);
  expect((await call(deps, approvals, { token: owner.token })).json.pending).toEqual([]);
  expect((await tool("readiness", { environment: env.ID })).json.asks_before_running).toBe(false);
  for (const [command, code] of [["npm run dev", "a"], ["npm run dev", "b"], ["npm run seed", "a"]])
    expect(await run(command, code)).toBe("first");
  expect((await call(deps, approvals, { token: owner.token })).json.pending).toEqual([]);
  // Saving the name alone leaves the setting as it is.
  expect((await admin("edit_agent", { agent, name: "nikka 2" })).status).toBe(200);
  expect(await run()).toBe("first");

  expect((await admin("edit_agent", { agent, name: "nikka", ask_before_running: true })).status).toBe(200);
  expect(await copies()).toBe(0);
  expect(await run()).toMatchObject({ status: "pending", reason: "new" });
});

test("asking off covers production only when the connection includes it, and never a setup-only connection", async () => {
  const { deps, owner, project, admin, agent, connection, tool, run, prepare } = await setup(true);
  const environment = (await call(deps, `/projects/${project.ID}/environments`, { token: owner.token, method: "POST", body: { name: "live", is_production: true } })).json;
  const live = environment.ID ?? environment.id;
  await prepare(live);
  expect(await run("npm run deploy", "a", live)).toMatchObject({ reason: "production" });
  await admin("edit_agent", { agent, name: "nikka", ask_before_running: false });
  expect(await run("npm run deploy", "a", live)).toBe("first");

  const permissions = { agent, connection, create_env: false };
  await admin("edit_connection", { ...permissions, production: false, runtime: true });
  expect(await run("npm run deploy", "a", live)).toBeUndefined();
  expect(await run()).toBe("first");
  await admin("edit_connection", { ...permissions, production: true, runtime: false });
  expect(await run()).toBeUndefined();
  expect((await tool("readiness", { environment: live })).json.runtime_allowed).toBe(false);
});

test("without a copy of the key, one unlock is asked for and is enough", async () => {
  const { deps, admin, agent, connection, run, decide } = await setup();
  await admin("edit_agent", { agent, name: "nikka", ask_before_running: false });
  await deps.settle(); // Copies are also handed out in the background when the owner opens the environment.
  await deps.db.exec("DELETE FROM agent_data_keys WHERE connection_id=$1", [connection]);
  const card = await run();
  expect(card).toMatchObject({ status: "pending", reason: "unlock" });
  expect(await decide(card.id, "once")).toBe(200);
  expect(await run()).toBe("first");
  expect(await run("npm test", "c")).toBe("first");
});

test("an agent made before post-quantum keys gets a new one before it is given a copy", async () => {
  const { deps, admin, agent, run, decide, copies } = await setup();
  await deps.db.exec("UPDATE agents SET public_key=$2 WHERE id=$1", [agent, Buffer.from(newKeyPair().publicKey)]);
  await admin("edit_agent", { agent, name: "nikka", ask_before_running: false });
  expect(await copies()).toBe(0);
  const card = await run();
  expect(card).toMatchObject({ reason: "unlock" });
  const { public_key } = (await deps.db.one("SELECT public_key FROM agents WHERE id=$1", [agent]))!;
  expect(public_key.length).toBe(xwing.lengths.publicKey!);
  expect(await decide(card.id, "once")).toBe(200);
  expect(await run()).toBe("first");
});
