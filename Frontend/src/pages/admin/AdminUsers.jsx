import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { getAdminUsers, setUserActiveStatus } from '../../api/admin';
import { parseApiError } from '../../api/errors';
import { useAuth } from '../../context/useAuth';
import { useToast } from '../../context/useToast';
import { getResponderStatusMeta } from '../../utils/status';
import { AppShell } from '../../components/layout/AppShell';
import { Badge, Button, ConfirmDialog, Input, Select, Skeleton } from '../../components/ui';
import styles from './Admin.module.css';

const PAGE_SIZE = 20;

export function AdminUsers() {
  const { user: actingAdmin } = useAuth();
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [role, setRole] = useState('');
  const [responderStatus, setResponderStatus] = useState('');
  const [search, setSearch] = useState('');
  const [skip, setSkip] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [confirmation, setConfirmation] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async (nextSkip = 0, append = false) => {
    if (append) setLoadingMore(true);
    else setLoading(true);
    setErrorMessage('');
    try {
      const params = { skip: nextSkip, limit: PAGE_SIZE };
      if (role) params.role = role;
      if (responderStatus) params.responderStatus = responderStatus;
      const data = await getAdminUsers(params);
      setUsers((current) => (append ? [...current, ...data] : data));
      setSkip(nextSkip);
    } catch (error) {
      setErrorMessage(parseApiError(error, 'Could not load users.').message);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [role, responderStatus]);

  useEffect(() => {
    document.title = 'Users | NearAid';
    const timeoutId = window.setTimeout(() => load(), 0);
    return () => window.clearTimeout(timeoutId);
  }, [load]);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return users;
    return users.filter((item) =>
      `${item.name || ''} ${item.email || ''}`.toLowerCase().includes(query)
    );
  }, [users, search]);

  async function handleStatusChange() {
    if (!confirmation) return;
    setSubmitting(true);
    setErrorMessage('');
    try {
      await setUserActiveStatus(confirmation.user._id, confirmation.isActive);
      setUsers((current) =>
        current.map((item) =>
          item._id === confirmation.user._id ? { ...item, isActive: confirmation.isActive } : item
        )
      );
      toast.success(confirmation.isActive ? 'User activated.' : 'User deactivated.');
      setConfirmation(null);
    } catch (error) {
      setErrorMessage(parseApiError(error, 'Could not update this account.').message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppShell title="Users">
      <div className={styles.page}>
        <header className={styles.header}>
          <div>
            <h1 className={styles.title}>Users</h1>
            <p className={styles.subtitle}>Search accounts and manage responder eligibility and account access.</p>
          </div>
          <Button variant="secondary" onClick={() => load()}>
            <RefreshCw size={16} aria-hidden="true" /> Refresh
          </Button>
        </header>

        {errorMessage ? (
          <div className={styles.errorBox} role="alert">
            <AlertCircle size={18} aria-hidden="true" /><span>{errorMessage}</span>
          </div>
        ) : null}

        <div className={styles.toolbar}>
          <div className={styles.search}>
            <Input
              label="Search name or email"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search users"
            />
          </div>
          <Select
            label="Role"
            value={role}
            onChange={(event) => setRole(event.target.value)}
            options={[
              { value: '', label: 'All roles' },
              { value: 'user', label: 'User' },
              { value: 'admin', label: 'Admin' },
            ]}
          />
          <Select
            label="Responder status"
            value={responderStatus}
            onChange={(event) => setResponderStatus(event.target.value)}
            options={[
              { value: '', label: 'All statuses' },
              { value: 'none', label: 'Standard user' },
              { value: 'pending', label: 'Pending' },
              { value: 'approved', label: 'Approved' },
              { value: 'rejected', label: 'Rejected' },
            ]}
          />
        </div>

        {loading ? (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <tbody>
                {[1, 2, 3].map((item) => (
                  <tr key={item}>
                    <td><Skeleton height="1.25rem" width="12rem" /></td>
                    <td><Skeleton height="1.25rem" width="10rem" /></td>
                    <td><Skeleton height="2rem" width="7rem" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Responder</th>
                  <th>Account</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((account) => {
                  const responderMeta = getResponderStatusMeta(account.responderStatus);
                  const isSelf = String(account._id) === String(actingAdmin?._id);
                  return (
                    <tr key={account._id}>
                      <td>
                        <strong>{account.name}</strong>
                        <div className={styles.itemMeta}>{account.email}</div>
                      </td>
                      <td>{account.role}</td>
                      <td><Badge variant={responderMeta.variant}>{responderMeta.label}</Badge></td>
                      <td>
                        <Badge variant={account.isActive ? 'green' : 'red'}>
                          {account.isActive ? 'Active' : 'Deactivated'}
                        </Badge>
                      </td>
                      <td>
                        {isSelf ? (
                          <span className={styles.itemMeta}>Your account</span>
                        ) : (
                          <Button
                            variant={account.isActive ? 'dangerOutline' : 'secondary'}
                            size="sm"
                            onClick={() =>
                              setConfirmation({
                                user: account,
                                isActive: !account.isActive,
                              })
                            }
                          >
                            {account.isActive ? 'Deactivate' : 'Activate'}
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {filteredUsers.length === 0 ? (
              <div className={styles.panel}>No users match the current filters.</div>
            ) : null}
          </div>
        )}

        {users.length >= PAGE_SIZE ? (
          <div className={styles.loadMore}>
            <Button variant="secondary" onClick={() => load(skip + PAGE_SIZE, true)} loading={loadingMore}>
              Load more
            </Button>
          </div>
        ) : null}
      </div>

      <ConfirmDialog
        open={Boolean(confirmation)}
        onClose={() => setConfirmation(null)}
        onConfirm={handleStatusChange}
        title={confirmation?.isActive ? 'Activate this account?' : 'Deactivate this account?'}
        description={
          confirmation
            ? confirmation.isActive
              ? `${confirmation.user.name} will be able to log in and use NearAid again.`
              : `${confirmation.user.name} will be signed out and unable to log in until reactivated.`
            : ''
        }
        confirmLabel={confirmation?.isActive ? 'Activate account' : 'Deactivate account'}
        variant={confirmation?.isActive ? 'primary' : 'dangerOutline'}
        loading={submitting}
      />
    </AppShell>
  );
}
