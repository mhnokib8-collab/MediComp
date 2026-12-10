-- ============================================================================
-- MediCompare BD — V002: Tighten audit_logs Row Level Security
-- ============================================================================
-- Restricts public.audit_logs strictly to service_role so future non-admin
-- authenticated users cannot read or write administrative audit trails.
-- Non-destructive forward migration: preserves all existing rows and schema.
-- ============================================================================

DROP POLICY IF EXISTS "Admin Service Role Audit Logs" ON public.audit_logs;

CREATE POLICY "Service Role Only Audit Logs"
    ON public.audit_logs FOR ALL
    USING (auth.jwt() ->> 'role' = 'service_role')
    WITH CHECK (auth.jwt() ->> 'role' = 'service_role');
