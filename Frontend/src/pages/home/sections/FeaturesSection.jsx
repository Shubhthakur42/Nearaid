import {
  Activity,
  ClipboardCheck,
  History,
  Lock,
  Radar,
  ShieldCheck,
} from 'lucide-react';
import homeStyles from '../Home.module.css';
import styles from './FeaturesSection.module.css';

const FEATURES = [
  {
    icon: ShieldCheck,
    title: 'Approved responders only',
    body: 'New accounts cannot view or accept emergency alerts. Users submit a background note and must be approved by an admin before responder tools unlock.',
  },
  {
    icon: Lock,
    title: 'One responder per request',
    body: 'Acceptance is atomic. Once a responder claims an open request, any competing accept attempt is rejected so responsibility never splits.',
  },
  {
    icon: Activity,
    title: 'Live status progression',
    body: 'Every request tracks timestamps across open, accepted, responding, and resolved—plus cancellation if the requester cancels while still open.',
  },
  {
    icon: Radar,
    title: 'Nearby geospatial matching',
    body: 'Approved responders query open requests within range sorted nearest-first. Your own requests are automatically excluded from your responder feed.',
  },
  {
    icon: History,
    title: 'Full request and response history',
    body: 'View every emergency you have reported alongside every emergency you have accepted and resolved, each linked to its complete timeline.',
  },
  {
    icon: ClipboardCheck,
    title: 'Admin oversight built in',
    body: 'Administrators review pending responder applications, activate or deactivate accounts, and monitor platform-wide emergencies and statistics.',
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className={`${homeStyles.section} ${homeStyles.sectionMuted}`} aria-labelledby="features-heading">
      <div className="container">
        <div className={homeStyles.sectionHeader}>
          <h2 id="features-heading" className={homeStyles.sectionTitle}>
            Built around clear accountability
          </h2>
          <p className={homeStyles.sectionLead}>
            Every capability on this page reflects what the NearAid platform enforces on the server—nothing decorative or speculative.
          </p>
        </div>

        <ul className={styles.grid}>
          {FEATURES.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.title} className={styles.cell}>
                <div className={styles.icon}>
                  <Icon size={18} aria-hidden="true" />
                </div>
                <div>
                  <h3 className={styles.title}>{item.title}</h3>
                  <p className={styles.body}>{item.body}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
