import { Check, HeartHandshake, LifeBuoy } from 'lucide-react';
import { Badge } from '../../../components/ui';
import homeStyles from '../Home.module.css';
import styles from './TwoModesSection.module.css';

export function TwoModesSection() {
  return (
    <section id="two-modes" className={homeStyles.section} aria-labelledby="modes-heading">
      <div className="container">
        <div className={homeStyles.sectionHeader}>
          <h2 id="modes-heading" className={homeStyles.sectionTitle}>
            One account, two modes
          </h2>
          <p className={homeStyles.sectionLead}>
            Every member signs up with one standard account. The same person can report an emergency in the morning and help a neighbor in the afternoon.
          </p>
        </div>

        <div className={styles.split}>
          <article className={styles.modeCard}>
            <div className={styles.modeHead}>
              <h3 className={styles.modeTitle}>I need help</h3>
              <Badge variant="sky" icon={LifeBuoy}>
                Available immediately
              </Badge>
            </div>
            <p className={styles.modeBody}>
              Available to every active user account from day one—no extra verification required before asking for assistance.
            </p>
            <ul className={styles.bulletList}>
              <li className={styles.bullet}>
                <Check size={16} className={styles.bulletIcon} aria-hidden="true" />
                <span>Report medical, accident, harassment, lost-person, or other incidents.</span>
              </li>
              <li className={styles.bullet}>
                <Check size={16} className={styles.bulletIcon} aria-hidden="true" />
                <span>See who accepted your request and call them directly once matched.</span>
              </li>
              <li className={styles.bullet}>
                <Check size={16} className={styles.bulletIcon} aria-hidden="true" />
                <span>Cancel your request anytime while its status is still open.</span>
              </li>
            </ul>
          </article>

          <article className={styles.modeCard}>
            <div className={styles.modeHead}>
              <h3 className={styles.modeTitle}>I want to help</h3>
              <Badge variant="teal" icon={HeartHandshake}>
                Admin-approved
              </Badge>
            </div>
            <p className={styles.modeBody}>
              Responder access is gated so only reviewed community members can view nearby open alerts and claim them.
            </p>
            <ul className={styles.bulletList}>
              <li className={styles.bullet}>
                <Check size={16} className={styles.bulletIcon} aria-hidden="true" />
                <span>Browse open emergencies nearby sorted by distance from your location.</span>
              </li>
              <li className={styles.bullet}>
                <Check size={16} className={styles.bulletIcon} aria-hidden="true" />
                <span>Accept one request, mark when you are on the way, and close it when resolved.</span>
              </li>
              <li className={styles.bullet}>
                <Check size={16} className={styles.bulletIcon} aria-hidden="true" />
                <span>Your own requests stay hidden from your nearby feed so you can never claim your own.</span>
              </li>
            </ul>
          </article>
        </div>

        <div className={styles.pathway}>
          <h3 className={styles.pathwayTitle}>How becoming a responder works</h3>
          <div className={styles.pathwaySteps}>
            <div className={styles.pathwayStep}>
              <span className={styles.pathwayStepLabel}>1. Apply</span>
              <p className={styles.pathwayStepTitle}>Submit a short background note</p>
              <p className={styles.pathwayStepDesc}>
                Explain your training, first-aid background, or local familiarity in 10 to 300 characters.
              </p>
            </div>
            <div className={styles.pathwayStep}>
              <span className={styles.pathwayStepLabel}>2. Review</span>
              <p className={styles.pathwayStepTitle}>An administrator reviews your note</p>
              <p className={styles.pathwayStepDesc}>
                Your status stays pending while queued. If an application is rejected, you can revise and apply again.
              </p>
            </div>
            <div className={styles.pathwayStep}>
              <span className={styles.pathwayStepLabel}>3. Approved</span>
              <p className={styles.pathwayStepTitle}>Responder tools unlock in your dashboard</p>
              <p className={styles.pathwayStepDesc}>
                Once approved, you gain access to the nearby feed while keeping full ability to ask for help yourself.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
