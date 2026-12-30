import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Siren } from 'lucide-react';
import { Button, Modal } from '../ui';
import { activateSos, getActiveSos } from '../../api/sos';
import { parseApiError } from '../../api/errors';
import { useToast } from '../../context/useToast';
import styles from './SosFlow.module.css';

export function SosFlow({ compact = false, className = '' }) {
  const navigate = useNavigate();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [coordinates, setCoordinates] = useState(null);
  const [accuracy, setAccuracy] = useState(null);
  const [locationMessage, setLocationMessage] = useState('');
  const [requestingLocation, setRequestingLocation] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  function getLocation() {
    if (!navigator.geolocation) {
      setLocationMessage('Location services are unavailable in this browser.');
      setCoordinates(null);
      return;
    }
    setRequestingLocation(true);
    setLocationMessage('Waiting for location permission...');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoordinates([position.coords.longitude, position.coords.latitude]);
        setAccuracy(position.coords.accuracy);
        setLocationMessage('Location is ready.');
        setRequestingLocation(false);
      },
      () => {
        setCoordinates(null);
        setLocationMessage('Location permission was denied or location is unavailable.');
        setRequestingLocation(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }

  async function openFlow() {
    try {
      const active = await getActiveSos();
      if (active?.sos) {
        navigate('/sos/active');
        return;
      }
    } catch (error) {
      toast.error(parseApiError(error, 'Could not check for an active SOS.').message);
      return;
    }
    setCoordinates(null);
    setAccuracy(null);
    setLocationMessage('');
    setOpen(true);
  }

  async function confirmActivation() {
    if (!coordinates || submitting) return;
    setSubmitting(true);
    try {
      await activateSos({ coordinates, accuracy });
      setOpen(false);
      navigate('/sos/active');
    } catch (error) {
      toast.error(parseApiError(error, 'SOS could not be activated.').message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Button
        variant="emergency"
        size={compact ? 'sm' : 'lg'}
        className={className}
        onClick={openFlow}
        aria-label="Activate emergency SOS"
      >
        <Siren size={compact ? 15 : 17} aria-hidden="true" />
        <span className={styles.label}>{compact ? 'SOS' : 'Activate SOS'}</span>
      </Button>

      <Modal
        open={open}
        onClose={submitting ? undefined : () => setOpen(false)}
        title="Activate Emergency SOS?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)} disabled={submitting}>
              Cancel
            </Button>
            <Button
              variant="emergency"
              onClick={confirmActivation}
              loading={submitting}
              disabled={!coordinates || requestingLocation}
            >
              Confirm SOS
            </Button>
          </>
        }
      >
        <div className={styles.copy}>
          <p>This will create a critical SOS and notify your verified emergency contacts.</p>
          <p className={locationMessage ? styles.locationReady : styles.locationPending}>
            Location status: {locationMessage || 'Location permission has not been requested.'}
          </p>
          <p className={styles.call112}>
            If a life is in immediate danger, call <strong>112</strong> now.
          </p>
          <Button variant="secondary" size="sm" onClick={getLocation} loading={requestingLocation}>
            {coordinates ? 'Retry location' : 'Get location'}
          </Button>
          {!coordinates && locationMessage ? (
            <p className={styles.fallback}>
              Retry location, or cancel and use <strong>Report an emergency</strong>.
            </p>
          ) : null}
        </div>
      </Modal>
    </>
  );
}
