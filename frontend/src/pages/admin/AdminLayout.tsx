import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { DaviviendaLogo } from '../../components/shared/DaviviendaLogo';

const NAV = [
  { to: '/admin',              label: 'Dashboard',      icon: '📊', end: true },
  { to: '/admin/plans',        label: 'Planes',         icon: '📋' },
  { to: '/admin/subscriptions',label: 'Suscripciones',  icon: '🔗' },
  { to: '/admin/invoices',     label: 'Facturas',       icon: '🧾' },
  { to: '/dashboard',          label: 'Mi Dashboard',   icon: '🏠' },
];

export function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="dv-page" style={{ display: 'flex', flexDirection: 'column' }}>
      {/* Navbar */}
      <nav className="dv-navbar">
        <DaviviendaLogo size={38} />
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '0.82rem', color: 'var(--gray-soft)' }}>{user?.name}</span>
          <span style={{
            background: 'var(--red-light)', color: 'var(--red)',
            fontSize: '0.7rem', fontWeight: 700, padding: '2px 10px',
            borderRadius: '999px', border: '1px solid #f5c0c2',
          }}>Admin</span>
          <button className="dv-btn dv-btn-secondary" style={{ fontSize: '0.8rem', padding: '6px 14px' }}
            onClick={() => { logout(); navigate('/login'); }}>
            Salir
          </button>
        </div>
      </nav>

      <div style={{ display: 'flex', flex: 1 }}>
        {/* Sidebar */}
        <aside className="dv-sidebar">
          <p style={{ fontSize: '0.68rem', fontWeight: 700, color: '#bbb', textTransform: 'uppercase', letterSpacing: '0.1em', padding: '4px 12px 8px' }}>
            Panel Admin
          </p>
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end}
              className={({ isActive }) => `dv-sidebar-link${isActive ? ' active' : ''}`}>
              <span>{n.icon}</span> {n.label}
            </NavLink>
          ))}
        </aside>

        {/* Main */}
        <main style={{ flex: 1, padding: '2rem', background: 'var(--bg)', minHeight: 'calc(100vh - 64px)' }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
