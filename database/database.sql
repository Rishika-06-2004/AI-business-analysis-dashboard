-- AI Business Analysis Dashboard
-- PostgreSQL database schema

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- =========================================================
-- 1. ORGANIZATIONS / USERS
-- =========================================================

CREATE TABLE IF NOT EXISTS organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(150) NOT NULL,
    slug VARCHAR(150) NOT NULL UNIQUE,
    industry VARCHAR(100),
    address TEXT,
    country VARCHAR(100),
    state VARCHAR(100),
    city VARCHAR(100),
    zip_code VARCHAR(30),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    organization_id UUID 
        REFERENCES organizations(id)
        ON DELETE CASCADE,

    first_name VARCHAR(75) NOT NULL,
    last_name VARCHAR(75) NOT NULL,

    full_name VARCHAR(150) NOT NULL,

    email VARCHAR(255) NOT NULL,

    gender VARCHAR(30) NOT NULL,
    country VARCHAR(100) NOT NULL,

    password_hash TEXT NOT NULL,

    role VARCHAR(30) NOT NULL DEFAULT 'member'
        CHECK (role IN ('owner', 'admin', 'analyst', 'member', 'viewer')),

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    last_login_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (organization_id, email)
);

-- =========================================================
-- 1A. LOGIN OTPs
-- =========================================================

CREATE TABLE IF NOT EXISTS login_otps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    otp_hash TEXT NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_login_otps_user
    ON login_otps(user_id);

CREATE INDEX IF NOT EXISTS idx_login_otps_expires
    ON login_otps(expires_at);

-- =========================================================
-- 1B. PASSWORD RESET OTPs
-- =========================================================

CREATE TABLE IF NOT EXISTS password_reset_otps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    otp_hash TEXT NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_password_reset_otps_user
    ON password_reset_otps(user_id);

CREATE INDEX IF NOT EXISTS idx_password_reset_otps_expires
    ON password_reset_otps(expires_at);

-- =========================================================
-- 2. UPLOADED FILES
-- =========================================================

CREATE TABLE IF NOT EXISTS data_files (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    uploaded_by UUID REFERENCES users(id) ON DELETE SET NULL,
    original_filename TEXT NOT NULL,
    storage_key TEXT NOT NULL,
    file_type VARCHAR(30) NOT NULL
        CHECK (file_type IN ('csv', 'xlsx', 'xls', 'pdf', 'json', 'txt', 'parquet', 'other')),
    mime_type VARCHAR(150),
    file_size_bytes BIGINT CHECK (file_size_bytes >= 0),
    checksum_sha256 VARCHAR(64),
    status VARCHAR(30) NOT NULL DEFAULT 'uploaded'
        CHECK (status IN ('uploaded', 'processing', 'processed', 'failed', 'deleted')),
    error_message TEXT,
    uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    processed_at TIMESTAMPTZ
);

-- =========================================================
-- 3. DATASETS / VERSIONS / COLUMNS / ROWS
-- =========================================================

CREATE TABLE IF NOT EXISTS datasets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    source_type VARCHAR(30) NOT NULL DEFAULT 'file'
        CHECK (source_type IN ('file', 'database', 'api', 'manual')),
    status VARCHAR(30) NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'archived', 'processing', 'failed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS dataset_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dataset_id UUID NOT NULL REFERENCES datasets(id) ON DELETE CASCADE,
    file_id UUID REFERENCES data_files(id) ON DELETE SET NULL,
    version_number INTEGER NOT NULL,
    row_count BIGINT NOT NULL DEFAULT 0,
    column_count INTEGER NOT NULL DEFAULT 0,
    imported_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    status VARCHAR(30) NOT NULL DEFAULT 'ready'
        CHECK (status IN ('processing', 'ready', 'failed')),
    error_message TEXT,
    UNIQUE (dataset_id, version_number)
);

CREATE TABLE IF NOT EXISTS dataset_columns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dataset_version_id UUID NOT NULL REFERENCES dataset_versions(id) ON DELETE CASCADE,
    column_name VARCHAR(255) NOT NULL,
    display_name VARCHAR(255),
    data_type VARCHAR(30) NOT NULL
        CHECK (data_type IN ('text', 'integer', 'decimal', 'boolean', 'date', 'datetime', 'json', 'unknown')),
    ordinal_position INTEGER NOT NULL,
    is_nullable BOOLEAN NOT NULL DEFAULT TRUE,
    semantic_type VARCHAR(50),
    is_dimension BOOLEAN NOT NULL DEFAULT FALSE,
    is_measure BOOLEAN NOT NULL DEFAULT FALSE,
    UNIQUE (dataset_version_id, column_name),
    UNIQUE (dataset_version_id, ordinal_position)
);

