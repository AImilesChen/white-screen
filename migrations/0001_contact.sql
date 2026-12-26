CREATE TABLE IF NOT EXISTS shipsite_contact_messages (id TEXT PRIMARY KEY NOT NULL, email TEXT NOT NULL CHECK(length(email) BETWEEN 1 AND 254), message TEXT NOT NULL CHECK(length(message) BETWEEN 1 AND 4000), created_at TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS idx_contact_messages_created_at ON shipsite_contact_messages(created_at DESC);
CREATE TABLE IF NOT EXISTS contact_rate_limits (source_key TEXT NOT NULL, window_start INTEGER NOT NULL, attempts INTEGER NOT NULL CHECK(attempts >= 1), PRIMARY KEY (source_key, window_start)) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS idx_contact_rate_window ON contact_rate_limits(window_start);
