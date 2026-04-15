import React, { useEffect, useState, useCallback } from 'react';
import { invoicesApi, Invoice, subscriptionsApi, Subscription } from '../../api/subscriptions';
import { usersApi, User } from '../../api/users';
import { plansApi, Plan } from '../../api/plans';

const BADGE: Record<string, string> = {
  pending: 'dv-badge dv-badge-pending', paid: 'dv-badge dv-badge-paid', void: 'dv-badge dv-badge-void',
};
const LABEL: Record<string, string> = { pending: 'Pendiente', paid: 'Pagada', void: 'Anulada' };

export function AdminInvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [subs, setSubs] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  const [fStatus, setFStatus] = useState('');
  const [fUser, setFUser] = useState('');
  const [fSearch, setFSearch] = useState('');
  const [fFrom, setFFrom] = useState('');
  const [fTo, setFTo] = useState('');

  const loadBase = async () => {
    const [u, p, s] = await Promise.all([usersApi.getAll(), plansApi.getAll(), subscriptionsApi.getAll()]);
    setUsers(u); setPlans(p); setSubs(s);
  };

  const loadInvoices = useCallback(async () => {
    setLoading(true);
    try {
      const data = await invoicesApi.getAll({ status: fStatus || undefined, userId: fUser || undefined });
      setInvoices(data);
    } finally { setLoading(false); }
  }, [fStatus, fUser]);

  useEffect(() => { loadBase(); }, []);
  useEffect(() => { loadInvoices(); }, [loadInvoices]);

  const pay = async (id: string) => {
    try { await invoicesApi.pay(id); setMsg({ type: 'success', text: 'Factura marcada como pagada' }); loadInvoices(); }
    catch (e: any) { setMsg({ type: 'error', text: e.response?.data?.error ?? 'Error' }); }
  };

  const userName = (id: string) => users.find((u) => u.id === id)?.name ?? '—';
  const planName = (subId: string) => {
    const sub = subs.find((s) => s.id === subId);
    return sub ? (plans.find((p) => p.id === sub.planId)?.name ?? '—') : '—';
  };

  const filtered = invoices.filter((inv) => {
    const search = fSearch.toLowerCase();
    if (search && !inv.id.toLowerCase().includes(search) && !userName(inv.userId).toLowerCase().includes(search)) return false;
    if (fFrom && new Date(inv.issuedAt) < new Date(fFrom)) return false;
    if (fTo && new Date(inv.issuedAt) > new Date(fTo + 'T23:59:59')) return false;
    return true;
  });

  const total = filtered.reduce((a, i) => a + Number(i.amount), 0);
  const paid  = filtered.filter((i) => i.status === 'paid').reduce((a, i) => a + Number(i.amount), 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div><h1 className="dv-page-title">Facturas</h1><p className="dv-page-sub">Listado y gestión de facturas</p></div>

      {msg && <div className={`dv-alert dv-alert-${msg.type}`}>{msg.type === 'error' ? '⚠️' : '✅'} {msg.text}</div>}

      {/* Filters */}
      <div className="dv-card" style={{ padding: '1.25rem' }}>
        <p style={{ margin: '0 0 12px', fontSize: '0.82rem', fontWeight: 700, color: 'var(--charcoal)' }}>Filtros de búsqueda</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: '10px' }}>
          <div><label className="dv-label">Buscar</label><input className="dv-input" placeholder="ID o usuario..." value={fSearch} onChange={(e) => setFSearch(e.target.value)} /></div>
          <div><label className="dv-label">Estado</label>
            <select className="dv-select" value={fStatus} onChange={(e) => setFStatus(e.target.value)}>
              <option value="">Todos</option><option value="pending">Pendiente</option><option value="paid">Pagada</option><option value="void">Anulada</option>
            </select>
          </div>
          <div><label className="dv-label">Usuario</label>
            <select className="dv-select" value={fUser} onChange={(e) => setFUser(e.target.value)}>
              <option value="">Todos</option>
              {users.filter((u) => u.role === 'client').map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </div>
          <div><label className="dv-label">Desde</label><input className="dv-input" type="date" value={fFrom} onChange={(e) => setFFrom(e.target.value)} /></div>
          <div><label className="dv-label">Hasta</label><input className="dv-input" type="date" value={fTo} onChange={(e) => setFTo(e.target.value)} /></div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--gray-soft)' }}>{filtered.length} resultado(s)</span>
          <button className="dv-btn dv-btn-ghost" onClick={() => { setFStatus(''); setFUser(''); setFSearch(''); setFFrom(''); setFTo(''); }}>Limpiar filtros</button>
        </div>
      </div>

      {/* Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1rem' }}>
        {[
          { label: 'Facturas encontradas', value: filtered.length, color: 'var(--charcoal)' },
          { label: 'Monto total', value: `$${total.toFixed(2)}`, color: 'var(--red)' },
          { label: 'Total cobrado', value: `$${paid.toFixed(2)}`, color: '#0a7a45' },
        ].map((m) => (
          <div key={m.label} className="dv-card" style={{ padding: '1rem', textAlign: 'center' }}>
            <p style={{ fontSize: '1.5rem', fontWeight: 800, color: m.color, margin: 0 }}>{m.value}</p>
            <p style={{ fontSize: '0.75rem', color: 'var(--gray-soft)', margin: '4px 0 0' }}>{m.label}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="dv-card">
        {loading ? <p style={{ padding: '1.5rem', color: 'var(--gray-soft)' }}>Cargando...</p>
          : filtered.length === 0 ? <p style={{ padding: '2rem', textAlign: 'center', color: 'var(--gray-soft)' }}>No se encontraron facturas</p>
          : (
            <table className="dv-table">
              <thead><tr><th>ID</th><th>Usuario</th><th>Plan</th><th>Monto</th><th>Estado</th><th>Emitida</th><th>Pagada</th><th>Acciones</th></tr></thead>
              <tbody>
                {filtered.map((inv) => (
                  <tr key={inv.id}>
                    <td style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: 'var(--gray-soft)' }}>{inv.id.slice(0, 8)}…</td>
                    <td style={{ fontWeight: 500 }}>{userName(inv.userId)}</td>
                    <td style={{ color: 'var(--gray-soft)' }}>{planName(inv.subscriptionId)}</td>
                    <td style={{ fontWeight: 700, color: 'var(--red)' }}>${Number(inv.amount).toFixed(2)}</td>
                    <td><span className={BADGE[inv.status] ?? 'dv-badge'}>{LABEL[inv.status]}</span></td>
                    <td style={{ color: 'var(--gray-soft)' }}>{new Date(inv.issuedAt).toLocaleDateString('es-ES')}</td>
                    <td style={{ color: 'var(--gray-soft)' }}>{inv.paidAt ? new Date(inv.paidAt).toLocaleDateString('es-ES') : '—'}</td>
                    <td>{inv.status === 'pending' && <button className="dv-btn dv-btn-primary" style={{ fontSize: '0.78rem', padding: '5px 12px' }} onClick={() => pay(inv.id)}>Cobrar</button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
      </div>
    </div>
  );
}
