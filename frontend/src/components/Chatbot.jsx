// frontend/src/components/Chatbot.jsx
import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { MessageSquare, Send, Bot, User, AlertCircle, Sparkles } from 'lucide-react';
import '../styles/global.css';

const Chatbot = ({ contextData, pendingQuestion, onPendingHandled }) => {
  const [messages, setMessages] = useState([
    {
      text: 'Bonjour ! Je suis votre tuteur IA. Posez-moi une question sur ce cours, ou cliquez sur un concept de la carte mentale pour l\'expliquer.',
      sender: 'ai',
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef(null);
  const sentRef = useRef(false); // prevent double-send in strict mode

  // Auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Handle incoming pendingQuestion (from mind-map click)
  useEffect(() => {
    if (pendingQuestion && contextData && !sentRef.current) {
      sentRef.current = true;
      sendMessage(pendingQuestion);
      if (onPendingHandled) onPendingHandled();
    }
  }, [pendingQuestion, contextData]);

  if (!contextData) {
    return (
      <div style={{
        textAlign: 'center', padding: 'var(--space-8)',
        background: 'var(--bg-surface-raised)', borderRadius: 'var(--radius-lg)',
        border: '1px dashed var(--border-strong)',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-3)', color: 'var(--text-muted)',
      }}>
        <MessageSquare size={32} color="var(--text-muted)" />
        <p style={{ fontSize: 'var(--text-sm)' }}>Le chatbot s'active après l'analyse d'un cours.</p>
      </div>
    );
  }

  const sendMessage = async (text) => {
    const trimmed = text?.trim();
    if (!trimmed) return;

    const userMsg = { text: trimmed, sender: 'user' };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const token = localStorage.getItem('edupath_token');
      const res = await axios.post(
        'http://localhost:5000/api/chat/ask',
        { message: trimmed, context: contextData },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessages(prev => [...prev, { text: res.data.reply, sender: 'ai' }]);
    } catch {
      setMessages(prev => [
        ...prev,
        { text: 'Une erreur de connexion est survenue. Réessayez.', sender: 'ai', error: true },
      ]);
    } finally {
      setIsLoading(false);
      sentRef.current = false;
    }
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    const q = input;
    setInput('');
    sendMessage(q);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 520, maxWidth: 640, margin: '0 auto', width: '100%' }}>

      {/* Message area */}
      <div style={{
        flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column',
        gap: 'var(--space-3)', padding: 'var(--space-4)',
        background: 'var(--bg-surface-raised)', border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-lg)', marginBottom: 'var(--space-3)',
      }}>
        {messages.map((msg, index) => (
          <div key={index} style={{ display: 'flex', flexDirection: msg.sender === 'user' ? 'row-reverse' : 'row', alignItems: 'flex-end', gap: 'var(--space-2)' }}>
            {/* Avatar */}
            <div style={{
              width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
              background: msg.sender === 'user' ? 'var(--accent-soft)' : 'var(--bg-surface-hover)',
              border: `1px solid ${msg.sender === 'user' ? 'var(--border-accent)' : 'var(--border-subtle)'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              {msg.sender === 'user'
                ? <User size={13} color="var(--accent)" />
                : <Bot size={13} color="var(--text-secondary)" />}
            </div>

            {/* Bubble */}
            <div style={{
              maxWidth: '78%',
              padding: 'var(--space-3) var(--space-4)',
              borderRadius: msg.sender === 'user'
                ? 'var(--radius-md) var(--radius-md) var(--radius-sm) var(--radius-md)'
                : 'var(--radius-md) var(--radius-md) var(--radius-md) var(--radius-sm)',
              background: msg.sender === 'user' ? 'var(--accent)' : msg.error ? 'var(--danger-soft)' : 'var(--bg-surface)',
              border: `1px solid ${msg.sender === 'user' ? 'transparent' : msg.error ? 'rgba(248,113,113,0.2)' : 'var(--border-subtle)'}`,
              fontSize: 'var(--text-sm)', lineHeight: 1.6,
              color: msg.sender === 'user' ? 'var(--text-on-accent)' : msg.error ? 'var(--danger)' : 'var(--text-primary)',
            }}>
              {/* MindMap-triggered messages get a Sparkles badge */}
              {msg.fromMindMap && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 4, fontSize: 'var(--text-xs)', color: 'var(--accent)', fontWeight: 600 }}>
                  <Sparkles size={11} /> Depuis la carte mentale
                </div>
              )}
              {msg.error && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 4 }}>
                  <AlertCircle size={12} />
                  <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700 }}>Erreur</span>
                </div>
              )}
              {msg.text}
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        {isLoading && (
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 'var(--space-2)' }}>
            <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--bg-surface-hover)', border: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Bot size={13} color="var(--text-secondary)" />
            </div>
            <div style={{ padding: 'var(--space-3) var(--space-4)', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', display: 'flex', gap: 4, alignItems: 'center' }}>
              {[0, 1, 2].map(i => (
                <div key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--text-muted)', animation: `dot-bounce 1.2s ${i * 0.2}s ease-in-out infinite` }} />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input area */}
      <form onSubmit={handleSend} style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center' }}>
        <input
          type="text" value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Posez votre question sur le cours…"
          disabled={isLoading}
          className="form-input"
          style={{ flex: 1 }}
        />
        <button type="submit" disabled={isLoading || !input.trim()} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '11px var(--space-4)' }}>
          <Send size={15} />
        </button>
      </form>

      <style>{`
        @keyframes dot-bounce {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
          40% { transform: translateY(-5px); opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default Chatbot;