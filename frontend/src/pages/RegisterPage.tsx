import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authApi } from '../api/auth';
import { useAuth } from '../context/AuthContext';
import { DaviviendaLogo } from '../components/shared/DaviviendaLogo';

export function RegisterPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'El nombre es requerido';
    if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Email inválido';
    if (form.password.length < 6) e.password = 'Mínimo 6 caracteres';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Las contraseñas no coinciden';
    setErrors(e); return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true); setApiError('');
    try {
      const res = await authApi.register({ name: form.name, email: form.email, password: form.password });
      const user = res.user ?? { id: res.id!, name: res.name!, email: res.email!, role: res.role! };
      login(res.token, user);
      navigate('/plans');
    } catch (err: any) {
      setApiError(err.response?.data?.error ?? 'Error al registrarse');
    } finally { setLoading(false); }
  };

  const field = (key: keyof typeof form, label: string, type = 'text', placeholder = '') => (
    <div>
      <label className="dv-label">{label}</label>
      <input className="dv-input" type={type} value={form[key]} placeholder={placeholder}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        style={errors[key] ? { borderColor: 'var(--red)' } : {}} />
      {errors[key] && <p style={{ fontSize: '0.75rem', color: 'var(--red)', margin: '4px 0 0' }}>{errors[key]}</p>}
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <div style={{ width: '100%', maxWidth: '420px' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '12px' }}>
            <DaviviendaLogo size={44} />
          </div>
          <p style={{ color: 'var(--gray-soft)', fontSize: '0.9rem', margin: 0 }}>Portal de Suscripciones</p>
        </div>

        <div className="dv-card" style={{ padding: '2rem' }}>
          <h2 style={{ margin: '0 0 1.5rem', fontSize: '1.2rem', fontWeight: 800, color: 'var(--charcoal)' }}>Crear cuenta</h2>

          {apiError && <div className="dv-alert dv-alert-error" style={{ marginBottom: '1rem' }}>⚠️ {apiError}</div>}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }} noValidate>
            {field('name', 'Nombre completo', 'text', 'Kevin Rodríguez')}
            {field('email', 'Correo electrónico', 'email', 'usuario@ejemplo.com')}
            {field('password', 'Contraseña', 'password', 'Mínimo 6 caracteres')}
            {field('confirmPassword', 'Confirmar contraseña', 'password', 'Repite tu contraseña')}
            <button className="dv-btn dv-btn-primary" type="submit" disabled={loading} style={{ marginTop: '6px', width: '100%', padding: '11px', fontSize: '0.95rem' }}>
              {loading ? 'Creando cuenta...' : 'Crear cuenta'}
            </button>
          </form>

          <p style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--gray-soft)', marginTop: '1.25rem' }}>
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" style={{ color: 'var(--red)', fontWeight: 600, textDecoration: 'none' }}>Inicia sesión</Link>
          </p>
        </div>

        <p style={{ textAlign: 'center', fontSize: '0.75rem', color: '#aaa', marginTop: '1.5rem' }}>
          © 2026 Davivienda · Todos los derechos reservados
        </p>
      </div>
    </div>
  );
}
