import { useCallback, useEffect, useState } from 'react';
import { Plus, ShieldCheck, Star, Trash2 } from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { Badge, Button, EmptyState, Input, Modal, ConfirmDialog, Skeleton } from '../../components/ui';
import { useToast } from '../../context/useToast';
import { parseApiError } from '../../api/errors';
import {
  getEmergencyContacts,
  createEmergencyContact,
  updateEmergencyContact,
  deleteEmergencyContact,
  markEmergencyContactPrimary,
  sendEmergencyContactCode,
  confirmEmergencyContactCode,
} from '../../api/contacts';
import styles from './EmergencyContacts.module.css';

const EMPTY_FORM = {
  fullName: '',
  phone: '',
  relationship: '',
  email: '',
  isPrimary: false,
};

export function EmergencyContacts() {
  const toast = useToast();
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [otpTarget, setOtpTarget] = useState(null);
  const [otpCode, setOtpCode] = useState('');
  const [otpMessage, setOtpMessage] = useState('');

  const loadContacts = useCallback(async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      setContacts(await getEmergencyContacts());
    } catch (error) {
      setErrorMessage(parseApiError(error, 'Could not load emergency contacts.').message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = 'Emergency contacts | NearAid';
    let active = true;
    getEmergencyContacts()
      .then((items) => {
        if (active) setContacts(items);
      })
      .catch((error) => {
        if (active) {
          setErrorMessage(parseApiError(error, 'Could not load emergency contacts.').message);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFieldErrors({});
    setFormError('');
    setFormOpen(true);
  }

  function openEdit(contact) {
    setEditing(contact);
    setForm({
      fullName: contact.fullName,
      phone: contact.phone,
      relationship: contact.relationship,
      email: contact.email || '',
      isPrimary: contact.isPrimary,
    });
    setFieldErrors({});
    setFormError('');
    setFormOpen(true);
  }

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: '' }));
  }

  async function saveContact() {
    setSaving(true);
    setFieldErrors({});
    setFormError('');
    try {
      const payload = {
        ...form,
        email: form.email.trim() || null,
      };
      if (editing) await updateEmergencyContact(editing._id, payload);
      else await createEmergencyContact(payload);
      setFormOpen(false);
      toast.success(editing ? 'Emergency contact updated.' : 'Emergency contact added.');
      await loadContacts();
    } catch (error) {
      const parsed = parseApiError(error, 'Could not save the emergency contact.');
      setFieldErrors(parsed.fieldErrors);
      setFormError(parsed.message);
      toast.error(parsed.message);
    } finally {
      setSaving(false);
    }
  }

  async function setPrimary(contact) {
    try {
      await markEmergencyContactPrimary(contact._id);
      toast.success(`${contact.fullName} is now primary.`);
      await loadContacts();
    } catch (error) {
      toast.error(parseApiError(error, 'Could not change the primary contact.').message);
    }
  }

  async function requestCode(contact) {
    setOtpTarget(contact);
    setOtpCode('');
    setOtpMessage('');
    try {
      const result = await sendEmergencyContactCode(contact._id);
      setOtpMessage(
        result.delivery === 'skipped'
          ? 'Console SMS mode: ask the server operator for the verification code.'
          : 'Verification code requested.'
      );
    } catch (error) {
      setOtpMessage(parseApiError(error, 'Could not send a verification code.').message);
    }
  }

  async function confirmCode() {
    if (!otpTarget) return;
    try {
      await confirmEmergencyContactCode(otpTarget._id, otpCode);
      toast.success(`${otpTarget.fullName} is now verified.`);
      setOtpTarget(null);
      setOtpCode('');
      await loadContacts();
    } catch (error) {
      toast.error(parseApiError(error, 'Could not verify the code.').message);
    }
  }

  async function removeContact() {
    if (!deleteTarget) return;
    try {
      await deleteEmergencyContact(deleteTarget._id);
      toast.success(`${deleteTarget.fullName} was removed.`);
      setDeleteTarget(null);
      await loadContacts();
    } catch (error) {
      toast.error(parseApiError(error, 'Could not delete the emergency contact.').message);
    }
  }

  return (
    <AppShell title="Emergency contacts">
      <div className={styles.page}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>Emergency contacts</h1>
            <p className={styles.subtitle}>
              Add up to five people who can receive SOS alerts. Only verified phone numbers receive alerts.
            </p>
          </div>
          <Button onClick={openCreate} disabled={contacts.length >= 5}>
            <Plus size={16} aria-hidden="true" />
            Add contact
          </Button>
        </div>

        {errorMessage ? (
          <div className={styles.errorBox} role="alert">
            <span>{errorMessage}</span>
            <Button variant="secondary" size="sm" onClick={loadContacts}>Retry</Button>
          </div>
        ) : null}

        {loading ? (
          <div className={styles.list}>
            {[1, 2].map((item) => <Skeleton key={item} height="7rem" />)}
          </div>
        ) : contacts.length === 0 ? (
          <EmptyState
            icon={ShieldCheck}
            title="No emergency contacts yet"
            description="Add a trusted person who should be contacted if you activate SOS."
            action={<Button onClick={openCreate}>Add your first contact</Button>}
          />
        ) : (
          <div className={styles.list}>
            {contacts.map((contact) => (
              <article key={contact._id} className={styles.card}>
                <div className={styles.cardTop}>
                  <div>
                    <h2 className={styles.cardName}>{contact.fullName}</h2>
                    <p className={styles.cardMeta}>{contact.relationship} · {contact.phone}</p>
                  </div>
                  <div className={styles.badges}>
                    {contact.isPrimary ? <Badge variant="teal" dot>Primary</Badge> : null}
                    <Badge variant={contact.verified ? 'green' : 'amber'} dot>
                      {contact.verified ? 'Verified' : 'Unverified'}
                    </Badge>
                  </div>
                </div>
                <div className={styles.actions}>
                  {!contact.isPrimary ? (
                    <Button variant="secondary" size="sm" onClick={() => setPrimary(contact)}>
                      <Star size={14} aria-hidden="true" /> Make primary
                    </Button>
                  ) : null}
                  {!contact.verified ? (
                    <Button variant="secondary" size="sm" onClick={() => requestCode(contact)}>
                      Verify phone
                    </Button>
                  ) : null}
                  <Button variant="secondary" size="sm" onClick={() => openEdit(contact)}>Edit</Button>
                  <Button variant="emergency" size="sm" onClick={() => setDeleteTarget(contact)}>
                    <Trash2 size={14} aria-hidden="true" /> Delete
                  </Button>
                </div>
              </article>
            ))}
          </div>
        )}

        <Modal
          open={formOpen}
          onClose={saving ? undefined : () => setFormOpen(false)}
          title={editing ? 'Edit emergency contact' : 'Add emergency contact'}
          footer={
            <>
              <Button variant="secondary" onClick={() => setFormOpen(false)} disabled={saving}>Cancel</Button>
              <Button onClick={saveContact} loading={saving}>{editing ? 'Save changes' : 'Add contact'}</Button>
            </>
          }
        >
          <div className={styles.form}>
            {formError ? <p className={styles.formError} role="alert">{formError}</p> : null}
            <Input label="Full name" value={form.fullName} onChange={(event) => updateField('fullName', event.target.value)} error={fieldErrors.fullName} />
            <Input label="Phone" type="tel" placeholder="+91..." hint="Use an Indian mobile number or include its country code." value={form.phone} onChange={(event) => updateField('phone', event.target.value)} error={fieldErrors.phone} />
            <Input label="Relationship" value={form.relationship} onChange={(event) => updateField('relationship', event.target.value)} error={fieldErrors.relationship} />
            <Input label="Email" type="email" optionalLabel="Optional" value={form.email} onChange={(event) => updateField('email', event.target.value)} error={fieldErrors.email} />
            <label className={styles.checkbox}>
              <input type="checkbox" checked={form.isPrimary} onChange={(event) => updateField('isPrimary', event.target.checked)} />
              <span>Make this the primary contact</span>
            </label>
          </div>
        </Modal>

        <Modal
          open={Boolean(otpTarget)}
          onClose={() => setOtpTarget(null)}
          title="Verify phone number"
          footer={
            <>
              <Button variant="secondary" onClick={() => setOtpTarget(null)}>Cancel</Button>
              <Button onClick={confirmCode} disabled={!/^\d{6}$/.test(otpCode)}>Verify</Button>
            </>
          }
        >
          <p className={styles.modalText}>
            Enter the 6-digit code sent for {otpTarget?.fullName}. {otpMessage}
          </p>
          <Input label="Verification code" inputMode="numeric" maxLength={6} value={otpCode} onChange={(event) => setOtpCode(event.target.value.replace(/\D/g, ''))} />
        </Modal>

        <ConfirmDialog
          open={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          onConfirm={removeContact}
          title="Delete emergency contact?"
          description={`Remove ${deleteTarget?.fullName || 'this contact'} from your trusted contacts?`}
          confirmLabel="Delete"
          cancelLabel="Keep contact"
          variant="emergency"
        />
      </div>
    </AppShell>
  );
}
