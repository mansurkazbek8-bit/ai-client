import React from 'react';
import { Link } from 'react-router-dom';

const SERVICES = [
  {
    name: 'ChatterBlast',
    path: '/chatterblast',
    icon: '💬',
    desc: 'Чат-бот с поддержкой многоходовых диалогов. Задавайте вопросы и получайте ответы в реальном времени.',
  },
  {
    name: 'DreamWeaver',
    path: '/dreamweaver',
    icon: '🎨',
    desc: 'Генератор изображений по текстовому описанию. Создавайте, масштабируйте и зуммируйте изображения.',
  },
  {
    name: 'MindReader',
    path: '/mindreader',
    icon: '🔍',
    desc: 'Распознавание объектов на изображении. Загрузите фото и получите список найденных объектов.',
  },
].sort((a, b) => a.name.localeCompare(b.name));

export default function Home() {
  return (
    <div style={page}>
      <h1 style={title}>Доступные AI сервисы</h1>
      <p style={subtitle}>Выберите сервис для начала работы</p>
      <div style={grid}>
        {SERVICES.map(s => (
          <Link key={s.name} to={s.path} style={card}>
            <div style={icon}>{s.icon}</div>
            <h2 style={cardTitle}>{s.name}</h2>
            <p style={cardDesc}>{s.desc}</p>
            <span style={badge}>Открыть →</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

const page = { maxWidth: 900, margin: '0 auto', padding: '48px 24px' };
const title = { textAlign: 'center', color: '#1a1a2e', fontSize: 36, marginBottom: 8 };
const subtitle = { textAlign: 'center', color: '#64748b', marginBottom: 48, fontSize: 18 };
const grid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 24 };
const card = {
  background: '#fff', borderRadius: 16, padding: 28, textDecoration: 'none', color: 'inherit',
  boxShadow: '0 4px 20px rgba(0,0,0,0.08)', transition: 'transform 0.2s, box-shadow 0.2s',
  display: 'flex', flexDirection: 'column', gap: 8,
  border: '2px solid transparent',
};
const icon = { fontSize: 40, marginBottom: 4 };
const cardTitle = { margin: 0, color: '#1a1a2e', fontSize: 22 };
const cardDesc = { margin: 0, color: '#64748b', fontSize: 14, lineHeight: 1.6, flex: 1 };
const badge = {
  display: 'inline-block', marginTop: 8, color: '#6366f1', fontWeight: 600, fontSize: 14,
};
