import './App.css';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { SidebarProvider, useSidebar } from './context/SidebarContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Sidebar from './components/layout/Sidebar';
import LoginPage from './pages/LoginPage';
import ActivationPage from './pages/ActivationPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import EmployeeDashboard from './pages/employee/EmployeeDashboard';
import MyAttendancePage from './pages/employee/MyAttendancePage';
import MyProjectsPage from './pages/employee/MyProjectsPage';
import MyProfilePage from './pages/employee/MyProfilePage';
import MyMeetingsPage from './pages/employee/MyMeetingsPage';
import MyLeavesPage from './pages/employee/MyLeavesPage';
import LeaveApprovalsPage from './pages/leave/LeaveApprovalsPage';
import CreateMeetingPage from './pages/meetings/CreateMeetingPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import RoleDashboard from './pages/dashboard/RoleDashboard';
import ListEmployeeComponent from './components/ListEmployeeComponent';
import EmployeeComponent from './components/EmployeeComponent';
import ListDepartmentComponent from './components/ListDepartmentComponent';
import DepartmentComponent from './components/DepartmentComponent';
import AttendancePage from './components/Attendance/AttendancePage';
import CalendarPage from './pages/calendar/CalendarPage';
import NotificationsPage from './pages/notifications/NotificationsPage';
import NotFoundPage from './pages/NotFoundPage';
import ProjectManagementPage from './pages/projects/ProjectManagementPage';

const managementRoles = ['HR', 'MANAGER', 'ADMIN'];
const peopleRoles = ['HR', 'ADMIN'];

function PublicRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : children;
}

function FeaturePending({ title }) {
  return (
    <main style={{ padding: '40px', color: '#e2e8f0' }}>
      <h1 style={{ fontSize: '24px', marginBottom: '8px' }}>{title}</h1>
      <p style={{ color: '#94a3b8' }}>This page will be available in a later implementation phase.</p>
    </main>
  );
}

function RoleDashboardRouter() {
  const { role } = useAuth();
  if (role === 'EMPLOYEE') return <EmployeeDashboard />;
  if (role === 'ADMIN') return <AdminDashboard />;
  if (role === 'MANAGER') return <RoleDashboard role="MANAGER" />;
  if (role === 'HR') return <RoleDashboard role="HR" />;
  return <Navigate to="/login" replace />;
}

function AuthenticatedLayout() {
  const { collapsed, mobileOpen, toggleMobile, isMobile } = useSidebar();

  // Desktop: shift content right by sidebar width.
  // Mobile: no margin shift (sidebar overlays content).
  const sidebarW = isMobile ? '0px' : (collapsed ? 'var(--sidebar-w-collapsed, 72px)' : 'var(--sidebar-w, 256px)');

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-base, #080d1a)' }}>
      <Sidebar />
      <div
        className="authenticated-layout-content"
        style={{
          marginLeft: sidebarW,
          flex: 1,
          minWidth: 0,
          transition: 'var(--content-transition, margin-left 0.28s cubic-bezier(0.4,0,0.2,1))',
        }}
      >
        {/* Mobile hamburger — shown only on small screens */}
        {isMobile && (
          <button
            onClick={toggleMobile}
            aria-label="Open navigation"
            aria-expanded={mobileOpen}
            style={{
              position: 'fixed',
              top: 14,
              left: 14,
              zIndex: 45,
              width: 40,
              height: 40,
              borderRadius: 10,
              border: '1px solid var(--border, #1e2d45)',
              background: 'var(--bg-card, #111827)',
              color: 'var(--text-secondary, #94a3b8)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <line x1="3" y1="6"  x2="21" y2="6"  />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
        )}

        <Routes>
          <Route path="/dashboard" element={<RoleDashboardRouter />} />
          <Route path="/my-profile" element={<MyProfilePage />} />
          <Route path="/my-attendance" element={<MyAttendancePage />} />
          <Route path="/my-projects" element={<MyProjectsPage />} />
          <Route path="/my-leaves" element={<MyLeavesPage />} />
          <Route path="/my-meetings" element={<MyMeetingsPage />} />
          <Route path="/create-meeting" element={<ProtectedRoute roles={['HR', 'MANAGER']}><CreateMeetingPage /></ProtectedRoute>} />
          <Route path="/leave-approvals" element={<ProtectedRoute roles={['MANAGER', 'HR', 'ADMIN']}><LeaveApprovalsPage /></ProtectedRoute>} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/employees" element={<ProtectedRoute roles={managementRoles}><ListEmployeeComponent /></ProtectedRoute>} />
          <Route path="/add-employee" element={<ProtectedRoute roles={peopleRoles}><EmployeeComponent /></ProtectedRoute>} />
          <Route path="/edit-employee/:id" element={<ProtectedRoute roles={managementRoles}><EmployeeComponent /></ProtectedRoute>} />
          <Route path="/departments" element={<ProtectedRoute roles={peopleRoles}><ListDepartmentComponent /></ProtectedRoute>} />
          <Route path="/add-department" element={<ProtectedRoute roles={peopleRoles}><DepartmentComponent /></ProtectedRoute>} />
          <Route path="/edit-department/:id" element={<ProtectedRoute roles={peopleRoles}><DepartmentComponent /></ProtectedRoute>} />
          <Route path="/attendance" element={<ProtectedRoute roles={managementRoles}><AttendancePage /></ProtectedRoute>} />
          <Route path="/projects" element={<ProtectedRoute roles={['MANAGER', 'HR', 'ADMIN']}><ProjectManagementPage /></ProtectedRoute>} />
          <Route path="/admin/dashboard" element={<ProtectedRoute roles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </div>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/activate" element={<ActivationPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="*" element={<ProtectedRoute><SidebarProvider><AuthenticatedLayout /></SidebarProvider></ProtectedRoute>} />
    </Routes>
  );
}

export default App;
