import React, { useEffect, useState } from 'react';
import { usersApi, User } from '../../api/users';
import { subscriptionsApi, Subscription, invoicesApi, Invoice } from '../../api/subscriptions';
import { plansApi, Plan } from '../../api/plans';

function MetricCard({ icon, iconBg, value, label }: { icon: string; iconBg: string; value: string | number; label: string }) {
  return (
    <div className="dv-metric">
      <div className={`dv-metric-icon ${iconBg}`}>{icon}</div>
      <div>
        <div className="dv-metric-value">{value}</div>
        <div className="dv-metric-label">{label}</div>
      </div>
    </div>
  );
}

function BarChart({ active, expired, cancelled, pending }: { active: number; expired: number; cancelled: number; pending: number }) {
  const total = active + expired + cancelled + pending || 1;
  const rows = [
    { label: 'Activas',    count: active,    pct: Math.round(active / total * 100),    color: '#0a7a45', bg: '#e6f9f0' },
    { label: 'Pendientes', count: pending,   pct: Math.round(pending / total * 100),   color: '#a06000', bg: '#fff8e6' },
    { label: 'Vencidas',   count: expired,   pct: Math.round(expired / total * 100),   color: '#ED1C24', bg: '#FFF0F0' },
    { label: 'Canceladas', count: cancelled, pct: Math.round(cancelled / total * 100), color: '#666',    bg: '#f4f4f7' },
  ];
  return (
    <div className="dv-card" style={{ padding: '1.5rem' }}>
      <h3 style={{ margin: '0 0 1.25rem', fontSize: '0.95rem', fontWeight: 700, color: 'var(--charcoal)' }}>
        Suscripciones por estado
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {rows.map((r) => (
          <div key={r.label}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
              <span style={{ fontSize: '0.82rem', color: 'var(--charcoal)', fontWeight: 500 }}>{r.label}</span>
              <span style={{ fontSize: '0.82rem', color: 'var(--gray-soft)' }}>{r.count} ({r.pct}%)</span>
            </div>
            <div style={{ background: 'var(--border)', borderRadius: '999px', height: '8px', overflow: 'hidden' }}>
              <div style={{ width: `${r.pct}%`, height: '100%', background: r.color, borderRadius: '999px', transition: 'width 0.6s ease' }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function RevenueCard({ subscriptions, plans, invoices }: { subscriptions: Subscription[]; plans: Plan[]; invoices: Invoice[] }) {
  const paid = invoices.filter((i) => i.status === 'paid');
  const map: Record<string, number> = {};
  subscriptions.forEach((s) => {
    const plan = plans.find((p) => p.id === s.planId);
    if (!plan) return;
    const total = paid.filter((i) => i.subscriptionId === s.id).reduce((a, i) => a + Number(i.amount), 0);
    map[plan.name] = (map[plan.name] ?? 0) + total;
  });
  const entries = Object.entries(map);
  const total = entries.reduce((a, [, v]) => a + v, 0);

  return (
    <div className="dv-card" style={{ padding: '1.5rem' }}>
      <h3 style={{ margin: '0 0 1.25rem', fontSize: '0.95rem', fontWeight: 700, color: 'var(--charcoal)' }}>
        Ingresos por plan
      </h3>
      {entries.length === 0 ? (
        <p style={{ color: 'var(--gray-soft)', fontSize: '0.85rem' }}>Sin ingresos registrados</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {entries.map(([name, amount]) => (
            <div key={name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.875rem', color: 'var(--charcoal)' }}>{name}</span>
              <span style={{ fontWeight: 700, color: 'var(--red)', fontSize: '0.95rem' }}>${amount.toFixed(2)}</span>
            </div>
          ))}
          <div className="dv-divider" />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--charcoal)' }}>Total cobrado</span>
            <span style={{ fontWeight: 800, color: '#0a7a45', fontSize: '1.05rem' }}>${total.toFixed(2)}</span>
          </div>
        </div>
      )}
    </div>
  );
}

function RecentActivity({ subscriptions, users, plans }: { subscriptions: Subscription[]; users: User[]; plans: Plan[] }) {
  const recent = [...subscriptions].sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime()).slice(0, 6);
  const badgeClass: Record<string, string> = {
    active: 'dv-badge dv-badge-active', pending: 'dv-badge dv-badge-pending',
    expired: 'dv-badge dv-badge-expired', cancelled: 'dv-badge dv-badge-cancelled',
  };
  return (
    <div className="dv-card">
      <div className="dv-card-header"><h2>Actividad reciente</h2></div>
      {recent.length === 0 ? (
        <p style={{ padding: '1.5rem', color: 'var(--gray-soft)', fontSize: '0.875rem' }}>Sin actividad</p>
      ) : (
        <table className="dv-table">
          <thead><tr>
            <th>Usuario</th><th>Plan</th><th>Estado</th><th>Fecha</th>
          </tr></thead>
          <tbody>
            {recent.map((s) => {
              const user = users.find((u) => u.id === s.userId);
              const plan = plans.find((p) => p.id === s.planId);
              return (
                <tr key={s.id}>
                  <td style={{ fontWeight: 500 }}>{user?.name ?? '—'}</td>
                  <td style={{ color: 'var(--gray-soft)' }}>{plan?.name ?? '—'}</td>
                  <td><span className={badgeClass[s.status] ?? 'dv-badge'}>{s.status}</span></td>
                  <td style={{ color: 'var(--gray-soft)' }}>{new Date(s.startDate).toLocaleDateString('es-ES')}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}

export function AdminDashboardPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [subs, setSubs] = useState<Subscription[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([usersApi.getAll(), subscriptionsApi.getAll(), invoicesApi.getAll(), plansApi.getAll()])
      .then(([u, s, i, p]) => { setUsers(u); setSubs(s); setInvoices(i); setPlans(p); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p style={{ color: 'var(--gray-soft)' }}>Cargando...</p>;

  const clients   = users.filter((u) => u.role === 'client');
  const active    = subs.filter((s) => s.status === 'active');
  const pending   = subs.filter((s) => s.status === 'pending');
  const expired   = subs.filter((s) => s.status === 'expired');
  const cancelled = subs.filter((s) => s.status === 'cancelled');
  const pendingInv = invoices.filter((i) => i.status === 'pending');
  const revenue   = invoices.filter((i) => i.status === 'paid').reduce((a, i) => a + Number(i.amount), 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div>
        <h1 className="dv-page-title">Dashboard</h1>
        <p className="dv-page-sub">Resumen general del sistema</p>
      </div>

      {/* Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: '1rem' }}>
        <MetricCard icon="👥" iconBg="dv-metric-icon-blue"   value={clients.length}      label="Usuarios clientes" />
        <MetricCard icon="✅" iconBg="dv-metric-icon-green"  value={active.length}       label="Suscripciones activas" />
        <MetricCard icon="⏳" iconBg="dv-metric-icon-yellow" value={pending.length}      label="Pendientes de pago" />
        <MetricCard icon="⏰" iconBg="dv-metric-icon-red"    value={expired.length}      label="Suscripciones vencidas" />
        <MetricCard icon="📄" iconBg="dv-metric-icon-yellow" value={pendingInv.length}   label="Facturas pendientes" />
        <MetricCard icon="💰" iconBg="dv-metric-icon-green"  value={`$${revenue.toFixed(2)}`} label="Ingresos cobrados" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <BarChart active={active.length} pending={pending.length} expired={expired.length} cancelled={cancelled.length} />
        <RevenueCard subscriptions={subs} plans={plans} invoices={invoices} />
      </div>

      <RecentActivity subscriptions={subs} users={users} plans={plans} />
    </div>
  );
}
