import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, LocateFixed, MapPin } from 'lucide-react';
import { createEmergency } from '../../api/emergency';
import { parseApiError } from '../../api/errors';
import { useToast } from '../../context/useToast';
import { AppShell } from '../../components/layout/AppShell';
import { Button, Select, Textarea } from '../../components/ui';
import styles from './RequestFlow.module.css';

export function ReportEmergency() {
  const navigate = useNavigate();
  const toast = useToast();
  const [type, setType] = useState('');
  const [severity, setSeverity] = useState('medium');
  const [description, setDescription] = useState('');
  const [coordinates, setCoordinates] = useState(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const typeRef = useRef(null);

  useEffect(() => {
    document.title = 'Report an emergency | NearAid';
  }, []);

  function captureLocation() {
    setLocationError('');
    if (!navigator.geolocation) {
      setLocationError('This browser cannot access location. Enable location support or use a newer browser.');
      return;
    }

    setLocationLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setCoordinates([longitude, latitude]);
        setLocationLoading(false);
      },
      (error) => {
        const message =
          error.code === 1
            ? 'Location permission was denied. Allow location access in browser settings, then try again.'
            : 'Your location could not be determined. Check that location is enabled and try again.';
        setLocationError(message);
        setLocationLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');
    const errors = {};
    if (!type) errors.type = 'Choose the emergency type.';
    if (!coordinates) errors.coordinates = 'Capture your current location before submitting.';
    setFieldErrors(errors);
    if (Object.keys(errors).length) {
      if (errors.type) typeRef.current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const emergency = await createEmergency({
        type,
        severity,
        description,
        coordinates,
      });
      toast.success('Emergency request submitted.');
      navigate(`/emergency/${emergency._id}`, { replace: true });
    } catch (error) {
      const parsed = parseApiError(error, 'Could not submit the emergency request.');
      setFieldErrors(parsed.fieldErrors);
      setFormError(parsed.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppShell title="Report an emergency">
      <div className={styles.page}>
        <header className={styles.header}>
          <div>
            <h1 className={styles.title}>Report an emergency</h1>
            <p className={styles.subtitle}>
              Share the situation and your location. Approved responders nearby may accept it.
              In a life-threatening situation, call 112 first.
            </p>
          </div>
        </header>

        {formError ? (
          <div className={styles.errorBox} role="alert">
            <AlertCircle size={18} aria-hidden="true" />
            <span>{formError}</span>
          </div>
        ) : null}

        <form className={styles.card} onSubmit={handleSubmit} noValidate>
          <div className={styles.grid}>
            <Select
              ref={typeRef}
              label="Emergency type"
              name="type"
              value={type}
              onChange={(event) => {
                setType(event.target.value);
                setFieldErrors((previous) => ({ ...previous, type: '' }));
              }}
              error={fieldErrors.type}
              options={[
                { value: '', label: 'Choose a type' },
                { value: 'medical', label: 'Medical' },
                { value: 'accident', label: 'Accident' },
                { value: 'harassment', label: 'Harassment' },
                { value: 'lost_person', label: 'Lost person' },
                { value: 'other', label: 'Other' },
              ]}
              required
            />

            <Select
              label="Severity"
              name="severity"
              value={severity}
              onChange={(event) => setSeverity(event.target.value)}
              options={[
                { value: 'low', label: 'Low' },
                { value: 'medium', label: 'Medium' },
                { value: 'high', label: 'High' },
                { value: 'critical', label: 'Critical' },
              ]}
            />
          </div>

          <Textarea
            label="What is happening?"
            optionalLabel="Optional"
            name="description"
            hint="Include only details that help a responder assess and reach you."
            placeholder="Describe the situation briefly..."
            maxLength={500}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            error={fieldErrors.description}
          />

          <div className={styles.locationCard}>
            <div className={styles.locationRow}>
              <div>
                <strong>Emergency location</strong>
                <p className={styles.locationText}>
                  {coordinates
                    ? `${coordinates[1].toFixed(5)}, ${coordinates[0].toFixed(5)}`
                    : 'Your browser will request permission to capture it.'}
                </p>
              </div>
              <Button type="button" variant="secondary" onClick={captureLocation} loading={locationLoading}>
                <LocateFixed size={16} aria-hidden="true" />
                {coordinates ? 'Refresh location' : 'Use my location'}
              </Button>
            </div>
            {coordinates ? (
              <p className={styles.locationText} role="status">
                <MapPin size={14} aria-hidden="true" style={{ display: 'inline', marginInlineEnd: '0.35rem' }} />
                Location captured. Coordinates are sent in longitude, latitude order.
              </p>
            ) : null}
            {locationError || fieldErrors.coordinates ? (
              <p className={styles.errorBox} role="alert">
                <AlertCircle size={16} aria-hidden="true" />
                {locationError || fieldErrors.coordinates}
              </p>
            ) : null}
          </div>

          <div className={styles.actions}>
            <Button type="button" variant="ghost" onClick={() => navigate('/dashboard')}>
              Cancel
            </Button>
            <Button type="submit" variant="emergency" loading={submitting}>
              Submit emergency
            </Button>
          </div>
        </form>
      </div>
    </AppShell>
  );
}
