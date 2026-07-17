// frontend/src/components/PodcastPlayer.jsx
import React, { useState, useEffect } from 'react';
import { Headphones, Play, Square, Mic, User } from 'lucide-react';
import '../styles/global.css';

const PodcastPlayer = ({ script }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentLineIndex, setCurrentLineIndex] = useState(-1);

  useEffect(() => {
    return () => window.speechSynthesis.cancel();
  }, []);

  if (!script || script.length === 0) {
    return (
      <div style={{
        textAlign: 'center',
        padding: 'var(--space-8)',
        background: 'var(--bg-surface-raised)',
        borderRadius: 'var(--radius-lg)',
        border: '1px dashed var(--border-strong)',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-3)',
        color: 'var(--text-muted)',
      }}>
        <Headphones size={32} color="var(--text-muted)" />
        <p style={{ fontSize: 'var(--text-sm)' }}>Aucun podcast disponible pour ce cours.</p>
      </div>
    );
  }

  const playPodcast = () => {
    if (isPlaying) return;
    setIsPlaying(true);
    setCurrentLineIndex(0);
    speakLine(0);
  };

  const stopPodcast = () => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setCurrentLineIndex(-1);
  };

  const speakLine = (index) => {
    if (index >= script.length) {
      setIsPlaying(false);
      setCurrentLineIndex(-1);
      return;
    }
    const line = script[index];
    setCurrentLineIndex(index);
    const utterance = new SpeechSynthesisUtterance(line.text);
    utterance.lang = 'fr-FR';
    if (line.speaker === 'Sophie') {
      utterance.pitch = 1.2;
      utterance.rate = 1.05;
    } else {
      utterance.pitch = 0.85;
      utterance.rate = 1.0;
    }
    utterance.onend = () => speakLine(index + 1);
    utterance.onerror = () => stopPodcast();
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div style={{ maxWidth: 640, margin: '0 auto', width: '100%' }}>

      {/* Player header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 'var(--space-4) var(--space-6)',
        background: 'var(--bg-surface-raised)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-lg)',
        marginBottom: 'var(--space-4)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
          <div style={{
            width: 36, height: 36,
            background: 'var(--accent-soft)',
            borderRadius: 'var(--radius-sm)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Headphones size={16} color="var(--accent)" />
          </div>
          <div>
            <p style={{ margin: 0, fontWeight: 700, fontSize: 'var(--text-base)', color: 'var(--text-primary)' }}>
              EduPath Audio
            </p>
            <p style={{ margin: 0, fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
              {script.length} répliques · Sophie & Marc
            </p>
          </div>
        </div>

        {isPlaying ? (
          <button
            onClick={stopPodcast}
            className="btn btn-danger btn-sm"
            style={{ display: 'flex', alignItems: 'center', gap: 6 }}
          >
            <Square size={13} /> Arrêter
          </button>
        ) : (
          <button
            onClick={playPodcast}
            className="btn btn-primary btn-sm"
            style={{ display: 'flex', alignItems: 'center', gap: 6 }}
          >
            <Play size={13} /> Écouter le résumé
          </button>
        )}
      </div>

      {/* Transcript */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        {script.map((line, index) => {
          const isSophie = line.speaker === 'Sophie';
          const isActive = currentLineIndex === index;
          return (
            <div
              key={index}
              style={{
                padding: 'var(--space-4)',
                background: isActive ? 'var(--accent-soft)' : 'var(--bg-surface-raised)',
                border: `1px solid ${isActive ? 'var(--border-accent)' : 'var(--border-subtle)'}`,
                borderLeft: `3px solid ${isSophie ? 'var(--accent)' : 'var(--border-strong)'}`,
                borderRadius: 'var(--radius-md)',
                opacity: currentLineIndex >= 0 && !isActive ? 0.5 : 1,
                transform: isActive ? 'scale(1.01)' : 'scale(1)',
                transition: 'all 0.3s var(--ease-standard)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-2)' }}>
                <div style={{
                  width: 22, height: 22,
                  background: isSophie ? 'var(--accent-soft)' : 'var(--bg-surface-hover)',
                  border: `1px solid ${isSophie ? 'var(--border-accent)' : 'var(--border-subtle)'}`,
                  borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  {isSophie
                    ? <Mic size={10} color="var(--accent)" />
                    : <User size={10} color="var(--text-muted)" />}
                </div>
                <strong style={{
                  fontSize: 'var(--text-xs)',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  color: isSophie ? 'var(--accent)' : 'var(--text-secondary)',
                }}>
                  {line.speaker}
                </strong>
                {isActive && (
                  <span style={{
                    fontSize: 'var(--text-xs)',
                    color: 'var(--accent)',
                    background: 'var(--accent-soft)',
                    padding: '1px 6px',
                    borderRadius: 'var(--radius-sm)',
                    fontWeight: 600,
                  }}>
                    En cours
                  </span>
                )}
              </div>
              <p style={{
                margin: 0,
                color: 'var(--text-secondary)',
                fontSize: 'var(--text-sm)',
                lineHeight: 1.6,
              }}>
                {line.text}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PodcastPlayer;