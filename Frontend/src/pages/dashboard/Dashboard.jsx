import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { HeartHandshake, LifeBuoy } from 'lucide-react';
import { useAuth } from '../../context/useAuth';
import { AppShell } from '../../components/layout/AppShell';
import { Tabs } from '../../components/ui';
import { NeedHelpPanel } from './NeedHelpPanel';
import { WantToHelpPanel } from './WantToHelpPanel';
import styles from './Dashboard.module.css';

const DASHBOARD_TABS = [
  {
    id: 'need-help',
    label: 'I need help',
    icon: LifeBuoy,
    tabId: 'tab-need-help',
    panelId: 'panel-need-help',
  },
  {
    id: 'want-help',
    label: 'I want to help',
    icon: HeartHandshake,
    tabId: 'tab-want-help',
    panelId: 'panel-want-help',
  },
];

export function Dashboard() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('mode') === 'help' ? 'want-help' : 'need-help';

  useEffect(() => {
    document.title = activeTab === 'want-help' ? 'Responder mode | NearAid' : 'Dashboard | NearAid';
  }, [activeTab]);

  function handleTabChange(nextId) {
    if (nextId === 'want-help') {
      setSearchParams({ mode: 'help' });
    } else {
      setSearchParams({});
    }
  }

  const firstName = user?.name?.trim().split(/\s+/)[0] || 'there';

  return (
    <AppShell title={activeTab === 'want-help' ? 'Responder mode' : 'Dashboard'}>
      <div className={styles.page}>
        <div className={styles.headerRow}>
          <div className={styles.headingGroup}>
            <h1 className={styles.title}>Hello, {firstName}</h1>
            <p className={styles.subtitle}>
              Switch between asking for urgent help and stepping in as a community responder.
            </p>
          </div>

          <Tabs
            tabs={DASHBOARD_TABS}
            activeId={activeTab}
            onChange={handleTabChange}
            ariaLabel="Dashboard mode"
          />
        </div>

        <div
          id={activeTab === 'need-help' ? 'panel-need-help' : 'panel-want-help'}
          role="tabpanel"
          aria-labelledby={activeTab === 'need-help' ? 'tab-need-help' : 'tab-want-help'}
        >
          {activeTab === 'need-help' ? <NeedHelpPanel /> : <WantToHelpPanel />}
        </div>
      </div>
    </AppShell>
  );
}
