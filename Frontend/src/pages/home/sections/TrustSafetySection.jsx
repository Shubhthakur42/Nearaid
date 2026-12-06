import { Eye, PhoneCall, ShieldAlert, UserCheck } from 'lucide-react';
import homeStyles from '../Home.module.css';
import styles from './TrustSafetySection.module.css';

export function TrustSafetySection() {
  return (
    <section id="safety" className={`${homeStyles.section} ${homeStyles.sectionMuted}`} aria-labelledby="safety-heading">
      <div className="container">
        <div className={homeStyles.sectionHeader}>
          <h2 id="safety-heading" className={homeStyles.sectionTitle}>
            Trust, privacy, and clear limits
          </h2>
          <p className={homeStyles.sectionLead}>
            Emergency tools should be honest about who sees your details and what the software is—and is not—designed to replace.
          </p>
        </div>

        <div className={styles.layout}>
          <ul className={styles.points}>
            <li className={styles.point}>
              <div className={styles.pointIcon}>
                <UserCheck size={18} aria-hidden="true" />
              </div>
              <div>
                <h3 className={styles.pointTitle}>Human review for every responder</h3>
                <p className={styles.pointBody}>
                  Responders cannot self-approve. An administrator reviews each application and can deactivate any account if misuse occurs.
                </p>
              </div>
            </li>

            <li className={styles.point}>
              <div className={styles.pointIcon}>
                <Eye size={18} aria-hidden="true" />
              </div>
              <div>
                <h3 className={styles.pointTitle}>Scoped location and contact sharing</h3>
                <p className={styles.pointBody}>
                  While a request is open, approved responders nearby can see its location and details. The moment one responder accepts, unrelated responders lose access (returning 403) and only the requester, assigned responder, and admins can view the record.
                </p>
              </div>
            </li>

            <li className={styles.point}>
              <div className={styles.pointIcon}>
                <ShieldAlert size={18} aria-hidden="true" />
              </div>
              <div>
                <h3 className={styles.pointTitle}>Session security with httpOnly cookies</h3>
                <p className={styles.pointBody}>
                  Authentication uses short-lived access tokens and rotated refresh tokens stored in httpOnly cookies rather than browser storage.
                </p>
              </div>
            </li>
          </ul>

          <div className={styles.calloutStack}>
            <aside className={styles.emergencyCard} aria-label="Emergency services notice">
              <div className={styles.emergencyHead}>
                <PhoneCall size={18} aria-hidden="true" style={{ color: 'var(--red)' }} />
                <h3 className={styles.emergencyTitle}>Call 112 in a life-threatening emergency</h3>
              </div>
              <p className={styles.emergencyBody}>
                NearAid is a community coordination platform, not a replacement for ambulance, fire, or police dispatch. If someone is in immediate danger, call <strong>112</strong> first.
              </p>
            </aside>

            <div className={styles.honestCard}>
              <h3 className={styles.honestTitle}>Pre-launch community project</h3>
              <p className={styles.honestBody}>
                NearAid is currently a pre-launch learning and community project. We do not publish fabricated user counts, response-time promises, or paid endorsements.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
