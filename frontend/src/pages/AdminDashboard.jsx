// frontend/src/pages/AdminDashboard.jsx
import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import SidebarLayout from '../components/SidebarLayout';
import { useToast } from '../context/ToastContext';
import {
  Users, BookOpen, Zap, TrendingUp, TrendingDown,
  MoreHorizontal, ShieldAlert, Plus, X, Pencil, Trash2,
  UserPlus, Link2, CheckCircle, Loader2, Search,
} from 'lucide-react';

const API = 'http://localhost:5000/api/admin';
const getToken = () => localStorage.getItem('edupath_token');
const headers = () => ({ Authorization: `Bearer ${getToken()}` });

const STATS = [
  { label: 'Total Utilisateurs', value: null, trend: '+12%', type: 'up', icon: <Users size={16} /> },
  { label: 'Modules Actifs', value: null, trend: '+3%', type: 'up', icon: <BookOpen size={16} /> },
  { label: 'Latence Serveur', value: '24ms', trend: '-2%', type: 'down', icon: <Zap size={16} /> },
];
const SPARKLINE = [40, 70, 45, 90, 65, 80, 95];

const ROLE_COLORS = { admin: 'var(--accent)', teacher: '#60a5fa', student: '#c084fc' };
const ROLE_LABELS = { admin: 'Admin', teacher: 'Professeur', student: 'Étudiant' };
const ROLE_RGB    = { admin: '34,197,94', teacher: '96,165,250', student: '192,132,252' };

/* ─── Skeleton ─── */
const Skel = ({ w = '100%', h = 14, r = 'var(--radius-sm)', mb = 0 }) => (
  <div className="skeleton" style={{ width: w, height: h, borderRadius: r, marginBottom: mb }} />
);

/* ─── Reusable Modal ─── */
const Modal = ({ title, onClose, children }) => (
  <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
    <div className="modal-surface">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-6)' }}>
        <h3 style={{ margin: 0, fontSize: 'var(--text-lg)', fontWeight: 700, color: 'var(--text-primary)' }}>{title}</h3>
        <button onClick={onClose} className="btn btn-ghost btn-sm" style={{ padding: 6 }}><X size={16} /></button>
      </div>
      {children}
    </div>
  </div>
);

