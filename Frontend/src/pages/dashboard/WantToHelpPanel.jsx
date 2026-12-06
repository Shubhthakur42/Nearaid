import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Clock,
  Radar,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { getMyResponses } from '../../api/emergency';
import { parseApiError } from '../../api/errors';
import { applyToBeResponder } from '../../api/responder';
import { useAuth } from '../../context/useAuth';
import { useToast } from '../../context/useToast';
import { formatDateTime, formatRelativeAge } from '../../utils/format';
import {
  getEmergencyStatusMeta,
  getEmergencyTypeLabel,
  getSeverityMeta,
} from '../../utils/status';
import { Badge, Button, EmptyState, Skeleton, Textarea } from '../../components/ui';
import styles from './Dashboard.module.css';

const APPROVAL_STEPS = [
  {
    num: 'Step 01',
    title: 'Share your background',
    body: 'Describe any first-aid training, medical experience, or local community familiarity in 10 to 300 characters.',
  },
  {
    num: 'Step 02',
    title: 'Admin verification',
    body: 'An administrator reviews your application and sets your responder status to approved or rejected.',
  },
  {
    num: 'Step 03',
    title: 'Unlock nearby alerts',
    body: 'Once approved, you can view open requests near your location, claim one at a time, and update progress.',
  },
];

