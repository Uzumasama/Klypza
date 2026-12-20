-- Additive schema only. Historical account, payment and download tables remain untouched.
CREATE TABLE IF NOT EXISTS public_request_limits (visitor_hash TEXT NOT NULL, window_start INTEGER NOT NULL, requests INTEGER NOT NULL DEFAULT 1, PRIMARY KEY(visitor_hash,window_start));
CREATE TABLE IF NOT EXISTS public_daily_stats (day TEXT NOT NULL, platform TEXT NOT NULL, visitors INTEGER NOT NULL DEFAULT 0, processing_attempts INTEGER NOT NULL DEFAULT 0, successful_downloads INTEGER NOT NULL DEFAULT 0, failed_downloads INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(day,platform));
CREATE TABLE IF NOT EXISTS public_daily_visitors (day TEXT NOT NULL, visitor_hash TEXT NOT NULL, PRIMARY KEY(day,visitor_hash));
