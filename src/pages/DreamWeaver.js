import React, { useState, useRef } from 'react';
import { useToken } from '../context/TokenContext';
import TokenModal from '../components/TokenModal';
import ErrorBanner from '../components/ErrorBanner';
import { generateImage, getJobStatus, getJobResult, upscaleImage, zoomInImage, zoomOutImage } from '../services/api';

export default function DreamWeaver() {
  const { token } = useToken();
  const [showTokenModal, setShowTokenModal] = useState(false);
  const [error, setError] = useState(null);
  const [prompt, setPrompt] = useState('');
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [finalUrl, setFinalUrl] = useState(null);
  const [resourceId, setResourceId] = useState(null);
  const [zoom, setZoom] = useState(1);
  const pollRef = useRef(null);

  async function handleGenerate() {
    if (!token) { setShowTokenModal(true); return; }
    if (!prompt.trim() || generating) return;
    setError(null);
    setGenerating(true);
    setProgress(0);
    setPreviewUrl(null);
    setFinalUrl(null);
    setResourceId(null);
    setZoom(1);

    try {
      const { job_id } = await generateImage(prompt.trim());

      pollRef.current = setInterval(async () => {
        try {
          const status = await getJobStatus(job_id);
          setProgress(status.progress || 0);
          if (status.image_url) setPreviewUrl(status.image_url);

          if (status.status === 'done' || status.status === 'completed' || status.progress >= 100) {
            clearInterval(pollRef.current);
            const result = await getJobResult(job_id);
            setFinalUrl(result.image_url);
            setResourceId(result.resource_id);
            setGenerating(false);
          }
        } catch (e) {
          clearInterval(pollRef.current);
          setError(e);
          setGenerating(false);
          if (e.status === 401) setShowTokenModal(true);
        }
      }, 2000);
    } catch (e) {
      setError(e);
      setGenerating(false);
      if (e.status === 401) setShowTokenModal(true);
    }
  }

  async function handleAction(fn) {
    if (!resourceId) return;
    setError(null);
    setGenerating(true);
    setProgress(0);
    setPreviewUrl(finalUrl);
    setFinalUrl(null);
    setZoom(1);
    try {
      const { job_id } = await fn(resourceId);
      pollRef.current = setInterval(async () => {
        try {
          const status = await getJobStatus(job_id);
          setProgress(status.progress || 0);
          if (status.image_url) setPreviewUrl(status.image_url);
          if (status.status === 'done' || status.status === 'completed' || status.progress >= 100) {
            clearInterval(pollRef.current);
            const result = await getJobResult(job_id);
            setFinalUrl(result.image_url);
            setResourceId(result.resource_id);
            setGenerating(false);
          }
        } catch (e) {
          clearInterval(pollRef.current);
          setError(e);
          setGenerating(false);
        }
      }, 2000);
    } catch (e) {
      setError(e);
      setGenerating(false);
    }
  }

  function handleSave() {
    const url = finalUrl || previewUrl;
    if (!url) return;
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dreamweaver-image.png';
    a.click();
  }

  const displayUrl = finalUrl || previewUrl;

  return (
    <div style={page}>
      <h1 style={title}>🎨 DreamWeaver</h1>
      {showTokenModal && <TokenModal onClose={() => setShowTokenModal(false)} />}
      <ErrorBanner error={error} onClear={() => setError(null)} />

      <div style={inputRow}>
        <input
          style={inputStyle}
          value={prompt}
          onChange={e => setPrompt(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !generating && handleGenerate()}
          placeholder={token ? 'Опишите изображение...' : 'Введите API токен для начала'}
          disabled={generating || !token}
        />
        <button style={clearBtn} onClick={() => setPrompt('')} disabled={!prompt}>✕</button>
        <button style={genBtn} onClick={handleGenerate} disabled={generating || !prompt.trim()}>
          {generating ? 'Генерация...' : 'Создать'}
        </button>
      </div>

      {!token && (
        <p style={tokenHint}>
          <button style={linkBtn} onClick={() => setShowTokenModal(true)}>Введите API токен</button> для использования сервиса
        </p>
      )}

      {generating && (
        <div style={progressBox}>
          <div style={progressLabel}>Генерация изображения... {Math.round(progress)}%</div>
          <div style={progressBar}>
            <div style={{ ...progressFill, width: `${progress}%` }} />
          </div>
        </div>
      )}

      {displayUrl && (
        <div style={imageArea}>
          <img
            src={displayUrl}
            alt="generated"
            style={{
              ...imgStyle,
              opacity: finalUrl ? 1 : 0.7,
              transform: `scale(${zoom})`,
              transition: 'opacity 0.5s, transform 0.2s',
            }}
          />
          <div style={actionRow}>
            <button style={actionBtn} onClick={handleSave} disabled={!displayUrl}>💾 Сохранить</button>
            <button style={actionBtn} onClick={() => handleAction(upscaleImage)} disabled={generating || !resourceId}>⬆️ Качество ×2</button>
            <button style={actionBtn} onClick={() => setZoom(z => Math.min(z + 0.25, 3))} disabled={!displayUrl}>🔍+</button>
            <button style={actionBtn} onClick={() => setZoom(z => Math.max(z - 0.25, 0.25))} disabled={!displayUrl}>🔍−</button>
            <button style={actionBtn} onClick={() => handleAction(zoomInImage)} disabled={generating || !resourceId}>📐 Зум в ×2</button>
            <button style={actionBtn} onClick={() => handleAction(zoomOutImage)} disabled={generating || !resourceId}>📐 Зум из ×2</button>
          </div>
        </div>
      )}
    </div>
  );
}

const page = { maxWidth: 800, margin: '0 auto', padding: '32px 24px' };
const title = { color: '#1a1a2e', marginBottom: 24 };
const inputRow = { display: 'flex', gap: 8, marginBottom: 16 };
const inputStyle = { flex: 1, padding: '10px 14px', borderRadius: 8, border: '2px solid #e2e8f0', fontSize: 15, outline: 'none' };
const clearBtn = { background: '#f1f5f9', border: 'none', borderRadius: 8, padding: '0 14px', cursor: 'pointer', fontSize: 16, color: '#64748b' };
const genBtn = { background: '#6366f1', color: '#fff', border: 'none', borderRadius: 8, padding: '0 24px', cursor: 'pointer', fontWeight: 600, fontSize: 15 };
const progressBox = { background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: 16, marginBottom: 16 };
const progressLabel = { fontSize: 14, color: '#6366f1', marginBottom: 8, fontWeight: 600 };
const progressBar = { height: 10, background: '#e2e8f0', borderRadius: 99, overflow: 'hidden' };
const progressFill = { height: '100%', background: 'linear-gradient(90deg, #6366f1, #818cf8)', borderRadius: 99, transition: 'width 0.5s' };
const imageArea = { background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: 16, overflow: 'hidden' };
const imgStyle = { display: 'block', maxWidth: '100%', borderRadius: 8, margin: '0 auto', transformOrigin: 'center center' };
const actionRow = { display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 };
const actionBtn = { background: '#e0e7ff', color: '#6366f1', border: 'none', borderRadius: 8, padding: '8px 14px', cursor: 'pointer', fontWeight: 600, fontSize: 13 };
const tokenHint = { textAlign: 'center', color: '#94a3b8', marginTop: 8 };
const linkBtn = { background: 'none', border: 'none', color: '#6366f1', cursor: 'pointer', fontWeight: 600, fontSize: 'inherit' };
