// frontend/src/components/FlashcardDeck.jsx
import React, { useState } from 'react';
import axios from 'axios';
import { BookOpen, RotateCcw, ThumbsUp, ThumbsDown, Meh, Trophy } from 'lucide-react';
import '../styles/global.css';

const FlashcardDeck = ({ flashcards }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [completed, setCompleted] = useState(false);

  if (!flashcards || flashcards.length === 0) {
    return (
      <div style={{
        textAlign: 'center',
        color: 'var(--text-muted)',
        marginTop: '2rem',
        padding: 'var(--space-8)',
        background: 'var(--bg-surface-raised)',
        borderRadius: 'var(--radius-lg)',
        border: '1px dashed var(--border-strong)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 'var(--space-3)',
      }}>
        <BookOpen size={32} color="var(--text-muted)" />
        <p style={{ fontSize: 'var(--text-sm)' }}>Aucune flashcard disponible pour ce cours.</p>
      </div>
    );
  }

  if (completed) {
    return (
      <div style={{
        textAlign: 'center',
        padding: 'var(--space-12)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 'var(--space-4)',
      }}>
        <div style={{
          width: 64, height: 64,
          background: 'var(--accent-soft)',
          borderRadius: '50%',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Trophy size={28} color="var(--accent)" />
        </div>
        <h3 style={{ color: 'var(--text-primary)', fontSize: 'var(--text-xl)', fontWeight: 700, margin: 0 }}>
          Paquet terminé !
        </h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
          Vous avez complété les {flashcards.length} flashcards de ce cours.
        </p>
        <button
          onClick={() => { setCurrentIndex(0); setIsFlipped(false); setCompleted(false); }}
          className="btn btn-secondary"
          style={{ display: 'flex', alignItems: 'center', gap: 6 }}
        >
          <RotateCcw size={15} /> Recommencer
        </button>
      </div>
    );
  }

  const currentCard = flashcards[currentIndex];

  const handleNext = async (score) => {
    try {
      const token = localStorage.getItem('edupath_token');
      await axios.post(
        `http://localhost:5000/api/flashcards/${currentCard.id}/review`,
        { score },
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch {
      // Non-blocking — SM-2 failure shouldn't interrupt the flow
    }

    setIsFlipped(false);
    setTimeout(() => {
      if (currentIndex < flashcards.length - 1) {
        setCurrentIndex(currentIndex + 1);
      } else {
        setCompleted(true);
      }
    }, 220);
  };

  const SCORE_CONFIG = [
    { score: 0, label: 'Oubli', icon: <ThumbsDown size={14} />, style: { background: 'var(--danger-soft)', color: 'var(--danger)', border: '1px solid rgba(248,113,113,0.2)' } },
    { score: 1, label: 'Difficile', icon: <ThumbsDown size={14} />, style: { background: 'var(--danger-soft)', color: 'var(--danger)', border: '1px solid rgba(248,113,113,0.2)' } },
    { score: 2, label: 'Hésitant', icon: <Meh size={14} />, style: { background: 'var(--warning-soft)', color: 'var(--warning)', border: '1px solid rgba(251,191,36,0.2)' } },
    { score: 3, label: 'Moyen', icon: <Meh size={14} />, style: { background: 'var(--warning-soft)', color: 'var(--warning)', border: '1px solid rgba(251,191,36,0.2)' } },
    { score: 4, label: 'Bien', icon: <ThumbsUp size={14} />, style: { background: 'var(--accent-soft)', color: 'var(--accent)', border: '1px solid var(--border-accent)' } },
    { score: 5, label: 'Parfait', icon: <ThumbsUp size={14} />, style: { background: 'var(--accent-soft)', color: 'var(--accent)', border: '1px solid var(--border-accent)' } },
  ];

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-6)' }}>

      {/* Progress bar */}
      <div style={{ width: '100%', maxWidth: 600 }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 'var(--space-2)',
        }}>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Carte {currentIndex + 1} / {flashcards.length}
          </span>
          <span style={{
            fontSize: 'var(--text-xs)',
            color: 'var(--accent)',
            background: 'var(--accent-soft)',
            padding: '2px 8px',
            borderRadius: 'var(--radius-sm)',
            fontWeight: 600,
          }}>
            {currentCard.niveauBloom}
          </span>
        </div>
        <div style={{
          height: 4, background: 'var(--border-subtle)',
          borderRadius: 99, overflow: 'hidden',
        }}>
          <div style={{
            height: '100%',
            width: `${((currentIndex + 1) / flashcards.length) * 100}%`,
            background: 'var(--accent)',
            borderRadius: 99,
            transition: 'width 0.4s var(--ease-standard)',
          }} />
        </div>
      </div>

      {/* 3D flip card */}
      <div
        className="flashcard-container"
        onClick={() => setIsFlipped(!isFlipped)}
        style={{ cursor: 'pointer' }}
      >
        <div className={`flashcard ${isFlipped ? 'flipped' : ''}`}>
          {/* Front — Question */}
          <div className="flashcard-face flashcard-front">
            <h2 style={{ color: 'var(--text-primary)', fontSize: 'var(--text-xl)', marginBottom: 'var(--space-4)', lineHeight: 1.3 }}>
              {currentCard.question}
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-xs)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Cliquez pour révéler la réponse
            </p>
          </div>

          {/* Back — Answer */}
          <div className="flashcard-face flashcard-back">
            <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-xs)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 'var(--space-3)' }}>
              Réponse
            </p>
            <p style={{ color: 'var(--text-primary)', fontSize: 'var(--text-md)', lineHeight: 1.6 }}>
              {currentCard.reponse}
            </p>
          </div>
        </div>
      </div>

      {/* SM-2 rating buttons — only when flipped */}
      {isFlipped && (
        <div style={{ textAlign: 'center', animation: 'fadeIn 0.2s ease' }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-3)', fontWeight: 600 }}>
            Comment évaluez-vous votre mémorisation ?
          </p>
          <div style={{ display: 'flex', gap: 'var(--space-2)', justifyContent: 'center', flexWrap: 'wrap' }}>
            {SCORE_CONFIG.map(({ score, label, icon, style }) => (
              <button
                key={score}
                onClick={(e) => { e.stopPropagation(); handleNext(score); }}
                className="btn btn-sm"
                style={{ ...style, display: 'flex', alignItems: 'center', gap: 5 }}
              >
                {icon} {label}
              </button>
            ))}
          </div>
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 'var(--space-3)' }}>
            0–1 : difficile · 2–3 : moyen · 4–5 : maîtrisé
          </p>
        </div>
      )}
      <style>{`@keyframes fadeIn { from { opacity:0; transform:translateY(6px); } to { opacity:1; transform:translateY(0); } }`}</style>
    </div>
  );
};

export default FlashcardDeck;