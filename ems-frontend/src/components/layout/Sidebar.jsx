

import { createElement, useEffect, useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  MdAccessTime, MdApartment, MdCalendarToday, MdChevronLeft, MdDashboard,
  MdEvent, MdExitToApp, MdMenu, MdNotifications, MdPeople, MdPerson,
  MdWorkspaces, MdFactCheck, MdAddCircle, MdClose,
} from 'react-icons/md';
import { RiPulseFill } from 'react-icons/ri';
import { useAuth } from '../../context/AuthContext';
import { useSidebar } from '../../context/SidebarContext';
import { getUnreadCount } from '../../services/notificationService';

// Nav item definitions

const sharedItems = [
  { icon: MdDashboard,    label: 'Dashboard',      path: '/dashboard' },
  { icon: MdPerson,       label: 'My Profile',      path: '/my-profile' },
  { icon: MdAccessTime,   label: 'My Attendance',   path: '/my-attendance' },
  { icon: MdWorkspaces,   label: 'My Projects',     path: '/my-projects' },
  { icon: MdCalendarToday,label: 'My Leaves',       path: '/my-leaves' },
  { icon: MdEvent,        label: 'My Meetings',     path: '/my-meetings' },
  { icon: MdCalendarToday,label: 'Calendar',        path: '/calendar' },
  { icon: MdNotifications,label: 'Notifications',   path: '/notifications', notifications: true },
];

const leaveApprovalsItem = { icon: MdFactCheck,    label: 'Leave Approvals',      path: '/leave-approvals' };
const createMeetingItem  = { icon: MdAddCircle,    label: 'Create Meeting',        path: '/create-meeting' };
const withoutEmployeeProjects = sharedItems.filter(item => item.path !== '/my-projects');

const roleItems = {
  EMPLOYEE: sharedItems,
  MANAGER: [
    ...withoutEmployeeProjects,
    { icon: MdWorkspaces, label: 'Manage Projects',      path: '/projects' },
    createMeetingItem, leaveApprovalsItem,
    { icon: MdPeople,     label: 'Team Employees',      path: '/employees' },
    { icon: MdAccessTime, label: 'Attendance Overview',  path: '/attendance' },
  ],
  HR: [
    ...withoutEmployeeProjects, createMeetingItem, leaveApprovalsItem,
    { icon: MdWorkspaces, label: 'Manage Projects',      path: '/projects' },
    { icon: MdPeople,     label: 'All Employees',        path: '/employees' },
    { icon: MdApartment,  label: 'Departments',          path: '/departments' },
    { icon: MdAccessTime, label: 'Attendance Overview',  path: '/attendance' },
  ],
  ADMIN: [
    ...withoutEmployeeProjects,
    leaveApprovalsItem,
    { icon: MdWorkspaces, label: 'Manage Projects',      path: '/projects' },
    { icon: MdPeople,     label: 'All Employees',        path: '/employees' },
    { icon: MdApartment,  label: 'Departments',          path: '/departments' },
    { icon: MdAccessTime, label: 'Attendance Overview',  path: '/attendance' },
  ],
};

// Helpers

function displayName(user) {
  const name = [user?.firstName, user?.lastName].filter(Boolean).join(' ');
  return name || user?.name || user?.email?.split('@')[0] || 'User';
}

//Main Sidebar component

