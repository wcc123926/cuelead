import { useEffect, useState } from 'react';
import { useLeadStore } from './stores/leadStore';
import { getDb } from './db/adapter';
import { getSetting } from './db/queries';
import AppShell from './components/layout/AppShell';
import OnboardingModal from './components/onboarding/OnboardingModal';
import { ToastProvider } from './components/shared/Toast';

function App() {
  const [ready, setReady] = useState(false);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [error, setError] = useState(null);
  const fetchLeads = useLeadStore((s) => s.fetchLeads);
  const initConfig = useLeadStore((s) => s.initConfig);

  useEffect(() => {
    async function init() {
      try {
        await getDb();
        await initConfig();

        // Apply saved theme
        const savedTheme = await getSetting('theme');
        if (savedTheme) {
          document.documentElement.setAttribute('data-theme', savedTheme);
        }

        const onboarded = await getSetting('onboarding_complete');
        if (!onboarded) {
          setNeedsOnboarding(true);
          setReady(true);
          return;
        }

        await fetchLeads();
        setReady(true);
      } catch (e) {
        console.error('Failed to initialize database:', e);
        setError(e.message || String(e));
      }
    }
    init();
  }, []);

  if (!ready) {
    return (
      <div style={{
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#121a30',
        color: error ? '#ef4444' : '#4a5568',
        fontFamily: 'Geist Sans, sans-serif',
        fontSize: 13,
        flexDirection: 'column',
        gap: 8,
      }}>
        {error ? <div>Error: {error}</div> : 'Loading...'}
      </div>
    );
  }

  if (needsOnboarding) {
    return (
      <OnboardingModal onComplete={async () => {
        setNeedsOnboarding(false);
        await fetchLeads();
      }} />
    );
  }

  return (
    <ToastProvider>
      <AppShell />
    </ToastProvider>
  );
}

export default App;
