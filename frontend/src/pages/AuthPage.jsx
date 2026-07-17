// frontend/src/pages/AuthPage.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  BookOpen,
  Brain,
  Headphones,
  MessageSquare,
  ChevronLeft,
  AlertCircle,
  Loader2,
} from 'lucide-react';

/* ── Demo accounts for jury presentation ── */
const DEMO_ACCOUNTS = [
  { label: 'Admin', email: 'admin@emsi-edu.ma', password: 'admin123', role: 'admin', school: 'EMSI' },
  { label: 'Professeur', email: 'prof@emsi-edu.ma', password: 'prof123', role: 'teacher', school: 'EMSI' },
  { label: 'Étudiant', email: 'etudiant@emsi-edu.ma', password: 'etu123', role: 'student', school: 'EMSI' },
];

const FEATURE_BULLETS = [
  { icon: <Brain size={16} />, text: 'Cartes mentales générées par IA' },
  { icon: <BookOpen size={16} />, text: 'Flashcards avec algorithme SM-2' },
  { icon: <Headphones size={16} />, text: 'Résumés audio interactifs (Podcast)' },
  { icon: <MessageSquare size={16} />, text: 'Tuteur IA personnalisé par cours' },
];

const AuthPage = () => {
  const [selectedSchool, setSelectedSchool] = useState(null);
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [nom, setNom] = useState('');
  const [role, setRole] = useState('student');
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const validateEmailDomain = (email) => {
    if (!email.includes('@')) return false;
    const domain = email.split('@')[1].toLowerCase();
    if (selectedSchool === 'EMSI' && domain !== 'emsi-edu.ma') return false;
    if (selectedSchool === 'ENSA' && domain !== 'ensa.ma') return false;
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!validateEmailDomain(email)) {
      setErrorMsg(
        `Accès refusé : veuillez utiliser votre adresse @${
          selectedSchool === 'EMSI' ? 'emsi-edu.ma' : 'ensa.ma'
        }`
      );
      return;
    }

    setIsLoading(true);

    if (isLogin) {
      const result = await login(email, motDePasse);
      if (result.success) navigate('/workspace');
      else setErrorMsg(result.message);
    } else {
      const result = await register(nom, email, motDePasse, role);
      if (result.success) {
        await login(email, motDePasse);
        navigate('/workspace');
      } else {
        setErrorMsg(result.message);
      }
    }
    setIsLoading(false);
  };

  /* Fill form with a demo account and auto-select school */
  const fillDemo = (demo) => {
    setSelectedSchool(demo.school);
    setEmail(demo.email);
    setMotDePasse(demo.password);
    setRole(demo.role);
    setIsLogin(true);
    setErrorMsg('');
  };

  return (
    <div className="auth-page">
      {/* ── LEFT PANEL (Branding) ── */}
      <div className="auth-left">
        <div className="auth-left-inner">
          {/* Logo */}
          <div className="auth-logo">
            <div className="auth-logo-icon">
              <BookOpen size={22} color="#fff" />
            </div>
            <span className="auth-logo-text">
              Edu<span style={{ color: 'var(--accent)' }}>Path</span>
            </span>
          </div>

          <h1 className="auth-tagline">
            Apprenez plus vite,<br />
            <span style={{ color: 'var(--accent)' }}>comprenez mieux.</span>
          </h1>
          <p className="auth-subline">
            Plateforme académique intelligente pour les écoles d'ingénieurs du Maroc.
          </p>

          {/* Feature bullets */}
          <ul className="auth-features">
            {FEATURE_BULLETS.map(({ icon, text }) => (
              <li key={text} className="auth-feature-item">
                <span className="auth-feature-icon">{icon}</span>
                <span>{text}</span>
              </li>
            ))}
          </ul>

          {/* Demo chips */}
          <div className="auth-demo-section">
            <p className="auth-demo-label">Accès rapide — Démonstration</p>
            <div className="auth-demo-chips">
              {DEMO_ACCOUNTS.map((d) => (
                <button
                  key={d.label}
                  className="auth-demo-chip"
                  onClick={() => fillDemo(d)}
                  type="button"
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── RIGHT PANEL (Form) ── */}
      <div className="auth-right">

        {/* STEP 1 — School Selection */}
        {!selectedSchool && (
          <div className="auth-card auth-card-wide">
            <h2 className="auth-card-title">Sélectionnez votre établissement</h2>
            <p className="auth-card-sub">Votre email académique détermine votre portail d'accès.</p>

            <div className="auth-school-grid">
              {/* EMSI */}
              <button
                id="school-emsi"
                className="auth-school-card"
                onClick={() => setSelectedSchool('EMSI')}
              >
                <img src="/emsi-logo.png" alt="EMSI Logo" className="auth-school-logo" />
                <span className="auth-school-name">EMSI</span>
                <span className="auth-school-desc">Ecole Marocaine des Sciences de l'Ingénieur</span>
                <span className="auth-school-domain">@emsi-edu.ma</span>
              </button>

              {/* ENSA */}
              <button
                id="school-ensa"
                className="auth-school-card"
                onClick={() => setSelectedSchool('ENSA')}
              >
                <img src="/ensa-logo.png" alt="ENSA Logo" className="auth-school-logo" />
                <span className="auth-school-name">ENSA</span>
                <span className="auth-school-desc">Ecole Nationale des Sciences Appliquées</span>
                <span className="auth-school-domain">@ensa.ma</span>
              </button>
            </div>
          </div>
        )}

        {/* STEP 2 — Auth Form */}
        {selectedSchool && (
          <div className="auth-card">
            {/* Back button */}
            <button
              className="auth-back-btn"
              onClick={() => { setSelectedSchool(null); setErrorMsg(''); }}
              type="button"
            >
              <ChevronLeft size={16} />
              Changer d'établissement
            </button>

            {/* School badge */}
            <div className="auth-school-badge">
              <img
                src={selectedSchool === 'EMSI' ? '/emsi-logo.png' : '/ensa-logo.png'}
                alt={`${selectedSchool} Logo`}
                style={{ height: '32px', objectFit: 'contain' }}
              />
              <span className="auth-portal-label">{selectedSchool} — Portail Authentification</span>
            </div>

            {/* Mode toggle */}
            <div className="auth-toggle">
              <button
                className={`auth-toggle-btn ${isLogin ? 'active' : ''}`}
                onClick={() => { setIsLogin(true); setErrorMsg(''); }}
                type="button"
              >
                Connexion
              </button>
              <button
                className={`auth-toggle-btn ${!isLogin ? 'active' : ''}`}
                onClick={() => { setIsLogin(false); setErrorMsg(''); }}
                type="button"
              >
                Inscription
              </button>
            </div>

            {/* Error banner */}
            {errorMsg && (
              <div className="alert alert-error" role="alert">
                <AlertCircle size={16} className="alert-icon" />
                <div className="alert-content">
                  <p className="alert-body">{errorMsg}</p>
                </div>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="auth-form">
              {!isLogin && (
                <>
                  <div className="auth-field">
                    <label htmlFor="auth-nom" className="form-label">Nom Complet</label>
                    <input
                      id="auth-nom"
                      type="text"
                      required
                      value={nom}
                      onChange={(e) => setNom(e.target.value)}
                      className="form-input"
                      placeholder="Ex : Youssef Alaoui"
                      autoComplete="name"
                    />
                  </div>
                  <div className="auth-field">
                    <label htmlFor="auth-role" className="form-label">Statut</label>
                    <select
                      id="auth-role"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="form-input"
                    >
                      <option value="student">Étudiant(e)</option>
                      <option value="teacher">Professeur(e)</option>
                    </select>
                  </div>
                </>
              )}

              <div className="auth-field">
                <label htmlFor="auth-email" className="form-label">Email Académique</label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="form-input"
                  placeholder={`ex: prenom.nom@${selectedSchool === 'EMSI' ? 'emsi-edu.ma' : 'ensa.ma'}`}
                  autoComplete="email"
                />
              </div>

              <div className="auth-field">
                <label htmlFor="auth-password" className="form-label">Mot de passe</label>
                <input
                  id="auth-password"
                  type="password"
                  required
                  value={motDePasse}
                  onChange={(e) => setMotDePasse(e.target.value)}
                  className="form-input"
                  placeholder="••••••••"
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                />
              </div>

              <button
                id="auth-submit"
                type="submit"
                disabled={isLoading}
                className="btn btn-primary btn-lg btn-full"
                style={{ marginTop: 'var(--space-2)' }}
              >
                {isLoading ? (
                  <>
                    <Loader2 size={16} className="spin" />
                    Vérification...
                  </>
                ) : isLogin ? 'Accéder à mon espace' : 'Créer mon compte'}
              </button>
            </form>

            <p className="auth-switch">
              {isLogin ? "Pas encore de compte ?" : "Déjà inscrit ?"}
              {' '}
              <button
                className="auth-switch-btn"
                onClick={() => { setIsLogin(!isLogin); setErrorMsg(''); }}
                type="button"
              >
                {isLogin ? "S'inscrire" : 'Se connecter'}
              </button>
            </p>
          </div>
        )}
      </div>

      {/* ── Scoped styles ── */}
      <style>{`
        .auth-page {
          display: flex;
          min-height: 100vh;
          background: var(--bg-canvas);
          background-image: radial-gradient(circle at 10% 50%, rgba(34,197,94,0.06) 0%, transparent 50%);
        }

        /* LEFT */
        .auth-left {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: var(--space-12);
          border-right: 1px solid var(--border-subtle);
          background: var(--bg-surface);
        }
        .auth-left-inner {
          max-width: 420px;
          width: 100%;
        }
        .auth-logo {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          margin-bottom: var(--space-12);
        }
        .auth-logo-icon {
          width: 42px; height: 42px;
          background: linear-gradient(135deg, var(--accent) 0%, var(--accent-hover) 100%);
          border-radius: var(--radius-md);
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 8px 20px var(--accent-soft);
        }
        .auth-logo-text {
          font-size: var(--text-xl);
          font-weight: 800;
          color: var(--text-primary);
          letter-spacing: -0.5px;
        }
        .auth-tagline {
          font-size: var(--text-3xl);
          font-weight: 800;
          color: var(--text-primary);
          line-height: 1.15;
          letter-spacing: -1px;
          margin-bottom: var(--space-4);
        }
        .auth-subline {
          font-size: var(--text-base);
          color: var(--text-secondary);
          line-height: 1.6;
          margin-bottom: var(--space-8);
        }
        .auth-features {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
          margin-bottom: var(--space-8);
        }
        .auth-feature-item {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          font-size: var(--text-sm);
          color: var(--text-secondary);
        }
        .auth-feature-icon {
          width: 28px; height: 28px;
          background: var(--accent-soft);
          color: var(--accent);
          border-radius: var(--radius-sm);
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
        }
        .auth-demo-section {
          padding-top: var(--space-6);
          border-top: 1px solid var(--border-subtle);
        }
        .auth-demo-label {
          font-size: var(--text-xs);
          font-weight: 600;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.06em;
          margin-bottom: var(--space-3);
        }
        .auth-demo-chips {
          display: flex;
          gap: var(--space-2);
          flex-wrap: wrap;
        }
        .auth-demo-chip {
          padding: var(--space-2) var(--space-3);
          background: var(--bg-surface-raised);
          border: 1px solid var(--border-strong);
          border-radius: var(--radius-md);
          color: var(--text-secondary);
          font-size: var(--text-xs);
          font-weight: 600;
          cursor: pointer;
          transition: all var(--duration-fast) var(--ease-standard);
        }
        .auth-demo-chip:hover {
          background: var(--accent-soft);
          border-color: var(--border-accent);
          color: var(--accent);
        }

        /* RIGHT */
        .auth-right {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: var(--space-8);
        }
        .auth-card {
          width: 100%;
          max-width: 420px;
          background: var(--bg-surface);
          border: 1px solid var(--border-strong);
          border-radius: var(--radius-xl);
          padding: var(--space-8);
        }
        .auth-card-wide {
          max-width: 560px;
        }
        .auth-card-title {
          font-size: var(--text-xl);
          font-weight: 700;
          color: var(--text-primary);
          letter-spacing: -0.5px;
          margin-bottom: var(--space-2);
        }
        .auth-card-sub {
          font-size: var(--text-sm);
          color: var(--text-secondary);
          margin-bottom: var(--space-8);
        }

        /* School grid */
        .auth-school-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: var(--space-4);
        }
        .auth-school-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: var(--space-3);
          padding: var(--space-6) var(--space-4);
          background: var(--bg-surface-raised);
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-lg);
          cursor: pointer;
          transition: all var(--duration-base) var(--ease-standard);
          text-align: center;
        }
        .auth-school-card:hover {
          border-color: var(--border-accent);
          background: var(--accent-soft);
          transform: translateY(-3px);
        }
        .auth-school-logo {
          height: 60px;
          object-fit: contain;
        }
        .auth-school-name {
          font-size: var(--text-lg);
          font-weight: 800;
          color: var(--text-primary);
          letter-spacing: -0.5px;
        }
        .auth-school-desc {
          font-size: var(--text-xs);
          color: var(--text-secondary);
          line-height: 1.4;
        }
        .auth-school-domain {
          font-size: var(--text-xs);
          color: var(--accent);
          font-weight: 600;
          background: var(--accent-soft);
          padding: 2px var(--space-2);
          border-radius: var(--radius-sm);
        }

        /* Form header */
        .auth-back-btn {
          display: inline-flex;
          align-items: center;
          gap: var(--space-1);
          background: none;
          border: none;
          color: var(--text-muted);
          font-size: var(--text-sm);
          font-weight: 600;
          cursor: pointer;
          margin-bottom: var(--space-6);
          padding: 0;
          transition: color var(--duration-fast);
        }
        .auth-back-btn:hover { color: var(--text-secondary); }

        .auth-school-badge {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          padding: var(--space-3) var(--space-4);
          background: var(--bg-surface-raised);
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-md);
          margin-bottom: var(--space-6);
        }
        .auth-portal-label {
          font-size: var(--text-sm);
          font-weight: 600;
          color: var(--text-secondary);
        }

        /* Toggle */
        .auth-toggle {
          display: flex;
          gap: 2px;
          background: var(--bg-surface-raised);
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-md);
          padding: 3px;
          margin-bottom: var(--space-6);
        }
        .auth-toggle-btn {
          flex: 1;
          padding: 9px;
          background: transparent;
          border: none;
          border-radius: var(--radius-sm);
          font-size: var(--text-sm);
          font-weight: 600;
          color: var(--text-muted);
          cursor: pointer;
          transition: all var(--duration-fast) var(--ease-standard);
        }
        .auth-toggle-btn.active {
          background: var(--bg-surface-hover);
          color: var(--text-primary);
        }
        .auth-toggle-btn:hover:not(.active) {
          color: var(--text-secondary);
        }

        /* Form fields */
        .auth-form {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
        }
        .auth-field {
          display: flex;
          flex-direction: column;
        }
        select.form-input {
          background: var(--bg-surface);
          color: var(--text-primary);
          cursor: pointer;
        }
        select.form-input option {
          background: var(--bg-surface-raised);
          color: var(--text-primary);
        }

        /* Switch link */
        .auth-switch {
          margin-top: var(--space-6);
          text-align: center;
          font-size: var(--text-sm);
          color: var(--text-muted);
        }
        .auth-switch-btn {
          background: none;
          border: none;
          color: var(--accent);
          font-weight: 700;
          cursor: pointer;
          font-size: var(--text-sm);
          padding: 0;
          transition: opacity var(--duration-fast);
        }
        .auth-switch-btn:hover { opacity: 0.8; }

        /* Spinner */
        .spin {
          animation: spin 0.8s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @media (max-width: 768px) {
          .auth-page { flex-direction: column; }
          .auth-left { border-right: none; border-bottom: 1px solid var(--border-subtle); padding: var(--space-8); }
          .auth-school-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
};

export default AuthPage;