import React, { useState, useRef } from 'react';
import { useToken } from '../context/TokenContext';
import TokenModal from '../components/TokenModal';
import ErrorBanner from '../components/ErrorBanner';
import { recognizeObjects } from '../services/api';

export default function MindReader() {
  const { token } = useToken();
  const [showTokenModal, setShowTokenModal] = useState(false);
  const [error, setError] = useState(null);
  const [file, setFile] = useState(null);
  const [previewSrc, setPreviewSrc] = useState(null);
  const [loading, setLoading] = useState(false);
  const [objects, setObjects] = useState(null);
  const [imgSize, setImgSize] = useState({ w: 1, h: 1 });
  const imgRef = useRef(null);
  const fileInputRef = useRef(null);

  function handleFileChange(e) {
    const f = e.target.files[0];
    if (!f) return;
    setFile(f);
    setObjects(null);
    setError(null);
    const reader = new FileReader();
    reader.onload = ev => setPreviewSrc(ev.target.result);
    reader.readAsDataURL(f);
  }

  async function handleUpload() {
    if (!token) { setShowTokenModal(true); return; }
    if (!file || loading) return;
    setLoading(true);
    setError(null);
    setObjects(null);
    try {
      const data = await recognizeObjects(file);
      setObjects(data.objects || []);
    } catch (e) {
      setError(e);
      if (e.status === 401) setShowTokenModal(true);
    } finally {
      setLoading(false);
    }
  }

  function onImgLoad(e) {
    setImgSize({ w: e.target.naturalWidth, h: e.target.naturalHeight });
  }

  // Rendered image dimensions
  const renderedW = imgRef.current?.offsetWidth || 1;
  const renderedH = imgRef.current?.offsetHeight || 1;
  const scaleX = renderedW / imgSize.w;
  const scaleY = renderedH / imgSize.h;

  return (
    <div style={page}>
      <h1 style={title}>🔍 MindReader</h1>
      {showTokenModal && <TokenModal onClose={() => setShowTokenModal(false)} />}
      <ErrorBanner error={error} onClear={() => setError(null)} />

      <div style={uploadRow}>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          style={{ display: 'none' }}
          id="fileInput"
        />
        <label htmlFor="fileInput" style={fileLabel}>
          {file ? `📁 ${file.name}` : '📁 Выбрать изображение'}
        </label>
        <button
          style={{ ...uploadBtn, opacity: loading || !file ? 0.6 : 1 }}
          onClick={handleUpload}
          disabled={loading || !file}
        >
          {loading ? '⏳ Распознавание...' : '🚀 Загрузить и распознать'}
        </button>
      </div>

      {!token && (
        <p style={tokenHint}>
          <button style={linkBtn} onClick={() => setShowTokenModal(true)}>Введите API токен</button> для использования сервиса
        </p>
      )}

      {objects !== null && (
        <div style={resultInfo}>
          <strong>Найдено объектов: {objects.length}</strong>
        </div>
      )}

      {previewSrc && (
        <div style={imageWrap}>
          <img
            ref={imgRef}
            src={previewSrc}
            alt="uploaded"
            style={imgStyle}
            onLoad={onImgLoad}
          />
          {objects && objects.map((obj, i) => {
            const x = obj.bounding_box.x * scaleX;
            const y = obj.bounding_box.y * scaleY;
            const w = obj.bounding_box.width * scaleX;
            const h = obj.bounding_box.height * scaleY;
            return (
              <div key={i} style={{
                position: 'absolute',
                left: x, top: y, width: w, height: h,
                border: '2px solid red',
                background: 'rgba(255,0,0,0.08)',
                boxSizing: 'border-box',
              }}>
                <span style={labelStyle}>
                  {obj.name} ({Math.round(obj.probability * 100)}%)
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const page = { maxWidth: 800, margin: '0 auto', padding: '32px 24px' };
const title = { color: '#1a1a2e', marginBottom: 24 };
const uploadRow = { display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' };
const fileLabel = {
  background: '#f1f5f9', border: '2px dashed #cbd5e1', borderRadius: 8,
  padding: '10px 20px', cursor: 'pointer', color: '#475569', fontWeight: 500, fontSize: 14,
};
const uploadBtn = {
  background: '#6366f1', color: '#fff', border: 'none', borderRadius: 8,
  padding: '10px 24px', cursor: 'pointer', fontWeight: 600, fontSize: 15,
};
const resultInfo = {
  background: '#f0fdf4', border: '1px solid #86efac', color: '#166534',
  borderRadius: 8, padding: '10px 16px', marginBottom: 16,
};
const imageWrap = {
  position: 'relative', display: 'inline-block', maxWidth: '100%',
  background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, overflow: 'hidden',
};
const imgStyle = { display: 'block', maxWidth: '100%', maxHeight: 600 };
const labelStyle = {
  position: 'absolute', top: 2, left: 2, background: 'red', color: '#fff',
  fontSize: 11, padding: '1px 5px', borderRadius: 3, fontWeight: 600, whiteSpace: 'nowrap',
};
const tokenHint = { textAlign: 'center', color: '#94a3b8', marginTop: 8 };
const linkBtn = { background: 'none', border: 'none', color: '#6366f1', cursor: 'pointer', fontWeight: 600, fontSize: 'inherit' };
