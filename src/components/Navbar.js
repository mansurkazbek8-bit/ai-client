import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useToken } from '../context/TokenContext';
import TokenModal from './TokenModal';

export default function Navbar() {
  const { token } = useToken();
  const [showModal, setShowModal] = useState(false);
  const location = useLocation();

  const navLinks = [
    { to: '/', label: 'Главная' },
    { to: '/chatterblast', label: 'ChatterBlast' },
    { to: '/dreamweaver', label: 'DreamWeaver' },
    { to: '/mindreader', label: 'MindReader' },
  ];

  return (
    <>
      <nav style={nav}>
        <div style={brand}>
          <Link to="/" style={{ textDecoration: 'none', color: '#fff', fontWeight: 700, fontSize: 20 }}>
            🤖 AI Services
          </Link>
        </div>
        <div style={links}>
          {navLinks.map(l => (
            <Link
              key={l.to}
              to={l.to}
              style={{
                ...link,
                background: location.pathname === l.to ? 'rgba(255,255,255,0.2)' : 'transparent',
              }}
            >
              {l.label}
            </Link>
          ))}
        </div>
        <button style={tokenBtn} onClick={() => setShowModal(true)}>
          {token ? '🔑 Токен задан' : '🔓 Введите токен'}
        </button>
      </nav>
      {showModal && <TokenModal onClose={() => setShowModal(false)} />}
    </>
  );
}

const nav = {
  background: 'linear-gradient(135deg, #1a1a2e, #16213e)',
  padding: '0 24px', height: 60, display: 'flex',
  alignItems: 'center', gap: 24, boxShadow: '0 2px 12px rgba(0,0,0,0.3)',
  position: 'sticky', top: 0, zIndex: 100,
};
const brand = { flex: 0 };
const links = { display: 'flex', gap: 4, flex: 1, justifyContent: 'center' };
const link = {
  color: '#e2e8f0', textDecoration: 'none', padding: '6px 14px',
  borderRadius: 8, fontSize: 14, fontWeight: 500, transition: 'background 0.2s',
};
const tokenBtn = {
  background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)',
  color: '#e2e8f0', padding: '6px 14px', borderRadius: 8, cursor: 'pointer', fontSize: 13,
};
