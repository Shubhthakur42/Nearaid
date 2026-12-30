import { useCallback, useEffect, useState } from 'react';
import { MapPin, RefreshCw, ShieldCheck } from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { Badge, Button, ConfirmDialog, EmptyState, Skeleton } from '../../components/ui';
import { useToast } from '../../context/useToast';
import { parseApiError } from '../../api/errors';
import { getEmergencyContacts } from '../../api/contacts';
import {
  getActiveSos,
  cancelSos,
  resolveSos,
  updateSosLocation,
  shareSosLocation,
} from '../../api/sos';
import styles from './ActiveSos.module.css';

export function ActiveSos() {
  const toast = useToast();
  const [result, setResult] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [cancelOpen, setCancelOpen] = useState(false);
  const [safeOpen, setSafeOpen] = useState(false);
  const [locationBusy, setLocationBusy] = useState(false);

  const load = useCallback(async () => {
    setErrorMessage('');
    try {
      const [active, contactList] = await Promise.all([
        getActiveSos(),
        getEmergencyContacts(),
      ]);
      setResult(active);
      setContacts(Array.isArray(contactList) ? contactList : []);
    } catch (error) {
      setErrorMessage(parseApiError(error, 'Could not load the active SOS.').message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = 'Active SOS | NearAid';
    let active = true;
    Promise.all([getActiveSos(), getEmergencyContacts()])
      .then(([activeResult, contactList]) => {
        if (!active) return;
        setResult(activeResult);
        setContacts(Array.isArray(contactList) ? contactList : []);
      })
      .catch((error) => {
        if (active) setErrorMessage(parseApiError(error, 'Could not load the active SOS.').message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') load();
    }, 10000);
    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [load]);

  async function refreshLocation(explicitShare = false) {
    if (!result?.sos || locationBusy) return;
    if (!navigator.geolocation) {
      toast.error('Location services are unavailable in this browser.');
      return;
    }
    setLocationBusy(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const payload = {
            coordinates: [position.coords.longitude, position.coords.latitude],
            accuracy: position.coords.accuracy,
          };
          const updated = explicitShare
            ? await shareSosLocation(result.sos._id, payload)
            : await updateSosLocation(result.sos._id, payload);
          setResult((current) => current ? { ...current, sos: updated } : current);
          toast.success(explicitShare ? 'Updated location shared with verified contacts.' : 'SOS location refreshed.');
          await load();
        } catch (error) {
          toast.error(parseApiError(error, 'Could not update the SOS location.').message);
        } finally {
          setLocationBusy(false);
        }
      },
      () => {
        toast.error('Location permission was denied or unavailable.');
        setLocationBusy(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }

  async function performCancel() {
    if (!result?.sos) return;
    try {
      await cancelSos(result.sos._id);
      toast.success('SOS cancelled.');
      setCancelOpen(false);
      await load();
    } catch (error) {
      toast.error(parseApiError(error, 'Could not cancel the SOS.').message);
    }
  }

  async function performResolve() {
    if (!result?.sos) return;
    try {
      await resolveSos(result.sos._id);
      toast.success('SOS resolved. You are marked safe.');
      setSafeOpen(false);
      await load();
    } catch (error) {
      toast.error(parseApiError(error, 'Could not mark you safe.').message);
    }
  }

  const sos = result?.sos;
  const notificationRecords = result?.notifications || [];

  return (
    <AppShell title="Active SOS">
      <div className={styles.page}>
        {loading ? (
          <Skeleton height="20rem" />
        ) : errorMessage ? (
          <div className={styles.errorBox} role="alert">
            <span>{errorMessage}</span>
            <Button variant="secondary" size="sm" onClick={load}>Retry</Button>
          </div>
        ) : !sos ? (
          <EmptyState
            icon={ShieldCheck}
            title="No active SOS"
            description="You do not currently have an active emergency SOS."
          />
        ) : (
          <>
            <section className={styles.hero} aria-labelledby="sos-heading">
              <div>
                <Badge variant="red" dot>Emergency SOS</Badge>
                <h1 id="sos-heading" className={styles.title}>{sos.status}</h1>
                <p className={styles.meta}>SOS ID: {sos._id}</p>
                <p className={styles.meta}>Activated: {new Date(sos.createdAt).toLocaleString()}</p>
              </div>
              <div className={styles.location}>
                <MapPin size={18} aria-hidden="true" />
                <span>
                  {sos.location?.coordinates?.[1]}, {sos.location?.coordinates?.[0]}
                </span>
              </div>
            </section>

            <p className={styles.call112}>If life is in immediate danger, call <strong>112</strong> now.</p>

            <section className={styles.section}>
              <h2>Responder status</h2>
              {sos.responder ? (
                <div className={styles.responderCard}>
                  <strong>{sos.responder.name}</strong>
                  {sos.responder.phone ? <span>{sos.responder.phone}</span> : null}
                </div>
              ) : (
                <p className={styles.muted}>No responder has accepted yet.</p>
              )}
            </section>

            <section className={styles.section}>
              <h2>Trusted contact notifications</h2>
              {contacts.length === 0 ? (
                <p className={styles.muted}>No emergency contacts configured.</p>
              ) : (
                <div className={styles.contactList}>
                  {contacts.map((contact) => {
                    const record = notificationRecords.find((item) =>
                      String(item.contact) === String(contact._id) && item.kind === 'activation'
                    );
                    return (
                      <div key={contact._id} className={styles.contactRow}>
                        <div>
                          <strong>{contact.fullName}</strong>
                          <span>{contact.phone}</span>
                        </div>
                        <Badge variant={record ? (record.status === 'failed' ? 'red' : record.status === 'skipped' ? 'amber' : 'green') : 'neutral'} dot>
                          {!contact.verified ? 'Unverified — no alert' : record?.status || 'No activation alert'}
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {['open', 'accepted', 'responding'].includes(sos.status) ? (
              <div className={styles.actions}>
                <Button variant="secondary" onClick={() => refreshLocation(false)} loading={locationBusy}>
                  <RefreshCw size={15} aria-hidden="true" /> Refresh location
                </Button>
                <Button variant="secondary" onClick={() => refreshLocation(true)} loading={locationBusy}>
                  Share updated location
                </Button>
                <Button variant="emergency" onClick={() => setCancelOpen(true)}>Cancel SOS</Button>
                <Button variant="primary" onClick={() => setSafeOpen(true)}>I'm safe</Button>
              </div>
            ) : null}
          </>
        )}

        <ConfirmDialog
          open={cancelOpen}
          onClose={() => setCancelOpen(false)}
          onConfirm={performCancel}
          title="Cancel this SOS?"
          description="Verified contacts will receive a short SOS-ended message."
          confirmLabel="Cancel SOS"
          variant="emergency"
        />
        <ConfirmDialog
          open={safeOpen}
          onClose={() => setSafeOpen(false)}
          onConfirm={performResolve}
          title="Mark yourself safe?"
          description="This resolves the SOS and stops location sharing."
          confirmLabel="I'm safe"
          variant="primary"
        />
      </div>
    </AppShell>
  );
}
