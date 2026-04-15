import React from 'react';

interface Props {
  size?: number;
  variant?: 'default' | 'icon';
}

export function DaviviendaLogo({ size = 40, variant = 'default' }: Props) {
  const height = size;

  if (variant === 'icon') {
    return (
      <span style={{
        fontFamily: "'Nunito', 'Poppins', sans-serif",
        fontSize: size * 0.55,
        fontWeight: 900,
        color: '#ED1C24',
        letterSpacing: '-0.5px',
        userSelect: 'none',
        lineHeight: 1,
      }}>
        SaaS<span style={{ color: '#333333' }}>Flow</span>
      </span>
    );
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '2px', userSelect: 'none', height }}>
      <span style={{
        fontFamily: "'Nunito', 'Poppins', 'Trebuchet MS', Arial, sans-serif",
        fontSize: size * 0.6,
        fontWeight: 900,
        color: '#ED1C24',
        letterSpacing: '-0.5px',
        lineHeight: 1,
      }}>
        SaaS
      </span>
      <span style={{
        fontFamily: "'Nunito', 'Poppins', 'Trebuchet MS', Arial, sans-serif",
        fontSize: size * 0.6,
        fontWeight: 700,
        color: '#333333',
        letterSpacing: '-0.5px',
        lineHeight: 1,
      }}>
        Flow
      </span>
    </div>
  );
}
