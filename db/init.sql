CREATE SCHEMA IF NOT EXISTS ridesafe
-- next
CREATE TABLE IF NOT EXISTS ridesafe.mechanics (
  id integer PRIMARY KEY,
  name text NOT NULL,
  area text NOT NULL CHECK (area IN ('KGRCET','Moinabad','Aziz Nagar')),
  services text[] NOT NULL CHECK (cardinality(services)>0 AND services <@ ARRAY['puncture','starting','battery','fuel','mechanical','towing']),
  available boolean NOT NULL,
  fee_paise integer NOT NULL CHECK (fee_paise BETWEEN 0 AND 1000000),
  eta_minutes integer NOT NULL CHECK (eta_minutes BETWEEN 1 AND 240),
  demo boolean NOT NULL DEFAULT true CHECK (demo),
  created_at timestamptz NOT NULL DEFAULT now()
)
-- next
CREATE TABLE IF NOT EXISTS ridesafe.demo_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL DEFAULT now() + interval '24 hours',
  CHECK (expires_at > created_at)
)
-- next
CREATE INDEX IF NOT EXISTS ridesafe_session_expiry ON ridesafe.demo_sessions(expires_at)
-- next
CREATE TABLE IF NOT EXISTS ridesafe.assistance_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES ridesafe.demo_sessions(id) ON DELETE CASCADE,
  mechanic_id integer NOT NULL REFERENCES ridesafe.mechanics(id),
  category text NOT NULL CHECK (category IN ('puncture','starting','battery','fuel','mechanical','towing')),
  area text NOT NULL CHECK (area IN ('KGRCET','Moinabad','Aziz Nagar')),
  status text NOT NULL DEFAULT 'REQUESTED' CHECK (status IN ('REQUESTED','QUOTED','APPROVED','EN_ROUTE','ARRIVED','COMPLETED','DECLINED','CANCELLED')),
  quote_paise integer CHECK (quote_paise BETWEEN 100 AND 1000000),
  eta_minutes integer CHECK (eta_minutes BETWEEN 1 AND 240),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
)
-- next
CREATE INDEX IF NOT EXISTS ridesafe_request_session ON ridesafe.assistance_requests(session_id,created_at DESC)
-- next
CREATE UNIQUE INDEX IF NOT EXISTS ridesafe_one_open ON ridesafe.assistance_requests(session_id)
WHERE status NOT IN ('COMPLETED','DECLINED','CANCELLED')
-- next
CREATE TABLE IF NOT EXISTS ridesafe.request_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  request_id uuid NOT NULL REFERENCES ridesafe.assistance_requests(id) ON DELETE CASCADE,
  status text NOT NULL CHECK (status IN ('REQUESTED','QUOTED','APPROVED','EN_ROUTE','ARRIVED','COMPLETED','DECLINED','CANCELLED')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(request_id,status)
)
