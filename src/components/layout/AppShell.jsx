import { useEffect, useState, useRef } from 'react';
import { getCurrentWindow } from '@tauri-apps/api/window';

const isMac = navigator.platform.toUpperCase().includes('MAC');
import { useLeadStore } from '../../stores/leadStore';
import Sidebar from './Sidebar';
import PageHeader from './PageHeader';
import ContentModule from './ContentModule';
import LeadTable from '../leads/LeadTable';
import LeadDetail from '../leads/LeadDetail';
import FollowUps from '../followups/FollowUps';
import Stats from '../stats/Stats';
import Settings from '../settings/Settings';
import AddLeadModal from '../leads/AddLeadModal';

export default function AppShell() {
  const currentView = useLeadStore((s) => s.currentView);
  const selectedLeadId = useLeadStore((s) => s.selectedLeadId);
  const clearSelection = useLeadStore((s) => s.clearSelection);
  const followUps = useLeadStore((s) => s.followUps);
  const [showAddModal, setShowAddModal] = useState(false);
  const searchInputRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (showAddModal) {
          setShowAddModal(false);
        } else if (selectedLeadId) {
          clearSelection();
        }
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key === 'n') {
        e.preventDefault();
        setShowAddModal(true);
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key === 'f') {
        e.preventDefault();
        if (currentView === 'leads' && searchInputRef.current) {
          searchInputRef.current.focus();
        }
        return;
      }

      if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) {
        e.preventDefault();
        if (currentView === 'leads' && searchInputRef.current) {
          searchInputRef.current.focus();
        }
        return;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showAddModal, selectedLeadId, currentView, clearSelection]);

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', position: 'relative' }}>
      {/* Window drag region (macOS overlay title bar) */}
      {isMac && (
        <div
          onMouseDown={() => getCurrentWindow().startDragging()}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 28,
            zIndex: 50,
          }}
        />
      )}

      {/* Column 1: Sidebar */}
      <Sidebar />

      {/* Column 2: Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden" style={{ padding: 24, paddingTop: isMac ? 36 : 24 }}>
        {currentView === 'leads' && (
          <>
            <PageHeader
              title="Leads"
              subtitle="Track and manage your outreach pipeline"
              actions={
                <button
                  onClick={() => setShowAddModal(true)}
                  className="cursor-pointer border-0 font-semibold"
                  style={{
                    background: 'var(--color-accent)',
                    color: '#06090f',
                    fontSize: 13,
                    fontFamily: "'Geist Sans', sans-serif",
                    fontWeight: 600,
                    padding: '8px 16px',
                    borderRadius: 8,
                    transition: 'background 150ms',
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'var(--color-accent-hover)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'var(--color-accent)'}
                >
                  + Add Lead
                </button>
              }
            />
            <ContentModule>
              <LeadTable searchInputRef={searchInputRef} />
            </ContentModule>
          </>
        )}

        {currentView === 'followups' && (
          <>
            <PageHeader
              title="Follow-ups"
              subtitle={`${followUps.overdue.length + followUps.today.length + followUps.upcoming.length} pending reminders`}
            />
            <ContentModule>
              <FollowUps />
            </ContentModule>
          </>
        )}

        {currentView === 'stats' && (
          <>
            <PageHeader title="Stats" subtitle="Pipeline analytics" />
            <ContentModule>
              <Stats />
            </ContentModule>
          </>
        )}

        {currentView === 'settings' && (
          <>
            <PageHeader title="Settings" subtitle="Configure your pipeline and custom fields" />
            <ContentModule>
              <Settings />
            </ContentModule>
          </>
        )}
      </main>

      {/* Column 3: Detail Panel — fixed overlay, does NOT push content */}
      <LeadDetail leadId={selectedLeadId} isOpen={selectedLeadId !== null} />

      {/* Add Lead Modal */}
      <AddLeadModal isOpen={showAddModal} onClose={() => setShowAddModal(false)} />
    </div>
  );
}
