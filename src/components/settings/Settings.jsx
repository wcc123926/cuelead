import { useState, useEffect } from 'react';
import { useLeadStore } from '../../stores/leadStore';
import * as queries from '../../db/queries';
import { getSetting, setSetting } from '../../db/queries';
import { GripVertical, Plus, Trash2, Pencil, Check, X, Sun, Moon, Upload, Download } from 'lucide-react';
import { exportLeadsCsv } from '../../lib/exportCsv';
import { importLeadsCsv } from '../../lib/importCsv';

const inputStyle = {
  background: 'var(--color-bg-surface)',
  border: '1px solid var(--color-border-subtle)',
  borderRadius: 20,
  padding: '7px 14px',
  fontSize: 13,
  fontFamily: "'Geist Sans', sans-serif",
  color: 'var(--color-text-primary)',
  outline: 'none',
  boxSizing: 'border-box',
};

const selectStyle = {
  ...inputStyle,
  appearance: 'none',
  WebkitAppearance: 'none',
  backgroundImage: `url("data:image/svg+xml,%3Csvg width='10' height='6' viewBox='0 0 10 6' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1L5 5L9 1' stroke='%236b7280' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
  backgroundRepeat: 'no-repeat',
  backgroundPosition: 'right 12px center',
  paddingRight: 32,
};

const btnBase = {
  border: 'none',
  cursor: 'pointer',
  fontFamily: "'Geist Sans', sans-serif",
  borderRadius: 6,
  fontSize: 12,
  fontWeight: 500,
  display: 'inline-flex',
  alignItems: 'center',
  gap: 4,
};

// ---------------------------------------------------------------------------
// Pipeline Stage Editor
// ---------------------------------------------------------------------------

function PipelineEditor() {
  const pipelineStages = useLeadStore((s) => s.pipelineStages);
  const fetchPipelineStages = useLeadStore((s) => s.fetchPipelineStages);

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [adding, setAdding] = useState(false);
  const [newForm, setNewForm] = useState({ key: '', label: '', color: '#64748b', is_terminal: false });

  const startEdit = (stage) => {
    setEditingId(stage.id);
    setEditForm({ key: stage.key, label: stage.label, color: stage.color, is_terminal: !!stage.is_terminal });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({});
  };

  const saveEdit = async () => {
    if (!editForm.key || !editForm.label) return;
    const bg = editForm.color + '1f';
    await queries.updatePipelineStage(editingId, {
      key: editForm.key,
      label: editForm.label,
      color: editForm.color,
      bg,
      is_terminal: editForm.is_terminal ? 1 : 0,
    });
    await fetchPipelineStages();
    cancelEdit();
  };

  const handleAdd = async () => {
    if (!newForm.key || !newForm.label) return;
    const bg = newForm.color + '1f';
    const maxOrder = pipelineStages.reduce((m, s) => Math.max(m, s.sort_order), 0);
    await queries.createPipelineStage({
      key: newForm.key.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, ''),
      label: newForm.label,
      color: newForm.color,
      bg,
      sort_order: maxOrder + 1,
      is_terminal: newForm.is_terminal ? 1 : 0,
    });
    await fetchPipelineStages();
    setNewForm({ key: '', label: '', color: '#64748b', is_terminal: false });
    setAdding(false);
  };

  const handleDelete = async (id) => {
    await queries.deletePipelineStage(id);
    await fetchPipelineStages();
  };

  const moveStage = async (index, direction) => {
    const sorted = [...pipelineStages].sort((a, b) => a.sort_order - b.sort_order);
    const swapIdx = index + direction;
    if (swapIdx < 0 || swapIdx >= sorted.length) return;
    const ids = sorted.map((s) => s.id);
    [ids[index], ids[swapIdx]] = [ids[swapIdx], ids[index]];
    await queries.reorderPipelineStages(ids);
    await fetchPipelineStages();
  };

  return (
    <div>
      {!adding && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
          <button
            onClick={() => setAdding(true)}
            style={{ ...btnBase, background: 'var(--color-accent)', color: '#fff', padding: '6px 14px', borderRadius: 20 }}
          >
            <Plus size={14} /> Add Stage
          </button>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {pipelineStages.map((stage, idx) => (
          <div
            key={stage.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '8px 12px',
              background: 'var(--color-bg-overlay)',
              borderRadius: 8,
            }}
          >
            {/* Drag / reorder */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              <button
                onClick={() => moveStage(idx, -1)}
                disabled={idx === 0}
                style={{ ...btnBase, background: 'none', color: 'var(--color-text-tertiary)', padding: 0, opacity: idx === 0 ? 0.25 : 1 }}
                title="Move up"
              >▲</button>
              <button
                onClick={() => moveStage(idx, 1)}
                disabled={idx === pipelineStages.length - 1}
                style={{ ...btnBase, background: 'none', color: 'var(--color-text-tertiary)', padding: 0, opacity: idx === pipelineStages.length - 1 ? 0.25 : 1 }}
                title="Move down"
              >▼</button>
            </div>

            {editingId === stage.id ? (
              /* Editing row */
              <>
                <input
                  type="color"
                  value={editForm.color}
                  onChange={(e) => setEditForm({ ...editForm, color: e.target.value })}
                  style={{ width: 28, height: 28, border: 'none', padding: 0, cursor: 'pointer', background: 'none' }}
                />
                <input
                  value={editForm.label}
                  onChange={(e) => setEditForm({ ...editForm, label: e.target.value })}
                  style={{ ...inputStyle, flex: 1 }}
                  placeholder="Label"
                />
                <input
                  value={editForm.key}
                  onChange={(e) => setEditForm({ ...editForm, key: e.target.value })}
                  style={{ ...inputStyle, width: 120 }}
                  placeholder="key"
                />
                <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--color-text-secondary)', whiteSpace: 'nowrap' }}>
                  <input
                    type="checkbox"
                    checked={editForm.is_terminal}
                    onChange={(e) => setEditForm({ ...editForm, is_terminal: e.target.checked })}
                  />
                  Terminal
                </label>
                <button onClick={saveEdit} style={{ ...btnBase, background: 'none', color: 'var(--color-accent)', padding: 4 }} title="Save">
                  <Check size={16} />
                </button>
                <button onClick={cancelEdit} style={{ ...btnBase, background: 'none', color: 'var(--color-text-tertiary)', padding: 4 }} title="Cancel">
                  <X size={16} />
                </button>
              </>
            ) : (
              /* Display row */
              <>
                <span style={{ width: 12, height: 12, borderRadius: '50%', background: stage.color, flexShrink: 0 }} />
                <span style={{ flex: 1, fontSize: 13, color: 'var(--color-text-primary)' }}>{stage.label}</span>
                <span style={{ fontSize: 11, color: 'var(--color-text-tertiary)', fontFamily: 'monospace' }}>{stage.key}</span>
                {stage.is_terminal ? (
                  <span style={{ fontSize: 10, color: 'var(--color-text-tertiary)', background: 'var(--color-bg-surface)', padding: '2px 6px', borderRadius: 4 }}>terminal</span>
                ) : null}
                <button onClick={() => startEdit(stage)} style={{ ...btnBase, background: 'none', color: 'var(--color-text-tertiary)', padding: 4 }} title="Edit">
                  <Pencil size={14} />
                </button>
                <button onClick={() => handleDelete(stage.id)} style={{ ...btnBase, background: 'none', color: '#ef4444', padding: 4 }} title="Delete">
                  <Trash2 size={14} />
                </button>
              </>
            )}
          </div>
        ))}
      </div>

      {/* Add new stage form */}
      {adding && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '8px 12px',
          background: 'var(--color-bg-overlay)',
          borderRadius: 8,
          marginTop: 2,
        }}>
          <input
            type="color"
            value={newForm.color}
            onChange={(e) => setNewForm({ ...newForm, color: e.target.value })}
            style={{ width: 28, height: 28, border: 'none', padding: 0, cursor: 'pointer', background: 'none' }}
          />
          <input
            value={newForm.label}
            onChange={(e) => {
              const label = e.target.value;
              const key = label.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
              setNewForm({ ...newForm, label, key });
            }}
            style={{ ...inputStyle, flex: 1 }}
            placeholder="Stage label"
            autoFocus
          />
          <input
            value={newForm.key}
            onChange={(e) => setNewForm({ ...newForm, key: e.target.value })}
            style={{ ...inputStyle, width: 120 }}
            placeholder="key"
          />
          <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--color-text-secondary)', whiteSpace: 'nowrap' }}>
            <input
              type="checkbox"
              checked={newForm.is_terminal}
              onChange={(e) => setNewForm({ ...newForm, is_terminal: e.target.checked })}
            />
            Terminal
          </label>
          <button onClick={handleAdd} style={{ ...btnBase, background: 'var(--color-accent)', color: '#fff', padding: '5px 10px' }}>
            <Check size={14} /> Add
          </button>
          <button onClick={() => setAdding(false)} style={{ ...btnBase, background: 'none', color: 'var(--color-text-tertiary)', padding: 4 }}>
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Custom Field Definition Editor
// ---------------------------------------------------------------------------

const FIELD_TYPES = [
  { value: 'text', label: 'Text' },
  { value: 'number', label: 'Number' },
  { value: 'checkbox', label: 'Checkbox' },
  { value: 'select', label: 'Select' },
  { value: 'url', label: 'URL' },
  { value: 'textarea', label: 'Textarea' },
];

function CustomFieldEditor() {
  const customFieldDefs = useLeadStore((s) => s.customFieldDefs);
  const fetchCustomFieldDefs = useLeadStore((s) => s.fetchCustomFieldDefs);

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [adding, setAdding] = useState(false);
  const [newForm, setNewForm] = useState({ name: '', field_type: 'text', options: '' });

  const startEdit = (def) => {
    setEditingId(def.id);
    let opts = '';
    try { opts = JSON.parse(def.options || '[]').join(', '); } catch {}
    setEditForm({ name: def.name, field_type: def.field_type, options: opts });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({});
  };

  const saveEdit = async () => {
    if (!editForm.name) return;
    const optionsArray = editForm.field_type === 'select'
      ? editForm.options.split(',').map((o) => o.trim()).filter(Boolean)
      : null;
    await queries.updateCustomFieldDefinition(editingId, {
      name: editForm.name,
      field_type: editForm.field_type,
      options: optionsArray ? JSON.stringify(optionsArray) : null,
    });
    await fetchCustomFieldDefs();
    cancelEdit();
  };

  const handleAdd = async () => {
    if (!newForm.name) return;
    const fieldKey = newForm.name.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
    const optionsArray = newForm.field_type === 'select'
      ? newForm.options.split(',').map((o) => o.trim()).filter(Boolean)
      : null;
    const maxOrder = customFieldDefs.reduce((m, d) => Math.max(m, d.sort_order), 0);
    await queries.createCustomFieldDefinition({
      name: newForm.name,
      field_key: fieldKey,
      field_type: newForm.field_type,
      options: optionsArray ? JSON.stringify(optionsArray) : null,
      sort_order: maxOrder + 1,
    });
    await fetchCustomFieldDefs();
    setNewForm({ name: '', field_type: 'text', options: '' });
    setAdding(false);
  };

  const handleDelete = async (id) => {
    await queries.deleteCustomFieldDefinition(id);
    await fetchCustomFieldDefs();
  };

  return (
    <div>
      {!adding && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
          <button
            onClick={() => setAdding(true)}
            style={{ ...btnBase, background: 'var(--color-accent)', color: '#fff', padding: '6px 14px', borderRadius: 20 }}
          >
            <Plus size={14} /> Add Field
          </button>
        </div>
      )}

      {customFieldDefs.length === 0 && !adding && (
        <div style={{
          padding: 24,
          textAlign: 'center',
          color: 'var(--color-text-tertiary)',
          fontSize: 13,
          background: 'var(--color-bg-overlay)',
          borderRadius: 8,
        }}>
          No custom fields defined yet. Add fields to track additional data on your leads.
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {customFieldDefs.map((def) => (
          <div
            key={def.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '8px 12px',
              background: 'var(--color-bg-overlay)',
              borderRadius: 8,
            }}
          >
            {editingId === def.id ? (
              <>
                <input
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  style={{ ...inputStyle, flex: 1 }}
                  placeholder="Field name"
                />
                <select
                  value={editForm.field_type}
                  onChange={(e) => setEditForm({ ...editForm, field_type: e.target.value })}
                  style={{ ...selectStyle, width: 120 }}
                >
                  {FIELD_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
                {editForm.field_type === 'select' && (
                  <input
                    value={editForm.options}
                    onChange={(e) => setEditForm({ ...editForm, options: e.target.value })}
                    style={{ ...inputStyle, width: 180 }}
                    placeholder="opt1, opt2, opt3"
                  />
                )}
                <button onClick={saveEdit} style={{ ...btnBase, background: 'none', color: 'var(--color-accent)', padding: 4 }}>
                  <Check size={16} />
                </button>
                <button onClick={cancelEdit} style={{ ...btnBase, background: 'none', color: 'var(--color-text-tertiary)', padding: 4 }}>
                  <X size={16} />
                </button>
              </>
            ) : (
              <>
                <span style={{ flex: 1, fontSize: 13, color: 'var(--color-text-primary)' }}>{def.name}</span>
                <span style={{
                  fontSize: 10,
                  color: 'var(--color-text-tertiary)',
                  background: 'var(--color-bg-surface)',
                  padding: '2px 8px',
                  borderRadius: 4,
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}>
                  {def.field_type}
                </span>
                {def.field_type === 'select' && (
                  <span style={{ fontSize: 11, color: 'var(--color-text-tertiary)' }}>
                    {(() => { try { return JSON.parse(def.options || '[]').length; } catch { return 0; } })()}&nbsp;options
                  </span>
                )}
                <button onClick={() => startEdit(def)} style={{ ...btnBase, background: 'none', color: 'var(--color-text-tertiary)', padding: 4 }}>
                  <Pencil size={14} />
                </button>
                <button onClick={() => handleDelete(def.id)} style={{ ...btnBase, background: 'none', color: '#ef4444', padding: 4 }}>
                  <Trash2 size={14} />
                </button>
              </>
            )}
          </div>
        ))}
      </div>

      {/* Add new field form */}
      {adding && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '8px 12px',
          background: 'var(--color-bg-overlay)',
          borderRadius: 8,
          marginTop: 2,
        }}>
          <input
            value={newForm.name}
            onChange={(e) => setNewForm({ ...newForm, name: e.target.value })}
            style={{ ...inputStyle, flex: 1 }}
            placeholder="Field name"
            autoFocus
          />
          <select
            value={newForm.field_type}
            onChange={(e) => setNewForm({ ...newForm, field_type: e.target.value })}
            style={{ ...selectStyle, width: 120 }}
          >
            {FIELD_TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
          {newForm.field_type === 'select' && (
            <input
              value={newForm.options}
              onChange={(e) => setNewForm({ ...newForm, options: e.target.value })}
              style={{ ...inputStyle, width: 180 }}
              placeholder="opt1, opt2, opt3"
            />
          )}
          <button onClick={handleAdd} style={{ ...btnBase, background: 'var(--color-accent)', color: '#fff', padding: '5px 10px' }}>
            <Check size={14} /> Add
          </button>
          <button onClick={() => setAdding(false)} style={{ ...btnBase, background: 'none', color: 'var(--color-text-tertiary)', padding: 4 }}>
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Shared
// ---------------------------------------------------------------------------

function SectionLabel({ children }) {
  return (
    <div style={{
      fontSize: 10,
      fontWeight: 600,
      letterSpacing: '1px',
      textTransform: 'uppercase',
      color: 'var(--color-text-tertiary)',
      fontFamily: "'Geist Sans', sans-serif",
    }}>
      {children}
    </div>
  );
}

function SettingsCard({ title, description, children }) {
  return (
    <div style={{
      background: 'var(--color-bg-elevated)',
      borderRadius: 10,
      padding: '20px 24px',
    }}>
      <div style={{ marginBottom: 16 }}>
        <div style={{
          fontSize: 14,
          fontWeight: 600,
          color: 'var(--color-text-primary)',
          fontFamily: "'Geist Sans', sans-serif",
        }}>
          {title}
        </div>
        {description && (
          <div style={{
            fontSize: 12,
            color: 'var(--color-text-tertiary)',
            marginTop: 2,
          }}>
            {description}
          </div>
        )}
      </div>
      {children}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Appearance Settings
// ---------------------------------------------------------------------------

function AppearanceSettings() {
  const [theme, setTheme] = useState('dark');

  useEffect(() => {
    (async () => {
      const saved = await getSetting('theme');
      if (saved) {
        setTheme(saved);
      }
    })();
  }, []);

  const handleThemeChange = async (newTheme) => {
    setTheme(newTheme);
    await setSetting('theme', newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <div>
        <div style={{ fontSize: 13, color: 'var(--color-text-primary)', marginBottom: 2 }}>Theme</div>
        <div style={{ fontSize: 12, color: 'var(--color-text-tertiary)' }}>Choose between dark and light mode</div>
      </div>
      <div style={{
        display: 'flex',
        background: 'var(--color-bg-overlay)',
        borderRadius: 20,
        padding: 3,
        gap: 2,
      }}>
        <button
          onClick={() => handleThemeChange('dark')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '6px 14px',
            borderRadius: 18,
            border: 'none',
            fontSize: 12,
            fontFamily: "'Geist Sans', sans-serif",
            fontWeight: 500,
            cursor: 'pointer',
            background: theme === 'dark' ? 'var(--color-accent)' : 'transparent',
            color: theme === 'dark' ? '#fff' : 'var(--color-text-tertiary)',
            transition: 'all 150ms ease',
          }}
        >
          <Moon size={14} />
          Dark
        </button>
        <button
          onClick={() => handleThemeChange('light')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '6px 14px',
            borderRadius: 18,
            border: 'none',
            fontSize: 12,
            fontFamily: "'Geist Sans', sans-serif",
            fontWeight: 500,
            cursor: 'pointer',
            background: theme === 'light' ? 'var(--color-accent)' : 'transparent',
            color: theme === 'light' ? '#fff' : 'var(--color-text-tertiary)',
            transition: 'all 150ms ease',
          }}
        >
          <Sun size={14} />
          Light
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Data Settings (Import / Export)
// ---------------------------------------------------------------------------

function DataSettings() {
  const leads = useLeadStore((s) => s.leads);
  const fetchLeads = useLeadStore((s) => s.fetchLeads);
  const [importStatus, setImportStatus] = useState(null);

  const handleExport = async () => {
    if (leads.length === 0) return;
    await exportLeadsCsv(leads);
  };

  const handleImport = async () => {
    try {
      const result = await importLeadsCsv();
      if (result.imported > 0) {
        await fetchLeads();
      }
      if (result.imported > 0 || result.skipped > 0) {
        setImportStatus(`${result.imported} imported, ${result.skipped} skipped`);
        setTimeout(() => setImportStatus(null), 4000);
      }
    } catch (e) {
      console.error('CSV import failed:', e);
      setImportStatus('Import failed');
      setTimeout(() => setImportStatus(null), 4000);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontSize: 13, color: 'var(--color-text-primary)', marginBottom: 2 }}>Import Leads</div>
          <div style={{ fontSize: 12, color: 'var(--color-text-tertiary)' }}>Import leads from a CSV file</div>
        </div>
        <button
          onClick={handleImport}
          style={{
            ...btnBase,
            background: 'var(--color-bg-overlay)',
            color: 'var(--color-text-secondary)',
            padding: '8px 16px',
            borderRadius: 20,
            fontSize: 12,
            border: '1px solid var(--color-border-subtle)',
            transition: 'all 150ms',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = 'var(--color-border-strong)';
            e.currentTarget.style.color = 'var(--color-text-primary)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'var(--color-border-subtle)';
            e.currentTarget.style.color = 'var(--color-text-secondary)';
          }}
        >
          <Upload size={14} />
          Import CSV
        </button>
      </div>
      {importStatus && (
        <div style={{
          fontSize: 12,
          color: importStatus.includes('failed') ? '#ef4444' : 'var(--color-accent)',
          padding: '6px 12px',
          background: 'var(--color-bg-overlay)',
          borderRadius: 8,
        }}>
          {importStatus}
        </div>
      )}
      <div style={{ borderTop: '1px solid var(--color-border-subtle)', paddingTop: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: 13, color: 'var(--color-text-primary)', marginBottom: 2 }}>Export Leads</div>
            <div style={{ fontSize: 12, color: 'var(--color-text-tertiary)' }}>
              Download all leads as CSV{leads.length > 0 ? ` (${leads.length} leads)` : ''}
            </div>
          </div>
          <button
            onClick={handleExport}
            disabled={leads.length === 0}
            style={{
              ...btnBase,
              background: 'var(--color-bg-overlay)',
              color: leads.length === 0 ? 'var(--color-text-tertiary)' : 'var(--color-text-secondary)',
              padding: '8px 16px',
              borderRadius: 20,
              fontSize: 12,
              border: '1px solid var(--color-border-subtle)',
              opacity: leads.length === 0 ? 0.5 : 1,
              cursor: leads.length === 0 ? 'default' : 'pointer',
              transition: 'all 150ms',
            }}
            onMouseEnter={(e) => {
              if (leads.length > 0) {
                e.currentTarget.style.borderColor = 'var(--color-border-strong)';
                e.currentTarget.style.color = 'var(--color-text-primary)';
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'var(--color-border-subtle)';
              e.currentTarget.style.color = leads.length === 0 ? 'var(--color-text-tertiary)' : 'var(--color-text-secondary)';
            }}
          >
            <Download size={14} />
            Export CSV
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main Settings Component
// ---------------------------------------------------------------------------

export default function Settings() {
  return (
    <div style={{
      flex: 1,
      overflowY: 'auto',
      minHeight: 0,
    }}>
      <div style={{
        maxWidth: 640,
        margin: '0 auto',
        padding: '24px 24px 40px',
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
      }}>
        <SettingsCard title="Appearance" description="Customize the look and feel">
          <AppearanceSettings />
        </SettingsCard>

        <SettingsCard title="Pipeline Stages" description="Define the stages leads move through">
          <PipelineEditor />
        </SettingsCard>

        <SettingsCard title="Custom Fields" description="Track additional data on each lead">
          <CustomFieldEditor />
        </SettingsCard>

        <SettingsCard title="Data" description="Import and export your leads">
          <DataSettings />
        </SettingsCard>
      </div>
    </div>
  );
}
