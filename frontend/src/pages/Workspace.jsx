// frontend/src/pages/Workspace.jsx
import React, { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import SidebarLayout from '../components/SidebarLayout';
import MindMapViewer from '../components/MindMapViewer';
import FlashcardDeck from '../components/FlashcardDeck';
import PodcastPlayer from '../components/PodcastPlayer';
import Chatbot from '../components/Chatbot';
import CourseResume from '../components/CourseResume';
import {
  BookOpen,
  Upload,
  FileText,
  Sparkles,
  Map,
  CreditCard,
  Headphones,
  MessageSquare,
  ArrowLeft,
  AlertCircle,
  RefreshCw,
  CheckCircle,
  Loader2,
  Video,
  Link,
  X,
  BookMarked,
} from 'lucide-react';

/* ── Pipeline step definitions ── */
const PIPELINE_STEPS = [
  { id: 'extract', label: 'Extraction', icon: <FileText size={14} /> },
  { id: 'split',   label: 'Découpage', icon: <BookOpen size={14} /> },
  { id: 'ai',      label: 'Analyse IA', icon: <Sparkles size={14} /> },
  { id: 'done',    label: 'Terminé',   icon: <CheckCircle size={14} /> },
];

/* ── AI error classifier ── */
function classifyAiError(axiosError) {
  const msg  = axiosError?.response?.data?.message || axiosError?.message || '';
  const code = axiosError?.response?.data?.errorCode || '';

  if (code === 'PDF_NO_TEXT'   || msg.toLowerCase().includes('extraire le texte'))
    return { title: 'PDF non lisible', detail: 'Ce fichier est probablement scanné (image) et ne contient pas de couche texte. Veuillez uploader un PDF avec du texte sélectionnable.' };
  if (code === 'FILE_TOO_LARGE' || msg.toLowerCase().includes('trop grand') || msg.includes('size'))
    return { title: 'Fichier trop volumineux', detail: "L'API Gemini limite les fichiers à 20 Mo en inline. Compressez le PDF avant de l'uploader." };
  if (code === 'API_QUOTA'      || msg.toLowerCase().includes('quota') || msg.toLowerCase().includes('rate'))
    return { title: 'Quota API atteint', detail: 'Le quota de requêtes Gemini est temporairement épuisé. Réessayez dans quelques secondes.' };
  if (code === 'TIMEOUT'        || msg.toLowerCase().includes('timeout'))
    return { title: 'Délai dépassé', detail: "La génération a pris trop de temps. Vérifiez votre connexion et réessayez." };
  if (msg.toLowerCase().includes('json') || msg.toLowerCase().includes('formaté'))
    return { title: "Réponse IA mal formée", detail: "L'IA a généré une réponse invalide. Réessayez — cela se produit rarement." };
  return { title: "Erreur de génération IA", detail: msg || "Une erreur interne est survenue." };
}

/* ── Tab definitions ── */
const TABS = [
  { id: 'mindmap',   label: 'Carte Mentale', icon: <Map size={15} /> },
  { id: 'flashcards',label: 'Flashcards',    icon: <CreditCard size={15} /> },
  { id: 'podcast',   label: 'Podcast',       icon: <Headphones size={15} /> },
  { id: 'chatbot',   label: 'Assistant IA',  icon: <MessageSquare size={15} /> },
  { id: 'resume',    label: 'Résumé',        icon: <BookMarked size={15} /> },
];

/* ───────────────────────────────────────────
   PIPELINE PROGRESS COMPONENT
─────────────────────────────────────────── */
const PipelineProgress = ({ activeStep }) => {
  const activeIdx = PIPELINE_STEPS.findIndex(s => s.id === activeStep);
  return (
    <div className="pipeline">
      {PIPELINE_STEPS.map((step, i) => {
        const isDone   = i < activeIdx;
        const isActive = i === activeIdx;
        return (
          <React.Fragment key={step.id}>
            <div className={`pipeline-step ${isDone ? 'done' : isActive ? 'active' : ''}`}>
              <div className="pipeline-step-icon">
                {isDone ? <CheckCircle size={14} /> : step.icon}
              </div>
              <span className="pipeline-step-label">{step.label}</span>
            </div>
            {i < PIPELINE_STEPS.length - 1 && (
              <div className={`pipeline-connector ${isDone ? 'done' : ''}`} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

/* ─── AI Error Banner ─── */
const AiErrorBanner = ({ error, onRetry, retrying }) => {
  if (!error) return null;
  return (
    <div className="alert alert-error" style={{ marginBottom: 'var(--space-6)', alignItems: 'flex-start' }}>
      <AlertCircle size={16} className="alert-icon" style={{ marginTop: 2, flexShrink: 0 }} />
      <div className="alert-content" style={{ flex: 1 }}>
        <p className="alert-title">{error.title}</p>
        <p className="alert-body">{error.detail}</p>
      </div>
      {onRetry && (
        <button onClick={onRetry} disabled={retrying} className="btn btn-secondary btn-sm" style={{ flexShrink: 0, alignSelf: 'flex-start' }}>
          {retrying ? <><Loader2 size={13} className="spin" /> Nouvelle tentative…</> : <><RefreshCw size={13} /> Réessayer</>}
        </button>
      )}
    </div>
  );
};

/* ─── Module Card ─── */
const ModuleCard = ({ mod, onClick }) => (
  <div
    onClick={onClick}
    style={{
      background: 'var(--bg-surface)', padding: 'var(--space-6)',
      borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)',
      cursor: 'pointer', transition: 'all var(--duration-base) var(--ease-standard)',
      display: 'flex', flexDirection: 'column',
    }}
    onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.borderColor = 'var(--border-accent)'; e.currentTarget.style.background = 'var(--bg-surface-raised)'; }}
    onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.borderColor = 'var(--border-subtle)'; e.currentTarget.style.background = 'var(--bg-surface)'; }}
  >
    <div style={{ display: 'flex', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
      <div style={{ width: 40, height: 40, borderRadius: 'var(--radius-sm)', background: 'var(--accent-soft)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: 'var(--space-4)', flexShrink: 0 }}>
        <BookOpen size={18} strokeWidth={2} />
      </div>
      <h3 style={{ margin: 0, color: 'var(--text-primary)', fontSize: 'var(--text-md)', fontWeight: 700 }}>{mod.nom}</h3>
    </div>
    <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', flex: 1, margin: 0, lineHeight: 1.6 }}>
      {mod.description || 'Cliquez pour accéder aux ressources.'}
    </p>
  </div>
);

/* ───────────────────────────────────────────
   TEACHER UPLOAD PANEL (PDF + YouTube)
─────────────────────────────────────────── */
const TeacherUploadPanel = ({ selectedModule, toast }) => {
  const [uploadTab, setUploadTab] = useState('pdf'); // 'pdf' | 'youtube'

  // PDF state
  const [file, setFile]         = useState(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  // YouTube state
  const [ytUrl,       setYtUrl]       = useState('');
  const [ytTitle,     setYtTitle]     = useState('');
  const [ytUploading, setYtUploading] = useState(false);

  /* ── Drag & Drop handlers ── */
  const handleDragOver = useCallback(e => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(true);
  }, []);

  const handleDragLeave = useCallback(e => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);
  }, []);

  const handleDrop = useCallback(e => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped && dropped.type === 'application/pdf') {
      setFile(dropped);
    } else {
      toast.error('Seuls les fichiers PDF sont acceptés.');
    }
  }, [toast]);

  /* ── PDF Upload ── */
  const handlePdfUpload = async e => {
    e.preventDefault();
    if (!file || !selectedModule) return;
    setUploading(true);
    const formData = new FormData();
    formData.append('courseFile', file);
    formData.append('title', file.name);
    formData.append('moduleId', selectedModule.id);
    try {
      const token = localStorage.getItem('edupath_token');
      await axios.post('http://localhost:5000/api/resources/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data', Authorization: `Bearer ${token}` },
      });
      toast.success(`📄 Document déployé : ${file.name}`);
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (error) {
      toast.error(`Échec de l'upload : ${error.response?.data?.message || error.message}`);
    } finally {
      setUploading(false);
    }
  };

  /* ── YouTube Add ── */
  const handleYoutubeAdd = async e => {
    e.preventDefault();
    if (!ytUrl.trim() || !selectedModule) return;
    setYtUploading(true);
    try {
      const token = localStorage.getItem('edupath_token');
      await axios.post('http://localhost:5000/api/resources/add-youtube', {
        youtubeUrl: ytUrl.trim(),
        title: ytTitle.trim() || undefined,
        moduleId: selectedModule.id,
      }, { headers: { Authorization: `Bearer ${token}` } });
      toast.success('🎬 Vidéo YouTube ajoutée avec succès !');
      setYtUrl('');
      setYtTitle('');
    } catch (error) {
      toast.error(error.response?.data?.message || "Erreur lors de l'ajout de la vidéo.");
    } finally {
      setYtUploading(false);
    }
  };

  const tabStyle = (id) => ({
    flex: 1, padding: '10px', border: 'none', cursor: 'pointer',
    fontWeight: 700, fontSize: 'var(--text-sm)',
    background: uploadTab === id ? 'var(--bg-canvas)' : 'transparent',
    color: uploadTab === id ? 'var(--accent)' : 'var(--text-muted)',
    borderRadius: uploadTab === id ? 'var(--radius-sm)' : 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
    transition: 'all var(--duration-fast)',
  });

  return (
    <div style={{ background: 'var(--bg-surface)', padding: 'var(--space-8)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)', maxWidth: '700px' }}>
      {/* Panel header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-6)' }}>
        <div className="stat-card-icon"><Upload size={15} /></div>
        <h3 style={{ margin: 0, fontSize: 'var(--text-md)', color: 'var(--text-primary)', fontWeight: 700 }}>
          Déployer un support de cours
        </h3>
      </div>

      {/* Source type tabs */}
      <div style={{ display: 'flex', background: 'var(--bg-surface-raised)', borderRadius: 'var(--radius-md)', padding: 4, marginBottom: 'var(--space-6)', border: '1px solid var(--border-subtle)' }}>
        <button style={tabStyle('pdf')} onClick={() => setUploadTab('pdf')}>
          <FileText size={15} /> PDF
        </button>
        <button style={tabStyle('youtube')} onClick={() => setUploadTab('youtube')}>
          <Video size={15} /> YouTube
        </button>
      </div>

      {/* ── PDF Tab ── */}
      {uploadTab === 'pdf' && (
        <form onSubmit={handlePdfUpload}>
          {/* Drop zone */}
          <div
            onDragOver={handleDragOver}
            onDragEnter={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              padding: 'var(--space-12) var(--space-6)',
              border: `2px dashed ${dragging ? 'var(--accent)' : file ? 'var(--accent)' : 'var(--border-strong)'}`,
              borderRadius: 'var(--radius-lg)',
              background: dragging ? 'rgba(34,197,94,0.08)' : file ? 'var(--accent-soft)' : 'var(--bg-surface-raised)',
              cursor: 'pointer',
              marginBottom: 'var(--space-6)',
              transition: 'all var(--duration-base) var(--ease-standard)',
              gap: 'var(--space-3)',
              userSelect: 'none',
              transform: dragging ? 'scale(1.01)' : 'scale(1)',
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf"
              onChange={e => setFile(e.target.files[0])}
              style={{ display: 'none' }}
            />
            <div style={{
              width: 52, height: 52,
              background: dragging ? 'var(--accent)' : file ? 'var(--accent)' : 'var(--bg-surface-hover)',
              borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all var(--duration-base)',
            }}>
              {file
                ? <CheckCircle size={24} color="var(--text-on-accent)" />
                : <Upload size={24} color={dragging ? '#fff' : 'var(--text-muted)'} />}
            </div>
            <span style={{ fontSize: 'var(--text-base)', fontWeight: 600, color: file ? 'var(--accent)' : dragging ? 'var(--accent)' : 'var(--text-secondary)', textAlign: 'center' }}>
              {file ? file.name : dragging ? '📂 Relâchez pour importer…' : 'Cliquez ou glissez un fichier PDF ici'}
            </span>
            {!file && (
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                PDF uniquement · max 20 Mo
              </span>
            )}
            {file && (
              <button
                type="button"
                onClick={e => { e.stopPropagation(); setFile(null); if (fileInputRef.current) fileInputRef.current.value = ''; }}
                style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', fontSize: 'var(--text-xs)', marginTop: 4 }}
              >
                <X size={12} /> Retirer le fichier
              </button>
            )}
          </div>

          <button type="submit" disabled={!file || uploading} className="btn btn-primary btn-lg btn-full">
            {uploading
              ? <><Loader2 size={16} className="spin" /> Traitement en cours…</>
              : <><Upload size={16} /> Déployer le document</>}
          </button>
        </form>
      )}

      {/* ── YouTube Tab ── */}
      {uploadTab === 'youtube' && (
        <form onSubmit={handleYoutubeAdd}>
          {/* Preview when URL is valid */}
          {ytUrl && (() => {
            try {
              const u = new URL(ytUrl);
              const vid = u.searchParams.get('v') || (u.hostname === 'youtu.be' ? u.pathname.slice(1) : null);
              if (vid) return (
                <div style={{ marginBottom: 'var(--space-6)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', border: '1px solid var(--border-accent)', position: 'relative', aspectRatio: '16/9' }}>
                  <img
                    src={`https://img.youtube.com/vi/${vid}/maxresdefault.jpg`}
                    alt="Aperçu vidéo"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    onError={e => { e.target.src = `https://img.youtube.com/vi/${vid}/hqdefault.jpg`; }}
                  />
                  <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ width: 56, height: 56, background: '#ff0000', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Video size={28} color="#fff" />
                    </div>
                  </div>
                  <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'linear-gradient(transparent, rgba(0,0,0,0.8))', padding: 'var(--space-3) var(--space-4)' }}>
                    <p style={{ margin: 0, color: '#fff', fontSize: 'var(--text-xs)', fontWeight: 600 }}>{ytUrl}</p>
                  </div>
                </div>
              );
            } catch { return null; }
            return null;
          })()}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <div>
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Link size={13} /> Lien YouTube *
              </label>
              <input
                className="form-input"
                type="url"
                placeholder="https://www.youtube.com/watch?v=..."
                value={ytUrl}
                onChange={e => setYtUrl(e.target.value)}
                required
              />
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 4 }}>
                Formats : youtube.com/watch?v=ID · youtu.be/ID
              </p>
            </div>
            <div>
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <FileText size={13} /> Titre du cours (optionnel)
              </label>
              <input
                className="form-input"
                type="text"
                placeholder="Ex : Introduction aux réseaux de neurones"
                value={ytTitle}
                onChange={e => setYtTitle(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={!ytUrl.trim() || ytUploading}
            className="btn btn-primary btn-lg btn-full"
            style={{ marginTop: 'var(--space-6)' }}
          >
            {ytUploading
              ? <><Loader2 size={16} className="spin" /> Ajout en cours…</>
              : <><Video size={16} /> Ajouter la vidéo</>}
          </button>
        </form>
      )}
    </div>
  );
};

/* ───────────────────────────────────────────
   MAIN WORKSPACE COMPONENT
─────────────────────────────────────────── */
const Workspace = () => {
  const { user }  = useAuth();
  const navigate  = useNavigate();
  const toast     = useToast();

  useEffect(() => {
    if (user?.role === 'admin') navigate('/admin');
  }, [user, navigate]);

  const [modules,        setModules]        = useState([]);
  const [selectedModule, setSelectedModule] = useState(null);
  const [loadingModules, setLoadingModules] = useState(true);

  const [courseList,     setCourseList]     = useState([]);
  const [aiData,         setAiData]         = useState(null);
  const [activeTab,      setActiveTab]      = useState('mindmap');
  const [pendingQuestion,setPendingQuestion] = useState(null);

  const [generatingAiFor, setGeneratingAiFor] = useState(null);
  const [pipelineStep,    setPipelineStep]    = useState('extract');
  const [aiError,         setAiError]         = useState(null);
  const [lastCourseId,    setLastCourseId]    = useState(null);

  /* ── Load modules ── */
  useEffect(() => {
    const fetchModules = async () => {
      try {
        const token = localStorage.getItem('edupath_token');
        const res = await axios.get('http://localhost:5000/api/modules/mes-modules', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setModules(res.data);
      } catch {
        toast.error('Impossible de charger les modules.');
      } finally {
        setLoadingModules(false);
      }
    };
    if (user?.role !== 'admin') fetchModules();
  }, [user]);

  /* ── Load courses when module selected (student) ── */
  useEffect(() => {
    if (!selectedModule || user?.role !== 'student') return;
    const fetchCourses = async () => {
      try {
        const token = localStorage.getItem('edupath_token');
        const res = await axios.get(
          `http://localhost:5000/api/resources/module/${selectedModule.id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setCourseList(res.data);
      } catch {
        toast.error('Erreur lors du chargement des cours.');
      }
    };
    fetchCourses();
  }, [selectedModule, user]);

  /* ── Student: load cached AI data (no regeneration) ── */
  const handleLoadCached = useCallback(async (courseId) => {
    try {
      const token = localStorage.getItem('edupath_token');
      const res = await axios.get(
        `http://localhost:5000/api/resources/${courseId}/ai-data`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setAiData(res.data);
      setLastCourseId(courseId);
      setActiveTab('mindmap');
      toast.success('⚡ Résultats chargés depuis le cache !');
    } catch {
      toast.error('Impossible de charger les résultats. Réanalysez le document.');
    }
  }, [toast]);

  /* ── Student AI generation ── */
  const handleGenerateAI = useCallback(async (courseId) => {
    setGeneratingAiFor(courseId);
    setLastCourseId(courseId);
    setAiError(null);
    setAiData(null);

    const steps   = ['extract', 'split', 'ai'];
    let stepIdx   = 0;
    setPipelineStep('extract');
    const stepInterval = setInterval(() => {
      stepIdx++;
      if (stepIdx < steps.length) setPipelineStep(steps[stepIdx]);
    }, 3500);

    try {
      const token = localStorage.getItem('edupath_token');
      const res = await axios.post(
        `http://localhost:5000/api/resources/${courseId}/generate-ai`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      clearInterval(stepInterval);
      setPipelineStep('done');
      setTimeout(() => {
        setAiData(res.data);
        setActiveTab('mindmap');
        toast.success('Analyse IA terminée avec succès !');
      }, 600);
    } catch (error) {
      clearInterval(stepInterval);
      setAiError(classifyAiError(error));
      toast.error("La génération IA a échoué. Consultez le message d'erreur.");
    } finally {
      setGeneratingAiFor(null);
    }
  }, [toast]);

  const handleMindMapNodeClick = useCallback(label => {
    setPendingQuestion(`Explique-moi le concept suivant de façon claire et pédagogique : "${label}"`);
    setActiveTab('chatbot');
  }, []);

  const isGenerating = !!generatingAiFor;

  /* ═══════════════════════════════════════════
     VIEW 1 — Module list
  ═══════════════════════════════════════════ */
  if (!selectedModule) {
    return (
      <SidebarLayout>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <div style={{ marginBottom: 'var(--space-8)' }}>
            <h1 style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, letterSpacing: '-1px', color: 'var(--text-primary)', margin: '0 0 var(--space-2) 0' }}>
              {user?.role === 'teacher' ? 'Espace Enseignant' : "Mon Espace d'Apprentissage"}
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-base)' }}>
              Sélectionnez un module pour y accéder.
            </p>
          </div>

          {loadingModules ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 'var(--space-4)' }}>
              {[1, 2, 3].map(i => (
                <div key={i} style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-6)' }}>
                  <div className="skeleton" style={{ width: 40, height: 40, borderRadius: 'var(--radius-sm)', marginBottom: 'var(--space-4)' }} />
                  <div className="skeleton" style={{ height: 16, width: '70%', marginBottom: 'var(--space-3)' }} />
                  <div className="skeleton" style={{ height: 12, width: '90%', marginBottom: 'var(--space-2)' }} />
                  <div className="skeleton" style={{ height: 12, width: '60%' }} />
                </div>
              ))}
            </div>
          ) : modules.length === 0 ? (
            <div style={{ padding: 'var(--space-12)', background: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)', border: '1px dashed var(--border-strong)', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-4)' }}>
              <div style={{ width: 56, height: 56, background: 'var(--accent-soft)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <BookOpen size={24} color="var(--accent)" />
              </div>
              <div>
                <p style={{ color: 'var(--text-primary)', fontWeight: 600, marginBottom: 'var(--space-2)' }}>Aucun module assigné</p>
                <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>Vous n'êtes assigné à aucun module pour le moment.</p>
              </div>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 'var(--space-4)', alignItems: 'start' }}>
              {modules.map(mod => (
                <ModuleCard key={mod.id} mod={mod} onClick={() => setSelectedModule(mod)} />
              ))}
            </div>
          )}
        </div>
      </SidebarLayout>
    );
  }

  /* ═══════════════════════════════════════════
     VIEW 2 — Inside a module
  ═══════════════════════════════════════════ */
  return (
    <SidebarLayout>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>

        {/* Back button */}
        <button
          onClick={() => { setSelectedModule(null); setAiData(null); setAiError(null); setCourseList([]); }}
          className="btn btn-ghost btn-sm"
          style={{ marginBottom: 'var(--space-6)', display: 'flex', alignItems: 'center', gap: 6 }}
        >
          <ArrowLeft size={15} /> Retour aux modules
        </button>

        {/* Module heading */}
        <div style={{ marginBottom: 'var(--space-8)' }}>
          <h2 style={{ fontSize: 'var(--text-2xl)', fontWeight: 800, letterSpacing: '-0.5px', color: 'var(--text-primary)', margin: 0 }}>
            {selectedModule.nom}
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)', marginTop: 'var(--space-1)' }}>
            {user?.role === 'teacher' ? 'Gestion des ressources' : 'Ressources du cours'}
          </p>
        </div>

        {/* ══ TEACHER VIEW ══ */}
        {user?.role === 'teacher' ? (
          <TeacherUploadPanel selectedModule={selectedModule} toast={toast} />
        ) : (

        /* ══ STUDENT VIEW ══ */
          <div style={{ background: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)', overflow: 'hidden', minHeight: 500 }}>

            {aiData ? (
              <>
                {/* Tab bar */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--space-3) var(--space-6)', borderBottom: '1px solid var(--border-subtle)', background: 'var(--bg-surface-raised)' }}>
                  <div className="tabs-bar" style={{ border: 'none', background: 'transparent', padding: 0 }}>
                    {TABS.map(tab => (
                      <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        {tab.icon}{tab.label}
                      </button>
                    ))}
                  </div>
                  <button onClick={() => { setAiData(null); setAiError(null); }} className="btn btn-ghost btn-sm">Fermer</button>
                </div>
                <div style={{ padding: 'var(--space-6)', overflowY: 'auto' }}>
                  {activeTab === 'mindmap'    && <MindMapViewer data={aiData?.mindMap} onNodeClick={handleMindMapNodeClick} />}
                  {activeTab === 'flashcards' && <FlashcardDeck flashcards={aiData?.flashcards} />}
                  {activeTab === 'podcast'    && <PodcastPlayer script={aiData?.podcast} />}
                  {activeTab === 'chatbot'    && <Chatbot contextData={aiData?.mindMap} pendingQuestion={pendingQuestion} onPendingHandled={() => setPendingQuestion(null)} />}
                  {activeTab === 'resume'     && <CourseResume resourceId={lastCourseId} courseTitle={courseList.find(c => c.id === lastCourseId)?.title} />}
                </div>
              </>
            ) : (
              /* Course list + AI generation */
              <div style={{ padding: 'var(--space-6)' }}>
                <h3 style={{ margin: '0 0 var(--space-6) 0', color: 'var(--text-primary)', fontSize: 'var(--text-lg)', fontWeight: 700 }}>
                  Ressources du cours
                </h3>

                <AiErrorBanner error={aiError} onRetry={lastCourseId ? () => handleGenerateAI(lastCourseId) : null} retrying={isGenerating} />

                {isGenerating && (
                  <div style={{ marginBottom: 'var(--space-6)' }}>
                    <PipelineProgress activeStep={pipelineStep} />
                    <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 'var(--text-sm)', marginTop: 'var(--space-3)' }}>
                      Génération en cours, cela prend 8–12 secondes…
                    </p>
                  </div>
                )}

                {courseList.length === 0 ? (
                  <div style={{ padding: 'var(--space-12)', border: '1px dashed var(--border-strong)', borderRadius: 'var(--radius-lg)', textAlign: 'center', color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>
                    Aucun document disponible pour ce module.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                    {courseList.map(course => {
                      const isThisGenerating = generatingAiFor === course.id;
                      const isYoutube = course.sourceType === 'youtube';
                      return (
                        <div key={course.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--space-4) var(--space-6)', background: course.hasAiData ? 'rgba(34,197,94,0.04)' : 'var(--bg-surface-raised)', border: `1px solid ${course.hasAiData ? 'var(--border-accent)' : 'var(--border-subtle)'}`, borderRadius: 'var(--radius-md)', gap: 'var(--space-4)' }}>

                          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', minWidth: 0, flex: 1 }}>
                            {/* Thumbnail / icon */}
                            {isYoutube && course.youtubeId ? (
                              <div style={{ width: 56, height: 40, borderRadius: 'var(--radius-sm)', overflow: 'hidden', flexShrink: 0, position: 'relative', background: '#000' }}>
                                <img src={`https://img.youtube.com/vi/${course.youtubeId}/mqdefault.jpg`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.85 }} />
                                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                  <Video size={16} color="#fff" />
                                </div>
                              </div>
                            ) : (
                              <div style={{ width: 36, height: 36, background: course.hasAiData ? 'rgba(34,197,94,0.15)' : 'var(--accent-soft)', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                <FileText size={16} color="var(--accent)" />
                              </div>
                            )}

                            <div style={{ minWidth: 0 }}>
                              <span style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: 'var(--text-base)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'block' }}>
                                {course.title}
                              </span>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 3, flexWrap: 'wrap' }}>
                                {isYoutube && (
                                  <span style={{ fontSize: 'var(--text-xs)', color: '#ff4444', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 3 }}>
                                    <Video size={10} /> Vidéo YouTube
                                  </span>
                                )}
                                {course.hasAiData && (
                                  <span style={{ fontSize: 'var(--text-xs)', color: 'var(--accent)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 3 }}>
                                    <CheckCircle size={10} /> IA générée
                                    {course.aiGeneratedAt && ` · ${new Date(course.aiGeneratedAt).toLocaleDateString('fr-FR')}`}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div style={{ flexShrink: 0, display: 'flex', gap: 'var(--space-2)' }}>
                            {course.hasAiData ? (
                              <button
                                onClick={() => handleLoadCached(course.id)}
                                className="btn btn-primary btn-sm"
                                style={{ display: 'flex', alignItems: 'center', gap: 6 }}
                              >
                                <Sparkles size={13} /> Voir les résultats
                              </button>
                            ) : (
                              <button
                                onClick={() => handleGenerateAI(course.id)}
                                disabled={isGenerating}
                                className="btn btn-secondary btn-sm"
                                style={{ display: 'flex', alignItems: 'center', gap: 6 }}
                              >
                                {isThisGenerating
                                  ? <><Loader2 size={13} className="spin" /> Analyse…</>
                                  : <><Sparkles size={13} /> Analyser ce cours</>}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <style>{`
        .spin { animation: ws-spin 0.8s linear infinite; }
        @keyframes ws-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </SidebarLayout>
  );
};

export default Workspace;