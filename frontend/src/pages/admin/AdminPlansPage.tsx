import React, { useEffect, useState } from 'react';
import { plansApi, Plan, PlanPayload } from '../../api/plans';

const TIER_BADGE: Record<string, string> = {
  bronze: 'background:#fff3e0;color:#a05000;border:1px solid #ffd180',
  silver: 'background:#f4f4f7;color:#555;border:1px solid #ccc',
  gold:   'background:#fffde7;color:#a07000;border:1px solid #ffe082',
};
const TIER_LABEL: Record<string, string> = { bronze: '🥉 Bronce', silver: '🥈 Plata', gold: '🥇 Oro' };
const EMPTY: PlanPayload = { name: '', tier: 'bronze', price: 0, features: { maxUsers: 1, storageGB: 5, supportLevel: 'basic', apiAccess: false, customReports: false } };

export function AdminPlansPage() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Plan | null>(null);
  const [form, setForm] = useState<PlanPayload>(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = () => { setLoading(true); plansApi.getAll().then(setPlans).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(EMPTY); setMsg(null); setModal(true); };
  const openEdit = (p: Plan) => { setEditing(p); setForm({ name: p.name, tier: p.tier, price: p.price, features: { ...p.features } }); setMsg(null); setModal(true); };

  const save = async () => {
    setSaving(true); setMsg(null);
    try {
      editing ? await plansApi.update(editing.id, form) : await plansApi.create(form);
      setMsg({ type: 'success', text: editing ? 'Plan actualizado' : 'Plan creado' });
      setModal(false); load();
    } catch (e: any) { setMsg({ type: 'error', text: e.response?.data?.error ?? 'Error al guardar' }); }
    finally { setSaving(false); }
  };

  const toggle = async (p: Plan) => {
    try { await plansApi.update(p.id, { isActive: !p.isActive }); load(); }
    catch { setMsg({ type: 'error', text: 'Error al cambiar estado' }); }
  };

  const remove = async (p: Plan) => {
    if (!window.confirm(`¿Eliminar "${p.name}"?`)) return;
    try { await plansApi.remove(p.id); setMsg({ type: 'success', text: 'Plan eliminado' }); load(); }
    catch (e: any) { setMsg({ type: 'error', text: e.response?.data?.error ?? 'Error' }); }
  };

  const sf = (k: keyof Plan['features'], v: any) => setForm((f) => ({ ...f, features: { ...f.features, [k]: v } }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div><h1 className="dv-page-title">Gestión de Planes</h1><p className="dv-page-sub">Crea y administra los planes de suscripción</p></div>
        <button className="dv-btn dv-btn-primary" onClick={openCreate}>+ Nuevo Plan</button>
      </div>

      {msg && <div className={`dv-alert dv-alert-${msg.type}`}>{msg.type === 'error' ? '⚠️' : '✅'} {msg.text}</div>}

      <div className="dv-card">
        {loading ? <p style={{ padding: '1.5rem', color: 'var(--gray-soft)' }}>Cargando...</p> : (
          <table className="dv-table">
            <thead><tr>
              <th>Nombre</th><th>Tier</th><th>Precio</th><th>Usuarios</th><th>Storage</th><th>Estado</th><th>Acciones</th>
            </tr></thead>
            <tbody>
              {plans.map((p) => (
                <tr key={p.id}>
                  <td style={{ fontWeight: 600 }}>{p.name}</td>
                  <td><span className="dv-badge" style={{ ...Object.fromEntries(TIER_BADGE[p.tier].split(';').map(s => s.split(':').map(x => x.trim()))) as any }}>{TIER_LABEL[p.tier]}</span></td>
                  <td style={{ fontWeight: 700, color: 'var(--red)' }}>${Number(p.price).toFixed(2)}</td>
                  <td>{p.features.maxUsers}</td>
                  <td>{p.features.storageGB} GB</td>
                  <td><span className={`dv-badge ${p.isActive ? 'dv-badge-active' : 'dv-badge-expired'}`}>{p.isActive ? 'Activo' : 'Inactivo'}</span></td>
                  <td style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    <button className="dv-btn dv-btn-secondary" style={{ fontSize: '0.78rem', padding: '5px 10px' }} onClick={() => openEdit(p)}>Editar</button>
                    <button className="dv-btn dv-btn-secondary" style={{ fontSize: '0.78rem', padding: '5px 10px' }} onClick={() => toggle(p)}>{p.isActive ? 'Desactivar' : 'Activar'}</button>
                    <button className="dv-btn dv-btn-danger"    style={{ fontSize: '0.78rem', padding: '5px 10px' }} onClick={() => remove(p)}>Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modal && (
        <div className="dv-modal-overlay">
          <div className="dv-modal">
            <h3 className="dv-modal-title">{editing ? 'Editar Plan' : 'Nuevo Plan'}</h3>
            {msg && <div className={`dv-alert dv-alert-${msg.type}`}>{msg.text}</div>}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div><label className="dv-label">Nombre</label><input className="dv-input" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} /></div>
              <div><label className="dv-label">Tier</label>
                <select className="dv-select" value={form.tier} onChange={(e) => setForm((f) => ({ ...f, tier: e.target.value as any }))}>
                  <option value="bronze">🥉 Bronce</option><option value="silver">🥈 Plata</option><option value="gold">🥇 Oro</option>
                </select>
              </div>
              <div><label className="dv-label">Precio (USD/mes)</label><input className="dv-input" type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: Number(e.target.value) }))} /></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div><label className="dv-label">Máx. usuarios</label><input className="dv-input" type="number" min="1" value={form.features.maxUsers} onChange={(e) => sf('maxUsers', Number(e.target.value))} /></div>
                <div><label className="dv-label">Storage (GB)</label><input className="dv-input" type="number" min="1" value={form.features.storageGB} onChange={(e) => sf('storageGB', Number(e.target.value))} /></div>
              </div>
              <div><label className="dv-label">Nivel de soporte</label>
                <select className="dv-select" value={form.features.supportLevel} onChange={(e) => sf('supportLevel', e.target.value)}>
                  <option value="basic">Basic</option><option value="standard">Standard</option><option value="premium">Premium</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: '20px' }}>
                {[['apiAccess', 'Acceso a API'], ['customReports', 'Reportes personalizados']].map(([k, l]) => (
                  <label key={k} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.875rem', color: 'var(--charcoal)', cursor: 'pointer' }}>
                    <input type="checkbox" checked={form.features[k as keyof Plan['features']] as boolean} onChange={(e) => sf(k as any, e.target.checked)} style={{ accentColor: 'var(--red)' }} />
                    {l}
                  </label>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', paddingTop: '4px' }}>
              <button className="dv-btn dv-btn-secondary" onClick={() => setModal(false)}>Cancelar</button>
              <button className="dv-btn dv-btn-primary" onClick={save} disabled={saving}>{saving ? 'Guardando...' : editing ? 'Guardar cambios' : 'Crear plan'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
