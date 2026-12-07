import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  CalendarDays,
  Check,
  Cloud,
  Code2,
  Copy,
  Cpu,
  Download,
  Edit3,
  Eye,
  EyeOff,
  FileSpreadsheet,
  HelpCircle,
  ImagePlus,
  Lock,
  LogOut,
  Maximize2,
  Menu,
  Mic,
  Minimize2,
  Plus,
  Radio,
  RefreshCw,
  RotateCcw,
  Shield,
  Sparkles,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { CloudBackdrop } from './event-motion';
import {
  APPS_SCRIPT_CODE,
  clearDoneQaKeys,
  deleteLocalQaSubmission,
  deleteSheetQuestionRow,
  fetchSheetQuestionCount,
  getQaItemKey,
  getQaWebhookUrl,
  loadDoneQaKeys,
  loadLocalQaSubmissions,
  QA_SHEET_URL,
  saveQaWebhookUrl,
  subscribeQaUpdates,
  toggleQaDone,
} from './qaSheet';
import {
  compressImageFile,
  exportSiteContentJson,
  generateItemId,
  getPublishedItems,
  loadSiteContent,
  normalizeSiteContent,
  resetSiteContent,
  saveSiteContent,
  SECTION_KEYS,
  SECTION_META,
  subscribeSiteContent,
} from './contentStore';
import {
  getAdminSession,
  getLockoutState,
  hasCustomCredentials,
  loginAdmin,
  logoutAdmin,
  refreshAdminSession,
  resetCustomCredentials,
  updateAdminCredentials,
} from './adminAuth';
import './admin.css';

const asset = (name) => '/assets/' + name;
const ease = [0.22, 1, 0.36, 1];

const SECTION_ICONS = {
  tracks: Sparkles,
  schedule: CalendarDays,
  speakers: Mic,
  sponsors: Cloud,
  community: Users,
};

const TRACK_ICON_OPTIONS = [
  { key: 'behind', label: 'Cloud / Behind AWS', Icon: Cloud },
  { key: 'devsecops', label: 'Shield / Security', Icon: Shield },
  { key: 'quantum', label: 'CPU / Quantum', Icon: Cpu },
  { key: 'agents', label: 'Sparkles / AI Agents', Icon: Sparkles },
  { key: 'robotics', label: 'Code / Robotics', Icon: Code2 },
  { key: 'twinmaker', label: 'Radio / IoT TwinMaker', Icon: Radio },
];

const getTrackIconMeta = (key) => TRACK_ICON_OPTIONS.find((opt) => opt.key === key) || TRACK_ICON_OPTIONS[0];

const SCHEDULE_PARTS = [
  { key: 'morning', label: 'Morning Part', short: 'Morning', abbr: 'AM' },
  { key: 'afternoon', label: 'Afternoon Part', short: 'Afternoon', abbr: 'PM' },
];

const getSchedulePart = (part) =>
  part === 'afternoon' || part === 'evening' ? SCHEDULE_PARTS[1] : SCHEDULE_PARTS[0];

const EMPTY_FORMS = {
  tracks: {
    icon: 'behind',
    eyebrow: '',
    title: '',
    description: '',
    topicsText: '',
    published: true,
  },
  schedule: {
    part: 'morning',
    start: '',
    end: '',
    title: '',
    description: '',
    published: true,
  },
  speakers: {
    name: '',
    role: '',
    company: '',
    topic: '',
    track: '',
    bio: '',
    avatarUrl: '',
    linkedinUrl: '',
    published: true,
  },
  sponsors: {
    name: '',
    tier: 'Gold Sponsor',
    description: '',
    logoUrl: '',
    websiteUrl: '',
    published: true,
  },
  community: {
    name: '',
    type: 'AWS User Group',
    city: 'Ahmedabad',
    logoUrl: '',
    websiteUrl: '',
    published: true,
  },
};

