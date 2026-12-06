import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { getAdminEmergencies } from '../../api/admin';
import { parseApiError } from '../../api/errors';
import { formatDateTime } from '../../utils/format';
import { getEmergencyStatusMeta, getEmergencyTypeLabel, getSeverityMeta } from '../../utils/status';
import { AppShell } from '../../components/layout/AppShell';
import { Badge, Button, Select, Skeleton } from '../../components/ui';
import styles from './Admin.module.css';

const PAGE_SIZE = 20;

export function AdminEmergencies() {
  const [emergencies, setEmergencies] = useState([]);
  const [status, setStatus] = useState('');
  const [skip, setSkip] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const load = useCallback(async (nextSkip = 0, append = false) => {
    if (append) setLoadingMore(true);
    else setLoading(true);
    setErrorMessage('');
    try {
      const params = { skip: nextSkip, limit: PAGE_SIZE };
      if (status) params.status = status;
      const data = await getAdminEmergencies(params);
      setEmergencies((current) => (append ? [...current, ...data] : data));
      setSkip(nextSkip);
    } catch (error) {
      setErrorMessage(parseApiError(error, 'Could not load emergencies.').message);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [status]);

  useEffect(() => {
    document.title = 'Emergencies | NearAid';
    const timeoutId = window.setTimeout(() => load(), 0);
    return () => window.clearTimeout(timeoutId);
  }, [load]);

  return (
    <AppShell title="Emergencies">
      <div className={styles.page}>
        <header className={styles.header}>
          <div>
            <h1 className={styles.title}>Emergencies</h1>
            <p className={styles.subtitle}>Monitor platform-wide requests and assignments.</p>
          </div>
          <Button variant="secondary" onClick={() => load()}>
            <RefreshCw size={16} aria-hidden="true" /> Refresh
          </Button>
        </header>

        {errorMessage ? (
          <div className={styles.errorBox} role="alert">
            <AlertCircle size={18} aria-hidden="true" /><span>{errorMessage}</span>
          </div>
        ) : null}

        <div className={styles.toolbar}>
          <Select
            label="Status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            options={[
              { value: '', label: 'All statuses' },
              { value: 'open', label: 'Open' },
              { value: 'accepted', label: 'Accepted' },
              { value: 'responding', label: 'Responding' },
              { value: 'resolved', label: 'Resolved' },
              { value: 'cancelled', label: 'Cancelled' },
            ]}
          />
        </div>

        {loading ? (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <tbody>
                {[1, 2, 3].map((item) => (
                  <tr key={item}>
                    <td><Skeleton height="1.25rem" width="10rem" /></td>
                    <td><Skeleton height="1.25rem" width="8rem" /></td>
                    <td><Skeleton height="2rem" width="6rem" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Request</th>
                  <th>Requester</th>
                  <th>Responder</th>
                  <th>Severity</th>
                  <th>Status</th>
                  <th>Reported</th>
                </tr>
              </thead>
              <tbody>
                {emergencies.map((item) => {
                  const statusMeta = getEmergencyStatusMeta(item.status);
                  const severityMeta = getSeverityMeta(item.severity);
                  const requester = typeof item.requester === 'object' ? item.requester : null;
                  const responder = typeof item.responder === 'object' ? item.responder : null;
                  return (
                    <tr key={item._id}>
                      <td><strong>{getEmergencyTypeLabel(item.type)}</strong></td>
                      <td>{requester?.name || '—'}<div className={styles.itemMeta}>{requester?.email || ''}</div></td>
                      <td>{responder?.name || 'Not assigned'}<div className={styles.itemMeta}>{responder?.email || ''}</div></td>
                      <td><Badge variant={severityMeta.variant}>{severityMeta.label}</Badge></td>
                      <td><Badge variant={statusMeta.variant} dot>{statusMeta.label}</Badge></td>
                      <td>{formatDateTime(item.createdAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {emergencies.length === 0 ? (
              <div className={styles.panel}>No emergencies match this status.</div>
            ) : null}
          </div>
        )}

        {emergencies.length >= PAGE_SIZE ? (
          <div className={styles.loadMore}>
            <Button variant="secondary" onClick={() => load(skip + PAGE_SIZE, true)} loading={loadingMore}>
              Load more
            </Button>
          </div>
        ) : null}
      </div>
    </AppShell>
  );
}
