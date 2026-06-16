-- ============================================================
-- Quantum Cube v3 — Production NeonDB Schema
-- Run once against your Neon database before first deploy.
-- ============================================================

-- Users / security profiles
CREATE TABLE IF NOT EXISTS security_profiles (
  profile_id          SERIAL PRIMARY KEY,
  identity_email      VARCHAR(255) UNIQUE NOT NULL,
  password_hash       VARCHAR(255) NOT NULL,
  display_name        VARCHAR(255) NOT NULL,
  clearance_tier      VARCHAR(50)  NOT NULL DEFAULT 'submitter',
  registered_at       TIMESTAMPTZ  DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_clearance CHECK (clearance_tier IN ('creator', 'submitter'))
);

-- Estimations
CREATE TABLE IF NOT EXISTS operational_estimations (
  estimation_id               SERIAL PRIMARY KEY,
  project_identifier_slug     VARCHAR(255) NOT NULL,
  execution_scope_type        VARCHAR(50)  NOT NULL,
  metric_surface_area         NUMERIC(12,2) NOT NULL CHECK (metric_surface_area >= 0),
  rate_technician_day         NUMERIC(10,2) NOT NULL CHECK (rate_technician_day >= 0),
  rate_labor_day              NUMERIC(10,2) NOT NULL CHECK (rate_labor_day >= 0),
  logistics_transport_day     NUMERIC(10,2) NOT NULL CHECK (logistics_transport_day >= 0),
  logistics_food_day          NUMERIC(10,2) NOT NULL CHECK (logistics_food_day >= 0),
  logistics_housing_day       NUMERIC(10,2) NOT NULL CHECK (logistics_housing_day >= 0),
  capital_tooling_month       NUMERIC(10,2) NOT NULL CHECK (capital_tooling_month >= 0),
  management_supervisor_day   NUMERIC(10,2) NOT NULL CHECK (management_supervisor_day >= 0),
  administration_office_day   NUMERIC(10,2) NOT NULL CHECK (administration_office_day >= 0),
  asset_depreciation_day      NUMERIC(10,2) NOT NULL CHECK (asset_depreciation_day >= 0),
  withholding_retention_sqm   NUMERIC(10,2) NOT NULL CHECK (withholding_retention_sqm >= 0),
  regulatory_compliance_sqm   NUMERIC(10,2) NOT NULL CHECK (regulatory_compliance_sqm >= 0),
  procurement_material_sqm    NUMERIC(10,2) NOT NULL CHECK (procurement_material_sqm >= 0),
  target_margin_percentage    NUMERIC(5,2)  NOT NULL CHECK (target_margin_percentage >= 0),
  calculated_aggregate_outflow NUMERIC(14,2) NOT NULL,
  recommended_market_bid       NUMERIC(14,2) NOT NULL,
  net_yield                    NUMERIC(14,2) NOT NULL,
  ledger_approval_state        VARCHAR(50)  NOT NULL DEFAULT 'Pending Approval',
  origin_user_id               INT REFERENCES security_profiles(profile_id) ON DELETE RESTRICT,
  approved_by_user_id          INT REFERENCES security_profiles(profile_id) ON DELETE SET NULL,
  approval_timestamp           TIMESTAMPTZ,
  created_at                   TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at                   TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_scope CHECK (execution_scope_type IN ('tiles', 'paint', 'gypsum'))
);

-- Vouchers
CREATE TABLE IF NOT EXISTS asset_vouchers (
  voucher_id                  SERIAL PRIMARY KEY,
  associated_estimation_id    INT REFERENCES operational_estimations(estimation_id) ON DELETE SET NULL,
  expense_classification      VARCHAR(100) NOT NULL,
  declared_monetary_amount    NUMERIC(12,2) NOT NULL CHECK (declared_monetary_amount >= 0),
  secure_cloudinary_url       TEXT NOT NULL,
  upload_mime_type            VARCHAR(100),
  upload_size_bytes           BIGINT,
  contextual_narrative        TEXT,
  verification_clearance_state VARCHAR(50) NOT NULL DEFAULT 'Pending Approval',
  recorded_by_user_id         INT REFERENCES security_profiles(profile_id) ON DELETE SET NULL,
  approved_by_user_id         INT REFERENCES security_profiles(profile_id) ON DELETE SET NULL,
  approval_timestamp          TIMESTAMPTZ,
  recorded_at                 TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Payroll ledger
CREATE TABLE IF NOT EXISTS payroll_ledger (
  entry_id             SERIAL PRIMARY KEY,
  worker_name          VARCHAR(255) NOT NULL,
  role_designation     VARCHAR(100) NOT NULL,
  daily_rate_applied   NUMERIC(10,2) NOT NULL CHECK (daily_rate_applied >= 0),
  days_tracked         NUMERIC(6,1)  NOT NULL CHECK (days_tracked >= 0),
  total_gross_payout   NUMERIC(12,2) NOT NULL CHECK (total_gross_payout >= 0),
  approval_signature   VARCHAR(50)  NOT NULL DEFAULT 'Pending Approval',
  linked_estimation_id INT REFERENCES operational_estimations(estimation_id) ON DELETE SET NULL,
  created_at           TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Audit log
CREATE TABLE IF NOT EXISTS audit_log (
  audit_id       SERIAL PRIMARY KEY,
  actor_user_id  INT REFERENCES security_profiles(profile_id) ON DELETE SET NULL,
  event_type     VARCHAR(100) NOT NULL,
  entity_type    VARCHAR(100) NOT NULL,
  entity_id      VARCHAR(100) NOT NULL,
  metadata_json  JSONB,
  recorded_at    TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_estimation_user    ON operational_estimations(origin_user_id);
CREATE INDEX IF NOT EXISTS idx_estimation_state   ON operational_estimations(ledger_approval_state);
CREATE INDEX IF NOT EXISTS idx_voucher_link       ON asset_vouchers(associated_estimation_id);
CREATE INDEX IF NOT EXISTS idx_voucher_state      ON asset_vouchers(verification_clearance_state);
CREATE INDEX IF NOT EXISTS idx_audit_actor        ON audit_log(actor_user_id);
CREATE INDEX IF NOT EXISTS idx_audit_entity       ON audit_log(entity_type, entity_id);
