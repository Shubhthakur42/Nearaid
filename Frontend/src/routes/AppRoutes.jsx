import { Route, Routes, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { Home } from '../pages/home/Home';
import { Login } from '../pages/auth/Login';
import { Register } from '../pages/auth/Register';
import { Dashboard } from '../pages/dashboard/Dashboard';
import { NotFound } from '../pages/NotFound';
import { ReportEmergency } from '../pages/requester/ReportEmergency';
import { EmergencyTracker } from '../pages/requester/EmergencyTracker';
import { MyRequests } from '../pages/requester/MyRequests';
import { NearbyRequests } from '../pages/responder/NearbyRequests';
import { MyResponses } from '../pages/responder/MyResponses';
import { EmergencyContacts } from '../pages/settings/EmergencyContacts';
import { ActiveSos } from '../pages/sos/ActiveSos';
import { AdminOverview } from '../pages/admin/AdminOverview';
import { AdminApplications } from '../pages/admin/AdminApplications';
import { AdminUsers } from '../pages/admin/AdminUsers';
import { AdminEmergencies } from '../pages/admin/AdminEmergencies';
import {
  AboutPage,
  ContactPage,
  HowItWorksPage,
  PrivacyPage,
  SafetyPage,
  TermsPage,
} from '../pages/static/StaticPages';
import { GuestRoute, ProtectedRoute } from './ProtectedRoute';

export function AppRoutes() {
  const location = useLocation();
  const sosEnabled = import.meta.env.VITE_SOS_ENABLED === 'true';

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [location.pathname]);

  useEffect(() => {
    const meta = document.querySelector('meta[name="description"]');
    if (meta) {
      meta.setAttribute(
        'content',
        'NearAid connects people in distress with admin-approved community responders and visible emergency status tracking.'
      );
    }
  }, [location.pathname]);

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/how-it-works" element={<HowItWorksPage />} />
      <Route path="/safety" element={<SafetyPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/privacy" element={<PrivacyPage />} />
      <Route path="/terms" element={<TermsPage />} />
      <Route path="/contact" element={<ContactPage />} />

      <Route element={<GuestRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['user']} />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/emergency/new" element={<ReportEmergency />} />
        <Route path="/my-requests" element={<MyRequests />} />
        <Route
          path="/my-responses"
          element={<MyResponses />}
        />
        {sosEnabled ? (
          <>
            <Route path="/settings/emergency-contacts" element={<EmergencyContacts />} />
            <Route path="/sos/active" element={<ActiveSos />} />
          </>
        ) : null}
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['user']} requireApprovedResponder />}>
        <Route path="/nearby" element={<NearbyRequests />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['user', 'admin']} />}>
        <Route path="/emergency/:id" element={<EmergencyTracker />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
        <Route path="/admin" element={<AdminOverview />} />
        <Route path="/admin/applications" element={<AdminApplications />} />
        <Route path="/admin/users" element={<AdminUsers />} />
        <Route path="/admin/emergencies" element={<AdminEmergencies />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
