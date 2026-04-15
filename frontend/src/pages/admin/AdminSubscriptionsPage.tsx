import React, { useEffect, useState } from 'react';
import { plansApi, Plan } from '../../api/plans';
import { usersApi, User } from '../../api/users';
import { subscriptionsApi, Subscription } from '../../api/subscriptions';

const BADGE: Record<string, string> = {
  pending: 'dv-badge dv-badge-pending', active: 'dv-badge dv-badge-active',
  expired: 'dv-badge dv-badge-expired', cancelled: 'dv-badge dv-badge-cancelled',
};

export function AdminSubscriptionsPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [subs, setSubs] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [modal, setModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selUser, setSelUser] = useState('');
  const [selPlan, setSelPlan] = useState('');

  const load = async () => {
    setLoading(true);
    const [u, p, s] = await Promise.all([usersApi.getAll(), plansApi.getAll(), subscriptionsApi.getAll()]);
    setUsers(u); setPlans(p); setSubs(s); setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const assign = async () => {
    if (!selUser || !selPlan) { setMsg({ type: 'error', text: 'Selecciona usuario y plan' }); return; }
    setSaving(true); setMsg(null);
    try {
      await subscriptionsApi.create(selPlan, selUser);
      setMsg({ type: 'success', text: 'Suscripción asignada. Factura generada.' });
      setModal(false); load();
    } catch (e: any) { setMsg({ type: 'error', text: e.response?.data?.error ?? 'Error al asignar' }); }
    finally { setSaving(false); }
  };

  const cancel = async (id: string) => {
    if (!window.confirm('¿Cancelar esta suscripción?')) return;
    try { await subscriptionsApi.cancel(id); load(); }
    catch (e: any) { setMsg({ type: 'error', text: e.response?.data?.error ?? 'Error' }); }
  };

  const userName = (id: string) => users.find((u) => u.id === id)?.name ?? '—';
  const planName = (id: string) => plans.find((p) => p.id === id)?.name ?? '—';
  const selPlanObj = plans.find((p) => p.id === selPlan);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div><h1 className="dv-page-title">Suscripciones</h1><p className="dv-page-sub">Asigna planes a usuarios clientes</p></div>
        <button className="dv-btn dv-btn-primary" onClick={() => { setSelUser(''); setSelPlan(''); setMsg(null); setModal(true); }}>+ Asignar Plan</button>
      </div>

      {msg && <div className={`dv-alert dv-alert-${msg.type}`}>{msg.type === 'error' ? '⚠️' : '✅'} {msg.text}</div>}

      <div className="dv-card">
        {loading ? <p style={{ padding: '1.5rem', color: 'var(--gray-soft)' }}>Cargando...</p> : (
          <table className="dv-table">
            <thead><tr><th>Usuario</th><th>Plan</th><th>Estado</th><th>Inicio</th><th>Fin</th><th>Acciones</th></tr></thead>
            <tbody>
              {subs.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--gray-soft)', padding: '2rem' }}>Sin suscripciones</td></tr>
              ) : subs.map((s) => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 500 }}>{userName(s.userId)}</td>
                  <td>{planName(s.planId)}</td>
                  <td><span className={BADGE[s.status] ?? 'dv-badge'}>{s.status}</span></td>
                  <td style={{ color: 'var(--gray-soft)' }}>{new Date(s.startDate).toLocaleDateString('es-ES')}</td>
                  <td style={{ color: 'var(--gray-soft)' }}>{new Date(s.endDate).toLocaleDateString('es-ES')}</td>
                  <td>{s.status === 'active' && <button className="dv-btn dv-btn-danger" style={{ fontSize: '0.78rem', padding: '5px 12px' }} onClick={() => cancel(s.id)}>Cancelar</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modal && (
        <div className="dv-modal-overlay">
          <div className="dv-modal">
            <h3 className="dv-modal-title">Asignar Plan a Usuario</h3>
            {msg && <div className={`dv-alert dv-alert-${msg.type}`}>{msg.text}</div>}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label className="dv-label">Usuario cliente</label>
                <select className="dv-select" value={selUser} onChange={(e) => setSelUser(e.target.value)}>
                  <option value="">-- Selecciona un usuario --</option>
                  {users.filter((u) => u.role === 'client').map((u) => (
                    <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="dv-label">Plan</label>
                <select className="dv-select" value={selPlan} onChange={(e) => setSelPlan(e.target.value)}>
                  <option value="">-- Selecciona un plan --</option>
                  {plans.filter((p) => p.isActive).map((p) => (
                    <option key={p.id} value={p.id}>{p.name} — ${Number(p.price).toFixed(2)}/mes</option>
                  ))}
                </select>
              </div>

              {selUser && selPlanObj && (
                <div style={{ background: 'var(--red-light)', border: '1px solid #f5c0c2', borderRadius: 'var(--radius)', padding: '12px' }}>
                  <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--red)', fontWeight: 600 }}>Resumen de asignación</p>
                  <p style={{ margin: '4px 0 0', fontSize: '0.82rem', color: 'var(--charcoal)' }}>
                    Plan <strong>{selPlanObj.name}</strong> — <strong>${Number(selPlanObj.price).toFixed(2)}/mes</strong>
                  </p>
                  <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: 'var(--gray-soft)' }}>
                    Se generará una factura pendiente de pago automáticamente.
                  </p>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button className="dv-btn dv-btn-secondary" onClick={() => setModal(false)}>Cancelar</button>
              <button className="dv-btn dv-btn-primary" onClick={assign} disabled={saving}>{saving ? 'Asignando...' : 'Asignar'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
