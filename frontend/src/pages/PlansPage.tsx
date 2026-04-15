import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { plansApi, Plan } from '../api/plans';
import { subscriptionsApi } from '../api/subscriptions';
import { DaviviendaLogo } from '../components/shared/DaviviendaLogo';
import '../styles/plans.css';

/* ── Medal SVGs ──────────────────────────────────────────── */
function BronzeMedal() {
  return (
    <svg width="68" height="68" viewBox="0 0 68 68" fill="none">
      <defs>
        <radialGradient id="bgrad" cx="38%" cy="32%">
          <stop offset="0%" stopColor="#e8c090"/>
          <stop offset="55%" stopColor="#b5895a"/>
          <stop offset="100%" stopColor="#7a4f2e"/>
        </radialGradient>
      </defs>
      <circle cx="34" cy="40" r="22" fill="url(#bgrad)" stroke="#7a4f2e" strokeWidth="2"/>
      <rect x="32" y="6" width="4" height="14" rx="1.5" fill="#c8a97e"/>
      <path d="M29 6 L34 2 L39 6 L34 4Z" fill="#a0714a" stroke="#7a4f2e" strokeWidth="1"/>
      {/* Shield */}
      <path d="M26 32 L34 28 L42 32 L42 42 Q34 48 26 42Z"
        fill="rgba(255,200,140,0.25)" stroke="rgba(255,180,100,0.6)" strokeWidth="1.5"/>
      <text x="34" y="42" textAnchor="middle" fontSize="12" fontWeight="900"
        fill="#fff8f0" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}>B</text>
    </svg>
  );
}

function SilverMedal() {
  return (
    <svg width="68" height="68" viewBox="0 0 68 68" fill="none">
      <defs>
        <radialGradient id="sgrad" cx="35%" cy="30%">
          <stop offset="0%" stopColor="#f0f2f5"/>
          <stop offset="50%" stopColor="#c8cdd4"/>
          <stop offset="100%" stopColor="#8890a0"/>
        </radialGradient>
      </defs>
      <circle cx="34" cy="40" r="22" fill="url(#sgrad)" stroke="#7a8390" strokeWidth="2"/>
      <rect x="32" y="6" width="4" height="14" rx="1.5" fill="#d8dde4"/>
      <path d="M29 6 L34 2 L39 6 L34 4Z" fill="#9aa3ae" stroke="#7a8390" strokeWidth="1"/>
      {/* Star */}
      <polygon
        points="34,28 35.8,33.5 41.5,33.5 36.9,36.8 38.7,42.3 34,39 29.3,42.3 31.1,36.8 26.5,33.5 32.2,33.5"
        fill="rgba(255,255,255,0.55)" stroke="rgba(255,255,255,0.9)" strokeWidth="1"/>
    </svg>
  );
}

function GoldMedal() {
  return (
    <svg width="68" height="68" viewBox="0 0 68 68" fill="none">
      <defs>
        <radialGradient id="ggrad" cx="35%" cy="30%">
          <stop offset="0%" stopColor="#fce97a"/>
          <stop offset="50%" stopColor="#e8a820"/>
          <stop offset="100%" stopColor="#b8780a"/>
        </radialGradient>
      </defs>
      <circle cx="34" cy="40" r="22" fill="url(#ggrad)" stroke="#a06808" strokeWidth="2"/>
      <circle cx="34" cy="40" r="18" fill="none" stroke="rgba(255,245,150,0.4)" strokeWidth="1"/>
      <rect x="32" y="6" width="4" height="14" rx="1.5" fill="#f5d060"/>
      <path d="M29 6 L34 2 L39 6 L34 4Z" fill="#d4900a" stroke="#a06808" strokeWidth="1"/>
      {/* Crown */}
      <path d="M22 36 L24 29 L28 33 L34 26 L40 33 L44 29 L46 36Z"
        fill="rgba(255,245,150,0.5)" stroke="rgba(255,240,100,0.85)" strokeWidth="1.5"/>
      {/* Diamonds */}
      <polygon points="34,40 36,43 34,46 32,43" fill="rgba(200,240,255,0.75)" stroke="rgba(180,220,255,0.9)" strokeWidth="0.8"/>
      <polygon points="27,38 28.5,40.5 27,43 25.5,40.5" fill="rgba(200,240,255,0.65)" strokeWidth="0.6"/>
      <polygon points="41,38 42.5,40.5 41,43 39.5,40.5" fill="rgba(200,240,255,0.65)" strokeWidth="0.6"/>
    </svg>
  );
}