function ResponderApplyView({ isRejected }) {
  const { refreshUser } = useAuth();
  const toast = useToast();
  const [note, setNote] = useState('');
  const [noteError, setNoteError] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');
    const trimmed = note.trim();

    if (trimmed.length < 10 || trimmed.length > 300) {
      setNoteError('Please describe your background in 10 to 300 characters.');
      return;
    }

    setNoteError('');
    setSubmitting(true);

    try {
      await applyToBeResponder({ note: trimmed });
      await refreshUser({ skipRedirect: true });
      toast.success('Responder application submitted for review.');
    } catch (error) {
      const parsed = parseApiError(error, 'Could not submit your application.');
      if (parsed.fieldErrors.note) setNoteError(parsed.fieldErrors.note);
      setFormError(parsed.message);
      if (parsed.statusCode === 409) {
        await refreshUser({ skipRedirect: true }).catch(() => {});
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={styles.applyGrid}>
      <section className={styles.applyCard} aria-labelledby="apply-responder-heading">
        <div className={styles.bannerCopy}>
          <h2 id="apply-responder-heading" className={styles.bannerTitle}>
            Apply to become a responder
          </h2>
          <p className={styles.bannerText}>
            Approved responders can view nearby open emergencies and step in when someone nearby needs help.
          </p>
        </div>

        {isRejected ? (
          <div className={styles.rejectedNotice} role="status">
            <AlertCircle size={18} aria-hidden="true" style={{ color: 'var(--amber)', flexShrink: 0, marginTop: '2px' }} />
            <span>
              Your previous application was not approved. Update your background note below to submit a new request for review.
            </span>
          </div>
        ) : null}

        {formError ? (
          <div className={styles.errorBox} role="alert">
            <span>{formError}</span>
          </div>
        ) : null}

        <form className={styles.panelStack} onSubmit={handleSubmit} noValidate style={{ gap: 'var(--space-4)' }}>
          <Textarea
            label="Responder background note"
            name="note"
            hint="10 to 300 characters. Explain relevant training, skills, or neighborhood readiness."
            placeholder="Example: Certified in basic first aid and CPR, familiar with the campus and nearby blocks."
            maxLength={300}
            value={note}
            onChange={(e) => {
              setNote(e.target.value);
              if (noteError) setNoteError('');
            }}
            error={noteError}
            required
          />

          <div>
            <Button type="submit" variant="primary" loading={submitting}>
              Submit application
            </Button>
          </div>
        </form>
      </section>

      <aside className={styles.stepsCard} aria-label="How responder approval works">
        <h3 className={styles.sectionTitle}>How approval works</h3>
        <ol className={styles.stepsList}>
          {APPROVAL_STEPS.map((step) => (
            <li key={step.num} className={styles.stepItem}>
              <span className={styles.stepNum}>{step.num}</span>
              <span className={styles.stepTitle}>{step.title}</span>
              <p className={styles.stepBody}>{step.body}</p>
            </li>
          ))}
        </ol>
      </aside>
    </div>
  );
}

function ResponderApprovedView() {
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const fetchResponses = useCallback(async () => {
    const data = await getMyResponses({ limit: 20 });
    return Array.isArray(data) ? data : [];
  }, []);

  const handleRetry = useCallback(async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      const list = await fetchResponses();
      setResponses(list);
    } catch (error) {
      const parsed = parseApiError(error, 'Could not load your responder history.');
      setErrorMessage(parsed.message);
    } finally {
      setLoading(false);
    }
  }, [fetchResponses]);

  useEffect(() => {
    let active = true;
    fetchResponses()
      .then((list) => {
        if (active) {
          setResponses(list);
          setErrorMessage('');
        }
      })
      .catch((error) => {
        if (active) {
          const parsed = parseApiError(error, 'Could not load your responder history.');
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
  }, [fetchResponses]);

  const handling = responses.filter(
    (item) => item.status === 'accepted' || item.status === 'responding'
  );
  const resolvedCount = responses.filter((item) => item.status === 'resolved').length;
  const recent = responses.slice(0, 5);

  return (
    <div className={styles.panelStack}>
      <section className={`${styles.actionBanner} ${styles.actionBannerTeal}`} aria-label="Responder workspace">
        <div className={styles.bannerCopy}>
          <div style={{ marginBlockEnd: '0.25rem' }}>
            <Badge variant="teal" icon={ShieldCheck}>
              Approved responder
            </Badge>
          </div>
          <h2 className={styles.bannerTitle}>Ready to respond nearby</h2>
          <p className={styles.bannerText}>
            Search open requests near your location, claim one at a time, and update live status from accepted to resolved.
          </p>
        </div>
        <Button as={Link} to="/nearby" variant="primary" size="lg">
          <Radar size={17} aria-hidden="true" style={{ display: 'inline', verticalAlign: 'text-bottom', marginInlineEnd: '0.4rem' }} />
          Find nearby requests
        </Button>
      </section>

      <section className={styles.statsGrid} aria-label="Your responder summary">
        <div className={styles.statCard}>
          <span className={styles.statLabel}>Currently handling</span>
          {loading ? (
            <Skeleton height="2rem" width="3.5rem" />
          ) : (
            <span className={styles.statValue}>{handling.length}</span>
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
          <span className={styles.statLabel}>Total responses</span>
          {loading ? (
            <Skeleton height="2rem" width="3.5rem" />
          ) : (
            <span className={styles.statValue}>{responses.length}</span>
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

      {handling.length > 0 ? (
        <section className={styles.sectionBlock} aria-labelledby="currently-handling-heading">
          <h2 id="currently-handling-heading" className={styles.sectionTitle}>
            Currently handling
          </h2>
          {handling.map((item) => {
            const statusMeta = getEmergencyStatusMeta(item.status);
            const severityMeta = getSeverityMeta(item.severity);
            return (
              <article key={item._id} className={styles.activeCard}>
                <div className={styles.activeTop}>
                  <div>
                    <h3 className={styles.rowTitle} style={{ fontSize: 'var(--text-base)' }}>
                      {getEmergencyTypeLabel(item.type)} emergency
                    </h3>
                    <p className={styles.timestamp}>
                      Accepted {formatRelativeAge(item.acceptedAt || item.createdAt)}
                    </p>
                  </div>
                  <div className={styles.badgeRow}>
                    <Badge variant={severityMeta.variant}>{severityMeta.label} severity</Badge>
                    <Badge variant={statusMeta.variant} dot>
                      {statusMeta.label}
                    </Badge>
                  </div>
                </div>
                {item.description ? <p className={styles.itemDesc}>{item.description}</p> : null}
                <div className={styles.activeFooter}>
                  <span className={styles.timestamp}>{statusMeta.description}</span>
                  <Button as={Link} to={`/emergency/${item._id}`} variant="primary" size="sm">
                    Update status <ArrowRight size={14} aria-hidden="true" style={{ display: 'inline', verticalAlign: 'text-bottom', marginInlineStart: '0.25rem' }} />
                  </Button>
                </div>
              </article>
            );
          })}
        </section>
      ) : null}

      <section className={styles.sectionBlock} aria-labelledby="recent-responses-heading">
        <div className={styles.sectionHeader}>
          <h2 id="recent-responses-heading" className={styles.sectionTitle}>
            Recent responses
          </h2>
          {responses.length > 0 ? (
            <Link to="/my-responses" className={styles.sectionLink}>
              View all <ArrowRight size={14} aria-hidden="true" />
            </Link>
          ) : null}
        </div>

        {loading ? (
          <div className={styles.list}>
            {[1, 2].map((row) => (
              <div key={row} className={styles.listRow}>
                <Skeleton height="1.25rem" width="12rem" />
                <Skeleton height="1.75rem" width="6rem" />
              </div>
            ))}
          </div>
        ) : recent.length === 0 ? (
          <EmptyState
            icon={Radar}
            title="No responses yet"
            description="Check the nearby feed to see open emergency requests within range of your current location."
            action={
              <Button as={Link} to="/nearby" variant="primary" size="sm">
                Find nearby requests
              </Button>
            }
          />
        ) : (
          <ul className={styles.list}>
            {recent.map((item) => {
              const statusMeta = getEmergencyStatusMeta(item.status);
              const severityMeta = getSeverityMeta(item.severity);
              return (
                <li key={item._id} className={styles.listRow}>
                  <div className={styles.rowMain}>
                    <span className={styles.rowTitle}>{getEmergencyTypeLabel(item.type)}</span>
                    <div className={styles.rowMeta}>
                      <span>{formatDateTime(item.acceptedAt || item.createdAt)}</span>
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

export function WantToHelpPanel() {
  const { user } = useAuth();
  const status = user?.responderStatus || 'none';

  if (status === 'approved') {
    return <ResponderApprovedView />;
  }

  if (status === 'pending') {
    return (
      <section className={styles.pendingCard} aria-labelledby="pending-review-heading">
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
          <h2 id="pending-review-heading" className={styles.bannerTitle}>
            Responder application under review
          </h2>
          <Badge variant="amber" icon={Clock}>
            Pending admin review
          </Badge>
        </div>
        <p className={styles.bannerText}>
          An administrator will review your application before responder alerts unlock. You can still ask for help anytime from the <strong>I need help</strong> tab.
        </p>
        <div>
          <p className={styles.statLabel} style={{ marginBlockEnd: '0.35rem' }}>
            Note you submitted
          </p>
          <blockquote className={styles.noteQuote}>
            {user?.responderNote || 'No note recorded.'}
          </blockquote>
        </div>
      </section>
    );
  }

  return <ResponderApplyView isRejected={status === 'rejected'} />;
}
