import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, ClipboardList, RefreshCw } from 'lucide-react';
import { getMyRequests } from '../../api/emergency';
import { parseApiError } from '../../api/errors';
import { formatDateTime, formatRelativeAge } from '../../utils/format';
import {
  getEmergencyStatusMeta,
  getEmergencyTypeLabel,
  getSeverityMeta,
} from '../../utils/status';
import { Badge, Button, EmptyState, Skeleton } from '../../components/ui';
import { SosFlow } from '../../components/sos/SosFlow';
import styles from './Dashboard.module.css';

const ACTIVE_STATUSES = new Set(['open', 'accepted', 'responding']);

export function NeedHelpPanel() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const fetchRequests = useCallback(async () => {
    const data = await getMyRequests({ limit: 20 });
    return Array.isArray(data) ? data : [];
  }, []);

  const handleRetry = useCallback(async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      const list = await fetchRequests();
      setRequests(list);
    } catch (error) {
      const parsed = parseApiError(error, 'Could not load your emergency requests.');
      setErrorMessage(parsed.message);
    } finally {
      setLoading(false);
    }
  }, [fetchRequests]);

  useEffect(() => {
    let active = true;
    fetchRequests()
      .then((list) => {
        if (active) {
          setRequests(list);
          setErrorMessage('');
        }
      })
      .catch((error) => {
        if (active) {
          const parsed = parseApiError(error, 'Could not load your emergency requests.');
          setErrorMessage(parsed.message);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [fetchRequests]);

  const activeRequests = requests.filter((item) => ACTIVE_STATUSES.has(item.status));
  const resolvedCount = requests.filter((item) => item.status === 'resolved').length;
  const primaryActive = activeRequests[0] || null;
  const recentRequests = requests.slice(0, 5);

  useEffect(() => {
    if (activeRequests.length === 0) return undefined;
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchRequests()
          .then((list) => setRequests(list))
          .catch(() => {});
      }
    }, 10000);
    return () => window.clearInterval(intervalId);
  }, [activeRequests.length, fetchRequests]);

  return (
    <div className={styles.panelStack}>
      <section className={`${styles.actionBanner} ${styles.actionBannerEmergency}`} aria-label="Report an emergency">
        <div className={styles.bannerCopy}>
          <h2 className={styles.bannerTitle}>Need urgent community assistance?</h2>
          <p className={styles.bannerText}>
            Share your location and emergency type so an approved nearby responder can accept and head toward you. In a life-threatening emergency, call <strong>112</strong> first.
          </p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
          <Button as={Link} to="/emergency/new" variant="emergency" size="lg">
            <AlertTriangle size={17} aria-hidden="true" style={{ display: 'inline', verticalAlign: 'text-bottom', marginInlineEnd: '0.4rem' }} />
            Report an emergency
          </Button>
          {import.meta.env.VITE_SOS_ENABLED === 'true' ? <SosFlow /> : null}
        </div>
      </section>

      <section className={styles.statsGrid} aria-label="Your request summary">
        <div className={styles.statCard}>
          <span className={styles.statLabel}>Active requests</span>
          {loading ? (
            <Skeleton height="2rem" width="3.5rem" />
          ) : (
            <span className={styles.statValue}>{activeRequests.length}</span>
          )}
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>Resolved</span>
          {loading ? (
            <Skeleton height="2rem" width="3.5rem" />
          ) : (
            <span className={styles.statValue}>{resolvedCount}</span>
          )}
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>Total reported</span>
          {loading ? (
            <Skeleton height="2rem" width="3.5rem" />
          ) : (
            <span className={styles.statValue}>{requests.length}</span>
          )}
        </div>
      </section>

      {errorMessage ? (
        <div className={styles.errorBox} role="alert">
          <span>{errorMessage}</span>
          <Button variant="secondary" size="sm" onClick={handleRetry}>
            <RefreshCw size={14} aria-hidden="true" style={{ display: 'inline', verticalAlign: 'text-bottom', marginInlineEnd: '0.35rem' }} />
            Retry
          </Button>
        </div>
      ) : null}

      {primaryActive ? (
        <section className={styles.sectionBlock} aria-labelledby="active-request-heading">
          <div className={styles.sectionHeader}>
            <h2 id="active-request-heading" className={styles.sectionTitle}>
              Active request
            </h2>
            {activeRequests.length > 1 ? (
              <span className={styles.timestamp}>
                +{activeRequests.length - 1} other active
              </span>
            ) : null}
          </div>

          {(() => {
            const statusMeta = getEmergencyStatusMeta(primaryActive.status);
            const severityMeta = getSeverityMeta(primaryActive.severity);
            return (
              <article className={styles.activeCard}>
                <div className={styles.activeTop}>
                  <div>
                    <h3 className={styles.rowTitle} style={{ fontSize: 'var(--text-base)' }}>
                      {getEmergencyTypeLabel(primaryActive.type)} emergency
                    </h3>
                    <p className={styles.timestamp}>
                      Reported {formatRelativeAge(primaryActive.createdAt)} · {formatDateTime(primaryActive.createdAt)}
                    </p>
                  </div>
                  <div className={styles.badgeRow}>
                    <Badge variant={severityMeta.variant}>{severityMeta.label} severity</Badge>
                    <Badge variant={statusMeta.variant} dot>
                      {statusMeta.label}
                    </Badge>
                  </div>
                </div>

                <p className={styles.itemDesc}>
                  {primaryActive.description || statusMeta.description}
                </p>

                <div className={styles.activeFooter}>
                  <span className={styles.timestamp}>{statusMeta.description}</span>
                  <Button as={Link} to={`/emergency/${primaryActive._id}`} variant="primary" size="sm">
                    Open tracker <ArrowRight size={14} aria-hidden="true" style={{ display: 'inline', verticalAlign: 'text-bottom', marginInlineStart: '0.25rem' }} />
                  </Button>
                </div>
              </article>
            );
          })()}
        </section>
      ) : null}

      <section className={styles.sectionBlock} aria-labelledby="recent-requests-heading">
        <div className={styles.sectionHeader}>
          <h2 id="recent-requests-heading" className={styles.sectionTitle}>
            Recent requests
          </h2>
          {requests.length > 0 ? (
            <Link to="/my-requests" className={styles.sectionLink}>
              View all <ArrowRight size={14} aria-hidden="true" />
            </Link>
          ) : null}
        </div>

        {loading ? (
          <div className={styles.list}>
            {[1, 2, 3].map((row) => (
              <div key={row} className={styles.listRow}>
                <Skeleton height="1.25rem" width="12rem" />
                <Skeleton height="1.75rem" width="6rem" />
              </div>
            ))}
          </div>
        ) : recentRequests.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No emergency requests yet"
            description="When you report an emergency, it will appear here with live responder matching and status updates."
            action={
              <Button as={Link} to="/emergency/new" variant="emergency" size="sm">
                Report an emergency
              </Button>
            }
          />
        ) : (
          <ul className={styles.list}>
            {recentRequests.map((item) => {
              const statusMeta = getEmergencyStatusMeta(item.status);
              const severityMeta = getSeverityMeta(item.severity);
              return (
                <li key={item._id} className={styles.listRow}>
                  <div className={styles.rowMain}>
                    <span className={styles.rowTitle}>{getEmergencyTypeLabel(item.type)}</span>
                    <div className={styles.rowMeta}>
                      <span>{formatDateTime(item.createdAt)}</span>
                      <span>·</span>
                      <span>{severityMeta.label} severity</span>
                    </div>
                  </div>
                  <div className={styles.rowActions}>
                    <Badge variant={statusMeta.variant} dot>
                      {statusMeta.label}
                    </Badge>
                    <Button as={Link} to={`/emergency/${item._id}`} variant="secondary" size="sm">
                      Tracker
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
