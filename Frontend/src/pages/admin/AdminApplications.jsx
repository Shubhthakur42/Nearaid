import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { getAdminUsers, reviewResponderApplication } from '../../api/admin';
import { parseApiError } from '../../api/errors';
import { useToast } from '../../context/useToast';
import { formatDateTime } from '../../utils/format';
import { AppShell } from '../../components/layout/AppShell';
import { Button, ConfirmDialog, EmptyState, Skeleton } from '../../components/ui';
import styles from './Admin.module.css';

const PAGE_SIZE = 20;

export function AdminApplications() {
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [skip, setSkip] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [confirmation, setConfirmation] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async (nextSkip = 0, append = false) => {
    if (append) setLoadingMore(true);
    else setLoading(true);
    setErrorMessage('');
    try {
      const data = await getAdminUsers({ responderStatus: 'pending', skip: nextSkip, limit: PAGE_SIZE });
      setUsers((current) => (append ? [...current, ...data] : data));
      setSkip(nextSkip);
    } catch (error) {
      setErrorMessage(parseApiError(error, 'Could not load responder applications.').message);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    document.title = 'Responder applications | NearAid';
    const timeoutId = window.setTimeout(() => load(), 0);
    return () => window.clearTimeout(timeoutId);
  }, [load]);

  async function handleReview() {
    if (!confirmation) return;
    setSubmitting(true);
    setErrorMessage('');
    try {
      await reviewResponderApplication(confirmation.user._id, confirmation.status);
      setUsers((current) => current.filter((item) => item._id !== confirmation.user._id));
      toast.success(
        confirmation.status === 'approved'
          ? 'Responder application approved.'
          : 'Responder application rejected.'
      );
      setConfirmation(null);
    } catch (error) {
      const parsed = parseApiError(error, 'Could not review this application.');
      setErrorMessage(parsed.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppShell title="Responder applications">
      <div className={styles.page}>
        <header className={styles.header}>
          <div>
            <h1 className={styles.title}>Responder applications</h1>
            <p className={styles.subtitle}>Review background notes before granting nearby responder access.</p>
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

        {loading ? (
          <div className={styles.list}>
            {[1, 2, 3].map((item) => (
              <div className={styles.item} key={item}>
                <div><Skeleton height="1.25rem" width="55%" /><Skeleton height="4rem" /></div>
                <Skeleton height="2.75rem" width="12rem" />
              </div>
            ))}
          </div>
        ) : users.length === 0 ? (
          <EmptyState
            title="No applications waiting"
            description="There are no pending responder applications to review."
          />
        ) : (
          <div className={styles.list}>
            {users.map((applicant) => (
              <article className={styles.item} key={applicant._id}>
                <div>
                  <h2 className={styles.itemTitle}>{applicant.name}</h2>
                  <div className={styles.itemMeta}>
                    <span>{applicant.email}</span>
                    {applicant.createdAt ? <span>Joined {formatDateTime(applicant.createdAt)}</span> : null}
                  </div>
                  <blockquote className={styles.note}>{applicant.responderNote || 'No note provided.'}</blockquote>
                </div>
                <div className={styles.actions}>
                  <Button
                    variant="secondary"
                    onClick={() => setConfirmation({ user: applicant, status: 'rejected' })}
                  >
                    Reject
                  </Button>
                  <Button
                    variant="primary"
                    onClick={() => setConfirmation({ user: applicant, status: 'approved' })}
                  >
                    Approve
                  </Button>
                </div>
              </article>
            ))}
            {users.length >= PAGE_SIZE ? (
              <div className={styles.loadMore}>
                <Button variant="secondary" onClick={() => load(skip + PAGE_SIZE, true)} loading={loadingMore}>
                  Load more
                </Button>
              </div>
            ) : null}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(confirmation)}
        onClose={() => setConfirmation(null)}
        onConfirm={handleReview}
        title={confirmation?.status === 'approved' ? 'Approve this responder?' : 'Reject this responder?'}
        description={
          confirmation
            ? `${confirmation.user.name} will ${confirmation.status === 'approved' ? 'be allowed to accept nearby emergency requests' : 'remain unable to accept nearby emergency requests'} until a new application is approved.`
            : ''
        }
        confirmLabel={confirmation?.status === 'approved' ? 'Approve application' : 'Reject application'}
        variant={confirmation?.status === 'approved' ? 'primary' : 'dangerOutline'}
        loading={submitting}
      />
    </AppShell>
  );
}
