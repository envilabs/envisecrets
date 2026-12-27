// Lets an agent open the secrets a person already allowed it to use, after a restart or a changed value.
//
// An agent process makes a new key each time it starts, so approved values can't reach the next one. The
// agent also has a lasting key, derived from its agent key, which Envi doesn't store. An environment's data key
// is sealed to it when a person always allows a command there, or turns off asking for the agent. Values
// are opened only while the agent's own request carries its agent key.

import { aesCipher, type Cipher } from "../crypto";
import type { Queryable } from "../db";
import type { Deps } from "../deps";
import { concat, deriveKey, isPostQuantumKey, open, publicKeyOf, seal } from "../envelope";
import { envelopeBound, openDataKey, postQuantumOn, scopeState, type Scope, type Who } from "./keys";

// The agent key is a random secret, so both halves of its private key can be derived from it.
export const agentPrivateKey = (key: string) => concat(deriveKey(key, "envi/agent/v2"), deriveKey(key, "envi/agent/v1"));

// Connections that may hold a copy of an environment's data key.
const entitled = `SELECT ac.id connection_id, e.id environment_id, a.public_key, a.id agent_id
  FROM agent_connections ac
  JOIN agents a ON a.id=ac.agent_id
  JOIN environments e ON e.project_id=ac.project_id AND (ac.production OR NOT e.is_production)
  JOIN projects p ON p.id=e.project_id AND p.org_id=a.org_id
 WHERE ac.runtime AND a.state='active' AND a.expires_at>now()
   AND (NOT a.ask_before_running OR (NOT e.is_production AND EXISTS (SELECT 1 FROM agent_task_approvals t
     WHERE t.connection_id=ac.id AND t.environment_id=e.id)))`;

// shareWithAgents gives every entitled agent that lacks one a copy of an environment's data key.
export async function shareWithAgents(db: Queryable, environmentId: string, version: number, dek: Uint8Array) {
  const agents = await db.query(
    `SELECT * FROM (${entitled}) x WHERE environment_id=$1 AND NOT EXISTS (SELECT 1 FROM agent_data_keys k
       WHERE k.connection_id=x.connection_id AND k.environment_id=$1 AND k.key_version=$2)`, [environmentId, version]);
  if (!agents.length) return;
  const postQuantum = await postQuantumOn(db);
  for (const agent of agents) {
    // An older agent gets its post-quantum key the next time it runs something, and a copy after that.
    if (postQuantum && !isPostQuantumKey(agent.public_key)) continue;
    const box = await seal(new Uint8Array(agent.public_key), dek, envelopeBound({ kind: "environment", id: environmentId }, version));
    await db.exec(
      `INSERT INTO agent_data_keys(connection_id,environment_id,key_version,sealed) VALUES($1,$2,$3,$4)
       ON CONFLICT(connection_id,environment_id) DO UPDATE SET key_version=excluded.key_version,sealed=excluded.sealed,created_at=now()`,
      [agent.connection_id, environmentId, version, Buffer.from(box)]);
  }
}

// shareEnvironment does the same with what a signed-in person holds. If they can't open the environment, the
// agent asks for its secrets to be unlocked once instead.
export async function shareEnvironment(deps: Deps, tx: Queryable, who: Who, environmentId: string) {
  const scope: Scope = { kind: "environment", id: environmentId };
  const state = await scopeState(tx, scope);
  if (state.encryption !== "dek") return;
  const dek = await openDataKey(deps, who, scope, state.version).catch(() => null);
  if (dek) await shareWithAgents(tx, environmentId, state.version, dek);
}

// shareEverything covers every environment one agent is entitled to.
export async function shareEverything(deps: Deps, tx: Queryable, who: Who, agentId: string) {
  for (const row of await tx.query(`SELECT DISTINCT environment_id FROM (${entitled}) x WHERE agent_id=$1`, [agentId]))
    await shareEnvironment(deps, tx, who, row.environment_id);
}

// dropUnused deletes the copies an agent is no longer entitled to.
export async function dropUnused(tx: Queryable, agentId: string) {
  await tx.exec(
    `DELETE FROM agent_data_keys k USING agent_connections c WHERE c.id=k.connection_id AND c.agent_id=$1
       AND NOT EXISTS (SELECT 1 FROM (${entitled}) x WHERE x.connection_id=k.connection_id AND x.environment_id=k.environment_id)`,
    [agentId]);
}

// upgradeAgentKey replaces the X25519 public key of an agent made before post-quantum keys.
export async function upgradeAgentKey(tx: Queryable, agentId: string, privateKey: Uint8Array) {
  const row = await tx.one("SELECT public_key FROM agents WHERE id=$1", [agentId]);
  if (!row || isPostQuantumKey(row.public_key) || !(await postQuantumOn(tx))) return;
  await tx.exec("UPDATE agents SET public_key=$2 WHERE id=$1", [agentId, Buffer.from(publicKeyOf(privateKey))]);
}

// agentCipher opens an environment with the agent's own copy. null: it has none that works.
export async function agentCipher(
  deps: Deps, tx: Queryable, connectionId: string, environmentId: string, privateKey: Uint8Array,
): Promise<Cipher | null> {
  const scope: Scope = { kind: "environment", id: environmentId };
  const state = await scopeState(tx, scope);
  if (state.encryption !== "dek") return deps.cipher;
  const copy = await tx.one(
    "SELECT sealed FROM agent_data_keys WHERE connection_id=$1 AND environment_id=$2 AND key_version=$3",
    [connectionId, environmentId, state.version]);
  if (!copy) return null;
  const dek = await open(privateKey, copy.sealed, envelopeBound(scope, state.version)).catch(() => null);
  return dek && aesCipher(dek, true);
}
