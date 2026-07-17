// frontend/src/components/SidebarLayout.jsx
import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import {
  BookOpen,
  LayoutDashboard,
  Settings,
  LogOut,
} from 'lucide-react';

const SidebarLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();

  return (
    <div style={{
      display: 'flex',
      minHeight: '100vh',
      backgroundColor: 'var(--bg-canvas)',
      backgroundImage: 'radial-gradient(circle at 50% -20%, rgba(34, 197, 94, 0.08) 0%, rgba(11, 15, 13, 1) 70%)',
      color: 'var(--text-primary)',
    }}>
      {/* ── SIDEBAR ── */}
      <aside style={{
        width: '260px',
        flexShrink: 0,
        background: 'var(--bg-surface)',
        borderRight: '1px solid var(--border-subtle)',
        display: 'flex',
        flexDirection: 'column',
        padding: '28px 0',
      }}>

        {/* Logo */}
        <div style={{
          padding: '0 20px',
          marginBottom: '40px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
        }}>
          <div style={{
            width: '36px', height: '36px',
            borderRadius: 'var(--radius-md)',
            background: 'linear-gradient(135deg, var(--accent) 0%, var(--accent-hover) 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 16px var(--accent-soft)',
            flexShrink: 0,
          }}>
            <BookOpen size={18} color="#fff" strokeWidth={2.5} />
          </div>
          <span style={{
            fontSize: 'var(--text-xl)',
            fontWeight: 800,
            letterSpacing: '-0.5px',
            color: 'var(--text-primary)',
          }}>
            Edu<span style={{ color: 'var(--accent)' }}>Path</span>
          </span>
        </div>

        {/* Navigation */}
        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px', padding: '0 12px' }}>
          {user?.role === 'admin' ? (
            <NavLink
              to="/admin"
              active={location.pathname === '/admin'}
              icon={<LayoutDashboard size={18} strokeWidth={2} />}
              text={t('nav_dashboard')}
            />
          ) : (
            <NavLink
              to="/workspace"
              active={location.pathname === '/workspace'}
              icon={<BookOpen size={18} strokeWidth={2} />}
              text={t('nav_workspace')}
            />
          )}
          <NavLink
            to="/settings"
            active={location.pathname === '/settings'}
            icon={<Settings size={18} strokeWidth={2} />}
            text={t('nav_settings')}
          />
        </nav>

        {/* User profile + logout */}
        <div style={{
          padding: '20px 12px',
          borderTop: '1px solid var(--border-subtle)',
        }}>
          {/* User card */}
          <div style={{
            background: 'var(--bg-surface-raised)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
            padding: '12px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '8px',
          }}>
            <div style={{
              width: '36px', height: '36px',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--accent-soft)',
              color: 'var(--accent)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 800,
              fontSize: 'var(--text-md)',
              flexShrink: 0,
            }}>
              {user?.nom?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{
                fontSize: 'var(--text-sm)',
                fontWeight: 600,
                color: 'var(--text-primary)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}>
                {user?.nom || 'Utilisateur'}
              </div>
              <div style={{
                fontSize: 'var(--text-xs)',
                color: 'var(--accent)',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                marginTop: '2px',
              }}>
                {user?.role === 'admin' ? t('role_admin') : user?.role === 'teacher' ? t('role_teacher') : t('role_student')}
              </div>
            </div>
          </div>

          {/* Logout button */}
          <LogoutBtn onClick={() => { logout(); navigate('/auth'); }} label={t('nav_logout')} />
        </div>
      </aside>

      {/* ── MAIN CONTENT ── */}
      <main style={{
        flex: 1,
        padding: '40px 48px',
        overflowY: 'auto',
        minWidth: 0,
      }}>
        {children}
      </main>
    </div>
  );
};

/* ── NavLink sub-component ── */
const NavLink = ({ to, active, icon, text }) => (
  <Link
    to={to}
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '10px 14px',
      textDecoration: 'none',
      color: active ? 'var(--text-primary)' : 'var(--text-muted)',
      background: active ? 'var(--accent-soft)' : 'transparent',
      border: active ? '1px solid var(--border-accent)' : '1px solid transparent',
      borderRadius: 'var(--radius-md)',
      fontWeight: 600,
      fontSize: 'var(--text-sm)',
      transition: `all var(--duration-fast) var(--ease-standard)`,
      borderLeft: active ? `3px solid var(--accent)` : '3px solid transparent',
      position: 'relative',
    }}
    className="nav-link-item"
    onMouseEnter={(e) => {
      if (!active) {
        e.currentTarget.style.color = 'var(--text-secondary)';
        e.currentTarget.style.background = 'var(--bg-surface-hover)';
      }
    }}
    onMouseLeave={(e) => {
      if (!active) {
        e.currentTarget.style.color = 'var(--text-muted)';
        e.currentTarget.style.background = 'transparent';
      }
    }}
  >
    <span style={{ color: active ? 'var(--accent)' : 'inherit', display: 'flex' }}>
      {icon}
    </span>
    {text}
  </Link>
);

/* ── Logout button ── */
const LogoutBtn = ({ onClick, label }) => (
  <button
    onClick={onClick}
    style={{
      width: '100%',
      padding: '10px 14px',
      background: 'transparent',
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-md)',
      color: 'var(--text-muted)',
      cursor: 'pointer',
      fontWeight: 600,
      fontSize: 'var(--text-sm)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      transition: `all var(--duration-fast) var(--ease-standard)`,
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.background = 'var(--danger-soft)';
      e.currentTarget.style.color = 'var(--danger)';
      e.currentTarget.style.borderColor = 'rgba(248, 113, 113, 0.2)';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.background = 'transparent';
      e.currentTarget.style.color = 'var(--text-muted)';
      e.currentTarget.style.borderColor = 'var(--border-subtle)';
    }}
  >
    <LogOut size={16} strokeWidth={2} />
    {label}
  </button>
);

export default SidebarLayout;