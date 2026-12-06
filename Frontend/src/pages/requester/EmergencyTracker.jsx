import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  CircleDot,
  Copy,
  Phone,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  acceptEmergency,
  cancelEmergency,
  getEmergencyById,
  markResponding,
  markResolved,
} from '../../api/emergency';
import { parseApiError } from '../../api/errors';
import { useAuth } from '../../context/useAuth';
import { useToast } from '../../context/useToast';
import { formatDateTime, formatRelativeAge } from '../../utils/format';
import {
  getEmergencyStatusMeta,
  getEmergencyTypeLabel,
  getSeverityMeta,
} from '../../utils/status';
import { AppShell } from '../../components/layout/AppShell';
import { Badge, Button, ConfirmDialog, Skeleton } from '../../components/ui';
import styles from './RequestFlow.module.css';

function toId(value) {
  if (!value) return '';
  return typeof value === 'object' ? String(value._id || '') : String(value);
}

export function EmergencyTracker() {
  const { id } = useParams();
  const { user, refreshUser } = useAuth();
  const toast = useToast();
  const [emergency, setEmergency] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [actionLoading, setActionLoading] = useState('');
  const [cancelOpen, setCancelOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await getEmergencyById(id);
      setEmergency(data);
      setErrorMessage('');
      return data;
    } catch (error) {
      const parsed = parseApiError(error, 'Could not load this emergency request.');
      setErrorMessage(parsed.message);
      if (parsed.statusCode === 403) {
        setEmergency(null);
      }
      throw error;
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    document.title = 'Emergency tracker | NearAid';
    const timeoutId = window.setTimeout(() => {
      load().catch(() => {});
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [load]);

  useEffect(() => {
    if (!emergency || ['resolved', 'cancelled'].includes(emergency.status)) return undefined;
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        load().catch(() => {});
      }
    }, 7000);
    return () => window.clearInterval(intervalId);
  }, [emergency, load]);

  async function runAction(actionName, action) {
    setActionLoading(actionName);
    setErrorMessage('');
    try {
      const updated = await action();
      setEmergency(updated);
      toast.success(
        actionName === 'accept'
          ? 'Request accepted.'
          : actionName === 'responding'
            ? 'You are now marked as responding.'
            : actionName === 'resolve'
              ? 'Emergency marked as resolved.'
              : 'Emergency request cancelled.'
      );
      if (actionName === 'accept') await refreshUser({ skipRedirect: true }).catch(() => {});
    } catch (error) {
      const parsed = parseApiError(error, 'The action could not be completed.');
      if (parsed.statusCode === 409) {
        setErrorMessage('Someone else accepted this request just now. Refreshing the latest status.');
        await load().catch(() => {});
      } else if (parsed.statusCode === 403) {
        setErrorMessage(parsed.message);
      } else {
        setErrorMessage(parsed.message);
      }
    } finally {
      setActionLoading('');
      setCancelOpen(false);
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success('Request link copied.');
    } catch {
      toast.error('Could not copy the request link.');
    }
  }

  if (loading) {
    return (
      <AppShell title="Emergency tracker">
        <div className={styles.trackerGrid}>
          <div className={styles.card}>
            <Skeleton height="2rem" width="55%" />
            <Skeleton height="1rem" width="75%" />
            <Skeleton height="12rem" />
          </div>
          <div className={styles.card}>
            <Skeleton height="1.5rem" width="50%" />
            <Skeleton height="8rem" />
          </div>
        </div>
      </AppShell>
    );
  }

  if (!emergency) {
    return (
      <AppShell title="Emergency tracker">
        <div className={styles.card}>
          <div className={styles.errorBox} role="alert">
            <AlertCircle size={18} aria-hidden="true" />
            <span>{errorMessage || 'This emergency request is unavailable.'}</span>
          </div>
          <Button variant="secondary" onClick={load} loading={loading}>
            <RefreshCw size={16} aria-hidden="true" /> Try again
          </Button>
        </div>
      </AppShell>
    );
  }

  const requesterId = toId(emergency.requester);
  const responderId = toId(emergency.responder);
  const viewerId = toId(user);
  const isRequester = requesterId === viewerId;
  const isAssignedResponder = responderId === viewerId;
  const canAccept =
    emergency.status === 'open' &&
    user?.role === 'user' &&
    user?.responderStatus === 'approved' &&
    !isRequester;
  const statusMeta = getEmergencyStatusMeta(emergency.status);
  const severityMeta = getSeverityMeta(emergency.severity);
  const responder = typeof emergency.responder === 'object' ? emergency.responder : null;

  const relativeAge = formatRelativeAge(emergency.createdAt);
  const openForAWhile =
    emergency.status === 'open' &&
    Boolean(relativeAge) &&
    relativeAge !== 'Just now';

  const timeline = [
    { key: 'createdAt', label: 'Request reported', time: emergency.createdAt, icon: CircleDot },
    { key: 'acceptedAt', label: 'Responder accepted', time: emergency.acceptedAt, icon: ShieldCheck },
    { key: 'respondingAt', label: 'Responder on the way', time: emergency.respondingAt, icon: RefreshCw },
    { key: 'resolvedAt', label: 'Request resolved', time: emergency.resolvedAt, icon: Check },
  ];

  return (
    <AppShell title="Emergency tracker">
      <div className={styles.trackerGrid}>
        <div className={styles.card}>
          <div className={styles.header}>
            <div>
              <h1 className={styles.title}>{getEmergencyTypeLabel(emergency.type)} emergency</h1>
              <p className={styles.subtitle}>
                Reported {formatRelativeAge(emergency.createdAt)} · {formatDateTime(emergency.createdAt)}
              </p>
            </div>
            <div className={styles.itemActions}>
              <Badge variant={severityMeta.variant}>{severityMeta.label} severity</Badge>
              <Badge variant={statusMeta.variant} dot>{statusMeta.label}</Badge>
            </div>
          </div>

          {openForAWhile ? (
            <div className={styles.notice} role="status">
              <AlertCircle size={18} aria-hidden="true" />
              <span>
                This request has been open for a few minutes. For immediate danger or a medical emergency,
                call 112 now rather than waiting for an online responder.
              </span>
            </div>
          ) : null}

          {errorMessage ? (
            <div className={styles.errorBox} role="alert">
              <AlertCircle size={18} aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          ) : null}

          {emergency.description ? (
            <p style={{ color: 'var(--text-secondary)' }}>{emergency.description}</p>
          ) : null}

          <div className={styles.timeline} aria-label="Emergency status timeline">
            {timeline.map((step) => {
              const complete = Boolean(step.time);
              const Icon = step.icon;
              return (
                <div className={styles.timelineItem} key={step.key}>
                  <span className={`${styles.timelineDot} ${complete ? styles.timelineDotComplete : ''}`}>
                    {complete ? <Check size={16} aria-hidden="true" /> : <Icon size={16} aria-hidden="true" />}
                  </span>
                  <div className={styles.timelineCopy}>
                    <span className={styles.timelineLabel}>{step.label}</span>
                    <span className={styles.timelineTime}>
                      {complete ? formatDateTime(step.time) : 'Waiting'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className={styles.actions}>
            <Button variant="secondary" onClick={copyLink}>
              <Copy size={16} aria-hidden="true" /> Copy request link
            </Button>
            {canAccept ? (
              <Button
                variant="primary"
                loading={actionLoading === 'accept'}
                onClick={() => runAction('accept', () => acceptEmergency(emergency._id))}
              >
                Accept this request
              </Button>
            ) : null}
            {isAssignedResponder && emergency.status === 'accepted' ? (
              <Button
                variant="primary"
                loading={actionLoading === 'responding'}
                onClick={() => runAction('responding', () => markResponding(emergency._id))}
              >
                I am on my way
              </Button>
            ) : null}
            {isAssignedResponder && ['accepted', 'responding'].includes(emergency.status) ? (
              <Button
                variant="primary"
                loading={actionLoading === 'resolve'}
                onClick={() => runAction('resolve', () => markResolved(emergency._id))}
              >
                Mark resolved
              </Button>
            ) : null}
            {isRequester && emergency.status === 'open' ? (
              <Button variant="dangerOutline" onClick={() => setCancelOpen(true)}>
                <X size={16} aria-hidden="true" /> Cancel request
              </Button>
            ) : null}
          </div>
        </div>

        <aside className={styles.card} aria-label="Emergency details">
          <h2 style={{ fontSize: 'var(--text-xl)' }}>Request details</h2>
          <div className={styles.metaGrid}>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Status</span>
              <span className={styles.metaValue}>{statusMeta.label}</span>
            </div>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Severity</span>
              <span className={styles.metaValue}>{severityMeta.label}</span>
            </div>
          </div>

          {responder ? (
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Assigned responder</span>
              <strong>{responder.name}</strong>
              {responder.phone ? (
                <a href={`tel:${responder.phone}`} style={{ color: 'var(--teal-bright)' }}>
                  <Phone size={14} aria-hidden="true" style={{ display: 'inline', marginInlineEnd: '0.35rem' }} />
                  {responder.phone}
                </a>
              ) : null}
            </div>
          ) : (
            <p className={styles.locationText}>No responder has been assigned yet.</p>
          )}
        </aside>
      </div>

      <ConfirmDialog
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={() => runAction('cancel', () => cancelEmergency(emergency._id))}
        title="Cancel this emergency request?"
        description="The request will be closed and nearby responders will no longer see it."
        confirmLabel="Cancel request"
        variant="dangerOutline"
        loading={actionLoading === 'cancel'}
      />
    </AppShell>
  );
}
