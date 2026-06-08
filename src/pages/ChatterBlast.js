import React, { useState, useRef, useEffect } from 'react';
import { useToken } from '../context/TokenContext';
import TokenModal from '../components/TokenModal';
import ErrorBanner from '../components/ErrorBanner';
import { startConversation, continueConversation, getConversationResponse } from '../services/api';

function TypewriterText({ text, done }) {
  const [displayed, setDisplayed] = useState('');
  const [cursor, setCursor] = useState(true);
  const idxRef = useRef(0);

  useEffect(() => {
    idxRef.current = 0;
    setDisplayed('');
  }, [text]);

  useEffect(() => {
    if (idxRef.current >= text.length) return;
    const delay = Math.random() * 18 + 2;
    const t = setTimeout(() => {
      idxRef.current += 1;
      setDisplayed(text.slice(0, idxRef.current));
    }, delay);
    return () => clearTimeout(t);
  }, [displayed, text]);

  useEffect(() => {
    if (done && idxRef.current >= text.length) return;
    const t = setInterval(() => setCursor(c => !c), 500);
    return () => clearInterval(t);
  }, [done, text]);

  return (
    <span>
      {displayed}
      {(!done || idxRef.current < text.length) && (
        <span style={{ opacity: cursor ? 1 : 0, fontWeight: 700 }}>|</span>
      )}
    </span>
  );
}

export default function ChatterBlast() {
  const { token } = useToken();
  const [showTokenModal, setShowTokenModal] = useState(false);
  const [error, setError] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const pollRef = useRef(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function handleSend() {
    if (!token) { setShowTokenModal(true); return; }
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setInput('');
    setError(null);
    setMessages(m => [...m, { role: 'user', text: userMsg }]);
    setMessages(m => [...m, { role: 'bot', text: '', isFinal: false }]);
    setLoading(true);

    try {
      let data;
      if (!conversationId) {
        data = await startConversation(userMsg);
        setConversationId(data.conversation_id);
      } else {
        data = await continueConversation(conversationId, userMsg);
      }

      if (data.is_final) {
        setMessages(m => { const a = [...m]; a[a.length - 1] = { role: 'bot', text: data.response, isFinal: true }; return a; });
        setLoading(false);
      } else {
        pollRef.current = setInterval(async () => {
          try {
            const poll = await getConversationResponse(data.conversation_id);
            setMessages(m => { const a = [...m]; a[a.length - 1] = { role: 'bot', text: poll.response, isFinal: poll.is_final }; return a; });
            if (poll.is_final) {
              clearInterval(pollRef.current);
              setLoading(false);
            }
          } catch (e) {
            clearInterval(pollRef.current);
            setError(e);
            setLoading(false);
          }
        }, 1000);
      }
    } catch (e) {
      setError(e);
      setMessages(m => m.slice(0, -1));
      setLoading(false);
      if (e.status === 401) setShowTokenModal(true);
    }
  }

  function handleNewConversation() {
    clearInterval(pollRef.current);
    setMessages([]);
    setConversationId(null);
    setLoading(false);
    setError(null);
  }

  return (
    <div style={page}>
      <div style={header}>
        <h1 style={title}>💬 ChatterBlast</h1>
        <button style={newBtn} onClick={handleNewConversation}>Новый диалог</button>
      </div>

      {showTokenModal && <TokenModal onClose={() => setShowTokenModal(false)} />}
      <ErrorBanner error={error} onClear={() => setError(null)} />

      <div style={chatBox}>
        {messages.length === 0 && (
          <div style={empty}>Начните диалог, введя сообщение ниже</div>
        )}
        {messages.map((m, i) => (
          <div key={i} style={{ ...bubble, ...(m.role === 'user' ? userBubble : botBubble) }}>
            {m.role === 'bot'
              ? <TypewriterText text={m.text} done={m.isFinal} />
              : m.text}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <div style={inputRow}>
        <input
          style={inputStyle}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !loading && handleSend()}
          placeholder={token ? 'Введите сообщение...' : 'Введите API токен для начала'}
          disabled={loading || !token}
        />
        <button style={clearBtn} onClick={() => setInput('')} disabled={!input}>✕</button>
        <button style={sendBtn} onClick={handleSend} disabled={loading || !input.trim()}>
          {loading ? '⏳' : 'Отправить'}
        </button>
      </div>

      {!token && (
        <p style={tokenHint}>
          <button style={linkBtn} onClick={() => setShowTokenModal(true)}>Введите API токен</button> для использования сервиса
        </p>
      )}
    </div>
  );
}

const page = { maxWidth: 800, margin: '0 auto', padding: '32px 24px', display: 'flex', flexDirection: 'column', height: 'calc(100vh - 60px)', boxSizing: 'border-box' };
const header = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 };
const title = { margin: 0, color: '#1a1a2e' };
const newBtn = { background: '#e0e7ff', color: '#6366f1', border: 'none', borderRadius: 8, padding: '8px 16px', cursor: 'pointer', fontWeight: 600 };
const chatBox = { flex: 1, overflowY: 'auto', background: '#f8fafc', borderRadius: 12, padding: 16, marginBottom: 12, display: 'flex', flexDirection: 'column', gap: 10, border: '1px solid #e2e8f0' };
const empty = { color: '#94a3b8', textAlign: 'center', marginTop: 'auto', marginBottom: 'auto' };
const bubble = { maxWidth: '80%', padding: '10px 14px', borderRadius: 12, fontSize: 15, lineHeight: 1.6, wordBreak: 'break-word' };
const userBubble = { alignSelf: 'flex-end', background: '#6366f1', color: '#fff', borderBottomRightRadius: 4 };
const botBubble = { alignSelf: 'flex-start', background: '#fff', color: '#1a1a2e', border: '1px solid #e2e8f0', borderBottomLeftRadius: 4 };
const inputRow = { display: 'flex', gap: 8 };
const inputStyle = { flex: 1, padding: '10px 14px', borderRadius: 8, border: '2px solid #e2e8f0', fontSize: 15, outline: 'none' };
const clearBtn = { background: '#f1f5f9', border: 'none', borderRadius: 8, padding: '0 14px', cursor: 'pointer', fontSize: 16, color: '#64748b' };
const sendBtn = { background: '#6366f1', color: '#fff', border: 'none', borderRadius: 8, padding: '0 20px', cursor: 'pointer', fontWeight: 600, fontSize: 15 };
const tokenHint = { textAlign: 'center', color: '#94a3b8', marginTop: 8 };
const linkBtn = { background: 'none', border: 'none', color: '#6366f1', cursor: 'pointer', fontWeight: 600, fontSize: 'inherit' };
