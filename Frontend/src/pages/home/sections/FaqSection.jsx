import { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import homeStyles from '../Home.module.css';
import styles from './FaqSection.module.css';

const FAQ_ITEMS = [
  {
    id: 'verification',
    question: 'How are responders verified before they can accept requests?',
    answer:
      'Every account starts as a standard user with responderStatus set to none. To become a responder, you submit a short background note (10 to 300 characters). An administrator reviews the application and either approves or rejects it. Only approved responders can view nearby open emergencies or accept one.',
  },
  {
    id: 'privacy',
    question: 'Who can see my location and phone number?',
    answer:
      'While your request is open, approved responders searching nearby can see the emergency type, severity, coordinates, and requester details needed to respond. Once a responder accepts, other responders can no longer view the request (the API returns 403), leaving access limited to you, the assigned responder, and administrators.',
  },
  {
    id: 'double-accept',
    question: 'Can two responders accept the same emergency at once?',
    answer:
      'No. Acceptance is guarded on the server so only one responder can claim an open request. If two responders tap Accept at nearly the same moment, the first succeeds and the second receives a 409 conflict response.',
  },
  {
    id: 'cancel',
    question: 'Can I cancel a request after reporting it?',
    answer:
      'Yes, as long as the request status is still open. Once a responder has accepted the request, cancellation by the requester is disabled so both sides stay synchronized on the active response.',
  },
  {
    id: 'replace-112',
    question: 'Is NearAid a replacement for calling 112?',
    answer:
      'No. NearAid is a community emergency coordination tool and does not connect to public dispatch centers. In any life-threatening situation, call 112 (or your local emergency number) first.',
  },
  {
    id: 'one-account',
    question: 'Do I need separate accounts to ask for help and to respond?',
    answer:
      'No. NearAid uses one standard user account for both modes. An approved responder can still create emergency requests whenever they need help, and your own open requests are never shown in your nearby responder feed.',
  },
];

export function FaqSection() {
  const [openId, setOpenId] = useState(FAQ_ITEMS[0].id);
  const baseId = useId();

  return (
    <section id="faq" className={`${homeStyles.section} ${styles.section}`} aria-labelledby="faq-heading">
      <div className={`container ${styles.layout}`}>
        <div className={styles.intro}>
          <h2 id="faq-heading" className={styles.title}>
            Frequently asked questions
          </h2>
          <p className={styles.lead}>
            Straight answers about verification, privacy, single-responder locking, and when to call 112.
          </p>
        </div>

        <div className={styles.list}>
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            const buttonId = `${baseId}-btn-${item.id}`;
            const panelId = `${baseId}-panel-${item.id}`;

            return (
              <div key={item.id} className={styles.item}>
                <h3 className={styles.heading}>
                  <button
                    id={buttonId}
                    type="button"
                    className={styles.trigger}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      size={18}
                      aria-hidden="true"
                      className={`${styles.chevron} ${isOpen ? styles.chevronOpen : ''}`}
                    />
                  </button>
                </h3>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  hidden={!isOpen}
                  className={styles.panel}
                >
                  <p>{item.answer}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
