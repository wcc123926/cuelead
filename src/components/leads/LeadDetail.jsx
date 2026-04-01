import { useState, useEffect, useCallback } from 'react';
import { X, Pencil, Check, XCircle } from 'lucide-react';
import * as queries from '../../db/queries';
import { useLeadStore } from '../../stores/leadStore';
import StatusBadge from '../shared/StatusBadge';
import PriorityBadge from '../shared/PriorityBadge';
import ToggleSwitch from '../shared/ToggleSwitch';
import ConfirmDialog from '../shared/ConfirmDialog';
import OutreachTimeline from './OutreachTimeline';
import ReminderSection from './ReminderSection';
import {
  getStatuses, getStatusLabels,
  PRIORITIES, PRIORITY_LABELS,
} from '../../lib/constants';

const selectStyle = {
  background: 'var(--color-bg-surface)',
  border: '1px solid var(--color-border-subtle)',
  borderRadius: 20,
  padding: '7px 14px',
  fontSize: 13,
  fontFamily: "'Geist Sans', sans-serif",
  color: 'var(--color-text-secondary)',
  outline: 'none',
  width: '100%',
  boxSizing: 'border-box',
  appearance: 'none',
  WebkitAppearance: 'none',
  backgroundImage: `url("data:image/svg+xml,%3Csvg width='10' height='6' viewBox='0 0 10 6' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1L5 5L9 1' stroke='%236b7280' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
  backgroundRepeat: 'no-repeat',
  backgroundPosition: 'right 12px center',
  paddingRight: 32,
};

const inputStyle = {
  background: 'var(--color-bg-surface)',
  border: '1px solid var(--color-border-subtle)',
  borderRadius: 10,
  padding: '8px 12px',
  fontSize: 13,
  fontFamily: "'Geist Sans', sans-serif",
  color: 'var(--color-text-secondary)',
  outline: 'none',
  width: '100%',
  boxSizing: 'border-box',
};

const textareaStyle = {
  ...inputStyle,
  resize: 'vertical',
};

function Section({ label, children, action }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 8,
      }}>
        <div style={{
          fontSize: 10,
          fontWeight: 600,
          color: 'var(--color-text-tertiary)',
          letterSpacing: '1px',
          textTransform: 'uppercase',
          fontFamily: "'Geist Sans', sans-serif",
        }}>
          {label}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

function SectionCard({ children }) {
  return (
    <div style={{
      background: 'var(--color-bg-elevated)',
      borderRadius: 8,
      padding: 14,
    }}>
      {children}
    </div>
  );
}

function FieldRow({ label, children }) {
  return (
    <div>
      <div style={{
        fontSize: 11,
        fontFamily: "'Geist Sans', sans-serif",
        color: 'var(--color-text-tertiary)',
        marginBottom: 2,
      }}>
        {label}
      </div>
      {children}
    </div>
  );
}

function FieldValue({ children, href, external }) {
  if (href) {
    return (
      <a
        href={href}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
        style={{
          fontSize: 13,
          fontFamily: "'Geist Sans', sans-serif",
          color: 'var(--color-accent)',
          textDecoration: 'none',
        }}
      >
        {children}
      </a>
    );
  }
  return (
    <div style={{
      fontSize: 13,
      fontFamily: "'Geist Sans', sans-serif",
      color: children === '—' ? 'var(--color-text-tertiary)' : 'var(--color-text-primary)',
    }}>
      {children}
    </div>
  );
}

const TABS = [
  { id: 'details', label: 'Details' },
  { id: 'activity', label: 'Activity' },
  { id: 'reminders', label: 'Reminders' },
];

export default function LeadDetail({ leadId, isOpen }) {
  const { clearSelection, updateLead: updateLeadInStore, deleteLead: deleteLeadInStore, fetchLeads } = useLeadStore();
  const customFieldDefs = useLeadStore((s) => s.customFieldDefs);

  const [lead, setLead] = useState(null);
  const [events, setEvents] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [activeTab, setActiveTab] = useState('details');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [editingContact, setEditingContact] = useState(false);
  const [contactForm, setContactForm] = useState({});

  // Custom field values: { fieldId: localValue }
  const [cfValues, setCfValues] = useState({});
  const [noteValue, setNoteValue] = useState('');

  const loadData = useCallback(async () => {
    if (!leadId) return;
    const l = await queries.getLeadById(leadId);
    const e = await queries.getOutreachEvents(leadId);
    const r = await queries.getReminders({ leadId, completed: false });
    const cfRows = await queries.getCustomFieldValues(leadId);
    const cfMap = {};
    cfRows.forEach((row) => { cfMap[row.field_id] = row.value; });
    setLead(l);
    setEvents(e);
    setReminders(r);
    setCfValues(cfMap);
  }, [leadId]);

  // Load data + reset tab when lead changes
  useEffect(() => {
    if (!leadId) return;
    setActiveTab('details');
    loadData();
  }, [leadId, loadData]);

  // Sync local state when lead loads
  useEffect(() => {
    if (lead) {
      setNoteValue(lead.notes || '');
    }
  }, [lead?.id, lead?.notes]);

  // Debounced notes save
  useEffect(() => {
    if (!lead) return;
    const timer = setTimeout(() => {
      if (noteValue !== (lead.notes || '')) {
        handleFieldUpdate({ notes: noteValue });
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [noteValue]);

  const handleFieldUpdate = async (data) => {
    if (!lead) return;
    const updated = await updateLeadInStore(lead.id, data);
    setLead(updated);
  };

  const handleDelete = async () => {
    setConfirmOpen(false);
    await deleteLeadInStore(lead.id);
  };

  const refreshActivityData = async () => {
    if (!leadId) return;
    const e = await queries.getOutreachEvents(leadId);
    setEvents(e);
  };

  const refreshReminderData = async () => {
    if (!leadId) return;
    const r = await queries.getReminders({ leadId, completed: false });
    setReminders(r);
  };

  const handleCustomFieldChange = async (fieldId, value) => {
    if (!lead) return;
    setCfValues((prev) => ({ ...prev, [fieldId]: value }));
    await queries.setCustomFieldValue(lead.id, fieldId, value);
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        right: 0,
        bottom: 0,
        width: 400,
        background: 'var(--color-bg-surface)',
        borderLeft: '1px solid var(--color-border-subtle)',
        boxShadow: '-8px 0 24px rgba(0,0,0,0.3)',
        zIndex: 40,
        transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
        transition: 'transform 200ms ease-out',
        pointerEvents: isOpen ? 'auto' : 'none',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {lead && (
        <>
          {/* Panel header */}
          <div style={{
            padding: 20,
            borderBottom: '1px solid var(--color-border-subtle)',
            position: 'relative',
            flexShrink: 0,
          }}>
            <button
              onClick={clearSelection}
              style={{
                position: 'absolute',
                top: 12,
                right: 12,
                width: 32,
                height: 32,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'none',
                border: 'none',
                color: 'var(--color-text-tertiary)',
                cursor: 'pointer',
                borderRadius: 6,
                transition: 'color 100ms',
              }}
              onMouseEnter={(e) => e.currentTarget.style.color = 'var(--color-text-primary)'}
              onMouseLeave={(e) => e.currentTarget.style.color = 'var(--color-text-tertiary)'}
            >
              <X size={18} />
            </button>
            <div style={{
              fontSize: 18,
              fontWeight: 600,
              fontFamily: "'Geist Sans', sans-serif",
              color: 'var(--color-text-primary)',
              paddingRight: 36,
            }}>
              {lead.business_name}
            </div>
            {lead.location && (
              <div style={{
                fontSize: 12,
                color: 'var(--color-text-secondary)',
                marginTop: 2,
              }}>
                {lead.location}
              </div>
            )}
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <StatusBadge status={lead.status} />
              <PriorityBadge priority={lead.priority} />
            </div>
          </div>

          {/* Tab bar */}
          <div style={{
            display: 'flex',
            borderBottom: '1px solid var(--color-border-subtle)',
            flexShrink: 0,
          }}>
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '10px 20px',
                  fontSize: 13,
                  fontFamily: "'Geist Sans', sans-serif",
                  color: activeTab === tab.id ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
                  cursor: 'pointer',
                  background: 'none',
                  border: 'none',
                  borderBottom: activeTab === tab.id ? '2px solid var(--color-accent)' : '2px solid transparent',
                  marginBottom: -1,
                  transition: 'color 150ms ease-out, border-color 150ms ease-out',
                }}
                onMouseEnter={(e) => { if (activeTab !== tab.id) e.currentTarget.style.color = 'var(--color-text-primary)'; }}
                onMouseLeave={(e) => { if (activeTab !== tab.id) e.currentTarget.style.color = 'var(--color-text-secondary)'; }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div style={{ flex: 1, overflowY: 'auto', padding: 20 }}>
            {activeTab === 'details' && (
              <>
                {/* Contact section */}
                <Section label="Contact" action={
                  !editingContact ? (
                    <button
                      onClick={() => {
                        setContactForm({
                          business_name: lead.business_name || '',
                          contact_name: lead.contact_name || '',
                          email: lead.email || '',
                          phone: lead.phone || '',
                          website: lead.website || '',
                          location: lead.location || '',
                        });
                        setEditingContact(true);
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--color-text-tertiary)',
                        cursor: 'pointer',
                        padding: 2,
                        display: 'flex',
                        alignItems: 'center',
                        borderRadius: 4,
                        transition: 'color 100ms',
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.color = 'var(--color-accent)'}
                      onMouseLeave={(e) => e.currentTarget.style.color = 'var(--color-text-tertiary)'}
                      title="Edit contact info"
                    >
                      <Pencil size={12} />
                    </button>
                  ) : null
                }>
                  <SectionCard>
                    {editingContact ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <FieldRow label="Business Name">
                          <input
                            value={contactForm.business_name}
                            onChange={(e) => setContactForm(f => ({ ...f, business_name: e.target.value }))}
                            style={inputStyle}
                          />
                        </FieldRow>
                        <FieldRow label="Contact Name">
                          <input
                            value={contactForm.contact_name}
                            onChange={(e) => setContactForm(f => ({ ...f, contact_name: e.target.value }))}
                            style={inputStyle}
                          />
                        </FieldRow>
                        <FieldRow label="Email">
                          <input
                            type="email"
                            value={contactForm.email}
                            onChange={(e) => setContactForm(f => ({ ...f, email: e.target.value }))}
                            style={inputStyle}
                          />
                        </FieldRow>
                        <FieldRow label="Phone">
                          <input
                            value={contactForm.phone}
                            onChange={(e) => setContactForm(f => ({ ...f, phone: e.target.value }))}
                            style={inputStyle}
                          />
                        </FieldRow>
                        <FieldRow label="Website">
                          <input
                            value={contactForm.website}
                            onChange={(e) => setContactForm(f => ({ ...f, website: e.target.value }))}
                            style={inputStyle}
                          />
                        </FieldRow>
                        <FieldRow label="Location">
                          <input
                            value={contactForm.location}
                            onChange={(e) => setContactForm(f => ({ ...f, location: e.target.value }))}
                            style={inputStyle}
                          />
                        </FieldRow>
                        <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                          <button
                            onClick={async () => {
                              await handleFieldUpdate({
                                business_name: contactForm.business_name || lead.business_name,
                                contact_name: contactForm.contact_name || null,
                                email: contactForm.email || null,
                                phone: contactForm.phone || null,
                                website: contactForm.website || null,
                                location: contactForm.location || null,
                              });
                              setEditingContact(false);
                            }}
                            style={{
                              background: 'var(--color-accent)',
                              color: '#06090f',
                              border: 'none',
                              borderRadius: 8,
                              padding: '6px 14px',
                              fontSize: 12,
                              fontWeight: 600,
                              fontFamily: "'Geist Sans', sans-serif",
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 4,
                            }}
                          >
                            <Check size={13} /> Save
                          </button>
                          <button
                            onClick={() => setEditingContact(false)}
                            style={{
                              background: 'none',
                              color: 'var(--color-text-tertiary)',
                              border: '1px solid var(--color-border-subtle)',
                              borderRadius: 8,
                              padding: '6px 14px',
                              fontSize: 12,
                              fontFamily: "'Geist Sans', sans-serif",
                              cursor: 'pointer',
                            }}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <FieldRow label="Name">
                          <FieldValue>{lead.contact_name || '—'}</FieldValue>
                        </FieldRow>
                        <FieldRow label="Email">
                          {lead.email ? (
                            <FieldValue href={`mailto:${lead.email}`}>{lead.email}</FieldValue>
                          ) : (
                            <FieldValue>{'—'}</FieldValue>
                          )}
                        </FieldRow>
                        <FieldRow label="Phone">
                          <FieldValue>{lead.phone || '—'}</FieldValue>
                        </FieldRow>
                        <FieldRow label="Website">
                          {lead.website ? (
                            <FieldValue href={lead.website} external>{lead.website}</FieldValue>
                          ) : (
                            <FieldValue>{'—'}</FieldValue>
                          )}
                        </FieldRow>
                      </div>
                    )}
                  </SectionCard>
                </Section>

                {/* Custom Fields section */}
                {customFieldDefs.length > 0 && (
                <Section label="Custom Fields">
                  <SectionCard>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                      {customFieldDefs.map((def) => {
                        const val = cfValues[def.id] ?? '';
                        switch (def.field_type) {
                          case 'checkbox':
                            return (
                              <div key={def.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: 11, fontFamily: "'Geist Sans', sans-serif", color: 'var(--color-text-tertiary)' }}>
                                  {def.name}
                                </span>
                                <ToggleSwitch
                                  checked={val === '1' || val === 'true'}
                                  onChange={(v) => handleCustomFieldChange(def.id, v ? '1' : '0')}
                                />
                              </div>
                            );
                          case 'select': {
                            let options = [];
                            try { options = JSON.parse(def.options || '[]'); } catch {}
                            return (
                              <FieldRow key={def.id} label={def.name}>
                                <select
                                  value={val}
                                  onChange={(e) => handleCustomFieldChange(def.id, e.target.value || null)}
                                  style={selectStyle}
                                >
                                  <option value="">—</option>
                                  {options.map((o) => (
                                    <option key={o} value={o}>{o}</option>
                                  ))}
                                </select>
                              </FieldRow>
                            );
                          }
                          case 'number':
                            return (
                              <FieldRow key={def.id} label={def.name}>
                                <input
                                  type="number"
                                  value={val}
                                  onChange={(e) => setCfValues((prev) => ({ ...prev, [def.id]: e.target.value }))}
                                  onBlur={(e) => handleCustomFieldChange(def.id, e.target.value || null)}
                                  style={{ ...inputStyle, width: 120 }}
                                />
                              </FieldRow>
                            );
                          case 'textarea':
                            return (
                              <FieldRow key={def.id} label={def.name}>
                                <textarea
                                  rows={3}
                                  value={val}
                                  onChange={(e) => setCfValues((prev) => ({ ...prev, [def.id]: e.target.value }))}
                                  onBlur={(e) => handleCustomFieldChange(def.id, e.target.value || null)}
                                  placeholder={def.name + '...'}
                                  style={textareaStyle}
                                />
                              </FieldRow>
                            );
                          default: // text, url
                            return (
                              <FieldRow key={def.id} label={def.name}>
                                <input
                                  type={def.field_type === 'url' ? 'url' : 'text'}
                                  value={val}
                                  onChange={(e) => setCfValues((prev) => ({ ...prev, [def.id]: e.target.value }))}
                                  onBlur={(e) => handleCustomFieldChange(def.id, e.target.value || null)}
                                  placeholder={def.name + '...'}
                                  style={inputStyle}
                                />
                              </FieldRow>
                            );
                        }
                      })}
                    </div>
                  </SectionCard>
                </Section>
                )}

                {/* Status & Priority */}
                <Section label="Status & Priority">
                  <SectionCard>
                    <div style={{ display: 'flex', gap: 10 }}>
                      <div style={{ flex: 1 }}>
                        <FieldRow label="Status">
                          <select
                            value={lead.status}
                            onChange={(e) => handleFieldUpdate({ status: e.target.value })}
                            style={selectStyle}
                          >
                            {getStatuses().map((s) => (
                              <option key={s} value={s}>{getStatusLabels()[s]}</option>
                            ))}
                          </select>
                        </FieldRow>
                      </div>
                      <div style={{ flex: 1 }}>
                        <FieldRow label="Priority">
                          <select
                            value={lead.priority}
                            onChange={(e) => handleFieldUpdate({ priority: e.target.value })}
                            style={selectStyle}
                          >
                            {PRIORITIES.map((p) => (
                              <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>
                            ))}
                          </select>
                        </FieldRow>
                      </div>
                    </div>
                  </SectionCard>
                </Section>

                {/* Notes */}
                <Section label="Notes">
                  <SectionCard>
                    <textarea
                      rows={5}
                      value={noteValue}
                      onChange={(e) => setNoteValue(e.target.value)}
                      placeholder="Add notes about this lead..."
                      style={{ ...textareaStyle, width: '100%', boxSizing: 'border-box' }}
                    />
                  </SectionCard>
                </Section>

                {/* Danger zone */}
                <div style={{ marginTop: 24 }}>
                  <button
                    onClick={() => setConfirmOpen(true)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#f87171',
                      fontSize: 12,
                      fontWeight: 500,
                      fontFamily: "'Geist Sans', sans-serif",
                      cursor: 'pointer',
                      padding: 0,
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
                    onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
                  >
                    Delete Lead
                  </button>
                </div>
              </>
            )}

            {activeTab === 'activity' && (
              <OutreachTimeline
                leadId={leadId}
                events={events}
                onRefresh={refreshActivityData}
              />
            )}

            {activeTab === 'reminders' && (
              <ReminderSection
                leadId={leadId}
                reminders={reminders}
                onRefresh={refreshReminderData}
              />
            )}
          </div>
        </>
      )}

      {/* Confirm dialog for delete */}
      <ConfirmDialog
        isOpen={confirmOpen}
        title="Delete Lead"
        message={`Are you sure you want to delete ${lead?.business_name}? This will also delete all outreach events and reminders for this lead. This cannot be undone.`}
        confirmLabel="Delete"
        destructive
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
