export const USER_NAVIGATION = [
  {
    group: 'Ask for help',
    items: [
      {
        id: 'dashboard-help',
        label: 'Overview',
        to: '/dashboard',
        icon: 'LayoutDashboard',
        end: true,
      },
      {
        id: 'report-emergency',
        label: 'Report emergency',
        to: '/emergency/new',
        icon: 'AlertTriangle',
        accent: 'emergency',
      },
      {
        id: 'my-requests',
        label: 'My requests',
        to: '/my-requests',
        icon: 'ClipboardList',
      },
      {
        id: 'emergency-contacts',
        label: 'Emergency contacts',
        to: '/settings/emergency-contacts',
        icon: 'Settings',
        feature: 'sos',
      },
    ],
  },
  {
    group: 'Help others',
    items: [
      {
        id: 'responder-hub',
        label: 'Responder mode',
        to: '/dashboard?mode=help',
        icon: 'HeartHandshake',
      },
      {
        id: 'nearby-requests',
        label: 'Nearby requests',
        to: '/nearby',
        icon: 'Radar',
        requireApprovedResponder: true,
      },
      {
        id: 'my-responses',
        label: 'My responses',
        to: '/my-responses',
        icon: 'ShieldCheck',
      },
    ],
  },
];

export const ADMIN_NAVIGATION = [
  {
    group: 'Administration',
    items: [
      {
        id: 'admin-overview',
        label: 'Overview',
        to: '/admin',
        icon: 'LayoutDashboard',
        end: true,
      },
      {
        id: 'admin-applications',
        label: 'Applications',
        to: '/admin/applications',
        icon: 'UserCheck',
      },
      {
        id: 'admin-users',
        label: 'Users',
        to: '/admin/users',
        icon: 'Users',
      },
      {
        id: 'admin-emergencies',
        label: 'Emergencies',
        to: '/admin/emergencies',
        icon: 'Activity',
      },
    ],
  },
];

export const PUBLIC_NAV_LINKS = [
  { label: 'How it works', href: '/#how-it-works' },
  { label: 'Features', href: '/#features' },
  { label: 'Safety', href: '/#safety' },
  { label: 'FAQ', href: '/#faq' },
];
