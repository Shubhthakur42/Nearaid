import { useEffect } from 'react';
import { Mail } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import styles from './StaticPages.module.css';

const pages = {
  how: {
    title: 'How NearAid works',
    lede: 'A report becomes a clear, visible response instead of an untracked alert.',
    sections: [
      ['1. Report', 'Choose an emergency type and severity, add useful context, and share your location. In a life-threatening situation, call 112 first.'],
      ['2. Match', 'Approved responders in the selected area can see open requests. One responder can accept a request, so responsibility is clear and double-acceptance is prevented.'],
      ['3. Track', 'The requester follows accepted, responding, and resolved status. The assigned responder updates progress until the request is resolved.'],
    ],
  },
  safety: {
    title: 'Safety and trust',
    lede: 'NearAid uses account review and status visibility to keep the community response understandable.',
    sections: [
      ['Responder review', 'Users apply with a background note. An administrator approves or rejects the application before nearby emergency access is enabled.'],
      ['Shared information', 'At the matching stage, a requester shares only the emergency details and location needed for a response. Once a responder is assigned, names and available phone details may be visible to involved users.'],
      ['Emergency services', 'NearAid is a community project and not a replacement for police, fire, ambulance, or public emergency dispatch. Call 112 for immediate danger.'],
    ],
  },
  about: {
    title: 'About NearAid',
    lede: 'NearAid is a pre-launch learning project for accountable community emergency coordination.',
    sections: [
      ['Why it exists', 'An emergency alert is only useful if someone can take responsibility and the person in distress can see progress. NearAid makes the transition from open to resolved visible.'],
      ['What is built', 'Account authentication, responder applications, emergency reporting, proximity matching, assignment, status tracking, admin review, and platform oversight.'],
    ],
  },
  privacy: {
    title: 'Privacy',
    lede: 'Placeholder privacy notice for this learning project.',
    sections: [
      ['Information used', 'NearAid stores account details, responder application notes, emergency type and description, location coordinates, and status timestamps.'],
      ['Who can see it', 'Requesters and assigned responders can view the information needed for an emergency. Approved responders may view open requests nearby. Administrators can monitor platform records.'],
      ['Limitations', 'This project is not a production privacy or security certification. Do not enter sensitive personal, medical, or legal information beyond what is necessary for the emergency.'],
    ],
  },
  terms: {
    title: 'Terms',
    lede: 'NearAid is provided as a community learning project without public emergency-service guarantees.',
    sections: [
      ['Use', 'Use NearAid lawfully and provide accurate information. Do not submit false emergencies or impersonate a responder.'],
      ['Emergency services', 'For immediate danger or a life-threatening emergency, call 112 or the appropriate local emergency number first.'],
      ['Availability', 'Features may change, data may be reset, and the service may be unavailable during development.'],
    ],
  },
};

function StaticArticle({ pageKey }) {
  const page = pages[pageKey];
  useEffect(() => {
    document.title = `${page.title} | NearAid`;
  }, [page]);

  return (
    <PublicLayout>
      <div className={styles.page}>
        <article className={styles.article}>
          <h1 className={styles.title}>{page.title}</h1>
          <p className={styles.lede}>{page.lede}</p>
          <div className={styles.content}>
            {page.sections.map(([title, copy]) => (
              <section className={styles.section} key={title}>
                <h2 className={styles.sectionTitle}>{title}</h2>
                <p>{copy}</p>
              </section>
            ))}
          </div>
        </article>
      </div>
    </PublicLayout>
  );
}

export function HowItWorksPage() { return <StaticArticle pageKey="how" />; }
export function SafetyPage() { return <StaticArticle pageKey="safety" />; }
export function AboutPage() { return <StaticArticle pageKey="about" />; }
export function PrivacyPage() { return <StaticArticle pageKey="privacy" />; }
export function TermsPage() { return <StaticArticle pageKey="terms" />; }

export function ContactPage() {
  useEffect(() => {
    document.title = 'Contact | NearAid';
  }, []);
  return (
    <PublicLayout>
      <div className={styles.page}>
        <article className={styles.article}>
          <h1 className={styles.title}>Contact</h1>
          <p className={styles.lede}>NearAid does not collect contact forms or support tickets in this project.</p>
          <div className={styles.content}>
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Project contact</h2>
              <p>
                Use your email application to contact the project owner when a real contact address is provided.
              </p>
              <a className={styles.link} href="mailto:contact@nearaid.local">
                <Mail size={16} aria-hidden="true" style={{ display: 'inline', marginInlineEnd: '0.35rem' }} />
                contact@nearaid.local
              </a>
            </section>
            <aside className={styles.callout} role="note">
              If someone is in immediate danger, call 112. Email is not monitored for emergency response.
            </aside>
          </div>
        </article>
      </div>
    </PublicLayout>
  );
}
