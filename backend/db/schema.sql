-- ═══════════════════════════════════════════
--  AMGYM Database Schema
-- ═══════════════════════════════════════════

-- Admins Table
CREATE TABLE IF NOT EXISTS admins (
  id             SERIAL PRIMARY KEY,
  email          VARCHAR(255) UNIQUE NOT NULL,
  password_hash  VARCHAR(255) NOT NULL,
  name           VARCHAR(255) NOT NULL DEFAULT 'Admin',
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

-- Members Table
CREATE TABLE IF NOT EXISTS members (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(255) NOT NULL,
  phone       VARCHAR(20)  NOT NULL,
  age         INTEGER      NOT NULL CHECK (age > 0 AND age < 120),
  plan        VARCHAR(50)  NOT NULL CHECK (plan IN ('Monthly', 'Quarterly', 'Yearly')),
  start_date  DATE         NOT NULL,
  end_date    DATE         NOT NULL,
  status      VARCHAR(20)  DEFAULT 'Active',
  created_at  TIMESTAMPTZ  DEFAULT NOW(),
  updated_at  TIMESTAMPTZ  DEFAULT NOW()
);

-- Payments Table
CREATE TABLE IF NOT EXISTS payments (
  id            SERIAL PRIMARY KEY,
  member_id     INTEGER     REFERENCES members(id) ON DELETE CASCADE,
  amount        DECIMAL(10,2) NOT NULL CHECK (amount > 0),
  method        VARCHAR(50) NOT NULL CHECK (method IN ('Cash', 'UPI', 'Card')),
  payment_date  TIMESTAMPTZ  DEFAULT NOW()
);

-- ═══════════════════════════════════════════
--  Indexes for performance
-- ═══════════════════════════════════════════
CREATE INDEX IF NOT EXISTS idx_members_status    ON members(status);
CREATE INDEX IF NOT EXISTS idx_members_phone     ON members(phone);
CREATE INDEX IF NOT EXISTS idx_members_end_date  ON members(end_date);
CREATE INDEX IF NOT EXISTS idx_members_name      ON members(name);
CREATE INDEX IF NOT EXISTS idx_payments_member   ON payments(member_id);
CREATE INDEX IF NOT EXISTS idx_payments_date     ON payments(payment_date);

-- ═══════════════════════════════════════════
--  Auto-update status trigger
-- ═══════════════════════════════════════════
CREATE OR REPLACE FUNCTION update_member_status()
RETURNS TRIGGER AS $$
BEGIN
  NEW.status     := CASE WHEN NEW.end_date >= CURRENT_DATE THEN 'Active' ELSE 'Expired' END;
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_member_status ON members;
CREATE TRIGGER trg_member_status
  BEFORE INSERT OR UPDATE ON members
  FOR EACH ROW EXECUTE FUNCTION update_member_status();
