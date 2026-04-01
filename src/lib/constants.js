import { useLeadStore } from '../stores/leadStore';

// ---------------------------------------------------------------------------
// Dynamic pipeline helpers — read from the store's pipelineStages
// ---------------------------------------------------------------------------

/** Return the array of pipeline stage objects from the store */
export function getPipelineStages() {
  return useLeadStore.getState().pipelineStages;
}

/** Derive STATUSES (key strings in sort_order) from pipelineStages */
export function getStatuses() {
  return getPipelineStages().map((s) => s.key);
}

/** Derive STATUS_LABELS map { key: label } from pipelineStages */
export function getStatusLabels() {
  return Object.fromEntries(getPipelineStages().map((s) => [s.key, s.label]));
}

/** Derive STATUS_COLORS map { key: { color, bg } } from pipelineStages */
export function getStatusColors() {
  return Object.fromEntries(
    getPipelineStages().map((s) => [s.key, { color: s.color, bg: s.bg }]),
  );
}

// ---------------------------------------------------------------------------
// Priorities (not yet configurable)
// ---------------------------------------------------------------------------

export const PRIORITIES = ['high', 'medium', 'low'];

export const PRIORITY_LABELS = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

export const PRIORITY_COLORS = {
  high:   { dot: '#e11d48', text: '#fb7185' },
  medium: { dot: '#d97706', text: '#fbbf24' },
  low:    { dot: '#14b8a6', text: '#5eead4' },
};

// ---------------------------------------------------------------------------
// Event types (not yet configurable)
// ---------------------------------------------------------------------------

export const EVENT_TYPES = [
  'email_sent',
  'follow_up',
  'phone_call',
  'response_received',
  'meeting',
  'note',
];

export const EVENT_TYPE_LABELS = {
  email_sent: 'Email Sent',
  follow_up: 'Follow Up',
  phone_call: 'Phone Call',
  response_received: 'Response Received',
  meeting: 'Meeting',
  note: 'Note',
};
