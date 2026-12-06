import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { Badge, Button, Card } from '../components/ui';

export function PhasePlaceholder({ title, phaseLabel, description }) {
  useEffect(() => {
    document.title = `${title} | NearAid`;
  }, [title]);

  return (
    <AppShell title={title}>
      <Card padding="padLg" radius="lg" style={{ display: 'grid', gap: '1rem', maxInlineSize: '40rem' }}>
        <div>
          <Badge variant="sky">{phaseLabel}</Badge>
        </div>
        <h1 style={{ fontSize: 'var(--text-2xl)' }}>{title}</h1>
        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>{description}</p>
        <div>
          <Button as={Link} to="/dashboard" variant="secondary" size="sm">
            <ArrowLeft size={15} aria-hidden="true" style={{ display: 'inline', verticalAlign: 'text-bottom', marginInlineEnd: '0.35rem' }} />
            Back to dashboard
          </Button>
        </div>
      </Card>
    </AppShell>
  );
}
