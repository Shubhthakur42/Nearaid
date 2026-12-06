import { Link } from 'react-router-dom';
import { PhoneCall } from 'lucide-react';
import { BrandMark } from './BrandMark';
import styles from './Footer.module.css';

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.notice} role="note">
          <PhoneCall size={18} className={styles.noticeIcon} aria-hidden="true" />
          <p className={styles.noticeText}>
            <strong>Not a replacement for emergency services.</strong> In any life-threatening situation, call{' '}
            <strong>112</strong> (or your local emergency number) first.
          </p>
          <a href="tel:112" className={styles.noticeLink}>
            Call 112
          </a>
        </div>

        <div className={styles.grid}>
          <div className={styles.brandCol}>
            <BrandMark to="/" size="sm" />
            <p className={styles.summary}>
              Community emergency coordination built around clear responder accountability and live status tracking from open alert to resolution.
            </p>
          </div>

          <div>
            <h2 className={styles.colHeading}>Platform</h2>
            <ul className={styles.linkList}>
              <li>
                <a href="/#how-it-works" className={styles.link}>
                  How it works
                </a>
              </li>
              <li>
                <a href="/#features" className={styles.link}>
                  Features
                </a>
              </li>
              <li>
                <a href="/#two-modes" className={styles.link}>
                  One account, two modes
                </a>
              </li>
              <li>
                <a href="/#safety" className={styles.link}>
                  Trust and safety
                </a>
              </li>
              <li>
                <a href="/#faq" className={styles.link}>
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h2 className={styles.colHeading}>Account</h2>
            <ul className={styles.linkList}>
              <li>
                <Link to="/register" className={styles.link}>
                  Create account
                </Link>
              </li>
              <li>
                <Link to="/login" className={styles.link}>
                  Log in
                </Link>
              </li>
              <li>
                <Link to="/about" className={styles.link}>
                  About
                </Link>
              </li>
              <li>
                <Link to="/privacy" className={styles.link}>
                  Privacy
                </Link>
              </li>
              <li>
                <Link to="/terms" className={styles.link}>
                  Terms
                </Link>
              </li>
              <li>
                <Link to="/contact" className={styles.link}>
                  Contact
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className={styles.bottom}>
          <p>NearAid — Built as a pre-launch learning project.</p>
          <p>Community response works alongside, never instead of, public emergency dispatch.</p>
        </div>
      </div>
    </footer>
  );
}
