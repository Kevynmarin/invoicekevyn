import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authApi } from '../api/auth';
import { useAuth } from '../context/AuthContext';
import { DaviviendaLogo } from '../components/shared/DaviviendaLogo';

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const res = await authApi.login({ email, password });
      const user = res.user ?? { id: res.id!, name: res.name!, email: res.email!, role: res.role! };
      login(res.token, user);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error ?? 'Credenciales inválidas');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <div style={{ width: '100%', maxWidth: '420px' }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '12px' }}>
            <DaviviendaLogo size={44} />
          </div>
          <p style={{ color: 'var(--gray-soft)', fontSize: '0.9rem', margin: 0 }}>Portal de Suscripciones</p>
        </div>

        <div className="dv-card" style={{ padding: '2rem' }}>
          <h2 style={{ margin: '0 0 1.5rem', fontSize: '1.2rem', fontWeight: 800, color: 'var(--charcoal)' }}>Iniciar sesión</h2>

          {error && <div className="dv-alert dv-alert-error" style={{ marginBottom: '1rem' }}>⚠️ {error}</div>}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }} noValidate>
            <div>
              <label className="dv-label">Correo electrónico</label>
              <input className="dv-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="usuario@ejemplo.com" required />
            </div>
            <div>
              <label className="dv-label">Contraseña</label>
              <input className="dv-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Tu contraseña" required />
            </div>
            <button className="dv-btn dv-btn-primary" type="submit" disabled={loading} style={{ marginTop: '6px', width: '100%', padding: '11px', fontSize: '0.95rem' }}>
              {loading ? 'Ingresando...' : 'Ingresar'}
            </button>
          </form>

          <p style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--gray-soft)', marginTop: '1.25rem' }}>
            ¿No tienes cuenta?{' '}
            <Link to="/register" style={{ color: 'var(--red)', fontWeight: 600, textDecoration: 'none' }}>Regístrate</Link>
          </p>
        </div>

        <p style={{ textAlign: 'center', fontSize: '0.75rem', color: '#aaa', marginTop: '1.5rem' }}>
          © 2026 Davivienda · Todos los derechos reservados
        </p>
      </div>
    </div>
  );
}
