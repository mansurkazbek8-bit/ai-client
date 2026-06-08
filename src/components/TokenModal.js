import React, { useState } from 'react';
import { useToken } from '../context/TokenContext';

export default function TokenModal({ onClose }) {
  const { setToken } = useToken();
  const [value, setValue] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (value.trim()) {
      setToken(value.trim());
      if (onClose) onClose();
    }
  }

  return (
    <div style={overlay}>
      <div style={modal}>
        <h2 style={{ marginTop: 0, color: '#1a1a2e' }}>Введите API токен</h2>
        <p style={{ color: '#555', marginBottom: 20 }}>
          Токен можно сгенерировать в административной панели сервера.
        </p>
        <form onSubmit={handleSubmit}>
          <input
            autoFocus
            type="text"
            placeholder="Ваш API токен"
            value={value}
            onChange={e => setValue(e.target.value)}
            style={inputStyle}
          />
          <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
            <button type="submit" style={btnPrimary} disabled={!value.trim()}>
              Сохранить
            </button>
            {onClose && (
              <button type="button" style={btnSecondary} onClick={onClose}>
                Отмена
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

const overlay = {
  position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
  display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
};
const modal = {
  background: '#fff', borderRadius: 12, padding: 32, width: 400,
  maxWidth: '90vw', boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
};
const inputStyle = {
  width: '100%', padding: '10px 14px', fontSize: 15, borderRadius: 8,
  border: '2px solid #e2e8f0', outline: 'none', boxSizing: 'border-box',
};
const btnPrimary = {
  flex: 1, padding: '10px 0', background: '#6366f1', color: '#fff',
  border: 'none', borderRadius: 8, fontSize: 15, cursor: 'pointer', fontWeight: 600,
};
const btnSecondary = {
  flex: 1, padding: '10px 0', background: '#e2e8f0', color: '#333',
  border: 'none', borderRadius: 8, fontSize: 15, cursor: 'pointer',
};
