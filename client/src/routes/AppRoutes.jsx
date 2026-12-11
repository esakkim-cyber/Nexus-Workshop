import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import PublicOnlyRoute from './PublicOnlyRoute';
import RoleRoute from './RoleRoute';
import LoadingScreen from '../components/LoadingScreen';
import { ROLES } from '../utils/constants';

// Route-level code splitting keeps the Three.js runtime (used by the landing
// page, auth screens and app shell) out of the initial bundle so first paint
// stays fast; each surface streams in behind a lightweight loading screen.
const Welcome = lazy(() => import('../pages/Welcome'));
const Login = lazy(() => import('../pages/Login'));
const Register = lazy(() => import('../pages/Register'));
const DashboardLayout = lazy(() => import('../layouts/DashboardLayout'));
const Dashboard = lazy(() => import('../pages/Dashboard'));
const Tasks = lazy(() => import('../pages/Tasks'));
const Team = lazy(() => import('../pages/Team'));
const Profile = lazy(() => import('../pages/Profile'));
const Settings = lazy(() => import('../pages/Settings'));
const Unauthorized = lazy(() => import('../pages/Unauthorized'));
const NotFound = lazy(() => import('../pages/NotFound'));

/**
 * Application route table.
 * - PublicOnlyRoute keeps signed-in users out of the auth screens.
 * - ProtectedRoute requires a session and renders the app shell.
 * - RoleRoute enforces administrator-only areas on the client (the server
 *   remains the source of truth for every protected API call).
 */
export default function AppRoutes() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <Routes>
        <Route element={<PublicOnlyRoute />}>
          <Route path="/" element={<Welcome />} />
          <Route path="/welcome" element={<Welcome />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route element={<RoleRoute allow={[ROLES.ADMIN]} />}>
              <Route path="/team" element={<Team />} />
            </Route>
            <Route path="/profile" element={<Profile />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
        </Route>

        <Route path="/403" element={<Unauthorized />} />
        <Route path="/404" element={<NotFound />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
