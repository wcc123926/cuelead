import { open } from '@tauri-apps/plugin-dialog';
import { readTextFile } from '@tauri-apps/plugin-fs';
import { select } from '../db/adapter';
import * as queries from '../db/queries';

function parseCsvLine(line) {
  const values = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        current += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        current += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        values.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
  }
  values.push(current.trim());
  return values;
}

function parseCsv(text) {
  const lines = text.split(/\r?\n/).filter(l => l.trim());
  if (lines.length < 2) return [];

  const headers = parseCsvLine(lines[0]).map(h => h.toLowerCase().replace(/\s+/g, '_'));
  const rows = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCsvLine(lines[i]);
    const row = {};
    headers.forEach((h, idx) => {
      row[h] = values[idx] || '';
    });
    rows.push(row);
  }
  return rows;
}

export async function importLeadsCsv() {
  const filePath = await open({
    filters: [{ name: 'CSV', extensions: ['csv'] }],
    multiple: false,
  });

  if (!filePath) return { imported: 0, skipped: 0 };

  const text = await readTextFile(filePath);
  const rows = parseCsv(text);

  if (rows.length === 0) return { imported: 0, skipped: 0 };

  // Get all existing business names for duplicate check
  const existing = await select('SELECT business_name FROM leads');
  const existingNames = new Set(existing.map(r => r.business_name.toLowerCase().trim()));

  let imported = 0;
  let skipped = 0;

  for (const row of rows) {
    const name = row.business_name || row.businessname || row.business || row.name;
    if (!name || !name.trim()) {
      skipped++;
      continue;
    }

    if (existingNames.has(name.toLowerCase().trim())) {
      skipped++;
      continue;
    }

    await queries.createLead({
      business_name: name.trim(),
      contact_name: row.contact_name || row.contactname || row.contact || null,
      email: row.email || null,
      phone: row.phone || row.telephone || null,
      website: row.website || row.url || row.site || null,
      location: row.location || row.city || row.address || null,
      status: row.status || 'new',
      priority: row.priority || 'medium',
      notes: row.notes || null,
      site_platform: row.site_platform || row.platform || null,
    });

    existingNames.add(name.toLowerCase().trim());
    imported++;
  }

  return { imported, skipped };
}
