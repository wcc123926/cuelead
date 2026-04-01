import { select, execute } from './adapter';

// ============================================
// LEADS
// ============================================

export async function getAllLeads(filters = {}) {
  let sql = 'SELECT * FROM leads';
  const conditions = [];
  const params = [];

  if (filters.status && filters.status !== 'all') {
    conditions.push('status = ?');
    params.push(filters.status);
  }

  if (filters.priority && filters.priority !== 'all') {
    conditions.push('priority = ?');
    params.push(filters.priority);
  }

  if (filters.search) {
    conditions.push(`(
      business_name LIKE ? OR
      contact_name LIKE ? OR
      location LIKE ? OR
      email LIKE ? OR
      notes LIKE ?
    )`);
    const term = `%${filters.search}%`;
    params.push(term, term, term, term, term);
  }

  if (conditions.length > 0) {
    sql += ' WHERE ' + conditions.join(' AND ');
  }

  sql += ' ORDER BY created_at DESC';
  return select(sql, params);
}

export async function getLeadsWithActivity(filters = {}) {
  let sql = `
    SELECT
      l.*,
      (SELECT MAX(oe.created_at) FROM outreach_events oe WHERE oe.lead_id = l.id) as last_activity_at,
      (SELECT MIN(r.remind_at) FROM reminders r WHERE r.lead_id = l.id AND r.completed = 0) as next_reminder_at
    FROM leads l
  `;
  const conditions = [];
  const params = [];

  if (filters.status && filters.status !== 'all') {
    conditions.push('l.status = ?');
    params.push(filters.status);
  }

  if (filters.priority && filters.priority !== 'all') {
    conditions.push('l.priority = ?');
    params.push(filters.priority);
  }

  if (filters.search) {
    conditions.push(`(
      l.business_name LIKE ? OR
      l.contact_name LIKE ? OR
      l.location LIKE ? OR
      l.email LIKE ? OR
      l.notes LIKE ?
    )`);
    const term = `%${filters.search}%`;
    params.push(term, term, term, term, term);
  }

  if (conditions.length > 0) {
    sql += ' WHERE ' + conditions.join(' AND ');
  }

  sql += ' ORDER BY l.created_at DESC';
  return select(sql, params);
}

export async function getLeadById(id) {
  const rows = await select('SELECT * FROM leads WHERE id = ?', [id]);
  return rows[0] || null;
}

