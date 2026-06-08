import React from 'react';

export default function ErrorBanner({ error, onClear }) {
  if (!error) return null;
  return (
    <div style={banner}>
      <span>{error.message || String(error)}</span>
      <button onClick={onClear} style={closeBtn}>✕</button>
    </div>
  );
}

const banner = {
  background: '#fee2e2', border: '1px solid #fca5a5', color: '#991b1b',
  padding: '12px 16px', borderRadius: 8, marginBottom: 16,
  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
};
const closeBtn = {
  background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: '#991b1b',
};
