-- Pipeline stages (configurable status pipeline)
CREATE TABLE IF NOT EXISTS pipeline_stages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  key TEXT UNIQUE NOT NULL,
  label TEXT NOT NULL,
  color TEXT NOT NULL,
  bg TEXT NOT NULL,
  sort_order INTEGER NOT NULL,
  is_terminal INTEGER NOT NULL DEFAULT 0
);

-- Custom field definitions
CREATE TABLE IF NOT EXISTS custom_field_definitions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  field_key TEXT UNIQUE NOT NULL,
  field_type TEXT NOT NULL DEFAULT 'text',
  options TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

-- Custom field values per lead
CREATE TABLE IF NOT EXISTS custom_field_values (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  lead_id INTEGER NOT NULL,
  field_id INTEGER NOT NULL,
  value TEXT,
  FOREIGN KEY (lead_id) REFERENCES leads(id),
  FOREIGN KEY (field_id) REFERENCES custom_field_definitions(id),
  UNIQUE(lead_id, field_id)
);

CREATE INDEX IF NOT EXISTS idx_custom_field_values_lead ON custom_field_values(lead_id);
CREATE INDEX IF NOT EXISTS idx_custom_field_values_field ON custom_field_values(field_id);

-- Seed default pipeline stages
INSERT INTO pipeline_stages (key, label, color, bg, sort_order, is_terminal) VALUES
  ('new',         'New',         '#64748b', '#64748b1f', 1, 0),
  ('researched',  'Researched',  '#3b82f6', '#3b82f61f', 2, 0),
  ('contacted',   'Contacted',   '#06b6d4', '#06b6d41f', 3, 0),
  ('followed_up', 'Followed Up', '#84cc16', '#84cc161f', 4, 0),
  ('responded',   'Responded',   '#a855f7', '#a855f71f', 5, 0),
  ('won',         'Won',         '#22c55e', '#22c55e1f', 6, 1),
  ('lost',        'Lost',        '#ef4444', '#ef44441f', 7, 1);
