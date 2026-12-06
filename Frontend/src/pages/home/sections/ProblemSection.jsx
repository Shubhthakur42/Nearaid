import { AlertCircle, EyeOff, Users } from 'lucide-react';
import homeStyles from '../Home.module.css';
import styles from './ProblemSection.module.css';

const FAILURE_POINTS = [
  {
    icon: AlertCircle,
    title: 'An alert goes out, and silence comes back',
    body: 'Most panic buttons send a message into a void. If nobody answers, you do not know whether the alert failed or no one was near enough to see it.',
  },
  {
    icon: Users,
    title: 'Everyone is pinged, so nobody owns it',
    body: 'Group chats and broadcast alerts create the bystander effect—each person assumes someone else is already stepping in.',
  },
  {
    icon: EyeOff,
    title: 'You cannot tell if help is actually moving',
    body: 'Without a clear handoff from accepted to on-the-way, the person waiting is left guessing when to stay put or try another route.',
  },
];

export function ProblemSection() {
  return (
    <section className={`${homeStyles.section} ${homeStyles.sectionMuted}`} aria-labelledby="problem-heading">
      <div className={`container ${styles.grid}`}>
        <div className={styles.intro}>
          <h2 id="problem-heading" className={styles.title}>
            Why another SOS button isn’t enough
          </h2>
          <p className={styles.lead}>
            Sending an alert takes two seconds. What matters in an emergency is what happens right after—who steps up, who can see it, and whether you can follow progress.
          </p>
        </div>

        <ul className={styles.list}>
          {FAILURE_POINTS.map((point) => {
            const Icon = point.icon;
            return (
              <li key={point.title} className={styles.item}>
                <div className={styles.iconBox}>
                  <Icon size={20} aria-hidden="true" />
                </div>
                <div>
                  <h3 className={styles.itemTitle}>{point.title}</h3>
                  <p className={styles.itemBody}>{point.body}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