export async function createLead(data) {
  const now = new Date().toISOString();
  const result = await execute(
    `INSERT INTO leads (
      business_name, contact_name, email, phone, website, location,
      status, priority, notes, site_platform, site_mobile_friendly,
      site_has_ssl, site_speed_score, site_notes, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.business_name,
      data.contact_name || null,
      data.email || null,
      data.phone || null,
      data.website || null,
      data.location || null,
      data.status || 'new',
      data.priority || 'medium',
      data.notes || null,
      data.site_platform || null,
      data.site_mobile_friendly ?? null,
      data.site_has_ssl ?? null,
      data.site_speed_score ?? null,
      data.site_notes || null,
      now,
      now,
    ]
  );
  return getLeadById(result.lastInsertId);
}

export async function updateLead(id, data) {
  const fields = [];
  const params = [];

  const allowedFields = [
    'business_name', 'contact_name', 'email', 'phone', 'website',
    'location', 'status', 'priority', 'notes', 'site_platform',
    'site_mobile_friendly', 'site_has_ssl', 'site_speed_score', 'site_notes',
  ];

  for (const field of allowedFields) {
    if (field in data) {
      fields.push(`${field} = ?`);
      params.push(data[field]);
    }
  }

  if (fields.length === 0) return getLeadById(id);

  fields.push('updated_at = ?');
  params.push(new Date().toISOString());
  params.push(id);

  await execute(`UPDATE leads SET ${fields.join(', ')} WHERE id = ?`, params);
  return getLeadById(id);
}

export async function deleteLead(id) {
  await execute('DELETE FROM custom_field_values WHERE lead_id = ?', [id]);
  await execute('DELETE FROM outreach_events WHERE lead_id = ?', [id]);
  await execute('DELETE FROM reminders WHERE lead_id = ?', [id]);
  await execute('DELETE FROM leads WHERE id = ?', [id]);
}

export async function bulkUpdateLeads(ids, data) {
  for (const id of ids) {
    await updateLead(id, data);
  }
}

export async function bulkDeleteLeads(ids) {
  for (const id of ids) {
    await deleteLead(id);
  }
}

// ============================================
// OUTREACH EVENTS
// ============================================

export async function getOutreachEvents(leadId) {
  return select(
    'SELECT * FROM outreach_events WHERE lead_id = ? ORDER BY created_at DESC',
    [leadId]
  );
}

export async function createOutreachEvent(data) {
  const now = new Date().toISOString();
  await execute(
    'INSERT INTO outreach_events (lead_id, event_type, description, created_at) VALUES (?, ?, ?, ?)',
    [data.lead_id, data.event_type, data.description || null, now]
  );
}

export async function getLastActivity(leadId) {
  const rows = await select(
    'SELECT * FROM outreach_events WHERE lead_id = ? ORDER BY created_at DESC LIMIT 1',
    [leadId]
  );
  return rows[0] || null;
}

// ============================================
// REMINDERS
// ============================================

export async function getReminders(filters = {}) {
  let sql = 'SELECT r.*, l.business_name FROM reminders r JOIN leads l ON r.lead_id = l.id';
  const conditions = [];
  const params = [];

  if (filters.leadId) {
    conditions.push('r.lead_id = ?');
    params.push(filters.leadId);
  }

  if (filters.completed === true) {
    conditions.push('r.completed = 1');
  } else if (filters.completed === false) {
    conditions.push('r.completed = 0');
  }

  if (filters.overdue) {
    conditions.push("r.remind_at < date('now') AND r.completed = 0");
  }

  if (filters.today) {
    conditions.push("r.remind_at = date('now') AND r.completed = 0");
  }

  if (filters.upcoming) {
    conditions.push("r.remind_at > date('now') AND r.remind_at <= date('now', '+7 days') AND r.completed = 0");
  }

  if (conditions.length > 0) {
    sql += ' WHERE ' + conditions.join(' AND ');
  }

  sql += ' ORDER BY r.remind_at ASC';
  return select(sql, params);
}

export async function getNextReminder(leadId) {
  const rows = await select(
    "SELECT * FROM reminders WHERE lead_id = ? AND completed = 0 ORDER BY remind_at ASC LIMIT 1",
    [leadId]
  );
  return rows[0] || null;
}

export async function createReminder(data) {
  const now = new Date().toISOString();
  await execute(
    'INSERT INTO reminders (lead_id, remind_at, message, created_at) VALUES (?, ?, ?, ?)',
    [data.lead_id, data.remind_at, data.message || null, now]
  );
}

export async function completeReminder(id) {
  await execute('UPDATE reminders SET completed = 1 WHERE id = ?', [id]);
}

export async function deleteReminder(id) {
  await execute('DELETE FROM reminders WHERE id = ?', [id]);
}

// ============================================
// STATS / COUNTS
// ============================================

export async function getLeadCounts() {
  const rows = await select(
    'SELECT status, COUNT(*) as count FROM leads GROUP BY status'
  );
  const counts = { total: 0 };
  for (const row of rows) {
    counts[row.status] = row.count;
    counts.total += row.count;
  }
  return counts;
}

export async function getPriorityCounts() {
  const rows = await select(
    'SELECT priority, COUNT(*) as count FROM leads GROUP BY priority'
  );
  const counts = {};
  for (const row of rows) {
    counts[row.priority] = row.count;
  }
  return counts;
}

export async function getStats() {
  const statusCounts = await getLeadCounts();
  const priorityCounts = await getPriorityCounts();

  // Response rate: responded / (emailed + followed_up)
  const outreachTotal = (statusCounts.emailed || 0) + (statusCounts.followed_up || 0);
  const responseRate = outreachTotal > 0
    ? ((statusCounts.responded || 0) / outreachTotal) * 100
    : 0;

  // Win rate: won / (total - new)
  const nonNew = statusCounts.total - (statusCounts.new || 0);
  const winRate = nonNew > 0
    ? ((statusCounts.won || 0) / nonNew) * 100
    : 0;

  // Average days to close
  const wonLeads = await select(
    "SELECT created_at, updated_at FROM leads WHERE status = 'won'"
  );
  let avgDaysToClose = 0;
  if (wonLeads.length > 0) {
    const totalDays = wonLeads.reduce((sum, lead) => {
      const created = new Date(lead.created_at);
      const closed = new Date(lead.updated_at);
      return sum + (closed - created) / (1000 * 60 * 60 * 24);
    }, 0);
    avgDaysToClose = Math.round(totalDays / wonLeads.length);
  }

  // Weekly activity (last 8 weeks)
  const weeklyActivity = await select(`
    SELECT
      strftime('%Y-%W', created_at) as week,
      COUNT(*) as count
    FROM outreach_events
    WHERE created_at >= date('now', '-56 days')
    GROUP BY week
    ORDER BY week ASC
  `);

  // Overdue reminder count (for sidebar badge)
  const overdueRows = await select(
    "SELECT COUNT(*) as count FROM reminders WHERE remind_at < date('now') AND completed = 0"
  );
  const overdueCount = overdueRows[0]?.count || 0;

  return {
    statusCounts,
    priorityCounts,
    responseRate: Math.round(responseRate),
    winRate: Math.round(winRate),
    avgDaysToClose,
    weeklyActivity,
    overdueCount,
    totalLeads: statusCounts.total,
  };
}

// ============================================
// SETTINGS
// ============================================

export async function getSetting(key) {
  const rows = await select('SELECT value FROM settings WHERE key = ?', [key]);
  return rows[0]?.value ?? null;
}

export async function setSetting(key, value) {
  await execute(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = ?',
    [key, value, value]
  );
}

// ============================================
// PIPELINE STAGES
// ============================================

export async function getPipelineStages() {
  return select('SELECT * FROM pipeline_stages ORDER BY sort_order ASC');
}

export async function createPipelineStage(data) {
  const maxOrder = await select('SELECT MAX(sort_order) as mx FROM pipeline_stages');
  const nextOrder = (maxOrder[0]?.mx || 0) + 1;
  await execute(
    'INSERT INTO pipeline_stages (key, label, color, bg, sort_order, is_terminal) VALUES (?, ?, ?, ?, ?, ?)',
    [data.key, data.label, data.color, data.color + '1f', data.sort_order ?? nextOrder, data.is_terminal ? 1 : 0]
  );
}

export async function updatePipelineStage(id, data) {
  const fields = [];
  const params = [];
  for (const key of ['key', 'label', 'color', 'bg', 'sort_order', 'is_terminal']) {
    if (key in data) {
      fields.push(`${key} = ?`);
      params.push(data[key]);
    }
  }
  if (fields.length === 0) return;
  params.push(id);
  await execute(`UPDATE pipeline_stages SET ${fields.join(', ')} WHERE id = ?`, params);
}

export async function deletePipelineStage(id) {
  await execute('DELETE FROM pipeline_stages WHERE id = ?', [id]);
}

export async function reorderPipelineStages(orderedIds) {
  for (let i = 0; i < orderedIds.length; i++) {
    await execute('UPDATE pipeline_stages SET sort_order = ? WHERE id = ?', [i + 1, orderedIds[i]]);
  }
}

// ============================================
// CUSTOM FIELD DEFINITIONS
// ============================================

export async function getCustomFieldDefinitions() {
  return select('SELECT * FROM custom_field_definitions ORDER BY sort_order ASC');
}

export async function createCustomFieldDefinition(data) {
  const now = new Date().toISOString();
  const maxOrder = await select('SELECT MAX(sort_order) as mx FROM custom_field_definitions');
  const nextOrder = (maxOrder[0]?.mx || 0) + 1;
  const key = data.field_key || data.name.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
  const optionsVal = data.options
    ? (typeof data.options === 'string' ? data.options : JSON.stringify(data.options))
    : null;
  await execute(
    'INSERT INTO custom_field_definitions (name, field_key, field_type, options, sort_order, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    [data.name, key, data.field_type || 'text', optionsVal, data.sort_order ?? nextOrder, now]
  );
}

export async function updateCustomFieldDefinition(id, data) {
  const fields = [];
  const params = [];
  for (const key of ['name', 'field_key', 'field_type', 'options', 'sort_order']) {
    if (key in data) {
      fields.push(`${key} = ?`);
      params.push(
        key === 'options' && data[key]
          ? (typeof data[key] === 'string' ? data[key] : JSON.stringify(data[key]))
          : data[key]
      );
    }
  }
  if (fields.length === 0) return;
  params.push(id);
  await execute(`UPDATE custom_field_definitions SET ${fields.join(', ')} WHERE id = ?`, params);
}

export async function deleteCustomFieldDefinition(id) {
  await execute('DELETE FROM custom_field_values WHERE field_id = ?', [id]);
  await execute('DELETE FROM custom_field_definitions WHERE id = ?', [id]);
}

// ============================================
// CUSTOM FIELD VALUES
// ============================================

export async function getCustomFieldValues(leadId) {
  return select(
    'SELECT cfv.*, cfd.field_key, cfd.name, cfd.field_type, cfd.options FROM custom_field_values cfv JOIN custom_field_definitions cfd ON cfv.field_id = cfd.id WHERE cfv.lead_id = ? ORDER BY cfd.sort_order ASC',
    [leadId]
  );
}

export async function setCustomFieldValue(leadId, fieldId, value) {
  await execute(
    'INSERT INTO custom_field_values (lead_id, field_id, value) VALUES (?, ?, ?) ON CONFLICT(lead_id, field_id) DO UPDATE SET value = ?',
    [leadId, fieldId, value, value]
  );
}

export async function deleteCustomFieldValuesForLead(leadId) {
  await execute('DELETE FROM custom_field_values WHERE lead_id = ?', [leadId]);
}
