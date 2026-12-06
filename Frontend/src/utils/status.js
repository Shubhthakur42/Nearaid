export const EMERGENCY_STATUS_META = {
  open: {
    label: 'Open',
    variant: 'amber',
    description: 'Waiting for an approved nearby responder to accept.',
  },
  accepted: {
    label: 'Accepted',
    variant: 'sky',
    description: 'A responder has claimed this request and is preparing to move.',
  },
  responding: {
    label: 'Responding',
    variant: 'teal',
    description: 'The assigned responder is on the way.',
  },
  resolved: {
    label: 'Resolved',
    variant: 'green',
    description: 'Help has arrived and the request is closed.',
  },
  cancelled: {
    label: 'Cancelled',
    variant: 'neutral',
    description: 'Cancelled by the requester while still open.',
  },
};

export const RESPONDER_STATUS_META = {
  none: {
    label: 'Standard user',
    variant: 'neutral',
  },
  pending: {
    label: 'Application pending',
    variant: 'amber',
  },
  approved: {
    label: 'Approved responder',
    variant: 'teal',
  },
  rejected: {
    label: 'Application rejected',
    variant: 'red',
  },
};

export const SEVERITY_META = {
  low: { label: 'Low', variant: 'neutral' },
  medium: { label: 'Medium', variant: 'sky' },
  high: { label: 'High', variant: 'amber' },
  critical: { label: 'Critical', variant: 'red' },
};

export const EMERGENCY_TYPE_LABELS = {
  medical: 'Medical',
  accident: 'Accident',
  harassment: 'Harassment',
  lost_person: 'Lost person',
  other: 'Other',
};

export function getEmergencyStatusMeta(status) {
  return EMERGENCY_STATUS_META[status] || { label: status || 'Unknown', variant: 'neutral', description: '' };
}

export function getResponderStatusMeta(status) {
  return RESPONDER_STATUS_META[status] || RESPONDER_STATUS_META.none;
}

export function getSeverityMeta(severity) {
  return SEVERITY_META[severity] || SEVERITY_META.medium;
}

export function getEmergencyTypeLabel(type) {
  return EMERGENCY_TYPE_LABELS[type] || type || 'Emergency';
}
