import { create } from 'zustand';
import * as queries from '../db/queries';

export const useLeadStore = create((set, get) => ({
  // UI state
  currentView: 'leads',
  selectedLeadId: null,

  // Data
  leads: [],
  leadCounts: {},
  priorityCounts: {},
  stats: null,
  pipelineStages: [],
  customFieldDefs: [],
  followUps: {
    overdue: [],
    today: [],
    upcoming: [],
  },
  overdueCount: 0,

  // Filters
  filters: {
    status: 'all',
    priority: 'all',
    search: '',
  },

  // UI actions
  setView: (view) => {
    set({ currentView: view });
    if (view === 'followups') get().fetchFollowUps();
    if (view === 'stats') get().fetchStats();
  },
  selectLead: (id) => set({ selectedLeadId: id === get().selectedLeadId ? null : id }),
  clearSelection: () => set({ selectedLeadId: null }),

  // Filter actions
  updateFilters: (updates) => {
    set((s) => ({ filters: { ...s.filters, ...updates } }));
    get().fetchLeads();
  },
  clearFilters: () => {
    set({ filters: { status: 'all', priority: 'all', search: '' } });
    get().fetchLeads();
  },

  // Data actions
  fetchLeads: async () => {
    const leads = await queries.getLeadsWithActivity(get().filters);
    const leadCounts = await queries.getLeadCounts();
    const priorityCounts = await queries.getPriorityCounts();
    const overdueReminders = await queries.getReminders({ overdue: true });
    set({ leads, leadCounts, priorityCounts, overdueCount: overdueReminders.length });
  },

  createLead: async (data) => {
    const lead = await queries.createLead(data);
    await get().fetchLeads();
    return lead;
  },

  updateLead: async (id, data) => {
    const lead = await queries.updateLead(id, data);
    await get().fetchLeads();
    return lead;
  },

  deleteLead: async (id) => {
    await queries.deleteLead(id);
    if (get().selectedLeadId === id) set({ selectedLeadId: null });
    await get().fetchLeads();
  },

  bulkUpdateLeads: async (ids, data) => {
    await queries.bulkUpdateLeads(ids, data);
    await get().fetchLeads();
  },

  bulkDeleteLeads: async (ids) => {
    await queries.bulkDeleteLeads(ids);
    if (ids.includes(get().selectedLeadId)) set({ selectedLeadId: null });
    await get().fetchLeads();
  },

  fetchFollowUps: async () => {
    const overdue = await queries.getReminders({ overdue: true });
    const today = await queries.getReminders({ today: true });
    const upcoming = await queries.getReminders({ upcoming: true });
    set({ followUps: { overdue, today, upcoming } });
  },

  completeReminderAndRefresh: async (id) => {
    await queries.completeReminder(id);
    await get().fetchFollowUps();
    await get().fetchLeads();
  },

  fetchStats: async () => {
    const stats = await queries.getStats();
    set({ stats });
  },

  fetchPipelineStages: async () => {
    const stages = await queries.getPipelineStages();
    set({ pipelineStages: stages });
  },

  fetchCustomFieldDefs: async () => {
    const defs = await queries.getCustomFieldDefinitions();
    set({ customFieldDefs: defs });
  },

  initConfig: async () => {
    await get().fetchPipelineStages();
    await get().fetchCustomFieldDefs();
  },
}));
