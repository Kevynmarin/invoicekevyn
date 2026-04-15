import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

interface Props {
  children: React.ReactNode;
  /** Pass the active subscription status directly to avoid extra API calls */
  hasAccess?: boolean;
  /** Whether there's a pending sub (to show pay button instead of plans) */
  hasPending?: boolean;
  pendingInvoiceId?: string;
  onPay?: (id: string) => void;
}

export function FeatureGate({ children, hasAccess, hasPending, pendingInvoiceId, onPay }: Props) {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  // Admins always have access
  const canAccess = isAdmin || hasAccess;

  if (canAccess) return <>{children}</>;

  return (
    <div style={{ position: 'relative', userSelect: 'none' }}>
      {/* Blurred content preview */}
      <div style={{ filter: 'blur(3px)', pointerEvents: 'none', opacity: 0.35 }}>
        {children}
      </div>

      {/* Lock overlay */}
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        background: 'rgba(244,244,247,0.88)',
        borderRadius: '12px',
        gap: '12px',
        backdropFilter: 'blur(2px)',
      }}>
        <div style={{
          width: '52px', height: '52px', borderRadius: '50%',
          background: 'var(--red-light)', border: '2px solid #f5c0c2',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1.5rem',
        }}>🔒</div>

        <div style={{ textAlign: 'center', padding: '0 1rem' }}>
          <p style={{ fontWeight: 700, color: 'var(--charcoal)', margin: '0 0 4px', fontSize: '0.95rem' }}>
            {hasPending ? 'Pago pendiente' : 'Suscripción requerida'}
          </p>
          <p style={{ color: 'var(--gray-soft)', fontSize: '0.82rem', margin: 0 }}>
            {hasPending
              ? 'Paga tu factura para desbloquear el acceso completo'
              : 'Activa una suscripción para acceder a esta sección'}
          </p>
        </div>

        {hasPending && pendingInvoiceId && onPay ? (
          <button className="dv-btn dv-btn-primary" style={{ fontSize: '0.82rem', padding: '7px 18px' }}
            onClick={() => onPay(pendingInvoiceId)}>
            💳 Pagar factura
          </button>
        ) : (
          <button className="dv-btn dv-btn-primary" style={{ fontSize: '0.82rem', padding: '7px 18px' }}
            onClick={() => navigate('/plans')}>
            Ver planes
          </button>
        )}
      </div>
    </div>
  );
}
