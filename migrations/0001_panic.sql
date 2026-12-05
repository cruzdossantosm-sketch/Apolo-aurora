CREATE TABLE IF NOT EXISTS panic_alerts (
  id TEXT PRIMARY KEY,
  target_id TEXT NOT NULL,
  from_id TEXT NOT NULL,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  accuracy DOUBLE PRECISION NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS panic_alerts_target
  ON panic_alerts (target_id, created_at DESC);
