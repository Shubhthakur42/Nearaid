import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, RefreshCw } from 'lucide-react';
import { getMyRequests } from '../../api/emergency';
import { parseApiError } from '../../api/errors';
import { formatDateTime } from '../../utils/format';
import { getEmergencyStatusMeta, getEmergencyTypeLabel, getSeverityMeta } from '../../utils/status';
import { AppShell } from '../../components/layout/AppShell';
import { Badge, Button, EmptyState, Select, Skeleton } from '../../components/ui';
import styles from './RequestFlow.module.css';

const PAGE_SIZE = 20;

export function MyRequests() {
  const [requests, setRequests] = useState([]);
  const [status, setStatus] = useState('all');
  const [skip, setSkip] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const load = useCallback(async (nextSkip = 0, append = false) => {
    if (append) setLoadingMore(true);
    else setLoading(true);
    setErrorMessage('');
    try {
      const data = await getMyRequests({ skip: nextSkip, limit: PAGE_SIZE });
      setRequests((current) => (append ? [...current, ...data] : data));
      setSkip(nextSkip);
    } catch (error) {
      setErrorMessage(parseApiError(error, 'Could not load your emergency requests.').message);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    document.title = 'My requests | NearAid';
    const timeoutId = window.setTimeout(() => {
      load();
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [load]);

  const visible = status === 'all' ? requests : requests.filter((item) => item.status === status);

  return (
    <AppShell title="My requests">
      <div className={styles.page} style={{ maxInlineSize: 'var(--container-max)' }}>
        <header className={styles.toolbar}>
          <div>
            <h1 className={styles.title}>My requests</h1>
            <p className={styles.subtitle}>Review emergency history and open a live tracker.</p>
          </div>
          <Select
            label="Filter by status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            options={[
              { value: 'all', label: 'All statuses' },
              { value: 'open', label: 'Open' },
              { value: 'accepted', label: 'Accepted' },
              { value: 'responding', label: 'Responding' },
              { value: 'resolved', label: 'Resolved' },
              { value: 'cancelled', label: 'Cancelled' },
            ]}
          />
        </header>

        {errorMessage ? (
          <div className={styles.errorBox} role="alert">
            <span>{errorMessage}</span>
            <Button variant="secondary" size="sm" onClick={() => load()}>
              <RefreshCw size={14} aria-hidden="true" /> Retry
            </Button>
          </div>
        ) : null}

        {loading ? (
          <div className={styles.skeletonList}>
            {[1, 2, 3].map((item) => (
              <div className={styles.listItem} key={item}>
                <Skeleton height="1.25rem" width="60%" />
                <Skeleton height="2rem" width="7rem" />
              </div>
            ))}
          </div>
        ) : visible.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title={status === 'all' ? 'No emergency requests yet' : `No ${status} requests`}
            description="Report an emergency to create your first tracked request."
            action={<Button as={Link} to="/emergency/new" variant="emergency">Report an emergency</Button>}
          />
        ) : (
          <div className={styles.list}>
            {visible.map((item) => {
              const statusMeta = getEmergencyStatusMeta(item.status);
              const severityMeta = getSeverityMeta(item.severity);
              return (
                <article className={styles.listItem} key={item._id}>
                  <div>
                    <h2 className={styles.itemTitle}>{getEmergencyTypeLabel(item.type)} emergency</h2>
                    <div className={styles.itemMeta}>
                      <span>{formatDateTime(item.createdAt)}</span>
                      <span>{severityMeta.label} severity</span>
                    </div>
                  </div>
                  <div className={styles.itemActions}>
                    <Badge variant={statusMeta.variant} dot>{statusMeta.label}</Badge>
                    <Button as={Link} to={`/emergency/${item._id}`} variant="secondary" size="sm">
                      Open tracker
                    </Button>
                  </div>
                </article>
              );
            })}
            {requests.length >= PAGE_SIZE && status === 'all' ? (
              <div className={styles.loadMore}>
                <Button variant="secondary" onClick={() => load(skip + PAGE_SIZE, true)} loading={loadingMore}>
                  Load more
                </Button>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </AppShell>
  );
}
