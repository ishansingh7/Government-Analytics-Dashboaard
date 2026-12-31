import { lazy, Suspense, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
const CitizenDashboard = lazy(() => import('./CitizenDashboard'));
const MinistryDashboard = lazy(() => import('./MinistryDashboard'));
const GovAdminDashboard = lazy(() => import('./GovAdminDashboard'));

const Dashboard = () => {
  const { user } = useContext(AuthContext);

  if (!user) return null;

  const Page = {
    citizen: CitizenDashboard,
    ministry_admin: MinistryDashboard,
    gov_admin: GovAdminDashboard,
    super_admin: GovAdminDashboard
  }[user.role];
  return Page ? <Suspense fallback={<p role="status">Loading dashboard...</p>}><Page/></Suspense> : <p>Unknown role</p>;
};

export default Dashboard;
