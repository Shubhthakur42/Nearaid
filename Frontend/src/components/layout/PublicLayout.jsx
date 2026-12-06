import { Footer } from './Footer';
import { PublicNavbar } from './PublicNavbar';

export function PublicLayout({ children }) {
  return (
    <div style={{ minBlockSize: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to main content
      </a>
      <PublicNavbar />
      <main id="main-content" tabIndex={-1} style={{ flex: '1 0 auto' }}>
        {children}
      </main>
      <Footer />
    </div>
  );
}