-- Flexible storage for arbitrary CSV/Excel/JSON datasets.
-- Each imported row is stored as JSONB so the application can accept
-- different business datasets without changing the database schema.
CREATE TABLE IF NOT EXISTS dataset_rows (
    id BIGSERIAL PRIMARY KEY,
    dataset_version_id UUID NOT NULL REFERENCES dataset_versions(id) ON DELETE CASCADE,
    row_number BIGINT NOT NULL,
    data JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (dataset_version_id, row_number)
);

-- =========================================================
-- 4. DATA QUALITY / PROFILING
-- =========================================================

CREATE TABLE IF NOT EXISTS data_quality_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dataset_version_id UUID NOT NULL UNIQUE REFERENCES dataset_versions(id) ON DELETE CASCADE,
    total_rows BIGINT NOT NULL DEFAULT 0,
    duplicate_rows BIGINT NOT NULL DEFAULT 0,
    empty_rows BIGINT NOT NULL DEFAULT 0,
    null_cells BIGINT NOT NULL DEFAULT 0,
    total_cells BIGINT NOT NULL DEFAULT 0,
    quality_score NUMERIC(5,2),
    profile JSONB NOT NULL DEFAULT '{}'::jsonb,
    generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS column_quality_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dataset_column_id UUID NOT NULL UNIQUE REFERENCES dataset_columns(id) ON DELETE CASCADE,
    non_null_count BIGINT NOT NULL DEFAULT 0,
    null_count BIGINT NOT NULL DEFAULT 0,
    distinct_count BIGINT NOT NULL DEFAULT 0,
    duplicate_count BIGINT NOT NULL DEFAULT 0,
    min_value TEXT,
    max_value TEXT,
    average_value NUMERIC,
    profile JSONB NOT NULL DEFAULT '{}'::jsonb,
    generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =========================================================
-- 5. DASHBOARDS
-- =========================================================

CREATE TABLE IF NOT EXISTS dashboards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    dataset_id UUID REFERENCES datasets(id) ON DELETE SET NULL,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    dashboard_type VARCHAR(50) NOT NULL DEFAULT 'business'
        CHECK (dashboard_type IN ('business', 'sales', 'finance', 'marketing',
                                  'operations', 'hr', 'inventory', 'custom')),
    layout JSONB NOT NULL DEFAULT '{}'::jsonb,
    filters JSONB NOT NULL DEFAULT '{}'::jsonb,
    is_public BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS dashboard_widgets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dashboard_id UUID NOT NULL REFERENCES dashboards(id) ON DELETE CASCADE,
    dataset_id UUID REFERENCES datasets(id) ON DELETE SET NULL,
    title VARCHAR(200) NOT NULL,
    widget_type VARCHAR(50) NOT NULL,
    position JSONB NOT NULL DEFAULT '{"x":0,"y":0,"w":6,"h":4}'::jsonb,
    query_config JSONB NOT NULL DEFAULT '{}'::jsonb,
    style_config JSONB NOT NULL DEFAULT '{}'::jsonb,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =========================================================
-- 6. SAVED ANALYSIS / AI INSIGHTS
-- =========================================================

CREATE TABLE IF NOT EXISTS analysis_runs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    dataset_id UUID REFERENCES datasets(id) ON DELETE SET NULL,
    dataset_version_id UUID REFERENCES dataset_versions(id) ON DELETE SET NULL,
    requested_by UUID REFERENCES users(id) ON DELETE SET NULL,
    analysis_type VARCHAR(50) NOT NULL
        CHECK (analysis_type IN ('summary', 'trend', 'anomaly', 'forecast',
                                 'correlation', 'segmentation', 'kpi', 'full')),
    status VARCHAR(30) NOT NULL DEFAULT 'queued'
        CHECK (status IN ('queued', 'running', 'completed', 'failed')),
    input_config JSONB NOT NULL DEFAULT '{}'::jsonb,
    result JSONB NOT NULL DEFAULT '{}'::jsonb,
    error_message TEXT,
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS insights (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    dataset_id UUID REFERENCES datasets(id) ON DELETE SET NULL,
    dashboard_id UUID REFERENCES dashboards(id) ON DELETE SET NULL,
    analysis_run_id UUID REFERENCES analysis_runs(id) ON DELETE SET NULL,
    insight_type VARCHAR(50) NOT NULL,
    title VARCHAR(300) NOT NULL,
    summary TEXT NOT NULL,
    details TEXT,
    severity VARCHAR(20) NOT NULL DEFAULT 'info'
        CHECK (severity IN ('info', 'positive', 'warning', 'critical')),
    metrics JSONB NOT NULL DEFAULT '{}'::jsonb,
    recommendations JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =========================================================
-- 7. REPORTS
-- =========================================================

CREATE TABLE IF NOT EXISTS reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    dashboard_id UUID REFERENCES dashboards(id) ON DELETE SET NULL,
    dataset_id UUID REFERENCES datasets(id) ON DELETE SET NULL,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    name VARCHAR(200) NOT NULL,
    report_type VARCHAR(30) NOT NULL DEFAULT 'analysis'
        CHECK (report_type IN ('analysis', 'executive', 'sales', 'finance',
                               'operations', 'custom')),
    status VARCHAR(30) NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'generating', 'ready', 'failed')),
    content JSONB NOT NULL DEFAULT '{}'::jsonb,
    file_storage_key TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =========================================================
