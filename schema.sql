-- Cloudflare D1 Schema for Liburku Al Azhar
CREATE TABLE IF NOT EXISTS activity_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nis TEXT NOT NULL,
  day INTEGER NOT NULL,
  activity_id TEXT NOT NULL,
  note TEXT DEFAULT '',
  photo_key TEXT DEFAULT NULL,
  photo_data TEXT DEFAULT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE(nis, day, activity_id)
);

CREATE INDEX IF NOT EXISTS idx_logs_nis ON activity_logs(nis);
CREATE INDEX IF NOT EXISTS idx_logs_nis_day ON activity_logs(nis, day);
