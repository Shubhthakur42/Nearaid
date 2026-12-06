import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, LocateFixed, RefreshCw } from 'lucide-react';
import { acceptEmergency, getNearbyEmergencies } from '../../api/emergency';
import { parseApiError } from '../../api/errors';
import { useToast } from '../../context/useToast';
import { formatDistance, formatRelativeAge, haversineDistanceMeters } from '../../utils/format';
import { getEmergencyStatusMeta, getEmergencyTypeLabel, getSeverityMeta } from '../../utils/status';
import { AppShell } from '../../components/layout/AppShell';
import { Badge, Button, EmptyState, Select, Skeleton } from '../../components/ui';
import styles from './Responder.module.css';

export function NearbyRequests() {
  const navigate = useNavigate();
  const toast = useToast();
  const [coordinates, setCoordinates] = useState(null);
  const [requests, setRequests] = useState([]);
  const [maxDistance, setMaxDistance] = useState(5000);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [loading, setLoading] = useState(true);
  const [acceptingId, setAcceptingId] = useState('');
  const [locationError, setLocationError] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    document.title = 'Nearby requests | NearAid';
  }, []);

  const fetchNearby = useCallback(async (location, radius = maxDistance) => {
    if (!location) return;
    setErrorMessage('');
    try {
      const data = await getNearbyEmergencies({
        lng: location[0],
        lat: location[1],
        maxDistance: radius,
      });
      setRequests(Array.isArray(data) ? data : []);
    } catch (error) {
      setErrorMessage(parseApiError(error, 'Could not load nearby requests.').message);
    } finally {
      setLoading(false);
    }
  }, [maxDistance]);

  function captureLocation() {
    setLocationError('');
    if (!navigator.geolocation) {
      setLocationError('This browser cannot access location. Use a browser with geolocation support.');
      return;
    }
    setLoadingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const location = [position.coords.longitude, position.coords.latitude];
        setCoordinates(location);
        setLoading(false);
        fetchNearby(location, maxDistance);
        setLoadingLocation(false);
      },
      (error) => {
        setLocationError(
          error.code === 1
            ? 'Location permission was denied. Allow location access in browser settings, then try again.'
            : 'Your location could not be determined. Check that location is enabled and try again.'
        );
        setLoading(false);
        setLoadingLocation(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
    );
  }

  useEffect(() => {
    const timeoutId = window.setTimeout(captureLocation, 0);
    return () => window.clearTimeout(timeoutId);
  // Intentionally capture once on entry.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!coordinates) return undefined;
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') fetchNearby(coordinates);
    }, 12000);
    return () => window.clearInterval(intervalId);
  }, [coordinates, fetchNearby]);

  async function handleAccept(request) {
    setAcceptingId(request._id);
    setErrorMessage('');
    try {
      await acceptEmergency(request._id);
      toast.success('Request accepted. Open its tracker to update progress.');
      navigate(`/emergency/${request._id}`);
    } catch (error) {
      const parsed = parseApiError(error, 'Could not accept this request.');
      if (parsed.statusCode === 409) {
        setErrorMessage('Someone else accepted this request just now. The nearby list is refreshing.');
        await fetchNearby(coordinates);
      } else if (parsed.statusCode === 403) {
        setErrorMessage(parsed.message);
      } else {
        setErrorMessage(parsed.message);
      }
    } finally {
      setAcceptingId('');
    }
  }

  return (
    <AppShell title="Nearby requests">
      <div className={styles.page}>
        <header className={styles.header}>
          <div>
            <h1 className={styles.title}>Nearby requests</h1>
            <p className={styles.subtitle}>
              Open emergencies sorted closest to your current location.
            </p>
          </div>
        </header>

        <div className={styles.toolbar}>
          <div>
            <strong>Search radius</strong>
            <p className={styles.locationText}>
              {coordinates
                ? `Using ${coordinates[1].toFixed(5)}, ${coordinates[0].toFixed(5)}`
                : 'Waiting for location'}
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'end', gap: 'var(--space-3)' }}>
            <Select
              label="Distance"
              value={String(maxDistance)}
              onChange={(event) => {
                const radius = Number(event.target.value);
                setMaxDistance(radius);
                fetchNearby(coordinates, radius);
              }}
              options={[
                { value: '1000', label: '1 km' },
                { value: '5000', label: '5 km' },
                { value: '10000', label: '10 km' },
                { value: '25000', label: '25 km' },
              ]}
            />
            <Button variant="secondary" onClick={captureLocation} loading={loadingLocation}>
              <LocateFixed size={16} aria-hidden="true" /> Update location
            </Button>
          </div>
        </div>

        {locationError ? (
          <div className={styles.errorBox} role="alert">
            <AlertCircle size={18} aria-hidden="true" /> <span>{locationError}</span>
          </div>
        ) : null}
        {errorMessage ? (
          <div className={styles.errorBox} role="alert">
            <AlertCircle size={18} aria-hidden="true" /> <span>{errorMessage}</span>
          </div>
        ) : null}

        {loading ? (
          <div className={styles.skeletonList}>
            {[1, 2, 3].map((item) => (
              <div className={styles.card} key={item}>
                <Skeleton height="1.25rem" width="45%" />
                <Skeleton height="3.5rem" />
                <Skeleton height="2.75rem" width="9rem" />
              </div>
            ))}
          </div>
        ) : requests.length === 0 ? (
          <EmptyState
            icon={LocateFixed}
            title="No open requests nearby"
            description="No open emergencies are within this radius. The feed refreshes automatically while this tab is visible."
            action={
              <Button variant="secondary" onClick={() => fetchNearby(coordinates)}>
                <RefreshCw size={16} aria-hidden="true" /> Refresh
              </Button>
            }
          />
        ) : (
          <div className={styles.list}>
            {requests
              .map((request) => ({
                request,
                distance: coordinates
                  ? haversineDistanceMeters(coordinates, request.location?.coordinates)
                  : null,
              }))
              .sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity))
              .map(({ request, distance }) => {
                const severityMeta = getSeverityMeta(request.severity);
                const statusMeta = getEmergencyStatusMeta(request.status);
                return (
                  <article className={styles.card} key={request._id}>
                    <div className={styles.cardTop}>
                      <div>
                        <h2 className={styles.cardTitle}>
                          {getEmergencyTypeLabel(request.type)} emergency
                        </h2>
                        <div className={styles.itemMeta}>
                          <span>{formatRelativeAge(request.createdAt)}</span>
                          {distance !== null ? <span>{formatDistance(distance)} away</span> : null}
                        </div>
                      </div>
                      <div className={styles.badges}>
                        <Badge variant={severityMeta.variant}>{severityMeta.label} severity</Badge>
                        <Badge variant={statusMeta.variant} dot>{statusMeta.label}</Badge>
                      </div>
                    </div>
                    {request.description ? (
                      <p className={styles.description}>{request.description}</p>
                    ) : null}
                    <div className={styles.cardFooter}>
                      <span className={styles.locationText}>
                        Request location is shared after acceptance.
                      </span>
                      <Button
                        variant="primary"
                        onClick={() => handleAccept(request)}
                        loading={acceptingId === request._id}
                        disabled={Boolean(acceptingId)}
                      >
                        Accept request
                      </Button>
                    </div>
                  </article>
                );
              })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