/* ── Feature row ─────────────────────────────────────────── */
function Feature({ ok, label, tier }: { ok: boolean; label: string; tier: string }) {
  const checkColor = tier === 'gold' ? '#16a34a' : '#374151';
  const xColor     = tier === 'gold' ? '#991b1b' : '#6b7280';
  return (
    <li style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem', color: '#333333' }}>
      {ok ? (
        <svg width="17" height="17" viewBox="0 0 17 17" fill="none">
          <circle cx="8.5" cy="8.5" r="8" fill={tier === 'gold' ? 'rgba(22,163,74,0.12)' : 'rgba(0,0,0,0.07)'}/>
          <path d="M4.5 8.5L7.5 11.5L12.5 5.5" stroke={checkColor} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      ) : (
        <svg width="17" height="17" viewBox="0 0 17 17" fill="none">
          <circle cx="8.5" cy="8.5" r="8" fill="rgba(0,0,0,0.06)"/>
          <path d="M5.5 5.5L11.5 11.5M11.5 5.5L5.5 11.5" stroke={xColor} strokeWidth="2" strokeLinecap="round"/>
        </svg>
      )}
      {label}
    </li>
  );
}

/* ── Tier config ─────────────────────────────────────────── */
const TIER_CFG = {
  bronze: {
    cardClass: 'card-bronze', btnClass: 'btn-bronze',
    titleColor: '#5c3a1e', priceColor: '#7a4f2e',
    Medal: BronzeMedal, label: 'Bronce', popular: false,
    divider: 'rgba(0,0,0,0.15)',
  },
  silver: {
    cardClass: 'card-silver', btnClass: 'btn-silver',
    titleColor: '#2a3040', priceColor: '#3a4455',
    Medal: SilverMedal, label: 'Plata', popular: true,
    divider: 'rgba(0,0,0,0.12)',
  },
  gold: {
    cardClass: 'card-gold', btnClass: 'btn-gold',
    titleColor: '#3d2200', priceColor: '#5a3300',
    Medal: GoldMedal, label: 'Oro', popular: false,
    divider: 'rgba(0,0,0,0.15)',
  },
};

/* ── Plan card ───────────────────────────────────────────── */
function PlanCard({ plan, onSubscribe, loading }: { plan: Plan; onSubscribe: () => void; loading: boolean }) {
  const cfg = TIER_CFG[plan.tier] ?? TIER_CFG.bronze;
  const { Medal } = cfg;

  return (
    <div className={`plan-card ${cfg.cardClass}`}>
      {cfg.popular && (
        <div style={{
          position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)',
          background: 'linear-gradient(90deg,#6366f1,#8b5cf6)',
          color: '#fff', fontSize: '0.68rem', fontWeight: 800,
          padding: '4px 18px', borderRadius: '0 0 10px 10px',
          letterSpacing: '0.1em', textTransform: 'uppercase',
          boxShadow: '0 2px 10px rgba(99,102,241,0.45)',
        }}>
          ★ Más popular
        </div>
      )}

      {/* Medal + title */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', paddingTop: cfg.popular ? '14px' : '0' }}>
        <Medal />
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ color: cfg.titleColor, fontSize: '1.4rem', fontWeight: 800, margin: 0, letterSpacing: '0.02em' }}>
            {plan.name}
          </h2>
        </div>
        <div style={{ color: cfg.priceColor, fontSize: '2.5rem', fontWeight: 900, lineHeight: 1 }}>
          ${Number(plan.price).toFixed(2)}
          <span style={{ fontSize: '0.85rem', fontWeight: 500, opacity: 0.7 }}>/mes</span>
        </div>
      </div>

      {/* Divider */}
      <div style={{ height: '1px', background: cfg.divider, margin: '0 -4px' }} />

      {/* Features — texto carbón */}
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '9px', flex: 1 }}>
        <Feature ok tier={plan.tier} label={`Hasta ${plan.features.maxUsers} usuario(s)`} />
        <Feature ok tier={plan.tier} label={`${plan.features.storageGB} GB almacenamiento`} />
        <Feature ok tier={plan.tier} label={`Soporte ${plan.features.supportLevel}`} />
        <Feature ok={plan.features.apiAccess}     tier={plan.tier} label="Acceso a API" />
        <Feature ok={plan.features.customReports} tier={plan.tier} label="Reportes personalizados" />
      </ul>

      {/* CTA */}
      <button className={`plan-btn ${cfg.btnClass}`} onClick={onSubscribe} disabled={loading}>
        {loading ? 'Procesando...' : `Suscribirse a ${cfg.label}`}
      </button>
    </div>
  );
}

