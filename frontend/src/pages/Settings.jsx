// frontend/src/pages/Settings.jsx
import React, { useState } from 'react';
import SidebarLayout from '../components/SidebarLayout';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import {
  User, Lock, Bell, Palette, Globe, Shield,
  Moon, Sun, Check, Save, Loader2,
  Eye, EyeOff, Smartphone, Volume2, Mail, Info,
} from 'lucide-react';

/* ─── Section wrapper ─── */
const Section = ({ title, subtitle, children }) => (
  <div style={{ marginBottom: 'var(--space-8)' }}>
    <div style={{ marginBottom: 'var(--space-4)', paddingBottom: 'var(--space-4)', borderBottom: '1px solid var(--border-subtle)' }}>
      <h2 style={{ margin: '0 0 var(--space-1) 0', fontSize: 'var(--text-md)', fontWeight: 700, color: 'var(--text-primary)' }}>{title}</h2>
      {subtitle && <p style={{ margin: 0, fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>{subtitle}</p>}
    </div>
    {children}
  </div>
);

/* ─── Setting row ─── */
const SettingRow = ({ icon, label, description, children }) => (
  <div style={{
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: 'var(--space-4) var(--space-6)',
    background: 'var(--bg-surface)',
    border: '1px solid var(--border-subtle)',
    borderRadius: 'var(--radius-md)',
    marginBottom: 'var(--space-2)',
    gap: 'var(--space-4)',
  }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', minWidth: 0 }}>
      <div style={{
        width: 34, height: 34, borderRadius: 'var(--radius-sm)',
        background: 'var(--accent-soft)', color: 'var(--accent)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      }}>
        {icon}
      </div>
      <div>
        <p style={{ margin: 0, fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--text-primary)' }}>{label}</p>
        {description && <p style={{ margin: 0, fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 2 }}>{description}</p>}
      </div>
    </div>
    <div style={{ flexShrink: 0 }}>{children}</div>
  </div>
);

/* ─── Toggle switch ─── */
const Toggle = ({ value, onChange }) => (
  <button
    onClick={() => onChange(!value)}
    style={{
      width: 44, height: 24,
      background: value ? 'var(--accent)' : 'var(--border-strong)',
      borderRadius: 12, border: 'none', cursor: 'pointer',
      position: 'relative', transition: 'background var(--duration-base) var(--ease-standard)',
      flexShrink: 0,
    }}
  >
    <div style={{
      width: 18, height: 18, borderRadius: '50%', background: '#fff',
      position: 'absolute', top: 3, left: value ? 23 : 3,
      transition: 'left var(--duration-base) var(--ease-standard)',
      boxShadow: '0 1px 4px rgba(0,0,0,0.3)',
    }} />
  </button>
);

/* ─── Field ─── */
const Field = ({ label, children, mb = 'var(--space-4)' }) => (
  <div style={{ marginBottom: mb }}>
    <label className="form-label">{label}</label>
    {children}
  </div>
);

const LANGUAGES = [
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'ar', label: 'العربية', flag: '🇲🇦' },
];

const Settings = () => {
  const { user, updateMe } = useAuth();
  const toast = useToast();
  const { theme, setTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();

  /* Profile state */
  const [profileForm, setProfileForm] = useState({ nom: user?.nom || '', email: user?.email || '' });
  const [savingProfile, setSavingProfile] = useState(false);

  /* Password state */
  const [pwForm, setPwForm] = useState({ current: '', next: '', confirm: '' });
  const [showPw, setShowPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [savingPw, setSavingPw] = useState(false);

  /* Notification & Privacy prefs */
  const [notifs, setNotifs] = useState({
    emailGeneration: true,
    emailAssignment: true,
    pushReminder: false,
    soundEffects: false,
  });
  const [privacy, setPrivacy] = useState({
    shareProgress: false,
    analyticsOpt: true,
  });
  const [savingPrefs, setSavingPrefs] = useState(false);

  /* ── Handlers ── */
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!profileForm.nom.trim()) return toast.error(t('s_full_name') + ' ' + t('s_email_locked'));
    setSavingProfile(true);
    const result = await updateMe({ nom: profileForm.nom });
    if (result.success) {
      toast.success(t('success_profile'));
    } else {
      toast.error(result.message);
    }
    setSavingProfile(false);
  };

  const handleSavePassword = async (e) => {
    e.preventDefault();
    if (pwForm.next !== pwForm.confirm) return toast.error(t('s_pw_no_match'));
    if (pwForm.next.length < 6) return toast.error('Le nouveau mot de passe doit faire au moins 6 caractères.');
    setSavingPw(true);
    const result = await updateMe({ currentPassword: pwForm.current, newPassword: pwForm.next });
    if (result.success) {
      toast.success(t('success_password'));
      setPwForm({ current: '', next: '', confirm: '' });
    } else {
      toast.error(result.message);
    }
    setSavingPw(false);
  };

  const handleSavePrefs = async () => {
    setSavingPrefs(true);
    await new Promise(r => setTimeout(r, 400));
    toast.success(t('success_prefs'));
    setSavingPrefs(false);
  };

  /* ── Nav items (translated) ── */
  const navItems = [
    { id: 'profile',       label: t('s_profile'),       icon: <User size={15} /> },
    { id: 'security',      label: t('s_security'),      icon: <Lock size={15} /> },
    { id: 'notifications', label: t('s_notifications'), icon: <Bell size={15} /> },
    { id: 'appearance',    label: t('s_appearance'),    icon: <Palette size={15} /> },
    { id: 'language',      label: t('s_language'),      icon: <Globe size={15} /> },
    { id: 'privacy',       label: t('s_privacy'),       icon: <Shield size={15} /> },
    { id: 'about',         label: t('s_about'),         icon: <Info size={15} /> },
  ];
  const [activeSection, setActiveSection] = useState('profile');

  /* ── Theme cards ── */
  const THEMES = [
    { id: 'dark',   label: t('s_dark'),   icon: <Moon size={16} /> },
    { id: 'light',  label: t('s_light'),  icon: <Sun size={16} /> },
    { id: 'system', label: t('s_system'), icon: <Smartphone size={16} /> },
  ];

  return (
    <SidebarLayout>
      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>

        {/* Header */}
        <div style={{ marginBottom: 'var(--space-8)' }}>
          <h1 style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, letterSpacing: '-1px', color: 'var(--text-primary)', margin: '0 0 var(--space-2) 0' }}>
            {t('settings_title')}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-base)' }}>
            {t('settings_subtitle')}
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 'var(--space-6)', alignItems: 'start' }}>

          {/* Left nav */}
          <nav style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-2)', position: 'sticky', top: 24 }}>
            {navItems.map(({ id, label, icon }) => (
              <button
                key={id}
                onClick={() => setActiveSection(id)}
                style={{
                  width: '100%', display: 'flex', alignItems: 'center', gap: 'var(--space-3)',
                  padding: '10px var(--space-3)', background: activeSection === id ? 'var(--accent-soft)' : 'transparent',
                  border: 'none', borderLeft: activeSection === id ? '3px solid var(--accent)' : '3px solid transparent',
                  borderRadius: 'var(--radius-sm)', color: activeSection === id ? 'var(--accent)' : 'var(--text-muted)',
                  fontSize: 'var(--text-sm)', fontWeight: 600, cursor: 'pointer',
                  transition: 'all var(--duration-fast) var(--ease-standard)', textAlign: 'left',
                  marginBottom: 2,
                }}
                onMouseEnter={e => { if (activeSection !== id) { e.currentTarget.style.background = 'var(--bg-surface-hover)'; e.currentTarget.style.color = 'var(--text-secondary)'; } }}
                onMouseLeave={e => { if (activeSection !== id) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-muted)'; } }}
              >
                {icon} {label}
              </button>
            ))}
          </nav>

          {/* Main content */}
          <div>

            {/* ── PROFILE ── */}
            {activeSection === 'profile' && (
              <Section title={t('s_profile_title')} subtitle={t('s_profile_sub')}>
                {/* Avatar */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', marginBottom: 'var(--space-6)', padding: 'var(--space-4)', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)' }}>
                  <div style={{ width: 60, height: 60, borderRadius: 'var(--radius-md)', background: 'var(--accent-soft)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 'var(--text-2xl)' }}>
                    {(user?.nom || 'U').charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p style={{ margin: '0 0 2px 0', fontWeight: 700, color: 'var(--text-primary)', fontSize: 'var(--text-md)' }}>{user?.nom}</p>
                    <p style={{ margin: 0, fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>{user?.email}</p>
                    <span style={{ display: 'inline-block', marginTop: 4, fontSize: 'var(--text-xs)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--accent)', background: 'var(--accent-soft)', padding: '2px 8px', borderRadius: 'var(--radius-sm)' }}>
                      {user?.role === 'admin' ? t('role_admin') : user?.role === 'teacher' ? t('role_teacher') : t('role_student')}
                    </span>
                  </div>
                </div>

                <form onSubmit={handleSaveProfile}>
                  <Field label={t('s_full_name')}>
                    <input className="form-input" value={profileForm.nom} onChange={e => setProfileForm(f => ({ ...f, nom: e.target.value }))} placeholder={t('s_full_name')} />
                  </Field>
                  <Field label={t('s_academic_email')}>
                    <input className="form-input" type="email" value={profileForm.email} disabled style={{ opacity: 0.5, cursor: 'not-allowed' }} />
                    <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 'var(--space-1)' }}>{t('s_email_locked')}</p>
                  </Field>
                  <button type="submit" className="btn btn-primary" disabled={savingProfile} style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 'var(--space-2)' }}>
                    {savingProfile ? <><Loader2 size={14} className="spin" /> {t('s_saving')}</> : <><Save size={14} /> {t('s_save_profile')}</>}
                  </button>
                </form>
              </Section>
            )}

            {/* ── SECURITY ── */}
            {activeSection === 'security' && (
              <Section title={t('s_sec_title')} subtitle={t('s_sec_sub')}>
                <form onSubmit={handleSavePassword}>
                  <Field label={t('s_current_pw')}>
                    <div style={{ position: 'relative' }}>
                      <input className="form-input" type={showPw ? 'text' : 'password'} value={pwForm.current} onChange={e => setPwForm(f => ({ ...f, current: e.target.value }))} placeholder="••••••••" style={{ paddingRight: 44 }} />
                      <button type="button" onClick={() => setShowPw(s => !s)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                        {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </Field>
                  <Field label={t('s_new_pw')}>
                    <div style={{ position: 'relative' }}>
                      <input className="form-input" type={showNewPw ? 'text' : 'password'} value={pwForm.next} onChange={e => setPwForm(f => ({ ...f, next: e.target.value }))} placeholder="≥ 6 caractères" style={{ paddingRight: 44 }} />
                      <button type="button" onClick={() => setShowNewPw(s => !s)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                        {showNewPw ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </Field>
                  <Field label={t('s_confirm_pw')} mb={0}>
                    <input className="form-input" type="password" value={pwForm.confirm} onChange={e => setPwForm(f => ({ ...f, confirm: e.target.value }))} placeholder="••••••••" />
                    {pwForm.next && pwForm.confirm && (
                      <p style={{ fontSize: 'var(--text-xs)', marginTop: 'var(--space-1)', color: pwForm.next === pwForm.confirm ? 'var(--accent)' : 'var(--danger)', display: 'flex', alignItems: 'center', gap: 4 }}>
                        {pwForm.next === pwForm.confirm ? <><Check size={11} /> {t('s_pw_match')}</> : t('s_pw_no_match')}
                      </p>
                    )}
                  </Field>
                  <button type="submit" className="btn btn-primary" disabled={savingPw} style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 'var(--space-6)' }}>
                    {savingPw ? <><Loader2 size={14} className="spin" /> {t('s_changing_pw')}</> : <><Lock size={14} /> {t('s_change_pw')}</>}
                  </button>
                </form>

                {/* Active session info */}
                <div style={{ marginTop: 'var(--space-8)', padding: 'var(--space-4)', background: 'var(--danger-soft)', border: '1px solid rgba(248,113,113,0.15)', borderRadius: 'var(--radius-md)' }}>
                  <p style={{ margin: '0 0 4px 0', fontSize: 'var(--text-sm)', fontWeight: 700, color: 'var(--danger)' }}>{t('s_session')}</p>
                  <p style={{ margin: 0, fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{t('s_session_sub')}</p>
                </div>
              </Section>
            )}

            {/* ── NOTIFICATIONS ── */}
            {activeSection === 'notifications' && (
              <Section title={t('s_notif_title')} subtitle={t('s_notif_sub')}>
                <SettingRow icon={<Mail size={16} />} label={t('s_email_gen')} description={t('s_email_gen_desc')}>
                  <Toggle value={notifs.emailGeneration} onChange={v => setNotifs(n => ({ ...n, emailGeneration: v }))} />
                </SettingRow>
                <SettingRow icon={<Mail size={16} />} label={t('s_email_assign')} description={t('s_email_assign_desc')}>
                  <Toggle value={notifs.emailAssignment} onChange={v => setNotifs(n => ({ ...n, emailAssignment: v }))} />
                </SettingRow>
                <SettingRow icon={<Bell size={16} />} label={t('s_push_remind')} description={t('s_push_remind_desc')}>
                  <Toggle value={notifs.pushReminder} onChange={v => setNotifs(n => ({ ...n, pushReminder: v }))} />
                </SettingRow>
                <SettingRow icon={<Volume2 size={16} />} label={t('s_sound')} description={t('s_sound_desc')}>
                  <Toggle value={notifs.soundEffects} onChange={v => setNotifs(n => ({ ...n, soundEffects: v }))} />
                </SettingRow>
                <button onClick={handleSavePrefs} className="btn btn-primary btn-sm" disabled={savingPrefs} style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 'var(--space-4)' }}>
                  {savingPrefs ? <><Loader2 size={13} className="spin" />…</> : <><Save size={13} /> {t('s_save')}</>}
                </button>
              </Section>
            )}

            {/* ── APPEARANCE ── */}
            {activeSection === 'appearance' && (
              <Section title={t('s_appearance_title')} subtitle={t('s_appearance_sub')}>
                <p className="form-label" style={{ marginBottom: 'var(--space-3)' }}>{t('s_theme')}</p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-3)', marginBottom: 'var(--space-6)' }}>
                  {THEMES.map(th => (
                    <button
                      key={th.id}
                      onClick={() => setTheme(th.id)}
                      style={{
                        padding: 'var(--space-4)', background: theme === th.id ? 'var(--accent-soft)' : 'var(--bg-surface)',
                        border: `1px solid ${theme === th.id ? 'var(--accent)' : 'var(--border-subtle)'}`,
                        borderRadius: 'var(--radius-md)', cursor: 'pointer',
                        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-2)',
                        transition: 'all var(--duration-fast)',
                      }}
                    >
                      <span style={{ color: theme === th.id ? 'var(--accent)' : 'var(--text-muted)' }}>{th.icon}</span>
                      <span style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: theme === th.id ? 'var(--accent)' : 'var(--text-secondary)' }}>{th.label}</span>
                      {theme === th.id && <Check size={12} color="var(--accent)" />}
                    </button>
                  ))}
                </div>

                <SettingRow icon={<Palette size={16} />} label={t('s_force_dark')} description={t('s_force_dark_desc')}>
                  <Toggle value={theme === 'dark'} onChange={v => setTheme(v ? 'dark' : 'system')} />
                </SettingRow>

                {/* Live theme preview strip */}
                <div style={{ marginTop: 'var(--space-4)', padding: 'var(--space-3) var(--space-4)', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--accent)' }} />
                  <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                    {theme === 'dark' ? '🌑 Mode sombre actif' : theme === 'light' ? '☀️ Mode clair actif' : '🖥️ Thème système'}
                  </span>
                </div>

                <button onClick={handleSavePrefs} className="btn btn-primary btn-sm" disabled={savingPrefs} style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 'var(--space-4)' }}>
                  {savingPrefs ? <><Loader2 size={13} className="spin" />…</> : <><Save size={13} /> {t('s_save')}</>}
                </button>
              </Section>
            )}

            {/* ── LANGUAGE ── */}
            {activeSection === 'language' && (
              <Section title={t('s_lang_title')} subtitle={t('s_lang_sub')}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                  {LANGUAGES.map(l => (
                    <button
                      key={l.code}
                      onClick={() => setLanguage(l.code)}
                      style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        padding: 'var(--space-4) var(--space-6)',
                        background: language === l.code ? 'var(--accent-soft)' : 'var(--bg-surface)',
                        border: `1px solid ${language === l.code ? 'var(--accent)' : 'var(--border-subtle)'}`,
                        borderRadius: 'var(--radius-md)', cursor: 'pointer',
                        transition: 'all var(--duration-fast)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
                        <span style={{ fontSize: 22 }}>{l.flag}</span>
                        <span style={{ fontSize: 'var(--text-base)', fontWeight: 600, color: language === l.code ? 'var(--accent)' : 'var(--text-primary)' }}>{l.label}</span>
                      </div>
                      {language === l.code && <Check size={16} color="var(--accent)" />}
                    </button>
                  ))}
                </div>
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 'var(--space-4)' }}>
                  {t('s_lang_note')}
                </p>
              </Section>
            )}

            {/* ── PRIVACY ── */}
            {activeSection === 'privacy' && (
              <Section title={t('s_privacy_title')} subtitle={t('s_privacy_sub')}>
                <SettingRow icon={<Shield size={16} />} label={t('s_share_progress')} description={t('s_share_progress_desc')}>
                  <Toggle value={privacy.shareProgress} onChange={v => setPrivacy(p => ({ ...p, shareProgress: v }))} />
                </SettingRow>
                <SettingRow icon={<Shield size={16} />} label={t('s_analytics')} description={t('s_analytics_desc')}>
                  <Toggle value={privacy.analyticsOpt} onChange={v => setPrivacy(p => ({ ...p, analyticsOpt: v }))} />
                </SettingRow>

                <div style={{ padding: 'var(--space-4)', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', marginTop: 'var(--space-4)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)', lineHeight: 1.7 }}>
                  {t('s_privacy_note')}
                </div>

                <button onClick={handleSavePrefs} className="btn btn-primary btn-sm" disabled={savingPrefs} style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 'var(--space-4)' }}>
                  {savingPrefs ? <><Loader2 size={13} className="spin" />…</> : <><Save size={13} /> {t('s_save')}</>}
                </button>
              </Section>
            )}

            {/* ── ABOUT ── */}
            {activeSection === 'about' && (
              <Section title={t('s_about_title')} subtitle={t('s_about_sub')}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                  {[
                    { label: 'Version', value: '1.0.0 — MVP Soutenance' },
                    { label: 'Stack Frontend', value: 'React 18 + Vite + CSS Variables' },
                    { label: 'Stack Backend', value: 'Node.js + Express + JWT' },
                    { label: 'Moteur IA', value: 'Google Gemini 2.5 Flash' },
                    { label: 'Algorithme pédagogique', value: 'SM-2 (Spaced Repetition)' },
                    { label: 'Icônes', value: 'Lucide React' },
                    { label: 'Visualisation', value: 'React Flow + Dagre' },
                  ].map(row => (
                    <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--space-3) var(--space-4)', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)' }}>
                      <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)', fontWeight: 500 }}>{row.label}</span>
                      <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-primary)', fontWeight: 600 }}>{row.value}</span>
                    </div>
                  ))}
                </div>

                <div style={{ marginTop: 'var(--space-6)', padding: 'var(--space-4)', background: 'var(--accent-soft)', border: '1px solid var(--border-accent)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                  <p style={{ margin: 0, fontSize: 'var(--text-sm)', color: 'var(--accent)', fontWeight: 600 }}>EduPath — Plateforme académique intelligente</p>
                  <p style={{ margin: '4px 0 0 0', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Développé pour les écoles d'ingénieurs du Maroc · EMSI & ENSA</p>
                </div>
              </Section>
            )}
          </div>
        </div>
      </div>

      <style>{`.spin { animation: stt-spin 0.8s linear infinite; } @keyframes stt-spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
    </SidebarLayout>
  );
};

export default Settings;
