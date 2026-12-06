import { CheckCircle2, MapPin, UserCheck } from 'lucide-react';
import homeStyles from '../Home.module.css';
import styles from './HowItWorksSection.module.css';

const STEPS = [
  {
    number: '01',
    icon: MapPin,
    title: 'Report the emergency',
    body: 'Choose the emergency type and severity, add optional context, and share your current GPS coordinates. Your request enters the network immediately.',
    stateLabel: 'Status: open',
  },
  {
    number: '02',
    icon: UserCheck,
    title: 'One approved responder accepts',
    body: 'Only admin-approved responders nearby can see open requests. The first responder to accept locks the request so two people never collide.',
    stateLabel: 'Status: accepted → responding',
  },
  {
    number: '03',
    icon: CheckCircle2,
    title: 'Track it until resolved',
    body: 'See the assigned responder’s name and phone number, follow live status updates as they head your way, and keep a timestamped record when closed.',
    stateLabel: 'Status: resolved',
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className={homeStyles.section} aria-labelledby="how-heading">
      <div className="container">
        <div className={homeStyles.sectionHeader}>
          <h2 id="how-heading" className={homeStyles.sectionTitle}>
            How NearAid works
          </h2>
          <p className={homeStyles.sectionLead}>
            A structured sequence designed to turn an urgent alert into one clear responder and a visible timeline.
          </p>
        </div>

        <ol className={styles.steps}>
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <li key={step.number} className={styles.step}>
                <div className={styles.stepTop}>
                  <span className={styles.stepNumber}>Step {step.number}</span>
                  <Icon size={20} className={styles.stepIcon} aria-hidden="true" />
                </div>
                <h3 className={styles.stepTitle}>{step.title}</h3>
                <p className={styles.stepBody}>{step.body}</p>
                <p className={styles.statusTag}>{step.stateLabel}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
