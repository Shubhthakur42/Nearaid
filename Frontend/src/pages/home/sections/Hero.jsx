import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Pause, PhoneCall, Play, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../../context/useAuth';
import { getEmergencyStatusMeta } from '../../../utils/status';
import { Badge, Button } from '../../../components/ui';
import styles from './Hero.module.css';

const STAGES = [
  {
    status: 'open',
    time: '14:02:08',
    caption: '3 approved responders nearby see this open request.',
    responderPos: { top: '26%', left: '78%' },
    badgeNote: 'Waiting for 1 responder',
  },
  {
    status: 'accepted',
    time: '14:02:31',
    caption: 'Ananya K. claimed the request. Other responders are locked out.',
    responderPos: { top: '26%', left: '78%' },
    badgeNote: 'Assigned · Ananya K.',
  },
  {
    status: 'responding',
    time: '14:03:04',
    caption: 'Ananya K. marked on the way. Live status updated for the requester.',
    responderPos: { top: '39%', left: '63%' },
    badgeNote: 'On the way · Ananya K.',
  },
  {
    status: 'resolved',
    time: '14:06:19',
    caption: 'Help arrived and Ananya K. closed the request with a full timeline.',
    responderPos: { top: '50%', left: '53%' },
    badgeNote: 'Resolved · 4m 11s',
  },
];

