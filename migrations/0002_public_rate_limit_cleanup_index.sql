-- Makes the hourly cleanup use the time window index instead of a table scan.
CREATE INDEX IF NOT EXISTS idx_public_request_limits_window ON public_request_limits(window_start);