function AdminHeader({ session, onLogout, onExport, enabled }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuBtnRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  return (
    <header className="site-header admin-header">
      <div className="site-wrap nav-inner flex items-center justify-between">
        <a className="brand flex items-center" href="/" aria-label="Return to AWS Student Community Day site" onClick={() => setMenuOpen(false)}>
          <img className="university-logo" src={asset('silver-oak-logo.png')} alt="Silver Oak University" />
          <span className="brand-divider" />
          <img
            className="builder-logo"
            src={asset('aws-builder-logo-2026.png')}
            alt="AWS Student Builder Group at Silver Oak University"
          />
        </a>

        <div className="admin-header-actions">
          <span className="community-status admin-badge">
            <span aria-hidden="true" /> {session ? `Signed in · ${session.username}` : 'Admin Console'}
          </span>
          <a className="cta secondary small" href="/">
            <ArrowLeft size={15} /> Live Site
          </a>
          {session && (
            <>
              <button type="button" className="cta secondary small" onClick={onExport}>
                <Download size={15} /> Export JSON
              </button>
              <button type="button" className="cta small" onClick={onLogout}>
                <LogOut size={15} /> Sign out
              </button>
            </>
          )}
        </div>

        <button
          type="button"
          ref={menuBtnRef}
          className="scene-button admin-menu-btn"
          aria-label={menuOpen ? 'Close admin menu' : 'Open admin menu'}
          aria-expanded={menuOpen}
          aria-controls="admin-mobile-menu"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X size={19} /> : <Menu size={19} />}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {menuOpen && (
          <motion.nav
            id="admin-mobile-menu"
            className="admin-mobile-drawer"
            aria-label="Admin mobile menu"
            initial={enabled ? { opacity: 0, y: -10 } : false}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: enabled ? 0.18 : 0 }}
          >
            <span className="community-status admin-badge">
              <span aria-hidden="true" /> {session ? `Signed in · ${session.username}` : 'Admin Console'}
            </span>
            <a className="admin-drawer-item" href="/" onClick={() => setMenuOpen(false)}>
              <span>Live Site</span>
              <ArrowLeft size={16} />
            </a>
            {session && (
              <>
                <button
                  type="button"
                  className="admin-drawer-item"
                  onClick={() => {
                    setMenuOpen(false);
                    onExport();
                  }}
                >
                  <span>Export JSON</span>
                  <Download size={16} />
                </button>
                <button
                  type="button"
                  className="cta small admin-drawer-signout"
                  onClick={() => {
                    setMenuOpen(false);
                    onLogout();
                  }}
                >
                  <LogOut size={15} /> Sign out
                </button>
              </>
            )}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

function AdminFooterBar({ label }) {
  return (
    <section className="countdown admin-footer-bar" aria-label="Event admin footer">
      <div className="site-wrap admin-footer-bar-inner">
        <div className="countdown-label">
          <div>
            <strong>AWS Student Community Day</strong>
            <span>Ahmedabad 2026 · 12 December · Silver Oak University</span>
          </div>
        </div>
        <div className="countdown-actions">
          <span className="countdown-unit">{label}</span>
          <a href="/" className="countdown-venue">
            Back to Public Site <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
    </section>
  );
}

function AdminLogin({ enabled, onSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [lockSeconds, setLockSeconds] = useState(() => getLockoutState().remainingSeconds);

  useEffect(() => {
    if (lockSeconds <= 0) return;
    const timer = window.setInterval(() => {
      const next = getLockoutState().remainingSeconds;
      setLockSeconds(next);
      if (next <= 0) setError('');
    }, 1000);
    return () => window.clearInterval(timer);
  }, [lockSeconds]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;
    setError('');
    setSubmitting(true);
    try {
      const result = await loginAdmin(username, password);
      if (result.ok) {
        onSuccess(result.session);
      } else {
        setError(result.error || 'Authentication failed.');
        if (result.lockedSeconds) setLockSeconds(result.lockedSeconds);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <main className="hero admin-login-hero">
        <div className="hero-gridlight" aria-hidden="true" />
        <div className="hero-sunlight" aria-hidden="true" />
        <CloudBackdrop enabled={enabled} />
        <div className="hero-sky" aria-hidden="true">
          <span className="sky-wisp sky-wisp-left" />
          <span className="sky-wisp sky-wisp-right" />
          <span className="sky-bird sky-bird-one" />
          <span className="sky-bird sky-bird-two" />
          <span className="sky-bird sky-bird-three" />
        </div>
        <div className="hero-kite kite-one" aria-hidden="true" />
        <div className="hero-kite kite-two" aria-hidden="true" />

        <div className="admin-login-container">
          <p className="eyebrow event-date admin-login-eyebrow">
            <span /> AWS STUDENT COMMUNITY DAY · 2026
          </p>

          <motion.section
            className="admin-login-card"
            aria-labelledby="admin-login-title"
            initial={enabled ? { y: 12 } : false}
            animate={{ y: 0 }}
            transition={{ duration: enabled ? 0.35 : 0, ease }}
          >
            <div className="admin-login-accent" aria-hidden="true" />

            <div className="admin-login-head">
              <div className="admin-login-brand-row">
                <span className="admin-login-lock-badge" aria-hidden="true">
                  <Lock size={20} />
                </span>
                <div>
                  <p className="eyebrow section-label">
                    <span />
                    PROTECTED ORGANIZER ACCESS
                  </p>
                  <h1 id="admin-login-title">
                    Admin <em>sign in.</em>
                  </h1>
                </div>
              </div>
              <p className="admin-login-subtitle">
                Sign in to manage Speakers, Sponsors, Community Partners, and attendee Questions.
              </p>
            </div>

            <form className="admin-form" onSubmit={handleSubmit} noValidate>
              <div className="admin-field">
                <label htmlFor="admin-username">Username</label>
                <input
                  id="admin-username"
                  className="admin-input"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter admin username"
                  autoComplete="username"
                  autoFocus
                  disabled={submitting || lockSeconds > 0}
                  required
                />
              </div>

              <div className="admin-field">
                <label htmlFor="admin-password">Password</label>
                <div className="admin-password-wrap">
                  <input
                    id="admin-password"
                    className="admin-input"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter admin password"
                    autoComplete="current-password"
                    disabled={submitting || lockSeconds > 0}
                    required
                  />
                  <button
                    type="button"
                    className="admin-eye-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              {(error || lockSeconds > 0) && (
                <p className="admin-alert is-error" role="alert">
                  <Lock size={15} aria-hidden="true" />
                  <span>{lockSeconds > 0 ? `Too many attempts. Locked for ${lockSeconds}s.` : error}</span>
                </p>
              )}

              <button type="submit" className="cta admin-submit" disabled={submitting || lockSeconds > 0}>
                <Shield size={17} />
                {submitting ? 'Verifying...' : 'Unlock Admin Panel'}
              </button>
            </form>

            <div className="admin-login-foot">
              <a href="/">
                <ArrowLeft size={14} /> Return to main website
              </a>
              <span className="admin-login-secure-tag">SHA-256 Protected</span>
            </div>
          </motion.section>
        </div>
      </main>
      <AdminFooterBar label="Organizer Portal" />
    </>
  );
}

function ImageField({ label, value, onChange, hint }) {
  const [busy, setBusy] = useState(false);
  const [imgError, setImgError] = useState('');
  const safeValue = typeof value === 'string' ? value : '';

  async function handleFile(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setImgError('');
    setBusy(true);
    try {
      const dataUrl = await compressImageFile(file);
      onChange(dataUrl);
    } catch (err) {
      setImgError(err?.message || 'Could not process image.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-field">
      <label>{label}</label>
      <div className="admin-image-row">
        <div className="admin-image-preview">
          {safeValue ? <img src={safeValue} alt="Preview" /> : <ImagePlus size={22} aria-hidden="true" />}
        </div>
        <div className="admin-image-controls">
          <input
            className="admin-input"
            type="url"
            value={safeValue.startsWith('data:') ? '' : safeValue}
            onChange={(e) => {
              setImgError('');
              onChange(e.target.value);
            }}
            placeholder={safeValue.startsWith('data:') ? 'Uploaded image active (or paste URL to replace)' : 'https://... or upload an image'}
          />
          <div className="admin-image-buttons">
            <label className="cta secondary small admin-upload-label">
              <Upload size={14} />
              {busy ? 'Processing...' : 'Upload Image'}
              <input type="file" accept="image/*" onChange={handleFile} disabled={busy} />
            </label>
            {safeValue && (
              <button
                type="button"
                className="cta secondary small"
                onClick={() => {
                  setImgError('');
                  onChange('');
                }}
              >
                <X size={14} /> Remove
              </button>
            )}
          </div>
          {hint && <span className="admin-hint">{hint}</span>}
          {imgError && <span className="admin-field-error">{imgError}</span>}
        </div>
      </div>
    </div>
  );
}

function SectionManager({ sectionKey, sectionData, onUpdateSection, showToast }) {
  const meta = SECTION_META[sectionKey];
  const Icon = SECTION_ICONS[sectionKey];
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(() => ({ ...EMPTY_FORMS[sectionKey] }));
  const [formError, setFormError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [partFilter, setPartFilter] = useState('all');

  useEffect(() => {
    setEditingId(null);
    setForm({ ...EMPTY_FORMS[sectionKey] });
    setFormError('');
    setConfirmDeleteId(null);
    setPartFilter('all');
  }, [sectionKey]);

  const items = sectionData.items || [];
  const publishedCount = items.filter((item) => item.published !== false).length;
  const isLiveRevealed = sectionData.revealed && publishedCount > 0;
  const visibleItems =
    sectionKey === 'schedule' && partFilter !== 'all'
      ? items.filter((item) => getSchedulePart(item.part).key === partFilter)
      : items;

  function setField(field, val) {
    setFormError('');
    setForm((prev) => ({ ...prev, [field]: val }));
  }

  function handleToggleReveal() {
    const nextRevealed = !sectionData.revealed;
    onUpdateSection(sectionKey, {
      ...sectionData,
      revealed: nextRevealed,
    });
    showToast(
      nextRevealed
        ? `${meta.label} set to Revealed mode.`
        : `${meta.label} switched back to "Revealing soon".`
    );
  }

  function handleSubmit(event) {
    event.preventDefault();
    setFormError('');

    if (sectionKey === 'tracks') {
      if (!form.title.trim()) {
        setFormError('Please enter the track title.');
        return;
      }
    } else if (sectionKey === 'schedule') {
      if (!form.title.trim()) {
        setFormError('Please enter the session title.');
        return;
      }
      if (!form.start.trim() || !form.end.trim()) {
        setFormError('Please enter both start and end times (e.g., 09:30 AM).');
        return;
      }
    } else if (!form.name.trim()) {
      setFormError(`Please enter the ${meta.singular.toLowerCase()} name.`);
      return;
    }

    let cleaned = Object.fromEntries(
      Object.entries(form).map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v])
    );

    if (sectionKey === 'tracks') {
      const topics = String(cleaned.topicsText || '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      const { topicsText: _unused, ...rest } = cleaned;
      cleaned = { ...rest, topics };
    }

    if (editingId) {
      const nextItems = items.map((item) => (item.id === editingId ? { ...cleaned, id: editingId } : item));
      onUpdateSection(sectionKey, { ...sectionData, items: nextItems });
      setEditingId(null);
      setForm({ ...EMPTY_FORMS[sectionKey] });
      showToast(`${meta.singular} updated.`);
    } else {
      const newItem = { ...cleaned, id: generateItemId(sectionKey) };
      onUpdateSection(sectionKey, { ...sectionData, items: [...items, newItem] });
      setForm({ ...EMPTY_FORMS[sectionKey] });
      showToast(`${meta.singular} added.`);
    }
  }

  function startEdit(item) {
    setEditingId(item.id);
    if (sectionKey === 'tracks') {
      const topicsText = Array.isArray(item.topics) ? item.topics.join(', ') : String(item.topics || '');
      setForm({ ...EMPTY_FORMS.tracks, ...item, topicsText });
    } else {
      setForm({ ...EMPTY_FORMS[sectionKey], ...item });
    }
    setFormError('');
    setConfirmDeleteId(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setForm({ ...EMPTY_FORMS[sectionKey] });
    setFormError('');
  }

  function toggleItemPublished(id) {
    const nextItems = items.map((item) =>
      item.id === id ? { ...item, published: item.published === false } : item
    );
    onUpdateSection(sectionKey, { ...sectionData, items: nextItems });
    showToast('Visibility updated.');
  }

  function moveItem(visibleIndex, direction) {
    const targetVisibleIndex = visibleIndex + direction;
    if (targetVisibleIndex < 0 || targetVisibleIndex >= visibleItems.length) return;
    const fromId = visibleItems[visibleIndex]?.id;
    const toId = visibleItems[targetVisibleIndex]?.id;
    const fullFrom = items.findIndex((item) => item.id === fromId);
    const fullTo = items.findIndex((item) => item.id === toId);
    if (fullFrom < 0 || fullTo < 0) return;
    const copy = [...items];
    const [moved] = copy.splice(fullFrom, 1);
    copy.splice(fullTo, 0, moved);
    onUpdateSection(sectionKey, { ...sectionData, items: copy });
  }

  function deleteItem(id) {
    const nextItems = items.filter((item) => item.id !== id);
    onUpdateSection(sectionKey, { ...sectionData, items: nextItems });
    if (editingId === id) cancelEdit();
    setConfirmDeleteId(null);
    showToast(`${meta.singular} removed.`);
  }

  return (
    <div className="admin-section-workspace">
      <div className="admin-reveal-banner">
        <div className="admin-reveal-info">
          <span className="community-icon" aria-hidden="true">
            <Icon size={21} />
          </span>
          <div>
            <div className="admin-reveal-title-row">
              <h3>{meta.label}</h3>
              <span className={'community-status ' + (isLiveRevealed ? 'is-live' : '')}>
                <span aria-hidden="true" />
                {isLiveRevealed ? `Live (${publishedCount} shown)` : 'Revealing soon'}
              </span>
            </div>
            <p>{meta.description}</p>
            {sectionData.revealed && publishedCount === 0 && (
              <p className="admin-warning-note">
                Reveal mode is ON, but no published entries exist yet — the main page still shows &ldquo;Revealing soon&rdquo; until you add at least one published entry.
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={sectionData.revealed}
          className={'admin-switch ' + (sectionData.revealed ? 'is-on' : '')}
          onClick={handleToggleReveal}
        >
          <span className="admin-switch-track">
            <span className="admin-switch-thumb" />
          </span>
          <span>{sectionData.revealed ? 'Revealed on Site' : 'Keep "Revealing soon"'}</span>
        </button>
      </div>

      <div className="admin-split-grid">
        <form className="admin-panel-card admin-editor-form" onSubmit={handleSubmit}>
          <div className="admin-card-head">
            <h4>{editingId ? `Edit ${meta.singular}` : `Add ${meta.singular}`}</h4>
            {editingId && (
              <button type="button" className="admin-text-btn" onClick={cancelEdit}>
                Cancel edit
              </button>
            )}
          </div>

          {sectionKey === 'tracks' && (
            <>
              <div className="admin-field-row">
                <div className="admin-field">
                  <label htmlFor="trk-title">Track Title *</label>
                  <input
                    id="trk-title"
                    className="admin-input"
                    type="text"
                    value={form.title}
                    onChange={(e) => setField('title', e.target.value)}
                    placeholder="e.g., Behind AWS Scenes"
                    required
                  />
                </div>
                <div className="admin-field">
                  <label htmlFor="trk-icon">Track Icon Theme</label>
                  <select
                    id="trk-icon"
                    className="admin-input"
                    value={getTrackIconMeta(form.icon).key}
                    onChange={(e) => setField('icon', e.target.value)}
                  >
                    {TRACK_ICON_OPTIONS.map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="admin-field">
                <label htmlFor="trk-eyebrow">Eyebrow / Subtitle</label>
                <input
                  id="trk-eyebrow"
                  className="admin-input"
                  type="text"
                  value={form.eyebrow}
                  onChange={(e) => setField('eyebrow', e.target.value)}
                  placeholder="e.g., LOOK BEYOND THE CONSOLE"
                />
              </div>
              <div className="admin-field">
                <label htmlFor="trk-desc">Description</label>
                <textarea
                  id="trk-desc"
                  className="admin-input admin-textarea"
                  rows={3}
                  value={form.description}
                  onChange={(e) => setField('description', e.target.value)}
                  placeholder="Take a closer look at the ideas behind..."
                />
              </div>
              <div className="admin-field">
                <label htmlFor="trk-topics">Focus Areas / Topics (comma-separated)</label>
                <input
                  id="trk-topics"
                  className="admin-input"
                  type="text"
                  value={form.topicsText}
                  onChange={(e) => setField('topicsText', e.target.value)}
                  placeholder="e.g., Cloud foundations, AWS architecture, Infrastructure"
                />
              </div>
            </>
          )}

          {sectionKey === 'schedule' && (
            <>
              <div className="admin-field">
                <label htmlFor="sch-part">Schedule Part *</label>
                <div className="admin-part-toggle" id="sch-part" role="radiogroup" aria-label="Schedule part">
                  {SCHEDULE_PARTS.map(({ key, label }) => (
                    <button
                      key={key}
                      type="button"
                      role="radio"
                      aria-checked={getSchedulePart(form.part).key === key}
                      className={'admin-part-btn' + (getSchedulePart(form.part).key === key ? ' is-active' : '')}
                      onClick={() => setField('part', key)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="admin-field">
                <label htmlFor="sch-title">Session Title *</label>
                <input
                  id="sch-title"
                  className="admin-input"
                  type="text"
                  value={form.title}
                  onChange={(e) => setField('title', e.target.value)}
                  placeholder="e.g., Registration / Breakfast"
                  required
                />
              </div>
              <div className="admin-field-row">
                <div className="admin-field">
                  <label htmlFor="sch-start">Start Time *</label>
                  <input
                    id="sch-start"
                    className="admin-input"
                    type="text"
                    value={form.start}
                    onChange={(e) => setField('start', e.target.value)}
                    placeholder="e.g., 08:00 AM"
                    required
                  />
                </div>
                <div className="admin-field">
                  <label htmlFor="sch-end">End Time *</label>
                  <input
                    id="sch-end"
                    className="admin-input"
                    type="text"
                    value={form.end}
                    onChange={(e) => setField('end', e.target.value)}
                    placeholder="e.g., 09:00 AM"
                    required
                  />
                </div>
              </div>
              <div className="admin-field">
                <label htmlFor="sch-desc">Description</label>
                <textarea
                  id="sch-desc"
                  className="admin-input admin-textarea"
                  rows={3}
                  value={form.description}
                  onChange={(e) => setField('description', e.target.value)}
                  placeholder="Brief note about what happens during this slot..."
                />
              </div>
            </>
          )}

          {sectionKey === 'speakers' && (
            <>
              <div className="admin-field">
                <label htmlFor="sp-name">Full Name *</label>
                <input
                  id="sp-name"
                  className="admin-input"
                  type="text"
                  value={form.name}
                  onChange={(e) => setField('name', e.target.value)}
                  placeholder="e.g., Ananya Patel"
                  required
                />
              </div>
              <div className="admin-field-row">
                <div className="admin-field">
                  <label htmlFor="sp-role">Role / Title</label>
                  <input
                    id="sp-role"
                    className="admin-input"
                    type="text"
                    value={form.role}
                    onChange={(e) => setField('role', e.target.value)}
                    placeholder="e.g., AWS Community Hero"
                  />
                </div>
                <div className="admin-field">
                  <label htmlFor="sp-company">Organization</label>
                  <input
                    id="sp-company"
                    className="admin-input"
                    type="text"
                    value={form.company}
                    onChange={(e) => setField('company', e.target.value)}
                    placeholder="e.g., CloudScale Labs"
                  />
                </div>
              </div>
              <div className="admin-field-row">
                <div className="admin-field">
                  <label htmlFor="sp-topic">Talk Title</label>
                  <input
                    id="sp-topic"
                    className="admin-input"
                    type="text"
                    value={form.topic}
                    onChange={(e) => setField('topic', e.target.value)}
                    placeholder="e.g., Building Production AI Agents"
                  />
                </div>
                <div className="admin-field">
                  <label htmlFor="sp-track">Track / Tag</label>
                  <input
                    id="sp-track"
                    className="admin-input"
                    type="text"
                    value={form.track}
                    onChange={(e) => setField('track', e.target.value)}
                    placeholder="e.g., Keynote, AI Agents, DevSecOps"
                  />
                </div>
              </div>
              <div className="admin-field">
                <label htmlFor="sp-bio">Short Bio</label>
                <textarea
                  id="sp-bio"
                  className="admin-input admin-textarea"
                  rows={3}
                  value={form.bio}
                  onChange={(e) => setField('bio', e.target.value)}
                  placeholder="One or two sentences about the speaker..."
                />
              </div>
              <ImageField
                label="Speaker Photo"
                value={form.avatarUrl}
                onChange={(val) => setField('avatarUrl', val)}
                hint="Square headshot works best (auto-compressed when uploaded)."
              />
              <div className="admin-field">
                <label htmlFor="sp-link">Profile / LinkedIn URL</label>
                <input
                  id="sp-link"
                  className="admin-input"
                  type="url"
                  value={form.linkedinUrl}
                  onChange={(e) => setField('linkedinUrl', e.target.value)}
                  placeholder="https://linkedin.com/in/..."
                />
              </div>
            </>
          )}

          {sectionKey === 'sponsors' && (
            <>
              <div className="admin-field">
                <label htmlFor="spon-name">Sponsor Name *</label>
                <input
                  id="spon-name"
                  className="admin-input"
                  type="text"
                  value={form.name}
                  onChange={(e) => setField('name', e.target.value)}
                  placeholder="e.g., Amazon Web Services"
                  required
                />
              </div>
              <div className="admin-field">
                <label htmlFor="spon-tier">Sponsorship Tier</label>
                <select
                  id="spon-tier"
                  className="admin-input"
                  value={form.tier}
                  onChange={(e) => setField('tier', e.target.value)}
                >
                  <option value="Title Sponsor">Title Sponsor</option>
                  <option value="Platinum Sponsor">Platinum Sponsor</option>
                  <option value="Gold Sponsor">Gold Sponsor</option>
                  <option value="Silver Sponsor">Silver Sponsor</option>
                  <option value="In-Kind Partner">In-Kind Partner</option>
                  <option value="Community Supporter">Community Supporter</option>
                </select>
              </div>
              <div className="admin-field">
                <label htmlFor="spon-desc">Short Description</label>
                <textarea
                  id="spon-desc"
                  className="admin-input admin-textarea"
                  rows={2}
                  value={form.description}
                  onChange={(e) => setField('description', e.target.value)}
                  placeholder="Supporting student cloud builders across Gujarat..."
                />
              </div>
              <ImageField
                label="Sponsor Logo"
                value={form.logoUrl}
                onChange={(val) => setField('logoUrl', val)}
                hint="PNG or SVG with transparent background recommended."
              />
              <div className="admin-field">
                <label htmlFor="spon-url">Website URL</label>
                <input
                  id="spon-url"
                  className="admin-input"
                  type="url"
                  value={form.websiteUrl}
                  onChange={(e) => setField('websiteUrl', e.target.value)}
                  placeholder="https://..."
                />
              </div>
            </>
          )}

          {sectionKey === 'community' && (
            <>
              <div className="admin-field">
                <label htmlFor="comm-name">Partner Name *</label>
                <input
                  id="comm-name"
                  className="admin-input"
                  type="text"
                  value={form.name}
                  onChange={(e) => setField('name', e.target.value)}
                  placeholder="e.g., AWS User Group Ahmedabad"
                  required
                />
              </div>
              <div className="admin-field-row">
                <div className="admin-field">
                  <label htmlFor="comm-type">Community Type</label>
                  <input
                    id="comm-type"
                    className="admin-input"
                    type="text"
                    value={form.type}
                    onChange={(e) => setField('type', e.target.value)}
                    placeholder="e.g., AWS User Group / Student Club"
                  />
                </div>
                <div className="admin-field">
                  <label htmlFor="comm-city">City / Campus</label>
                  <input
                    id="comm-city"
                    className="admin-input"
                    type="text"
                    value={form.city}
                    onChange={(e) => setField('city', e.target.value)}
                    placeholder="e.g., Ahmedabad"
                  />
                </div>
              </div>
              <ImageField
                label="Partner Logo"
                value={form.logoUrl}
                onChange={(val) => setField('logoUrl', val)}
                hint="Optional logo image."
              />
              <div className="admin-field">
                <label htmlFor="comm-url">Community Link</label>
                <input
                  id="comm-url"
                  className="admin-input"
                  type="url"
                  value={form.websiteUrl}
                  onChange={(e) => setField('websiteUrl', e.target.value)}
                  placeholder="https://..."
                />
              </div>
            </>
          )}

          <label className="admin-checkbox">
            <input
              type="checkbox"
              checked={form.published !== false}
              onChange={(e) => setField('published', e.target.checked)}
            />
            <span>Publish this entry when section is revealed</span>
          </label>

          {formError && (
            <p className="admin-alert is-error" role="alert">
              <span>{formError}</span>
            </p>
          )}

          <div className="admin-form-actions">
            <button type="submit" className="cta">
              {editingId ? <Check size={16} /> : <Plus size={16} />}
              {editingId ? `Save ${meta.singular}` : `Add ${meta.singular}`}
            </button>
            {editingId && (
              <button type="button" className="cta secondary" onClick={cancelEdit}>
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="admin-panel-card admin-items-list-card">
          <div className="admin-card-head">
            <h4>
              {meta.label} ({visibleItems.length})
            </h4>
            <div className="admin-card-head-tools">
              {sectionKey === 'schedule' && (
                <div className="admin-filter-pills" role="group" aria-label="Filter sessions by part">
                  {[
                    ['all', `All (${items.length})`],
                    ...SCHEDULE_PARTS.map(({ key, short }) => [
                      key,
                      `${short} (${items.filter((i) => getSchedulePart(i.part).key === key).length})`,
                    ]),
                  ].map(([key, text]) => (
                    <button
                      key={key}
                      type="button"
                      className={'admin-filter-pill' + (partFilter === key ? ' is-active' : '')}
                      onClick={() => setPartFilter(key)}
                    >
                      {text}
                    </button>
                  ))}
                </div>
              )}
              <span className="admin-muted-meta">{publishedCount} published</span>
            </div>
          </div>

          {visibleItems.length === 0 ? (
            <div className="admin-empty-state">
              <Icon size={28} aria-hidden="true" />
              <p>No {meta.label.toLowerCase()} added yet.</p>
              <span>Use the form on the left to add your first entry. Prepare drafts safely before flipping Reveal ON.</span>
            </div>
          ) : (
            <ul className="admin-item-list">
              {visibleItems.map((item, idx) => {
                const title = sectionKey === 'tracks' || sectionKey === 'schedule' ? item.title : item.name;
                const partMeta = getSchedulePart(item.part);
                const TrackRowIcon = getTrackIconMeta(item.icon).Icon;
                const subtitle =
                  sectionKey === 'tracks'
                    ? [
                        item.eyebrow,
                        Array.isArray(item.topics) ? item.topics.join(', ') : '',
                        item.description,
                      ]
                        .filter(Boolean)
                        .join(' · ')
                    : sectionKey === 'schedule'
                      ? [[item.start, item.end].filter(Boolean).join(' – '), item.description].filter(Boolean).join(' · ')
                      : sectionKey === 'speakers'
                        ? [item.role, item.company, item.topic].filter(Boolean).join(' · ')
                        : sectionKey === 'sponsors'
                          ? [item.tier, item.description].filter(Boolean).join(' · ')
                          : [item.type, item.city].filter(Boolean).join(' · ');
                const thumb = item.avatarUrl || item.logoUrl;
                const isPublished = item.published !== false;

                return (
                  <li key={item.id} className={'admin-item-row' + (isPublished ? '' : ' is-draft')}>
                    <div className="admin-item-thumb" aria-hidden="true">
                      {thumb ? (
                        <img src={thumb} alt="" />
                      ) : sectionKey === 'tracks' ? (
                        <TrackRowIcon size={18} />
                      ) : sectionKey === 'schedule' ? (
                        <span>{partMeta.abbr}</span>
                      ) : (
                        <span>{(title || '?').slice(0, 2).toUpperCase()}</span>
                      )}
                    </div>
                    <div className="admin-item-body">
                      <div className="admin-item-title-line">
                        <strong>{title}</strong>
                        {sectionKey === 'schedule' && (
                          <span className={'admin-pill is-' + partMeta.key}>
                            {partMeta.short}
                          </span>
                        )}
                        <span className={'admin-pill ' + (isPublished ? 'is-published' : 'is-draft')}>
                          {isPublished ? 'Published' : 'Draft'}
                        </span>
                      </div>
                      {subtitle && <p>{subtitle}</p>}
                    </div>
                    <div className="admin-item-actions">
                      <button
                        type="button"
                        className="admin-icon-btn"
                        aria-label="Move up"
                        title="Move up"
                        disabled={idx === 0}
                        onClick={() => moveItem(idx, -1)}
                      >
                        <ArrowUp size={15} />
                      </button>
                      <button
                        type="button"
                        className="admin-icon-btn"
                        aria-label="Move down"
                        title="Move down"
                        disabled={idx === visibleItems.length - 1}
                        onClick={() => moveItem(idx, 1)}
                      >
                        <ArrowDown size={15} />
                      </button>
                      <button
                        type="button"
                        className="admin-icon-btn"
                        aria-label={isPublished ? 'Hide entry (draft)' : 'Publish entry'}
                        title={isPublished ? 'Hide entry (draft)' : 'Publish entry'}
                        onClick={() => toggleItemPublished(item.id)}
                      >
                        {isPublished ? <Eye size={15} /> : <EyeOff size={15} />}
                      </button>
                      <button
                        type="button"
                        className="admin-icon-btn"
                        aria-label={`Edit ${title}`}
                        title="Edit"
                        onClick={() => startEdit(item)}
                      >
                        <Edit3 size={15} />
                      </button>
                      {confirmDeleteId === item.id ? (
                        <button
                          type="button"
                          className="admin-confirm-del"
                          onClick={() => deleteItem(item.id)}
                        >
                          Confirm
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="admin-icon-btn is-danger"
                          aria-label={`Delete ${title}`}
                          title="Delete"
                          onClick={() => setConfirmDeleteId(item.id)}
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function SecurityAndPublishTab({ content, session, onReplaceContent, onSessionUpdate, showToast }) {
  const fileInputRef = useRef(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newUsername, setNewUsername] = useState(session.username || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [credStatus, setCredStatus] = useState({ type: '', text: '' });
  const [customCredsActive, setCustomCredsActive] = useState(() => hasCustomCredentials());

  async function handleImport(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const normalized = normalizeSiteContent(parsed);
      onReplaceContent(normalized);
      showToast('Imported site-content.json successfully.');
    } catch {
      showToast('Invalid JSON file. Could not import.');
    }
  }

  function handleResetContent() {
    const fresh = resetSiteContent();
    onReplaceContent(fresh, true);
    setConfirmReset(false);
    showToast('Content reset to published defaults.');
  }

  async function handleCredentialChange(event) {
    event.preventDefault();
    setCredStatus({ type: '', text: '' });
    if (newPassword !== confirmPassword) {
      setCredStatus({ type: 'error', text: 'New password and confirmation do not match.' });
      return;
    }
    const result = await updateAdminCredentials({
      currentPassword,
      newUsername,
      newPassword,
    });
    if (!result.ok) {
      setCredStatus({ type: 'error', text: result.error });
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setCustomCredsActive(true);
    onSessionUpdate(result.session);
    setCredStatus({ type: 'success', text: 'Admin credentials updated for this browser.' });
    showToast('Admin credentials updated.');
  }

  function handleRestoreDefaultCreds() {
    resetCustomCredentials();
    setCustomCredsActive(false);
    setCredStatus({ type: 'success', text: 'Default credentials restored.' });
    showToast('Default credentials restored.');
  }

  return (
    <div className="admin-split-grid">
      <div className="admin-panel-card">
        <div className="admin-card-head">
          <h4>Publish &amp; Backup Data</h4>
        </div>
        <p className="admin-card-copy">
          Changes made in this dashboard save immediately in this browser&rsquo;s <code>localStorage</code> and sync live to open tabs. To publish your updates for all public visitors on static hosting, export <code>site-content.json</code> and commit it to <code>src/site-content.json</code>.
        </p>

        <div className="admin-stack-actions">
          <button
            type="button"
            className="cta"
            onClick={() => {
              exportSiteContentJson(content);
              showToast('Downloaded site-content.json');
            }}
          >
            <Download size={16} /> Export site-content.json
          </button>

          <button type="button" className="cta secondary" onClick={() => fileInputRef.current?.click()}>
            <Upload size={16} /> Import JSON Backup
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImport}
            className="sr-only"
          />

          {confirmReset ? (
            <div className="admin-inline-confirm">
              <span>Reset all 3 revealing sections back to repository defaults?</span>
              <button type="button" className="cta small" onClick={handleResetContent}>
                Yes, reset
              </button>
              <button type="button" className="cta secondary small" onClick={() => setConfirmReset(false)}>
                Cancel
              </button>
            </div>
          ) : (
            <button type="button" className="cta secondary" onClick={() => setConfirmReset(true)}>
              <RotateCcw size={16} /> Reset Browser Changes
            </button>
          )}
        </div>

        {content.updatedAt && (
          <p className="admin-muted-meta" style={{ marginTop: 16 }}>
            Last saved: {new Date(content.updatedAt).toLocaleString()}
          </p>
        )}
      </div>

      <form className="admin-panel-card admin-editor-form" onSubmit={handleCredentialChange}>
        <div className="admin-card-head">
          <h4>Admin Credentials</h4>
          <span className="admin-pill is-published">{session.username}</span>
        </div>
        <p className="admin-card-copy">
          Update the admin username and password stored as a salted SHA-256 digest in this browser.
        </p>

        <div className="admin-field">
          <label htmlFor="sec-current">Current Password *</label>
          <input
            id="sec-current"
            className="admin-input"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </div>

        <div className="admin-field">
          <label htmlFor="sec-user">Username</label>
          <input
            id="sec-user"
            className="admin-input"
            type="text"
            value={newUsername}
            onChange={(e) => setNewUsername(e.target.value)}
            autoComplete="username"
            required
          />
        </div>

        <div className="admin-field-row">
          <div className="admin-field">
            <label htmlFor="sec-new">New Password (min 8 chars) *</label>
            <input
              id="sec-new"
              className="admin-input"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
            />
          </div>
          <div className="admin-field">
            <label htmlFor="sec-confirm">Confirm Password *</label>
            <input
              id="sec-confirm"
              className="admin-input"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
            />
          </div>
        </div>

        {credStatus.text && (
          <p className={'admin-alert ' + (credStatus.type === 'error' ? 'is-error' : 'is-success')} role="status">
            <span>{credStatus.text}</span>
          </p>
        )}

        <div className="admin-form-actions">
          <button type="submit" className="cta">
            <Lock size={16} /> Update Credentials
          </button>
          {customCredsActive && (
            <button type="button" className="cta secondary" onClick={handleRestoreDefaultCreds}>
              Restore Default Login
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

const stageCardVariants = {
  enter: (dir) => ({
    x: dir >= 0 ? 150 : -150,
    opacity: 0,
    scale: 0.96,
    rotate: dir >= 0 ? 2.5 : -2.5,
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
    rotate: 0,
  },
  exit: (dir) => ({
    x: dir >= 0 ? -170 : 170,
    opacity: 0,
    scale: 0.95,
    rotate: dir >= 0 ? -3 : 3,
  }),
};

function QuestionStageModal({ items, index, doneSet, onToggleDone, onChangeIndex, onClose }) {
  const stageRef = useRef(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showContact, setShowContact] = useState(false);
  const [direction, setDirection] = useState(1);

  const safeIndex = index === null ? -1 : Math.max(0, Math.min(index, items.length - 1));
  const current = safeIndex >= 0 ? items[safeIndex] : null;
  const hasPrev = safeIndex > 0;
  const hasNext = safeIndex >= 0 && safeIndex < items.length - 1;
  const currentKey = current ? getQaItemKey(current) : '';
  const isCurrentDone = Boolean(currentKey && doneSet.has(currentKey));

  function goNext() {
    if (!current || !hasNext) return;
    setDirection(1);
    onChangeIndex(safeIndex + 1);
  }

  function goPrev() {
    if (!hasPrev) return;
    setDirection(-1);
    onChangeIndex(safeIndex - 1);
  }

  useEffect(() => {
    if (!current) return;
    function syncFs() {
      setIsFullscreen(document.fullscreenElement === stageRef.current);
    }
    function onKey(event) {
      if (event.key === 'Escape') {
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        } else {
          onClose();
        }
      } else if (event.key === 'ArrowRight' && safeIndex < items.length - 1) {
        event.preventDefault();
        setDirection(1);
        onChangeIndex(safeIndex + 1);
      } else if (event.key === 'ArrowLeft' && safeIndex > 0) {
        event.preventDefault();
        setDirection(-1);
        onChangeIndex(safeIndex - 1);
      }
    }
    document.addEventListener('fullscreenchange', syncFs);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('fullscreenchange', syncFs);
      window.removeEventListener('keydown', onKey);
    };
  }, [current, safeIndex, items.length, onChangeIndex, onClose]);

  if (!current) return null;

  async function toggleBrowserFullscreen() {
    try {
      if (document.fullscreenElement === stageRef.current) {
        await document.exitFullscreen();
      } else if (stageRef.current?.requestFullscreen) {
        await stageRef.current.requestFullscreen();
      }
    } catch {
      // Stage modal already occupies 100% of viewport
    }
  }

  function handleClose() {
    if (document.fullscreenElement === stageRef.current) {
      document.exitFullscreen().catch(() => {});
    }
    onClose();
  }

  const name = current.name || 'Attendee';
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  return (
    <div
      ref={stageRef}
      className="qa-stage-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Fullscreen question presenter"
    >
      <div className="qa-stage-topbar">
        <div className="qa-stage-brand">
          <p className="eyebrow section-label qa-stage-eyebrow">
            <span /> AWS STUDENT COMMUNITY DAY · LIVE Q&amp;A
          </p>
          <span className="qa-stage-counter">
            Question {safeIndex + 1} of {items.length}
          </span>
        </div>

        <div className="qa-stage-top-actions">
          <button
            type="button"
            className="qa-stage-util-btn"
            onClick={() => setShowContact((v) => !v)}
            aria-pressed={showContact}
          >
            {showContact ? <EyeOff size={15} /> : <Eye size={15} />}
            <span>{showContact ? 'Hide contact' : 'Show contact'}</span>
          </button>
          <button
            type="button"
            className="qa-stage-util-btn"
            onClick={toggleBrowserFullscreen}
            aria-label={isFullscreen ? 'Exit monitor fullscreen' : 'Enter monitor fullscreen'}
          >
            {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            <span>{isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}</span>
          </button>
          <button
            type="button"
            className="qa-stage-close-btn"
            onClick={handleClose}
            aria-label="Close stage presenter"
          >
            <X size={19} />
          </button>
        </div>
      </div>

      <div className="qa-stage-center">
        <AnimatePresence mode="wait" custom={direction} initial={false}>
          <motion.div
            key={currentKey || safeIndex}
            custom={direction}
            variants={stageCardVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.32, ease }}
            drag={items.length > 1 ? 'x' : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.25}
            onDragEnd={(_, info) => {
              if (info.offset.x < -80 && hasNext) goNext();
              else if (info.offset.x > 80 && hasPrev) goPrev();
            }}
            className={'qa-stage-card' + (isCurrentDone ? ' is-done' : '')}
          >
            <div className="qa-stage-card-accent" aria-hidden="true" />
            <div className="qa-stage-card-meta">
              <span className="qa-stage-tag">ATTENDEE QUESTION</span>
              <div className="qa-stage-pills">
                {isCurrentDone && (
                  <span className="qa-stage-done-pill">
                    <Check size={12} /> Done
                  </span>
                )}
                {current.rowNumber && <span className="qa-stage-row-pill">Row #{current.rowNumber}</span>}
              </div>
            </div>

            <blockquote className="qa-stage-question">
              &ldquo;{current.question || 'No question text provided.'}&rdquo;
            </blockquote>

            <div className="qa-stage-asker">
              <span className="qa-stage-avatar" aria-hidden="true">
                {initials || '?'}
              </span>
              <div>
                <strong>{name}</strong>
                {showContact && (current.contact || current.email) ? (
                  <span>{[current.contact, current.email].filter(Boolean).join(' · ')}</span>
                ) : (
                  <span>AWS SCD Ahmedabad 2026</span>
                )}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="qa-stage-bottombar">
        <button
          type="button"
          className="qa-stage-nav-btn"
          disabled={!hasPrev}
          onClick={goPrev}
          aria-label="Previous question"
        >
          <ArrowLeft size={18} />
          <span>Previous</span>
        </button>

        <div className="qa-stage-dots" aria-hidden="true">
          {items.slice(0, 12).map((item, i) => {
            const key = getQaItemKey(item);
            const itemDone = Boolean(key && doneSet.has(key));
            return (
              <span
                key={key || item.rowNumber || i}
                className={
                  'qa-stage-dot' +
                  (i === safeIndex ? ' is-active' : '') +
                  (itemDone ? ' is-done' : '')
                }
              />
            );
          })}
        </div>

        <div className="qa-stage-bottom-right">
          <button
            type="button"
            className={'qa-stage-done-btn' + (isCurrentDone ? ' is-done' : '')}
            onClick={() => onToggleDone(current)}
            aria-pressed={isCurrentDone}
          >
            <Check size={18} />
            <span>{isCurrentDone ? 'Done' : 'Mark Done'}</span>
          </button>
          <button
            type="button"
            className="cta qa-stage-next-btn"
            disabled={!hasNext}
            onClick={goNext}
            aria-label="Next question"
          >
            <span>Next Question</span>
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}

function QuestionsSheetTab({ sheetState, loadingCount, onRefreshCount, showToast }) {
  const [webhookInput, setWebhookInput] = useState(() => getQaWebhookUrl());
  const [webhookMsg, setWebhookMsg] = useState({ type: '', text: '' });
  const [localEntries, setLocalEntries] = useState(() => loadLocalQaSubmissions());
  const [doneKeys, setDoneKeys] = useState(() => loadDoneQaKeys());
  const [showScript, setShowScript] = useState(() => !getQaWebhookUrl());
  const [confirmDeleteKey, setConfirmDeleteKey] = useState(null);
  const [deletingKey, setDeletingKey] = useState(null);
  const [deleteError, setDeleteError] = useState('');
  const [presentIndex, setPresentIndex] = useState(null);

  useEffect(
    () =>
      subscribeQaUpdates(() => {
        setLocalEntries(loadLocalQaSubmissions());
        setDoneKeys(loadDoneQaKeys());
      }),
    []
  );

  const doneSet = useMemo(() => new Set(doneKeys), [doneKeys]);

  function handleToggleDone(item) {
    const next = toggleQaDone(item);
    setDoneKeys(next);
    const key = getQaItemKey(item);
    showToast(next.includes(key) ? 'Marked question as done.' : 'Marked question as pending.');
  }

  function handleClearDone() {
    setDoneKeys(clearDoneQaKeys());
    showToast('Cleared done status for all questions.');
  }

  function handleSaveWebhook(event) {
    event.preventDefault();
    setWebhookMsg({ type: '', text: '' });
    setDeleteError('');
    try {
      const saved = saveQaWebhookUrl(webhookInput);
      setWebhookMsg({
        type: 'success',
        text: saved ? 'Apps Script Web App URL saved. Refreshing live count...' : 'Webhook URL cleared.',
      });
      showToast(saved ? 'Google Sheet webhook saved.' : 'Webhook cleared.');
      onRefreshCount();
    } catch (err) {
      setWebhookMsg({ type: 'error', text: err?.message || 'Invalid URL.' });
    }
  }

  async function copyScript() {
    try {
      await navigator.clipboard.writeText(APPS_SCRIPT_CODE);
      showToast('Apps Script copied to clipboard.');
    } catch {
      showToast('Select and copy the script manually.');
    }
  }

  async function handleDeleteSheetRow(row, key) {
    setDeleteError('');
    setDeletingKey(key);
    try {
      await deleteSheetQuestionRow(row);
      setConfirmDeleteKey(null);
      showToast('Question deleted from Google Sheet.');
      await onRefreshCount();
    } catch (err) {
      setDeleteError(err?.message || 'Could not delete row from Google Sheet.');
    } finally {
      setDeletingKey(null);
    }
  }

  function handleDeleteLocal(id) {
    setDeleteError('');
    deleteLocalQaSubmission(id);
    setConfirmDeleteKey(null);
    showToast('Inquiry removed from browser log.');
  }

  const sheetRows = Array.isArray(sheetState.rows) ? sheetState.rows : [];
  const showingSheetRows = sheetRows.length > 0;
  const visibleRows = showingSheetRows ? sheetRows : localEntries;

  useEffect(() => {
    if (presentIndex !== null && visibleRows.length === 0) {
      setPresentIndex(null);
    } else if (presentIndex !== null && presentIndex >= visibleRows.length) {
      setPresentIndex(visibleRows.length - 1);
    }
  }, [presentIndex, visibleRows.length]);

  return (
    <div className="admin-section-workspace">
      <div className="admin-reveal-banner">
        <div className="admin-reveal-info">
          <span className="community-icon" aria-hidden="true">
            <FileSpreadsheet size={21} />
          </span>
          <div>
            <div className="admin-reveal-title-row">
              <h3>Attendee Questions · Google Sheet</h3>
              <span className={'community-status ' + (sheetState.synced ? 'is-live' : '')}>
                <span aria-hidden="true" />
                {sheetState.synced ? `Live Sheet · ${sheetState.count} rows` : `${sheetState.count} recorded`}
              </span>
            </div>
            <p>
              Submissions from the website&rsquo;s Ask a Question form (Name, Contact, Email, Question) are sent to your connected Google Sheet.
            </p>
            {sheetState.error && <p className="admin-warning-note">{sheetState.error}</p>}
          </div>
        </div>

        <div className="admin-sheet-actions">
          <button type="button" className="cta secondary small" onClick={onRefreshCount} disabled={loadingCount}>
            <RefreshCw size={15} className={loadingCount ? 'admin-spin' : undefined} />
            {loadingCount ? 'Checking...' : 'Refresh Count'}
          </button>
          <a className="cta small" href={QA_SHEET_URL} target="_blank" rel="noreferrer">
            Open Google Sheet <ArrowUpRight size={15} />
          </a>
        </div>
      </div>

      <div className="admin-split-grid">
        <form className="admin-panel-card admin-editor-form" onSubmit={handleSaveWebhook}>
          <div className="admin-card-head">
            <h4>Google Sheet Sync (Apps Script)</h4>
            <button type="button" className="admin-text-btn" onClick={() => setShowScript((v) => !v)}>
              {showScript ? 'Hide setup guide' : 'Setup guide'}
            </button>
          </div>

          <div className="admin-sheet-kpi">
            <div>
              <span>Questions in Sheet</span>
              <strong>{loadingCount ? '...' : sheetState.count}</strong>
            </div>
            <span className="admin-muted-meta">
              Source: {sheetState.source === 'apps-script' ? 'Google Apps Script' : sheetState.source === 'public-csv' ? 'Public Sheet CSV' : 'Browser Log'}
            </span>
          </div>

          <div className="admin-field">
            <label htmlFor="qa-webhook-url">Google Apps Script Web App URL</label>
            <input
              id="qa-webhook-url"
              className="admin-input"
              type="url"
              value={webhookInput}
              onChange={(e) => {
                setWebhookMsg({ type: '', text: '' });
                setWebhookInput(e.target.value);
              }}
              placeholder="https://script.google.com/macros/s/.../exec"
            />
            <span className="admin-hint">
              Once deployed as a Web App on your Google Sheet, paste the `/exec` URL here (or set `VITE_QA_SHEET_WEBHOOK_URL`).
            </span>
          </div>

          {webhookMsg.text && (
            <p className={'admin-alert ' + (webhookMsg.type === 'error' ? 'is-error' : 'is-success')} role="status">
              <span>{webhookMsg.text}</span>
            </p>
          )}

          <div className="admin-form-actions">
            <button type="submit" className="cta">
              <Check size={16} /> Save Webhook URL
            </button>
            <a className="cta secondary" href={QA_SHEET_URL} target="_blank" rel="noreferrer">
              Go to Sheet <ArrowUpRight size={15} />
            </a>
          </div>

          {showScript && (
            <div className="admin-script-guide">
              <div className="admin-script-guide-head">
                <strong>Apps Script (supports Add, Count &amp; Delete)</strong>
                <button type="button" className="cta secondary small" onClick={copyScript}>
                  <Copy size={13} /> Copy Script
                </button>
              </div>
              <ol className="admin-steps-list">
                <li>Open your Google Sheet and click <strong>Extensions → Apps Script</strong>.</li>
                <li>Paste the script below and click <strong>Deploy → New deployment (or Manage deployments → New version) → Web app</strong>.</li>
                <li>Set <strong>Execute as: Me</strong> and <strong>Who has access: Anyone</strong>, then paste the Web app URL above.</li>
              </ol>
              <pre className="admin-code-box"><code>{APPS_SCRIPT_CODE}</code></pre>
            </div>
          )}
        </form>

        <div className="admin-panel-card admin-items-list-card">
          <div className="admin-card-head">
            <h4>
              {showingSheetRows ? `Sheet Questions (${sheetRows.length})` : `Recent Inquiries (${localEntries.length})`}
            </h4>
            <div className="flex items-center gap-3">
              {doneKeys.length > 0 && (
                <button type="button" className="admin-text-btn" onClick={handleClearDone}>
                  Reset done
                </button>
              )}
              <a className="admin-text-btn" href={QA_SHEET_URL} target="_blank" rel="noreferrer">
                View full sheet ↗
              </a>
            </div>
          </div>

          {showingSheetRows && sheetState.synced && !sheetState.supportsRemoteDelete && (
            <p className="admin-warning-note" style={{ marginTop: 12 }}>
              Re-deploy the updated Apps Script on the left (<strong>Manage deployments → New version</strong>) to enable deleting rows directly in Google Sheet.
            </p>
          )}

          {deleteError && (
            <p className="admin-alert is-error" role="alert" style={{ marginTop: 12 }}>
              <span>{deleteError}</span>
            </p>
          )}

          {visibleRows.length === 0 ? (
            <div className="admin-empty-state">
              <HelpCircle size={28} aria-hidden="true" />
              <p>{sheetState.synced ? 'No questions in the Google Sheet yet.' : 'No submissions recorded yet.'}</p>
              <span>
                Use <strong>Open Google Sheet</strong> above to view all attendee questions stored directly in your spreadsheet.
              </span>
            </div>
          ) : showingSheetRows ? (
            <ul className="admin-item-list">
              {sheetRows.map((row, idx) => {
                const rowKey = `sheet-${row.rowNumber}`;
                const isBusy = deletingKey === rowKey;
                const isDone = doneSet.has(getQaItemKey(row));
                return (
                  <li
                    key={rowKey}
                    className={'admin-item-row is-clickable' + (isDone ? ' is-done' : '')}
                    onClick={(e) => {
                      if (!e.target.closest('.admin-item-actions')) setPresentIndex(idx);
                    }}
                  >
                    <div className="admin-item-body">
                      <div className="admin-item-title-line">
                        <strong>{row.name || 'Attendee'}</strong>
                        <span className="admin-pill is-published">Row #{row.rowNumber}</span>
                        {isDone && (
                          <span className="admin-pill is-done">
                            <Check size={11} /> Done
                          </span>
                        )}
                      </div>
                      <p>{[row.contact, row.email].filter(Boolean).join(' · ')}</p>
                      <p>{row.question}</p>
                    </div>
                    <div className="admin-item-actions">
                      <button
                        type="button"
                        className={'admin-icon-btn' + (isDone ? ' is-done-toggle' : '')}
                        aria-label={isDone ? 'Unmark done' : 'Mark as done'}
                        title={isDone ? 'Unmark done' : 'Mark as done'}
                        onClick={() => handleToggleDone(row)}
                      >
                        <Check size={15} />
                      </button>
                      <button
                        type="button"
                        className="admin-icon-btn"
                        aria-label={`Present question from ${row.name || 'attendee'} full screen`}
                        title="Present on screen"
                        onClick={() => setPresentIndex(idx)}
                      >
                        <Maximize2 size={15} />
                      </button>
                      {confirmDeleteKey === rowKey ? (
                        <button
                          type="button"
                          className="admin-confirm-del"
                          disabled={isBusy}
                          onClick={() => handleDeleteSheetRow(row, rowKey)}
                        >
                          {isBusy ? 'Deleting...' : 'Confirm'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="admin-icon-btn is-danger"
                          aria-label={`Delete question from ${row.name || 'attendee'}`}
                          title="Delete from Google Sheet"
                          disabled={isBusy}
                          onClick={() => {
                            setDeleteError('');
                            setConfirmDeleteKey(rowKey);
                          }}
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <ul className="admin-item-list">
              {localEntries.map((item, idx) => {
                const rowKey = `local-${item.id}`;
                const isDone = doneSet.has(getQaItemKey(item));
                return (
                  <li
                    key={item.id}
                    className={'admin-item-row is-clickable' + (isDone ? ' is-done' : '')}
                    onClick={(e) => {
                      if (!e.target.closest('.admin-item-actions')) setPresentIndex(idx);
                    }}
                  >
                    <div className="admin-item-body">
                      <div className="admin-item-title-line">
                        <strong>{item.name}</strong>
                        <span className={'admin-pill ' + (item.syncedToSheet ? 'is-published' : 'is-draft')}>
                          {item.syncedToSheet ? 'Sent to Sheet' : 'Saved locally'}
                        </span>
                        {isDone && (
                          <span className="admin-pill is-done">
                            <Check size={11} /> Done
                          </span>
                        )}
                      </div>
                      <p>{[item.contact, item.email].filter(Boolean).join(' · ')}</p>
                      <p>{item.question}</p>
                    </div>
                    <div className="admin-item-actions">
                      <button
                        type="button"
                        className={'admin-icon-btn' + (isDone ? ' is-done-toggle' : '')}
                        aria-label={isDone ? 'Unmark done' : 'Mark as done'}
                        title={isDone ? 'Unmark done' : 'Mark as done'}
                        onClick={() => handleToggleDone(item)}
                      >
                        <Check size={15} />
                      </button>
                      <button
                        type="button"
                        className="admin-icon-btn"
                        aria-label={`Present inquiry from ${item.name} full screen`}
                        title="Present on screen"
                        onClick={() => setPresentIndex(idx)}
                      >
                        <Maximize2 size={15} />
                      </button>
                      {confirmDeleteKey === rowKey ? (
                        <button
                          type="button"
                          className="admin-confirm-del"
                          onClick={() => handleDeleteLocal(item.id)}
                        >
                          Confirm
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="admin-icon-btn is-danger"
                          aria-label={`Delete inquiry from ${item.name}`}
                          title="Delete inquiry"
                          onClick={() => {
                            setDeleteError('');
                            setConfirmDeleteKey(rowKey);
                          }}
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      <QuestionStageModal
        items={visibleRows}
        index={presentIndex}
        doneSet={doneSet}
        onToggleDone={handleToggleDone}
        onChangeIndex={setPresentIndex}
        onClose={() => setPresentIndex(null)}
      />
    </div>
  );
}

export function AdminPanel({ enabled }) {
  const [session, setSession] = useState(() => getAdminSession());
  const [content, setContent] = useState(() => loadSiteContent());
  const [activeTab, setActiveTab] = useState('tracks');
  const [toast, setToast] = useState('');
  const [sheetState, setSheetState] = useState({
    count: 0,
    rows: [],
    supportsRemoteDelete: false,
    source: 'local',
    synced: false,
    error: '',
  });
  const [loadingSheet, setLoadingSheet] = useState(false);
  const toastTimer = useRef(null);

  async function refreshSheetCount() {
    setLoadingSheet(true);
    try {
      const result = await fetchSheetQuestionCount();
      setSheetState(result);
    } finally {
      setLoadingSheet(false);
    }
  }

  useEffect(() => {
    document.title = 'Admin Dashboard · AWS Student Community Day 2026';
    return () => {
      document.title = 'AWS Student Community Day 2026 · Ahmedabad';
    };
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeSiteContent(setContent);
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!session) return;
    refreshSheetCount();
    return subscribeQaUpdates(() => {
      refreshSheetCount();
    });
  }, [session]);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  function showToast(message) {
    setToast(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 3200);
  }

  function handleUpdateSection(key, nextSection) {
    refreshAdminSession();
    const updated = saveSiteContent({
      ...content,
      [key]: nextSection,
    });
    setContent(updated);
  }

  function handleReplaceContent(nextContent, alreadySaved = false) {
    refreshAdminSession();
    if (alreadySaved) {
      setContent(nextContent);
    } else {
      setContent(saveSiteContent(nextContent));
    }
  }

  function handleLogout() {
    logoutAdmin();
    setSession(null);
  }

  const summary = useMemo(
    () =>
      SECTION_KEYS.map((key) => {
        const section = content[key];
        const readyCount = Array.isArray(section?.items)
          ? section.items.filter((entry) => entry.published !== false).length
          : 0;
        const published = getPublishedItems(section).length;
        return {
          key,
          label: SECTION_META[key].label,
          revealed: Boolean(section?.revealed),
          total: section?.items?.length || 0,
          readyCount,
          published,
          isLive: Boolean(section?.revealed && published > 0),
        };
      }),
    [content]
  );

  const liveSectionsCount = summary.filter((s) => s.isLive).length;

  return (
    <div id="top" className="admin-page-root">
      <AdminHeader
        session={session}
        enabled={enabled}
        onLogout={handleLogout}
        onExport={() => {
          exportSiteContentJson(content);
          showToast('Exported site-content.json');
        }}
      />

      {!session ? (
        <AdminLogin enabled={enabled} onSuccess={setSession} />
      ) : (
        <>
          <section className="admin-hero-band">
            <div className="hero-gridlight" aria-hidden="true" />
            <div className="hero-sunlight" aria-hidden="true" />
            <div className="site-wrap">
              <div className="admin-hero-top">
                <div className="admin-hero-title">
                  <p className="eyebrow section-label">
                    <span />
                    AWS SCD AHMEDABAD 2026 · CONTENT STUDIO
                  </p>
                  <h1>
                    Manage <em>revealing sections.</em>
                  </h1>
                  <p className="admin-hero-desc">
                    Prepare entries in draft mode and switch each section from &ldquo;Revealing soon&rdquo; to live when ready.
                  </p>
                </div>
                <div className="admin-hero-actions">
                  <span className={'community-status ' + (liveSectionsCount > 0 ? 'is-live' : '')}>
                    <span aria-hidden="true" /> {liveSectionsCount} / {SECTION_KEYS.length} sections live
                  </span>
                  <a className="cta secondary small" href="/" target="_blank" rel="noreferrer">
                    Preview Live Site <ArrowUpRight size={15} />
                  </a>
                </div>
              </div>

              <div className="admin-overview-strip" aria-label="Section reveal status overview">
                {summary.map((item) => {
                  const CardIcon = SECTION_ICONS[item.key];
                  return (
                    <button
                      key={item.key}
                      type="button"
                      className={'admin-overview-card' + (activeTab === item.key ? ' is-active' : '')}
                      onClick={() => setActiveTab(item.key)}
                    >
                      <div className="admin-overview-head">
                        <span className="admin-overview-icon" aria-hidden="true">
                          <CardIcon size={17} />
                        </span>
                        <span className={'community-status ' + (item.isLive ? 'is-live' : '')}>
                          <span aria-hidden="true" />
                          {item.isLive ? 'Live' : 'Revealing soon'}
                        </span>
                      </div>
                      <span className="admin-overview-title">{item.label}</span>
                      <span className="admin-overview-count">
                        {item.total} {item.total === 1 ? 'entry' : 'entries'} · {item.readyCount} ready
                      </span>
                    </button>
                  );
                })}

                <button
                  type="button"
                  className={'admin-overview-card' + (activeTab === 'questions' ? ' is-active' : '')}
                  onClick={() => setActiveTab('questions')}
                >
                  <div className="admin-overview-head">
                    <span className="admin-overview-icon" aria-hidden="true">
                      <FileSpreadsheet size={17} />
                    </span>
                    <span className="community-status is-live">
                      <span aria-hidden="true" />
                      Form Live
                    </span>
                  </div>
                  <span className="admin-overview-title">Questions (Sheet)</span>
                  <span className="admin-overview-count">
                    {loadingSheet ? 'Checking...' : `${sheetState.count} ${sheetState.count === 1 ? 'inquiry' : 'inquiries'} in sheet`}
                  </span>
                </button>
              </div>
            </div>
          </section>

          <main className="admin-workspace-band">
            <div className="site-wrap">
              <div className="admin-tabs" role="tablist" aria-label="Manageable website sections">
                {SECTION_KEYS.map((key) => {
                  const TabIcon = SECTION_ICONS[key];
                  const count = content[key]?.items?.length || 0;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={activeTab === key}
                      className={'admin-tab-btn' + (activeTab === key ? ' is-active' : '')}
                      onClick={() => setActiveTab(key)}
                    >
                      <TabIcon size={15} aria-hidden="true" />
                      <span>{SECTION_META[key].label}</span>
                      <span className="admin-tab-count">{count}</span>
                    </button>
                  );
                })}
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'questions'}
                  className={'admin-tab-btn' + (activeTab === 'questions' ? ' is-active' : '')}
                  onClick={() => setActiveTab('questions')}
                >
                  <FileSpreadsheet size={15} aria-hidden="true" />
                  <span>Questions (Sheet)</span>
                  <span className="admin-tab-count">{sheetState.count}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'security'}
                  className={'admin-tab-btn' + (activeTab === 'security' ? ' is-active' : '')}
                  onClick={() => setActiveTab('security')}
                >
                  <Shield size={15} aria-hidden="true" />
                  <span>Publish &amp; Security</span>
                </button>
              </div>

              {activeTab === 'security' ? (
                <SecurityAndPublishTab
                  content={content}
                  session={session}
                  onReplaceContent={handleReplaceContent}
                  onSessionUpdate={setSession}
                  showToast={showToast}
                />
              ) : activeTab === 'questions' ? (
                <QuestionsSheetTab
                  sheetState={sheetState}
                  loadingCount={loadingSheet}
                  onRefreshCount={refreshSheetCount}
                  showToast={showToast}
                />
              ) : (
                <SectionManager
                  key={activeTab}
                  sectionKey={activeTab}
                  sectionData={content[activeTab]}
                  onUpdateSection={handleUpdateSection}
                  showToast={showToast}
                />
              )}
            </div>
          </main>

          <AdminFooterBar label="Content Studio" />
        </>
      )}

      <div className="toast-holder" role="status" aria-live="polite">
        <AnimatePresence>
          {toast && (
            <motion.div
              className="toast"
              initial={enabled ? { opacity: 0, y: 10 } : false}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: enabled ? 0.2 : 0 }}
            >
              {toast}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
