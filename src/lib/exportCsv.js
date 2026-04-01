import { save } from '@tauri-apps/plugin-dialog';
import { writeTextFile } from '@tauri-apps/plugin-fs';

export async function exportLeadsCsv(leads) {
  if (leads.length === 0) return;

  const headers = [
    'business_name',
    'contact_name',
    'email',
    'phone',
    'website',
    'location',
    'status',
    'priority',
    'notes',
    'site_platform',
    'created_at',
  ];

  const headerRow = headers.join(',');

  const rows = leads.map(lead => {
    return headers.map(h => {
      const value = lead[h];
      if (value === null || value === undefined) return '';
      const str = String(value);
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return '"' + str.replace(/"/g, '""') + '"';
      }
      return str;
    }).join(',');
  });

  const csv = [headerRow, ...rows].join('\n');

  const filePath = await save({
    defaultPath: `cuelead-export-${new Date().toISOString().split('T')[0]}.csv`,
    filters: [{ name: 'CSV', extensions: ['csv'] }],
  });

  if (filePath) {
    await writeTextFile(filePath, csv);
  }
}
