import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/useAuth';
import { AppShell } from '../../components/layout/AppShell';
import { Avatar, Badge, Button, Card } from '../../components/ui';

export function AdminStub() {
  const { user } = useAuth();

  useEffect(() => {
    document.title = 'Admin Overview | NearAid';
  }, []);

  return (
    <AppShell title="Admin overview">
      <Card padding="padLg" radius="lg" style={{ maxInlineSize: '42rem', display: 'grid', gap: '1.25rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
            <Avatar name={user?.name} size="lg" />
            <div>
              <h1 style={{ fontSize: 'var(--text-2xl)' }}>Admin console: {user?.name}</h1>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>{user?.email}</p>
            </div>
          </div>
          <Badge variant="sky" icon={ShieldAlert}>
            Administrator
          </Badge>
        </div>

        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
          The full Admin Console (Overview stats, Responder Applications review queue, Users directory, and Emergencies monitor) will be built in Phase 5.
        </p>

        <div>
          <Button as={Link} to="/" variant="secondary" size="sm">
            View public website
          </Button>
        </div>
      </Card>
    </AppShell>
  );
}
