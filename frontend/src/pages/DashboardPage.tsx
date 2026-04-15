import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { subscriptionsApi, invoicesApi, Subscription, Invoice } from '../api/subscriptions';
import { plansApi, Plan } from '../api/plans';
import { DaviviendaLogo } from '../components/shared/DaviviendaLogo';
import { FeatureGate } from '../components/shared/FeatureGate';
import '../styles/plans.css';

/* ── Countdown hook ──────────────────────────────────────── */
function useCountdown(endDate: string | null) {
  const calc = () => {
    if (!endDate) return { days: 0, hours: 0, minutes: 0, seconds: 0, total: 0 };
    const diff = Math.max(0, new Date(endDate).getTime() - Date.now());
    return {
      total: diff,
      days: Math.floor(diff / 86400000),
      hours: Math.floor((diff % 86400000) / 3600000),
      minutes: Math.floor((diff % 3600000) / 60000),
      seconds: Math.floor((diff % 60000) / 1000),
    };
  };
  const [time, setTime] = useState(calc);
  useEffect(() => {
    if (!endDate) return;
    const id = setInterval(() => setTime(calc()), 1000);
    return () => clearInterval(id);
  }, [endDate]);
  return time;
}

/* ── Countdown unit box ──────────────────────────────────── */
function TimeBox({ value, label, color }: { value: number; label: string; color: string }) {
  return (
    <div style={{ textAlign: 'center', minWidth: '56px' }}>
      <div style={{
        background: 'rgba(0,0,0,0.35)',
        border: `1px solid ${color}40`,
        borderRadius: '10px',
        padding: '8px 10px',
        fontSize: '1.6rem',
        fontWeight: 900,
        color,
        fontVariantNumeric: 'tabular-nums',
        lineHeight: 1,
        boxShadow: `0 0 12px ${color}30`,
      }}>
        {String(value).padStart(2, '0')}
      </div>
      <p style={{ fontSize: '0.65rem', color: '#94a3b8', marginTop: '4px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
        {label}
      </p>
    </div>
  );
}

/* ── Plan banner with countdown ─────────────────────────── */
const TIER_BANNER: Record<string, { bg: string; border: string; color: string; accent: string; label: string }> = {
  bronze: {
    bg: 'linear-gradient(135deg, #3d1f00 0%, #5c3a1e 50%, #3d1f00 100%)',
    border: '#a0714a',
    color: '#f5d5a0',
    accent: '#e8b870',
    label: '🥉 Plan Bronce',
  },
  silver: {
    bg: 'linear-gradient(135deg, #1a1f2e 0%, #2a3040 50%, #1a1f2e 100%)',
    border: '#9aa3ae',
    color: '#d8dde4',
    accent: '#c8cdd4',
    label: '🥈 Plan Plata',
  },
  gold: {
    bg: 'linear-gradient(135deg, #2d1a00 0%, #4a2e00 50%, #2d1a00 100%)',
    border: '#d4900a',
    color: '#fce97a',
    accent: '#f5d060',
    label: '🥇 Plan Oro',
  },
};

function ActivePlanBanner({ subscription, plan, onToggleAutoRenew }: {
  subscription: Subscription;
  plan: Plan | undefined;
  onToggleAutoRenew: (autoRenew: boolean) => void;
}) {
  const countdown = useCountdown(subscription.endDate);
  const cfg = TIER_BANNER[plan?.tier ?? 'bronze'];
  const totalDays = Math.max(1,
    Math.round((new Date(subscription.endDate).getTime() - new Date(subscription.startDate).getTime()) / 86400000)
  );
  const remainDays = countdown.days + (countdown.hours > 0 ? 1 : 0);
  const pct = Math.min(100, Math.round((remainDays / totalDays) * 100));
  const isUrgent = countdown.days < 3;
  const isWarningSoon = countdown.days >= 3 && countdown.days <= 7;
  const [toggling, setToggling] = useState(false);

  const handleToggle = async () => {
    setToggling(true);
    try { onToggleAutoRenew(!subscription.autoRenew); }
    finally { setToggling(false); }
  };

  return (
    <div style={{
      background: cfg.bg,
      border: `2px solid ${isUrgent ? '#ef4444' : cfg.border}`,
      borderRadius: '1.25rem',
      padding: '1.5rem',
      boxShadow: `0 4px 24px ${isUrgent ? 'rgba(239,68,68,0.3)' : cfg.border + '40'}`,
      position: 'relative',
      overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute', inset: 0,
        background: 'repeating-linear-gradient(105deg, transparent 0px, transparent 4px, rgba(255,255,255,0.03) 4px, rgba(255,255,255,0.03) 5px)',
        pointerEvents: 'none',
      }} />

      <div className="flex flex-col gap-4">
        {/* Alerta de vencimiento próximo */}
        {(isUrgent || isWarningSoon) && (
          <div style={{
            background: isUrgent ? 'rgba(239,68,68,0.25)' : 'rgba(251,191,36,0.2)',
            border: `1px solid ${isUrgent ? '#ef4444' : '#fbbf24'}`,
            borderRadius: '10px',
            padding: '10px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}>
            <span style={{ fontSize: '1.2rem' }}>{isUrgent ? '🚨' : '⚠️'}</span>
            <div>
              <p style={{ color: isUrgent ? '#fca5a5' : '#fde68a', fontWeight: 700, fontSize: '0.88rem', margin: 0 }}>
                {isUrgent
                  ? `¡Tu suscripción vence en ${countdown.days === 0 ? 'menos de 24 horas' : `${countdown.days} día${countdown.days !== 1 ? 's' : ''}`}!`
                  : `Tu suscripción vence en ${countdown.days} días`}
              </p>
              <p style={{ color: isUrgent ? 'rgba(252,165,165,0.8)' : 'rgba(253,230,138,0.75)', fontSize: '0.78rem', margin: '2px 0 0' }}>
                {subscription.autoRenew
                  ? '✓ Renovación automática habilitada — se renovará al vencer'
                  : 'Activa la renovación automática para no perder el acceso'}
              </p>
            </div>
          </div>
        )}

        {/* Top row */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <p style={{ color: cfg.accent, fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase' }}>
              Suscripción activa
            </p>
            <h3 style={{ color: cfg.color, fontSize: '1.4rem', fontWeight: 800, marginTop: '2px' }}>
              {cfg.label}
            </h3>
            <p style={{ color: `${cfg.color}99`, fontSize: '0.82rem', marginTop: '2px' }}>
              ${Number(plan?.price ?? 0).toFixed(2)}/mes · Vence el {new Date(subscription.endDate).toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' })}
            </p>
          </div>
          <span style={{
            background: isUrgent ? 'rgba(239,68,68,0.2)' : 'rgba(34,197,94,0.15)',
            border: `1px solid ${isUrgent ? '#ef4444' : '#22c55e'}`,
            color: isUrgent ? '#fca5a5' : '#86efac',
            fontSize: '0.72rem', fontWeight: 700,
            padding: '4px 12px', borderRadius: '999px',
            letterSpacing: '0.06em',
          }}>
            {isUrgent ? '⚠️ Por vencer' : '✓ Activo'}
          </span>
        </div>

        {/* Countdown */}
        <div>
          <p style={{ color: `${cfg.color}80`, fontSize: '0.72rem', marginBottom: '8px', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            Tiempo restante
          </p>
          <div className="flex gap-3 flex-wrap">
            <TimeBox value={countdown.days} label="días" color={isUrgent ? '#f87171' : cfg.accent} />
            <div style={{ color: cfg.accent, fontSize: '1.4rem', fontWeight: 900, alignSelf: 'flex-start', paddingTop: '6px' }}>:</div>
            <TimeBox value={countdown.hours} label="horas" color={isUrgent ? '#f87171' : cfg.accent} />
            <div style={{ color: cfg.accent, fontSize: '1.4rem', fontWeight: 900, alignSelf: 'flex-start', paddingTop: '6px' }}>:</div>
            <TimeBox value={countdown.minutes} label="min" color={isUrgent ? '#f87171' : cfg.accent} />
            <div style={{ color: cfg.accent, fontSize: '1.4rem', fontWeight: 900, alignSelf: 'flex-start', paddingTop: '6px' }}>:</div>
            <TimeBox value={countdown.seconds} label="seg" color={isUrgent ? '#f87171' : cfg.accent} />
          </div>
        </div>

        {/* Progress bar */}
        <div>
          <div className="flex justify-between" style={{ marginBottom: '4px' }}>
            <span style={{ color: `${cfg.color}70`, fontSize: '0.7rem' }}>Progreso del plan</span>
            <span style={{ color: cfg.accent, fontSize: '0.7rem', fontWeight: 700 }}>{pct}% restante</span>
          </div>
          <div style={{ background: 'rgba(0,0,0,0.3)', borderRadius: '999px', height: '6px', overflow: 'hidden' }}>
            <div style={{
              width: `${pct}%`, height: '100%',
              background: isUrgent ? 'linear-gradient(90deg, #ef4444, #f87171)' : `linear-gradient(90deg, ${cfg.border}, ${cfg.accent})`,
              borderRadius: '999px', transition: 'width 1s linear',
              boxShadow: `0 0 8px ${cfg.accent}60`,
            }} />
          </div>
        </div>

        {/* Auto-renew toggle */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          background: 'rgba(0,0,0,0.2)', borderRadius: '10px', padding: '10px 14px',
        }}>
          <div>
            <p style={{ color: cfg.color, fontWeight: 600, fontSize: '0.85rem', margin: 0 }}>
              🔄 Renovación automática
            </p>
            <p style={{ color: `${cfg.color}70`, fontSize: '0.75rem', margin: '2px 0 0' }}>
              {subscription.autoRenew
                ? 'Tu plan se renovará automáticamente al vencer'
                : 'Activa para renovar automáticamente cada mes'}
            </p>
          </div>
          <button
            onClick={handleToggle}
            disabled={toggling}
            style={{
              width: '52px', height: '28px', borderRadius: '999px', border: 'none',
              cursor: toggling ? 'not-allowed' : 'pointer',
              background: subscription.autoRenew ? '#22c55e' : 'rgba(255,255,255,0.2)',
              position: 'relative', transition: 'background 0.25s ease',
              flexShrink: 0,
            }}
            title={subscription.autoRenew ? 'Desactivar renovación automática' : 'Activar renovación automática'}
          >
            <span style={{
              position: 'absolute', top: '3px',
              left: subscription.autoRenew ? '26px' : '3px',
              width: '22px', height: '22px', borderRadius: '50%',
              background: '#fff', transition: 'left 0.25s ease',
              boxShadow: '0 1px 4px rgba(0,0,0,0.3)',
            }} />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Status badge ────────────────────────────────────────── */
function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    active: 'bg-green-100 text-green-700',
    expired: 'bg-red-100 text-red-700',
    cancelled: 'bg-gray-100 text-gray-600',
    pending: 'bg-yellow-100 text-yellow-700',
    paid: 'bg-green-100 text-green-700',
    void: 'bg-gray-100 text-gray-500',
  };
  return (
    <span className={`text-xs font-semibold px-2 py-1 rounded-full ${styles[status] ?? ''}`}>{status}</span>
  );
}

/* ── Main dashboard ──────────────────────────────────────── */
export function DashboardPage() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = async () => {
    try {
      // Load subscriptions and plans always — no guard needed
      const [subs, pls] = await Promise.all([
        subscriptionsApi.getAll(),
        plansApi.getAll(),
      ]);
      setSubscriptions(subs);
      setPlans(pls);

      // Load invoices always — needed to show pending payment banner
      try {
        const invs = await invoicesApi.getAll();
        setInvoices(invs);
      } catch {
        // If invoices fail (e.g. guard), still show the rest of the dashboard
        setInvoices([]);
      }
    } catch { setError('Error al cargar los datos'); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, []);

  const handleCancel = async (id: string) => {
    try {
      await subscriptionsApi.cancel(id);
      setSuccess('Suscripción cancelada'); loadData();
    } catch (err: any) { setError(err.response?.data?.error ?? 'Error al cancelar'); }
  };

  const handlePay = async (id: string) => {
    try {
      await invoicesApi.pay(id);
      setSuccess('Factura pagada exitosamente'); loadData();
    } catch (err: any) { setError(err.response?.data?.error ?? 'Error al pagar'); }
  };

  const handleToggleAutoRenew = async (autoRenew: boolean) => {
    if (!activeSub) return;
    try {
      await subscriptionsApi.toggleAutoRenew(activeSub.id, autoRenew);
      setSuccess(autoRenew ? '✓ Renovación automática activada' : 'Renovación automática desactivada');
      loadData();
    } catch (err: any) { setError(err.response?.data?.error ?? 'Error al actualizar'); }
  };

  const activeSub = subscriptions.find((s) => s.status === 'active');
  const activePlan = activeSub ? plans.find((p) => p.id === activeSub.planId) : undefined;
  const pendingSub = subscriptions.find((s) => s.status === 'pending');
  const pendingInv = pendingSub ? invoices.find((i) => i.subscriptionId === pendingSub.id && i.status === 'pending') : null;
  const hasAccess = !!activeSub;

  return (
    <div className="dv-page">
      {/* Navbar */}
      <nav className="dv-navbar">
        <DaviviendaLogo size={36} />
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '0.82rem', color: 'var(--gray-soft)' }}>{user?.name}</span>
          {isAdmin && (
            <button className="dv-btn dv-btn-primary" style={{ fontSize: '0.8rem', padding: '6px 14px' }} onClick={() => navigate('/admin')}>
              Panel Admin
            </button>
          )}
          <button className="dv-btn dv-btn-secondary" style={{ fontSize: '0.8rem', padding: '6px 14px' }} onClick={logout}>Salir</button>
        </div>
      </nav>

      <div className="dv-content">
        {error && <div className="dv-alert dv-alert-error">⚠️ {error}</div>}
        {success && <div className="dv-alert dv-alert-success">✅ {success}</div>}

        {/* Plan banner */}
        {loading ? null : activeSub ? (
          <ActivePlanBanner subscription={activeSub} plan={activePlan} onToggleAutoRenew={handleToggleAutoRenew} />
        ) : pendingSub ? (
          (() => {
            const plan = plans.find((p) => p.id === pendingSub.planId);
            return (
              <div style={{
                background: 'linear-gradient(135deg, #ED1C24 0%, #c4151b 100%)',
                borderRadius: '1.25rem', padding: '1.5rem',
                boxShadow: '0 4px 20px rgba(237,28,36,0.3)',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                flexWrap: 'wrap', gap: '1rem',
              }}>
                <div>
                  <p style={{ color: '#ffffff', fontWeight: 800, fontSize: '1.1rem', margin: '0 0 6px' }}>⏳ Pago pendiente</p>
                  <p style={{ color: '#ffffff', fontSize: '0.92rem', margin: '0 0 4px', fontWeight: 600 }}>
                    Plan <strong>{plan?.name}</strong> — ${Number(plan?.price ?? 0).toFixed(2)}/mes
                  </p>
                  <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.82rem', margin: 0 }}>
                    Tu suscripción se activará automáticamente al pagar la factura.
                  </p>
                </div>
                {pendingInv ? (
                  <button onClick={() => handlePay(pendingInv.id)} style={{
                    background: '#666666', color: '#fff', fontWeight: 800,
                    padding: '10px 22px', borderRadius: '10px', border: 'none',
                    cursor: 'pointer', boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                    fontSize: '0.9rem', whiteSpace: 'nowrap',
                  }}>
                    💳 Pagar ahora — ${Number(pendingInv.amount).toFixed(2)}
                  </button>
                ) : (
                  <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.82rem' }}>Cargando factura...</span>
                )}
              </div>
            );
          })()
        ) : (
          <div style={{
            background: 'linear-gradient(135deg, #ED1C24 0%, #c4151b 100%)',
            borderRadius: '1.25rem', padding: '1.5rem',
            boxShadow: '0 4px 20px rgba(237,28,36,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <div>
              <p style={{ color: '#ffffff', fontWeight: 700, margin: 0 }}>Sin suscripción activa</p>
              <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.85rem', marginTop: '2px', marginBottom: 0 }}>Elige un plan para comenzar</p>
            </div>
            <button onClick={() => navigate('/plans')} style={{
              background: '#666666', color: '#fff', fontWeight: 700,
              padding: '10px 20px', borderRadius: '10px', border: 'none',
              cursor: 'pointer', boxShadow: '0 4px 12px rgba(0,0,0,0.3)', whiteSpace: 'nowrap',
            }}>
              Ver planes →
            </button>
          </div>
        )}

        {/* Subscriptions table */}
        <FeatureGate hasAccess={hasAccess} hasPending={!!pendingSub} pendingInvoiceId={pendingInv?.id} onPay={handlePay}>
          <div className="dv-card">
            <div className="dv-card-header"><h2>Mis Suscripciones</h2></div>
            {loading ? (
              <p style={{ padding: '1.5rem', color: 'var(--gray-soft)' }}>Cargando...</p>
            ) : subscriptions.length === 0 ? (
              <p style={{ padding: '1.5rem', color: 'var(--gray-soft)' }}>Sin suscripciones</p>
            ) : (
              <table className="dv-table">
                <thead><tr><th>Plan</th><th>Estado</th><th>Inicio</th><th>Fin</th><th>Acciones</th></tr></thead>
                <tbody>
                  {subscriptions.map((sub) => {
                    const plan = plans.find((p) => p.id === sub.planId);
                    const badgeClass: Record<string, string> = { pending: 'dv-badge dv-badge-pending', active: 'dv-badge dv-badge-active', expired: 'dv-badge dv-badge-expired', cancelled: 'dv-badge dv-badge-cancelled' };
                    return (
                      <tr key={sub.id}>
                        <td style={{ fontWeight: 500 }}>{plan?.name ?? sub.planId.slice(0, 8)}</td>
                        <td><span className={badgeClass[sub.status] ?? 'dv-badge'}>{sub.status}</span></td>
                        <td style={{ color: 'var(--gray-soft)' }}>{new Date(sub.startDate).toLocaleDateString('es-ES')}</td>
                        <td style={{ color: 'var(--gray-soft)' }}>{new Date(sub.endDate).toLocaleDateString('es-ES')}</td>
                        <td>{sub.status === 'active' && <button className="dv-btn dv-btn-danger" style={{ fontSize: '0.78rem', padding: '5px 12px' }} onClick={() => handleCancel(sub.id)}>Cancelar</button>}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </FeatureGate>

        {/* Invoices table */}
        <FeatureGate hasAccess={hasAccess} hasPending={!!pendingSub} pendingInvoiceId={pendingInv?.id} onPay={handlePay}>
          <div className="dv-card">
            <div className="dv-card-header"><h2>Mis Facturas</h2></div>
            {loading ? (
              <p style={{ padding: '1.5rem', color: 'var(--gray-soft)' }}>Cargando...</p>
            ) : invoices.length === 0 ? (
              <p style={{ padding: '1.5rem', color: 'var(--gray-soft)' }}>Sin facturas</p>
            ) : (
              <table className="dv-table">
                <thead><tr><th>ID</th><th>Monto</th><th>Estado</th><th>Emitida</th><th>Acciones</th></tr></thead>
                <tbody>
                  {invoices.map((inv) => {
                    const badgeClass: Record<string, string> = { pending: 'dv-badge dv-badge-pending', paid: 'dv-badge dv-badge-paid', void: 'dv-badge dv-badge-void' };
                    return (
                      <tr key={inv.id}>
                        <td style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: 'var(--gray-soft)' }}>{inv.id.slice(0, 8)}…</td>
                        <td style={{ fontWeight: 700, color: 'var(--red)' }}>${Number(inv.amount).toFixed(2)}</td>
                        <td><span className={badgeClass[inv.status] ?? 'dv-badge'}>{inv.status}</span></td>
                        <td style={{ color: 'var(--gray-soft)' }}>{new Date(inv.issuedAt).toLocaleDateString('es-ES')}</td>
                        <td>{inv.status === 'pending' && <button className="dv-btn dv-btn-primary" style={{ fontSize: '0.78rem', padding: '5px 12px' }} onClick={() => handlePay(inv.id)}>Pagar</button>}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </FeatureGate>
      </div>
    </div>
  );
}