/* ─── Dropdown menu ─── */
const DropdownMenu = ({ items, onClose }) => {
  const ref = useRef(null);
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose(); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onClose]);

  return (
    <div ref={ref} style={{
      position: 'absolute', right: 0, top: '100%', zIndex: 100, minWidth: 180,
      background: 'var(--bg-surface-raised)',
      border: '1px solid var(--border-strong)',
      borderRadius: 'var(--radius-md)',
      boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
      overflow: 'hidden',
      marginTop: 4,
    }}>
      {items.map(({ label, icon, onClick, danger }) => (
        <button
          key={label}
          onClick={() => { onClick(); onClose(); }}
          style={{
            width: '100%', display: 'flex', alignItems: 'center', gap: 10,
            padding: '10px var(--space-4)', background: 'none', border: 'none',
            color: danger ? 'var(--danger)' : 'var(--text-secondary)',
            fontSize: 'var(--text-sm)', fontWeight: 500, cursor: 'pointer',
            textAlign: 'left',
            transition: 'all var(--duration-fast)',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = danger ? 'var(--danger-soft)' : 'var(--bg-surface-hover)'; e.currentTarget.style.color = danger ? 'var(--danger)' : 'var(--text-primary)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = danger ? 'var(--danger)' : 'var(--text-secondary)'; }}
        >
          {icon}{label}
        </button>
      ))}
    </div>
  );
};

/* ─── Field component ─── */
const Field = ({ label, children }) => (
  <div style={{ marginBottom: 'var(--space-4)' }}>
    <label className="form-label">{label}</label>
    {children}
  </div>
);

/* ═══════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════ */
const AdminDashboard = () => {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('users');
  const [loading, setLoading] = useState(true);

  const [users, setUsers] = useState([]);
  const [modules, setModules] = useState([]);
  const [search, setSearch] = useState('');

  // Modals
  const [modal, setModal] = useState(null); // 'addUser' | 'addModule' | 'editUser' | 'editModule' | 'assign'
  const [editTarget, setEditTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  // Form state
  const [form, setForm] = useState({});

  /* ── Load data ── */
  const fetchAll = async () => {
    setLoading(true);
    try {
      const [ur, mr] = await Promise.all([
        axios.get(`${API}/users`, { headers: headers() }),
        axios.get(`${API}/modules`, { headers: headers() }),
      ]);
      setUsers(ur.data);
      setModules(mr.data);
    } catch {
      toast.error('Impossible de charger les données.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const openModal = (type, target = null) => {
    setModal(type);
    setEditTarget(target);
    if (type === 'assign' && target) {
      setForm({ userId: target.id });
    } else if (type === 'editUser') {
      setForm({ nom: target.nom, email: target.email, role: target.role, description: target.description });
    } else if (type === 'editModule') {
      setForm({ nom: target.nom, description: target.description });
    } else if (type === 'addUser') {
      // Pre-set default role so it's always in form state
      setForm({ role: 'student' });
    } else {
      setForm({});
    }
  };
  const closeModal = () => { setModal(null); setEditTarget(null); setForm({}); };

  /* ── User CRUD ── */
  const handleSaveUser = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editTarget) {
        await axios.put(`${API}/users/${editTarget.id}`, form, { headers: headers() });
        toast.success('Utilisateur mis à jour.');
      } else {
        await axios.post(`${API}/users`, {
          ...form,
          role: form.role || 'student',
          motDePasse: form.motDePasse || '123456',
        }, { headers: headers() });
        toast.success('Utilisateur créé avec succès.');
      }
      closeModal(); fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur lors de la sauvegarde.');
    } finally { setSaving(false); }
  };

  const handleDeleteUser = async (user) => {
    if (!confirm(`Supprimer ${user.nom} ?`)) return;
    try {
      await axios.delete(`${API}/users/${user.id}`, { headers: headers() });
      toast.success(`${user.nom} supprimé.`);
      fetchAll();
    } catch { toast.error('Suppression échouée.'); }
  };

  /* ── Module CRUD ── */
  const handleSaveModule = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editTarget) {
        await axios.put(`${API}/modules/${editTarget.id}`, form, { headers: headers() });
        toast.success('Module mis à jour.');
      } else {
        await axios.post(`${API}/modules`, form, { headers: headers() });
        toast.success('Module créé avec succès.');
      }
      closeModal(); fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur lors de la sauvegarde.');
    } finally { setSaving(false); }
  };

  const handleDeleteModule = async (mod) => {
    if (!confirm(`Supprimer le module "${mod.nom}" ?`)) return;
    try {
      await axios.delete(`${API}/modules/${mod.id}`, { headers: headers() });
      toast.success(`Module "${mod.nom}" supprimé.`);
      fetchAll();
    } catch { toast.error('Suppression échouée.'); }
  };

  /* ── Assign ── */
  const handleAssign = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await axios.post(`${API}/assign`, { userId: form.userId, moduleId: form.moduleId }, { headers: headers() });
      toast.success('Affectation enregistrée.');
      closeModal();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur d\'affectation.');
    } finally { setSaving(false); }
  };

  /* ── Computed ── */
  const stats = [
    { ...STATS[0], value: loading ? null : String(users.length) },
    { ...STATS[1], value: loading ? null : String(modules.length) },
    { ...STATS[2] },
  ];

  const filteredUsers = users.filter(u =>
    u.nom.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    u.role.toLowerCase().includes(search.toLowerCase())
  );
  const filteredModules = modules.filter(m =>
    m.nom.toLowerCase().includes(search.toLowerCase()) ||
    (m.description || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <SidebarLayout>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>

        {/* Header */}
        <div style={{ marginBottom: 'var(--space-8)' }}>
          <h1 style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, letterSpacing: '-1px', color: 'var(--text-primary)', margin: '0 0 var(--space-2) 0' }}>
            Tableau de bord
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-base)' }}>
            Gérez les utilisateurs, les modules et les affectations de la plateforme.
          </p>
        </div>

        {/* Admin Notice */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-3)', padding: 'var(--space-4)', background: 'var(--warning-soft)', border: '1px solid rgba(251,191,36,0.15)', borderLeft: '3px solid var(--warning)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-8)' }}>
          <ShieldAlert size={16} color="var(--warning)" style={{ flexShrink: 0, marginTop: 1 }} />
          <div>
            <p style={{ fontSize: 'var(--text-sm)', fontWeight: 700, color: 'var(--warning)', marginBottom: 2 }}>Accès Administrateur</p>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', lineHeight: 1.5 }}>Vous disposez d'un accès complet à la plateforme. Toute modification est immédiatement appliquée.</p>
          </div>
        </div>

        {/* Stat Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 'var(--space-4)', marginBottom: 'var(--space-8)' }}>
          {stats.map((stat, idx) => (
            <div key={idx} className="stat-card">
              <div style={{ position: 'absolute', top: '-40%', right: '-10%', width: 120, height: 120, background: stat.type === 'up' ? 'rgba(34,197,94,0.07)' : 'rgba(96,165,250,0.07)', filter: 'blur(40px)', borderRadius: '50%', pointerEvents: 'none' }} />
              <div style={{ position: 'relative', zIndex: 1 }}>
                <div className="stat-card-icon">{stat.icon}</div>
                <p className="stat-card-label">{stat.label}</p>
                <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 'var(--space-2)' }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--space-2)' }}>
                    {stat.value === null
                      ? <Skel w={60} h={28} />
                      : <span className="stat-card-value">{stat.value}</span>}
                    <span className={`stat-card-badge ${stat.type}`}>
                      {stat.type === 'up' ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                      {stat.trend}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: 3, height: 28, alignItems: 'flex-end' }}>
                    {SPARKLINE.map((h, i) => <div key={i} style={{ width: 5, height: `${h}%`, background: stat.type === 'up' ? 'var(--accent)' : '#60a5fa', borderRadius: 3, opacity: 0.4 + i * 0.08 }} />)}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Tab bar + Search + Action button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', marginBottom: 'var(--space-4)', flexWrap: 'wrap' }}>
          <div className="tabs-bar">
            <button className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`} onClick={() => { setActiveTab('users'); setSearch(''); }}>
              <Users size={14} style={{ marginRight: 6 }} />Utilisateurs
            </button>
            <button className={`tab-btn ${activeTab === 'modules' ? 'active' : ''}`} onClick={() => { setActiveTab('modules'); setSearch(''); }}>
              <BookOpen size={14} style={{ marginRight: 6 }} />Modules
            </button>
          </div>

          <div style={{ flex: 1, position: 'relative', minWidth: 200 }}>
            <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
            <input
              className="form-input"
              style={{ paddingLeft: 36, height: 38, fontSize: 'var(--text-sm)' }}
              placeholder={activeTab === 'users' ? 'Rechercher un utilisateur…' : 'Rechercher un module…'}
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          {activeTab === 'users' ? (
            <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
              <button className="btn btn-secondary btn-sm" onClick={() => openModal('assign')} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Link2 size={14} /> Affecter
              </button>
              <button className="btn btn-primary btn-sm" onClick={() => openModal('addUser')} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <UserPlus size={14} /> Ajouter
              </button>
            </div>
          ) : (
            <button className="btn btn-primary btn-sm" onClick={() => openModal('addModule')} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Plus size={14} /> Nouveau module
            </button>
          )}
        </div>

        {/* USERS LIST */}
        {activeTab === 'users' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {loading ? [1,2,3].map(i => (
              <div key={i} style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-4) var(--space-6)', display: 'flex', gap: 'var(--space-4)', alignItems: 'center' }}>
                <Skel w={42} h={42} r="var(--radius-sm)" />
                <div style={{ flex: 1 }}><Skel w="40%" h={14} mb={6} /><Skel w="60%" h={11} /></div>
              </div>
            )) : filteredUsers.length === 0 ? (
              <EmptyState icon={<Users size={28} />} message="Aucun utilisateur trouvé." />
            ) : filteredUsers.map(u => (
              <UserCard key={u.id} user={u}
                onEdit={() => openModal('editUser', u)}
                onDelete={() => handleDeleteUser(u)}
                onAssign={() => openModal('assign', u)}
              />
            ))}
          </div>
        )}

        {/* MODULES LIST */}
        {activeTab === 'modules' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {loading ? [1,2].map(i => (
              <div key={i} style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-4) var(--space-6)', display: 'flex', gap: 'var(--space-4)', alignItems: 'center' }}>
                <Skel w={42} h={42} r="var(--radius-sm)" />
                <div style={{ flex: 1 }}><Skel w="30%" h={14} mb={6} /><Skel w="55%" h={11} /></div>
              </div>
            )) : filteredModules.length === 0 ? (
              <EmptyState icon={<BookOpen size={28} />} message="Aucun module trouvé." />
            ) : filteredModules.map(m => (
              <ModuleCard key={m.id} mod={m}
                users={users}
                onEdit={() => openModal('editModule', m)}
                onDelete={() => handleDeleteModule(m)}
              />
            ))}
          </div>
        )}
      </div>

      {/* ══════════ MODALS ══════════ */}

      {/* Add/Edit User */}
      {(modal === 'addUser' || modal === 'editUser') && (
        <Modal title={modal === 'editUser' ? 'Modifier l\'utilisateur' : 'Ajouter un utilisateur'} onClose={closeModal}>
          <form onSubmit={handleSaveUser}>
            <Field label="Nom complet">
              <input className="form-input" required value={form.nom || ''} onChange={e => setForm(f => ({ ...f, nom: e.target.value }))} placeholder="Ex : Ahmed Benali" />
            </Field>
            <Field label="Email académique">
              <input className="form-input" type="email" required value={form.email || ''} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="prenom.nom@emsi-edu.ma" />
            </Field>
            <Field label="Rôle">
              <select className="form-input" value={form.role || 'student'} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
                <option value="student">Étudiant</option>
                <option value="teacher">Professeur</option>
                <option value="admin">Administrateur</option>
              </select>
            </Field>
            {modal === 'addUser' && (
              <Field label="Mot de passe initial">
                <input className="form-input" value={form.motDePasse || ''} onChange={e => setForm(f => ({ ...f, motDePasse: e.target.value }))} placeholder="Laissez vide pour '123456'" />
              </Field>
            )}
            <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end', marginTop: 'var(--space-6)' }}>
              <button type="button" className="btn btn-ghost" onClick={closeModal}>Annuler</button>
              <button type="submit" className="btn btn-primary" disabled={saving} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                {saving ? <><Loader2 size={14} className="spin" /> Sauvegarde…</> : <><CheckCircle size={14} /> Sauvegarder</>}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Add/Edit Module */}
      {(modal === 'addModule' || modal === 'editModule') && (
        <Modal title={modal === 'editModule' ? 'Modifier le module' : 'Nouveau module'} onClose={closeModal}>
          <form onSubmit={handleSaveModule}>
            <Field label="Nom du module">
              <input className="form-input" required value={form.nom || ''} onChange={e => setForm(f => ({ ...f, nom: e.target.value }))} placeholder="Ex : Intelligence Artificielle" />
            </Field>
            <Field label="Description">
              <textarea className="form-input" rows={3} value={form.description || ''} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Objectifs pédagogiques du module…" style={{ resize: 'vertical' }} />
            </Field>
            <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end', marginTop: 'var(--space-6)' }}>
              <button type="button" className="btn btn-ghost" onClick={closeModal}>Annuler</button>
              <button type="submit" className="btn btn-primary" disabled={saving} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                {saving ? <><Loader2 size={14} className="spin" /> Sauvegarde…</> : <><CheckCircle size={14} /> Sauvegarder</>}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Assign user → module */}
      {modal === 'assign' && (
        <Modal title="Affecter un utilisateur à un module" onClose={closeModal}>
          <form onSubmit={handleAssign}>
            <Field label="Utilisateur">
              <select className="form-input" required value={form.userId || ''} onChange={e => setForm(f => ({ ...f, userId: e.target.value }))}>
                <option value="">-- Sélectionner --</option>
                {users.filter(u => u.role !== 'admin').map(u => (
                  <option key={u.id} value={u.id}>{u.nom} ({ROLE_LABELS[u.role]})</option>
                ))}
              </select>
            </Field>
            <Field label="Module">
              <select className="form-input" required value={form.moduleId || ''} onChange={e => setForm(f => ({ ...f, moduleId: e.target.value }))}>
                <option value="">-- Sélectionner --</option>
                {modules.map(m => <option key={m.id} value={m.id}>{m.nom}</option>)}
              </select>
            </Field>
            <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end', marginTop: 'var(--space-6)' }}>
              <button type="button" className="btn btn-ghost" onClick={closeModal}>Annuler</button>
              <button type="submit" className="btn btn-primary" disabled={saving} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                {saving ? <><Loader2 size={14} className="spin" /> Affectation…</> : <><Link2 size={14} /> Affecter</>}
              </button>
            </div>
          </form>
        </Modal>
      )}

      <style>{`.spin { animation: adm-spin 0.8s linear infinite; } @keyframes adm-spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
    </SidebarLayout>
  );
};

/* ─── Sub-components ─── */
const EmptyState = ({ icon, message }) => (
  <div style={{ padding: 'var(--space-12)', background: 'var(--bg-surface)', border: '1px dashed var(--border-strong)', borderRadius: 'var(--radius-lg)', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-3)', color: 'var(--text-muted)' }}>
    <div style={{ width: 52, height: 52, background: 'var(--accent-soft)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)' }}>{icon}</div>
    <p style={{ fontSize: 'var(--text-sm)' }}>{message}</p>
  </div>
);

const UserCard = ({ user, onEdit, onDelete, onAssign }) => {
  const [open, setOpen] = useState(false);
  const color = ROLE_COLORS[user.role] || 'var(--text-secondary)';
  const rgb = ROLE_RGB[user.role] || '255,255,255';

  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)',
      padding: 'var(--space-4) var(--space-6)', borderRadius: 'var(--radius-lg)',
      transition: 'all var(--duration-fast) var(--ease-standard)',
    }}
      onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-surface-raised)'; e.currentTarget.style.borderColor = 'var(--border-strong)'; }}
      onMouseLeave={e => { e.currentTarget.style.background = 'var(--bg-surface)'; e.currentTarget.style.borderColor = 'var(--border-subtle)'; }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
        <div style={{ width: 42, height: 42, borderRadius: 'var(--radius-sm)', background: `rgba(${rgb},0.1)`, border: `1px solid rgba(${rgb},0.25)`, display: 'flex', alignItems: 'center', justifyContent: 'center', color, fontWeight: 800, fontSize: 'var(--text-md)', flexShrink: 0 }}>
          {user.nom.charAt(0).toUpperCase()}
        </div>
        <div>
          <p style={{ margin: '0 0 3px 0', fontSize: 'var(--text-base)', fontWeight: 600, color: 'var(--text-primary)' }}>{user.nom}</p>
          <span style={{ fontFamily: 'monospace', fontSize: 'var(--text-xs)', background: 'var(--bg-surface-raised)', color: 'var(--text-muted)', padding: '2px 6px', borderRadius: 'var(--radius-sm)' }}>{user.email}</span>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
        <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color, background: `rgba(${rgb},0.1)`, padding: '4px 10px', borderRadius: 'var(--radius-sm)' }}>
          {ROLE_LABELS[user.role]}
        </span>
        <div style={{ position: 'relative' }}>
          <button
            className="btn btn-ghost btn-sm"
            style={{ padding: '6px 8px' }}
            onClick={() => setOpen(o => !o)}
          >
            <MoreHorizontal size={16} />
          </button>
          {open && (
            <DropdownMenu
              onClose={() => setOpen(false)}
              items={[
                { label: 'Modifier', icon: <Pencil size={14} />, onClick: onEdit },
                { label: 'Affecter à un module', icon: <Link2 size={14} />, onClick: onAssign },
                { label: 'Supprimer', icon: <Trash2 size={14} />, onClick: onDelete, danger: true },
              ]}
            />
          )}
        </div>
      </div>
    </div>
  );
};

const ModuleCard = ({ mod, users, onEdit, onDelete }) => {
  const [open, setOpen] = useState(false);
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)',
      padding: 'var(--space-4) var(--space-6)', borderRadius: 'var(--radius-lg)',
      transition: 'all var(--duration-fast) var(--ease-standard)',
    }}
      onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-surface-raised)'; e.currentTarget.style.borderColor = 'var(--border-strong)'; }}
      onMouseLeave={e => { e.currentTarget.style.background = 'var(--bg-surface)'; e.currentTarget.style.borderColor = 'var(--border-subtle)'; }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', flex: 1, minWidth: 0 }}>
        <div style={{ width: 42, height: 42, borderRadius: 'var(--radius-sm)', background: 'var(--accent-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <BookOpen size={18} color="var(--accent)" />
        </div>
        <div style={{ minWidth: 0 }}>
          <p style={{ margin: '0 0 3px 0', fontSize: 'var(--text-base)', fontWeight: 600, color: 'var(--text-primary)' }}>{mod.nom}</p>
          <p style={{ margin: 0, fontSize: 'var(--text-xs)', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{mod.description || 'Aucune description'}</p>
        </div>
      </div>
      <div style={{ position: 'relative', flexShrink: 0, marginLeft: 'var(--space-4)' }}>
        <button className="btn btn-ghost btn-sm" style={{ padding: '6px 8px' }} onClick={() => setOpen(o => !o)}>
          <MoreHorizontal size={16} />
        </button>
        {open && (
          <DropdownMenu
            onClose={() => setOpen(false)}
            items={[
              { label: 'Modifier', icon: <Pencil size={14} />, onClick: onEdit },
              { label: 'Supprimer', icon: <Trash2 size={14} />, onClick: onDelete, danger: true },
            ]}
          />
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;