-- 8. BACKGROUND JOBS
-- =========================================================

CREATE TABLE IF NOT EXISTS processing_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    file_id UUID REFERENCES data_files(id) ON DELETE SET NULL,
    dataset_id UUID REFERENCES datasets(id) ON DELETE SET NULL,
    job_type VARCHAR(50) NOT NULL
        CHECK (job_type IN ('upload', 'parse', 'profile', 'analysis',
                            'dashboard', 'report', 'forecast')),
    status VARCHAR(30) NOT NULL DEFAULT 'queued'
        CHECK (status IN ('queued', 'running', 'completed', 'failed', 'cancelled')),
    progress SMALLINT NOT NULL DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
    payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    result JSONB NOT NULL DEFAULT '{}'::jsonb,
    error_message TEXT,
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =========================================================
-- 9. AUDIT LOG
-- =========================================================

CREATE TABLE IF NOT EXISTS audit_logs (
    id BIGSERIAL PRIMARY KEY,
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50),
    entity_id UUID,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =========================================================
-- 10. INDEXES
-- =========================================================

CREATE INDEX IF NOT EXISTS idx_users_org
    ON users(organization_id);

CREATE INDEX IF NOT EXISTS idx_data_files_org
    ON data_files(organization_id);

CREATE INDEX IF NOT EXISTS idx_data_files_status
    ON data_files(status);

CREATE INDEX IF NOT EXISTS idx_datasets_org
    ON datasets(organization_id);

CREATE INDEX IF NOT EXISTS idx_dataset_versions_dataset
    ON dataset_versions(dataset_id);

CREATE INDEX IF NOT EXISTS idx_dataset_columns_version
    ON dataset_columns(dataset_version_id);

CREATE INDEX IF NOT EXISTS idx_dataset_rows_version
    ON dataset_rows(dataset_version_id);

CREATE INDEX IF NOT EXISTS idx_dataset_rows_data
    ON dataset_rows USING GIN(data);

CREATE INDEX IF NOT EXISTS idx_dashboards_org
    ON dashboards(organization_id);

CREATE INDEX IF NOT EXISTS idx_dashboards_dataset
    ON dashboards(dataset_id);

CREATE INDEX IF NOT EXISTS idx_dashboard_widgets_dashboard
    ON dashboard_widgets(dashboard_id);

CREATE INDEX IF NOT EXISTS idx_analysis_runs_dataset
    ON analysis_runs(dataset_id);

CREATE INDEX IF NOT EXISTS idx_analysis_runs_status
    ON analysis_runs(status);

CREATE INDEX IF NOT EXISTS idx_insights_dashboard
    ON insights(dashboard_id);

CREATE INDEX IF NOT EXISTS idx_insights_dataset
    ON insights(dataset_id);

CREATE INDEX IF NOT EXISTS idx_reports_org
    ON reports(organization_id);

CREATE INDEX IF NOT EXISTS idx_processing_jobs_status
    ON processing_jobs(status);

CREATE INDEX IF NOT EXISTS idx_processing_jobs_org
    ON processing_jobs(organization_id);

CREATE INDEX IF NOT EXISTS idx_audit_logs_org_created
    ON audit_logs(organization_id, created_at DESC);

-- =========================================================
-- 11. UPDATED_AT TRIGGER
-- =========================================================

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS organizations_updated_at ON organizations;
CREATE TRIGGER organizations_updated_at
BEFORE UPDATE ON organizations
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS users_updated_at ON users;
CREATE TRIGGER users_updated_at
BEFORE UPDATE ON users
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS datasets_updated_at ON datasets;
CREATE TRIGGER datasets_updated_at
BEFORE UPDATE ON datasets
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS dashboards_updated_at ON dashboards;
CREATE TRIGGER dashboards_updated_at
BEFORE UPDATE ON dashboards
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS dashboard_widgets_updated_at ON dashboard_widgets;
CREATE TRIGGER dashboard_widgets_updated_at
BEFORE UPDATE ON dashboard_widgets
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS reports_updated_at ON reports;
CREATE TRIGGER reports_updated_at
BEFORE UPDATE ON reports
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- =========================================================
-- 12. BASIC SEED DATA
-- =========================================================

INSERT INTO organizations (name, slug)
VALUES ('Demo Organization', 'demo-organization')
ON CONFLICT (slug) DO NOTHING;

COMMIT;