export function Hero() {
  const { user } = useAuth();
  const [stageIndex, setStageIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (isPaused) return undefined;
    const timer = window.setInterval(() => {
      setStageIndex((prev) => (prev + 1) % STAGES.length);
    }, 2900);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const current = STAGES[stageIndex];
  const statusMeta = getEmergencyStatusMeta(current.status);
  const isClaimed = stageIndex >= 1;
  const isResolved = current.status === 'resolved';
  const dashboardPath = user?.role === 'admin' ? '/admin' : '/dashboard';

  return (
    <section className={styles.hero} aria-labelledby="hero-heading">
      <div className={styles.banner}>
        <div className={`container ${styles.bannerInner}`}>
          <div className={styles.copy}>
            <p className={styles.eyebrow}>NEARAID COMMUNITY RESPONSE</p>
            <h1 id="hero-heading" className={styles.headline}>
              Your safety.
              <span className={styles.headlineAccent}>Our responsibility.</span>
            </h1>
            <p className={styles.supporting}>
              When every moment matters, connect with approved people nearby and follow a clear path to help.
            </p>

            <div className={styles.actions}>
              {user ? (
                <Button as={Link} to={dashboardPath} variant="primary" size="lg">
                  Open dashboard
                </Button>
              ) : (
                <Button as={Link} to="/register" variant="primary" size="lg">
                  Get help or offer help
                </Button>
              )}
              <Button as="a" href="#how-it-works" variant="secondary" size="lg">
                How it works <ArrowRight size={16} aria-hidden="true" style={{ display: 'inline', verticalAlign: 'text-bottom', marginInlineStart: '0.25rem' }} />
              </Button>
            </div>

            <p className={styles.emergencyLine}>
              <PhoneCall size={15} aria-hidden="true" style={{ color: 'var(--red)', flexShrink: 0 }} />
              <span>
                In a life-threatening emergency, call <strong>112</strong> first.
              </span>
            </p>
          </div>
        </div>
      </div>

      <div className={`container ${styles.demo}`}>
        <div className={styles.demoIntro}>
          <p className={styles.eyebrow}>HELP, WITH A CLEAR NEXT STEP</p>
          <h2 className={styles.demoTitle}>See how nearby support comes together.</h2>
        </div>
        <div className={styles.stageCard} aria-label="Interactive simulation of a NearAid emergency request lifecycle">
          <div className={styles.stageHeader}>
            <div className={styles.requestMeta}>
              <div>
                <p className={styles.requestTitle}>Medical · High severity</p>
                <p className={styles.requestSub}>Sample request · {current.badgeNote}</p>
              </div>
            </div>
            <Badge variant={statusMeta.variant} dot>
              {statusMeta.label}
            </Badge>
          </div>

          <div className={styles.mapCanvas}>
            <svg
              viewBox="0 0 440 312"
              className={styles.mapSvg}
              aria-hidden="true"
              preserveAspectRatio="xMidYMid slice"
            >
              {/* Subtle coordinate grid */}
              <g stroke="rgba(154,168,186,0.08)" strokeWidth="1">
                <line x1="0" y1="78" x2="440" y2="78" />
                <line x1="0" y1="156" x2="440" y2="156" />
                <line x1="0" y1="234" x2="440" y2="234" />
                <line x1="110" y1="0" x2="110" y2="312" />
                <line x1="220" y1="0" x2="220" y2="312" />
                <line x1="330" y1="0" x2="330" y2="312" />
              </g>

              {/* Street-like paths */}
              <g stroke="rgba(154,168,186,0.14)" strokeWidth="1.5" fill="none">
                <path d="M24 236 L140 198 L220 156 L343 81 L416 42" />
                <path d="M52 72 L152 128 L220 156 L310 218 L398 258" />
                <path d="M126 24 L172 184 L196 292" />
              </g>

              {/* Range rings around requester */}
              <circle cx="220" cy="156" r="58" fill="none" stroke="rgba(242,201,76,0.2)" strokeDasharray="4 4" />
              <circle cx="220" cy="156" r="118" fill="none" stroke="rgba(242,201,76,0.14)" strokeDasharray="4 4" />

              {current.status === 'open' ? (
                <circle
                  cx="220"
                  cy="156"
                  r="34"
                  fill="rgba(242,201,76,0.14)"
                  stroke="rgba(242,201,76,0.5)"
                  strokeWidth="1.5"
                  className={styles.pulseRing}
                />
              ) : null}

              {/* Active route line when accepted / responding / resolved */}
              {isClaimed ? (
                <line
                  x1="220"
                  y1="156"
                  x2="343"
                  y2="81"
                  stroke={isResolved ? '#34D399' : '#F2C94C'}
                  strokeWidth="2.5"
                  strokeDasharray={current.status === 'accepted' ? '6 4' : undefined}
                />
              ) : null}
            </svg>

            {/* Nearby responder 1 (the one who claims) */}
            <div
              className={`${styles.responderMarker} ${isClaimed ? styles.responderActive : ''}`}
              style={{
                insetBlockStart: current.responderPos.top,
                insetInlineStart: current.responderPos.left,
              }}
            >
              <span className={styles.responderDot} aria-hidden="true" />
              <ShieldCheck size={13} aria-hidden="true" style={{ color: 'var(--teal-bright)' }} />
              <span>Ananya K.</span>
            </div>

            {/* Nearby responder 2 */}
            <div
              className={`${styles.responderMarker} ${isClaimed ? styles.responderDimmed : ''}`}
              style={{ insetBlockStart: '25%', insetInlineStart: '20%' }}
            >
              <span className={isClaimed ? styles.responderMutedDot : styles.responderDot} aria-hidden="true" />
              <span>Rohan M.</span>
            </div>

            {/* Nearby responder 3 */}
            <div
              className={`${styles.responderMarker} ${isClaimed ? styles.responderDimmed : ''}`}
              style={{ insetBlockStart: '76%', insetInlineStart: '74%' }}
            >
              <span className={isClaimed ? styles.responderMutedDot : styles.responderDot} aria-hidden="true" />
              <span>Meera S.</span>
            </div>

            {/* Requester center pin */}
            <div
              className={`${styles.requesterBadge} ${
                isResolved
                  ? styles.requesterBadgeResolved
                  : isClaimed
                    ? styles.requesterBadgeClaimed
                    : ''
              }`}
            >
              {isResolved ? (
                <CheckCircle2 size={14} aria-hidden="true" style={{ color: 'var(--green)' }} />
              ) : null}
              <span>Requester location</span>
            </div>
          </div>

          <div className={styles.statusPanel}>
            <div className={styles.statusSummary}>
              <p className={styles.statusCaption} aria-live="polite">
                <strong>{current.status}:</strong> {current.caption}
              </p>
              <button
                type="button"
                className={styles.playToggle}
                onClick={() => setIsPaused((prev) => !prev)}
                aria-pressed={isPaused}
              >
                {isPaused ? (
                  <>
                    <Play size={12} aria-hidden="true" />
                    <span>Resume</span>
                  </>
                ) : (
                  <>
                    <Pause size={12} aria-hidden="true" />
                    <span>Pause</span>
                  </>
                )}
              </button>
            </div>

            <div className={styles.lifecycleRail} role="group" aria-label="Request lifecycle stages">
              {STAGES.map((stage, index) => {
                const isCurrent = index === stageIndex;
                const isPast = index < stageIndex;
                return (
                  <button
                    key={stage.status}
                    type="button"
                    className={`${styles.stageButton} ${
                      isCurrent ? styles.stageButtonCurrent : isPast ? styles.stageButtonDone : ''
                    }`}
                    aria-pressed={isCurrent}
                    onClick={() => {
                      setStageIndex(index);
                      setIsPaused(true);
                    }}
                  >
                    <span className={styles.stageCode}>{stage.status}</span>
                    <span className={styles.stageTime}>
                      {index <= stageIndex ? stage.time : 'pending'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