/* ── Page ────────────────────────────────────────────────── */
export function PlansPage() {
  const navigate = useNavigate();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [subscribing, setSubscribing] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    plansApi.getAll().then(setPlans).catch(() => setError('No se pudieron cargar los planes')).finally(() => setLoading(false));
  }, []);

  const handleSubscribe = async (planId: string) => {
    setSubscribing(planId); setError(''); setSuccess('');
    try {
      await subscriptionsApi.create(planId);
      setSuccess('¡Suscripción creada! Redirigiendo...');
      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (err: any) {
      setError(err.response?.data?.error ?? 'Error al suscribirse');
    } finally { setSubscribing(null); }
  };

  const order: Plan['tier'][] = ['bronze', 'silver', 'gold'];
  const sorted = [...plans.filter((p) => p.isActive)].sort((a, b) => order.indexOf(a.tier) - order.indexOf(b.tier));

  return (
    <div style={{ minHeight: '100vh', background: '#F4F4F7' }}>
      {/* Navbar */}
      <nav className="dv-navbar">
        <DaviviendaLogo size={40} />
        <button className="dv-btn dv-btn-secondary" onClick={() => navigate('/dashboard')}>
          ← Volver al dashboard
        </button>
      </nav>

      {/* Header */}
      <div style={{ textAlign: 'center', padding: '2.5rem 1rem 1.5rem' }}>
        <p style={{ color: 'var(--gray-soft)', fontSize: '0.78rem', fontWeight: 600, letterSpacing: '0.15em', textTransform: 'uppercase', margin: '0 0 6px' }}>
          Portal de Suscripciones
        </p>
        <h1 style={{ fontSize: 'clamp(1.8rem,4vw,2.6rem)', fontWeight: 900, color: 'var(--charcoal)', margin: '0 0 8px' }}>
          Elige tu Plan
        </h1>
        <p style={{ color: 'var(--gray-soft)', fontSize: '1rem', margin: 0 }}>
          Selecciona el plan que mejor se adapte a tus necesidades
        </p>
      </div>

      {/* Alerts */}
      <div style={{ maxWidth: '960px', margin: '0 auto', padding: '0 1.5rem' }}>
        {error   && <div className="dv-alert dv-alert-error"   style={{ marginBottom: '1rem' }}>⚠️ {error}</div>}
        {success && <div className="dv-alert dv-alert-success" style={{ marginBottom: '1rem' }}>✅ {success}</div>}
      </div>

      {/* Cards */}
      {loading ? (
        <div style={{ textAlign: 'center', color: 'var(--gray-soft)', padding: '3rem' }}>Cargando planes...</div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '1.75rem',
          maxWidth: '960px',
          margin: '0 auto',
          padding: '1rem 1.5rem 4rem',
          alignItems: 'start',
        }}>
          {sorted.map((plan) => (
            <PlanCard key={plan.id} plan={plan}
              onSubscribe={() => handleSubscribe(plan.id)}
              loading={subscribing === plan.id} />
          ))}
        </div>
      )}
    </div>
  );
}
