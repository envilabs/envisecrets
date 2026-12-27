-- People can let an agent run commands without asking, and an allowed command keeps running after the agent
-- restarts. For that the agent has its own copy of an environment's data key, sealed to its agent key.
ALTER TABLE agents ADD COLUMN IF NOT EXISTS ask_before_running boolean NOT NULL DEFAULT true;
CREATE TABLE IF NOT EXISTS agent_data_keys (
  connection_id uuid NOT NULL REFERENCES agent_connections(id) ON DELETE CASCADE,
  environment_id uuid NOT NULL REFERENCES environments(id) ON DELETE CASCADE,
  key_version integer NOT NULL,
  sealed bytea NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(connection_id, environment_id)
);
