import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { getMyResponses } from '../../api/emergency';
import { parseApiError } from '../../api/errors';
import { formatDateTime } from '../../utils/format';
import { getEmergencyStatusMeta, getEmergencyTypeLabel, getSeverityMeta } from '../../utils/status';
import { AppShell } from '../../components/layout/AppShell';
import { Badge, Button, EmptyState, Skeleton } from '../../components/ui';
import styles from './Responder.module.css';

const PAGE_SIZE = 20;

export function MyResponses() {
  const [responses, setResponses] = useState([]);
  const [skip, setSkip] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const load = useCallback(async (nextSkip = 0, append = false) => {
    if (append) setLoadingMore(true);
    else setLoading(true);
    setErrorMessage('');
    try {
      const data = await getMyResponses({ skip: nextSkip, limit: PAGE_SIZE });
      setResponses((current) => (append ? [...current, ...data] : data));
      setSkip(nextSkip);
    } catch (error) {
      setErrorMessage(parseApiError(error, 'Could not load your responder history.').message);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    document.title = 'My responses | NearAid';
    const timeoutId = window.setTimeout(() => load(), 0);
    return () => window.clearTimeout(timeoutId);
  }, [load]);

  return (
    <AppShell title="My responses">
      <div className={styles.page}>
        <header>
          <h1 className={styles.title}>My responses</h1>
          <p className={styles.subtitle}>Emergency requests you accepted and how they progressed.</p>
        </header>

        {errorMessage ? (
          <div className={styles.errorBox} role="alert">{errorMessage}</div>
        ) : null}

        {loading ? (
          <div className={styles.skeletonList}>
            {[1, 2, 3].map((item) => (
              <div className={styles.card} key={item}>
                <Skeleton height="1.25rem" width="45%" />
                <Skeleton height="2.75rem" />
              </div>
            ))}
          </div>
        ) : responses.length === 0 ? (
          <EmptyState
            icon={ShieldCheck}
            title="No responses yet"
            description="Nearby emergencies you accept will appear in this history."
            action={<Button as={Link} to="/nearby" variant="primary">Find nearby requests</Button>}
          />
        ) : (
          <div className={styles.list}>
            {responses.map((item) => {
              const statusMeta = getEmergencyStatusMeta(item.status);
              const severityMeta = getSeverityMeta(item.severity);
              return (
                <article className={styles.card} key={item._id}>
                  <div className={styles.cardTop}>
                    <div>
                      <h2 className={styles.cardTitle}>{getEmergencyTypeLabel(item.type)} emergency</h2>
                      <div className={styles.itemMeta}>
                        <span>{formatDateTime(item.acceptedAt || item.createdAt)}</span>
                        <span>{severityMeta.label} severity</span>
                      </div>
                    </div>
                    <Badge variant={statusMeta.variant} dot>{statusMeta.label}</Badge>
                  </div>
                  {item.description ? <p className={styles.description}>{item.description}</p> : null}
                  <div className={styles.cardFooter}>
                    <span className={styles.locationText}>{statusMeta.description}</span>
                    <Button as={Link} to={`/emergency/${item._id}`} variant="secondary" size="sm">
                      Open tracker
                    </Button>
                  </div>
                </article>
              );
            })}
            {responses.length >= PAGE_SIZE ? (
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