export default function Sidebar() {
  const { collapsed, setCollapsed, mobileOpen, closeMobile, isMobile } = useSidebar();
  const { user, role, logout } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();
  const [unreadCount, setUnreadCount] = useState(0);
  const items = roleItems[role] ?? [];

  // Close mobile drawer on route change
  useEffect(() => { closeMobile(); }, [location.pathname, closeMobile]);

  // Unread notification badge
  const refreshCount = () => {
    getUnreadCount()
      .then(({ data }) => setUnreadCount(Number(data?.count ?? data ?? 0)))
      .catch(() => setUnreadCount(0));
  };

  useEffect(() => {
    refreshCount();
    window.addEventListener('notifications-updated', refreshCount);
    return () => window.removeEventListener('notifications-updated', refreshCount);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };


  const isEffectivelyCollapsed = !isMobile && collapsed;
  const W = isEffectivelyCollapsed ? 'var(--sidebar-w-collapsed, 72px)' : 'var(--sidebar-w, 256px)';

  const translateX = isMobile ? (mobileOpen ? '0' : '-100%') : '0';

  return (
    <>

      {isMobile && (
        <div
          className={`sidebar-backdrop${mobileOpen ? ' visible' : ''}`}
          onClick={closeMobile}
          aria-hidden="true"
        />
      )}


      <aside
        aria-label="Main navigation"
        style={{
          position: 'fixed',
          top: 0, left: 0,
          height: '100vh',
          width: W,
          display: 'flex',
          flexDirection: 'column',
          zIndex: 50,
          background: 'linear-gradient(180deg, var(--bg-elevated, #0b1120) 0%, var(--bg-base, #080d1a) 100%)',
          borderRight: '1px solid var(--border, #1e2d45)',
          transition: isMobile
            ? 'transform 0.28s cubic-bezier(0.4,0,0.2,1)'
            : 'var(--sidebar-transition, width 0.28s cubic-bezier(0.4,0,0.2,1))',
          transform: `translateX(${translateX})`,
          overflow: 'hidden',
        }}
      >

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: isEffectivelyCollapsed ? '20px 16px' : '20px 24px',
          borderBottom: '1px solid var(--border, #1e2d45)',
          justifyContent: isEffectivelyCollapsed ? 'center' : 'space-between',
          transition: 'padding 0.28s',
          flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', overflow: 'hidden' }}>
            <div style={{
              width: 40, height: 40, borderRadius: 12, flexShrink: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'linear-gradient(135deg, #7c3aed, #4f46e5)',
              boxShadow: '0 4px 14px rgba(124,58,237,0.45)',
            }}>
              <RiPulseFill style={{ color: 'white', fontSize: 20 }} />
            </div>
            {!isEffectivelyCollapsed && (
              <div style={{ whiteSpace: 'nowrap', overflow: 'hidden' }}>
                <p style={{ color: 'white', fontWeight: 700, fontSize: 14, letterSpacing: '0.04em', margin: 0 }}>HRMS Portal</p>
                <p style={{ color: 'var(--text-faint, #475569)', fontSize: 11, margin: 0 }}>Management System</p>
              </div>
            )}
          </div>


          {isMobile ? (
            <button
              onClick={closeMobile}
              aria-label="Close navigation"
              style={toggleStyle}
            >
              <MdClose style={{ fontSize: 18 }} />
            </button>
          ) : (
            <button
              onClick={() => setCollapsed(!collapsed)}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              style={toggleStyle}
            >
              {collapsed ? <MdMenu style={{ fontSize: 18 }} /> : <MdChevronLeft style={{ fontSize: 18 }} />}
            </button>
          )}
        </div>


        <nav
          style={{
            flex: 1,
            padding: '20px 12px',
            overflowY: 'auto',
            overflowX: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}
        >
          {!isEffectivelyCollapsed && (
            <p style={{
              paddingLeft: 12, marginBottom: 8,
              fontWeight: 600, textTransform: 'uppercase',
              letterSpacing: '0.1em',
              color: 'var(--text-dimmer, #334155)',
              fontSize: 10,
            }}>
              Main Menu
            </p>
          )}

          {items.map(({ icon: Icon, label, path, notifications }) => (
            <NavLink
              key={path}
              to={path}
              title={isEffectivelyCollapsed ? label : undefined}
              style={({ isActive }) => navStyle(isActive, isEffectivelyCollapsed)}
            >
              {({ isActive }) => (
                <>
                  {createElement(Icon, {
                    style: {
                      fontSize: 20,
                      color: isActive ? 'var(--accent-light, #a78bfa)' : 'var(--text-faint, #475569)',
                      flexShrink: 0,
                    },
                  })}
                  {!isEffectivelyCollapsed && <span style={{ flex: 1 }}>{label}</span>}
                  {notifications && unreadCount > 0 && (
                    <span style={badgeStyle}>{unreadCount > 99 ? '99+' : unreadCount}</span>
                  )}
                  {!isEffectivelyCollapsed && isActive && (
                    <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent-light, #a78bfa)', flexShrink: 0 }} />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>


        <div style={{ padding: 12, borderTop: '1px solid var(--border, #1e2d45)', flexShrink: 0 }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: isEffectivelyCollapsed ? 0 : 12,
            padding: '10px 12px',
            borderRadius: 12,
            background: 'rgba(30,41,59,0.6)',
            justifyContent: isEffectivelyCollapsed ? 'center' : 'flex-start',
          }}>
            {/* Avatar initials */}
            <div style={{
              width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 11, fontWeight: 700, color: 'white',
              background: 'linear-gradient(135deg, #7c3aed, #ec4899)',
            }}>
              {displayName(user).slice(0, 2).toUpperCase()}
            </div>

            {!isEffectivelyCollapsed && (
              <div style={{ minWidth: 0, flex: 1 }}>
                <p style={ellipsisStyle}>{displayName(user)}</p>
                <p style={{ ...ellipsisStyle, color: 'var(--text-muted, #64748b)', fontWeight: 500, textTransform: 'capitalize' }}>
                  {String(role || '').toLowerCase()}
                </p>
                <p style={{ ...ellipsisStyle, color: 'var(--text-faint, #475569)', fontWeight: 400 }}>
                  {user?.email}
                </p>
              </div>
            )}
          </div>

          <button
            onClick={handleLogout}
            title="Logout"
            style={{
              ...toggleStyle,
              marginTop: 8,
              width: '100%',
              color: '#fca5a5',
              justifyContent: isEffectivelyCollapsed ? 'center' : 'flex-start',
              gap: 10,
              padding: isEffectivelyCollapsed ? '8px' : '8px 12px',
            }}
          >
            <MdExitToApp size={18} />
            {!isEffectivelyCollapsed && 'Logout'}
          </button>
        </div>

        {/* Sidebar scrollbar */}
        <style>{`
          aside::-webkit-scrollbar { width: 4px; }
          aside::-webkit-scrollbar-track { background: transparent; }
          aside::-webkit-scrollbar-thumb { background: var(--border, #1e2d45); border-radius: 4px; }
        `}</style>
      </aside>
    </>
  );
}


const toggleStyle = {
  flexShrink: 0,
  minWidth: 32,
  height: 32,
  borderRadius: 8,
  border: '1px solid var(--border, #1e2d45)',
  background: 'rgba(30,45,69,0.5)',
  color: 'var(--text-muted, #64748b)',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const navStyle = (isActive, collapsed) => ({
  display: 'flex',
  alignItems: 'center',
  gap: 12,
  padding: collapsed ? '10px 0' : '10px 12px',
  justifyContent: collapsed ? 'center' : 'flex-start',
  borderRadius: 12,
  fontSize: 14,
  fontWeight: 500,
  textDecoration: 'none',
  whiteSpace: 'nowrap',
  border: isActive
    ? '1px solid var(--accent-border, rgba(124,58,237,0.3))'
    : '1px solid transparent',
  background: isActive
    ? 'var(--accent-bg, rgba(124,58,237,0.15))'
    : 'transparent',
  color: isActive
    ? 'var(--accent-light, #a78bfa)'
    : 'var(--text-muted, #64748b)',
});

const badgeStyle = {
  minWidth: 18,
  height: 18,
  padding: '0 5px',
  display: 'grid',
  placeItems: 'center',
  borderRadius: 9,
  background: 'var(--accent, #7c3aed)',
  color: 'white',
  fontSize: 10,
  fontWeight: 700,
};

const ellipsisStyle = {
  fontSize: 12,
  fontWeight: 600,
  color: 'var(--text-primary, #cbd5e1)',
  margin: 0,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
};
