import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ArrowUpRight,
  Check,
  Cloud,
  Download,
  Edit3,
  Eye,
  EyeOff,
  HelpCircle,
  ImagePlus,
  Lock,
  LogOut,
  Mic,
  Plus,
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
  speakers: Mic,
  sponsors: Cloud,
  community: Users,
  volunteers: Sparkles,
  qa: HelpCircle,
};

const EMPTY_FORMS = {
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
  volunteers: {
    name: '',
    role: '',
    team: 'Core Team',
    avatarUrl: '',
    linkedinUrl: '',
    published: true,
  },
  qa: {
    question: '',
    answer: '',
    category: 'General',
    published: true,
  },
};

function AdminHeader({ session, onLogout, onExport }) {
  return (
    <header className="site-header admin-header">
      <div className="site-wrap nav-inner flex items-center justify-between">
        <a className="brand flex items-center" href="/" aria-label="Return to AWS Student Community Day site">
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
      </div>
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
                Sign in to manage Speakers, Sponsors, Community Partners, Volunteers, and Q&amp;A sections.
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

  useEffect(() => {
    setEditingId(null);
    setForm({ ...EMPTY_FORMS[sectionKey] });
    setFormError('');
    setConfirmDeleteId(null);
  }, [sectionKey]);

  const items = sectionData.items || [];
  const publishedCount = items.filter((item) => item.published !== false).length;
  const isLiveRevealed = sectionData.revealed && publishedCount > 0;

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

    if (sectionKey === 'qa') {
      if (!form.question.trim() || !form.answer.trim()) {
        setFormError('Please enter both a question and an answer.');
        return;
      }
    } else if (!form.name.trim()) {
      setFormError(`Please enter the ${meta.singular.toLowerCase()} name.`);
      return;
    }

    const cleaned = Object.fromEntries(
      Object.entries(form).map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v])
    );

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
    setForm({ ...EMPTY_FORMS[sectionKey], ...item });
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

  function moveItem(index, direction) {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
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

          {sectionKey === 'volunteers' && (
            <>
              <div className="admin-field">
                <label htmlFor="vol-name">Volunteer Name *</label>
                <input
                  id="vol-name"
                  className="admin-input"
                  type="text"
                  value={form.name}
                  onChange={(e) => setField('name', e.target.value)}
                  placeholder="e.g., Aarav Shah"
                  required
                />
              </div>
              <div className="admin-field-row">
                <div className="admin-field">
                  <label htmlFor="vol-role">Role</label>
                  <input
                    id="vol-role"
                    className="admin-input"
                    type="text"
                    value={form.role}
                    onChange={(e) => setField('role', e.target.value)}
                    placeholder="e.g., Track Coordinator"
                  />
                </div>
                <div className="admin-field">
                  <label htmlFor="vol-team">Team</label>
                  <input
                    id="vol-team"
                    className="admin-input"
                    type="text"
                    value={form.team}
                    onChange={(e) => setField('team', e.target.value)}
                    placeholder="e.g., Core Team, Logistics, Design"
                  />
                </div>
              </div>
              <ImageField
                label="Volunteer Photo"
                value={form.avatarUrl}
                onChange={(val) => setField('avatarUrl', val)}
                hint="Optional portrait photo."
              />
              <div className="admin-field">
                <label htmlFor="vol-link">LinkedIn / Profile URL</label>
                <input
                  id="vol-link"
                  className="admin-input"
                  type="url"
                  value={form.linkedinUrl}
                  onChange={(e) => setField('linkedinUrl', e.target.value)}
                  placeholder="https://linkedin.com/in/..."
                />
              </div>
            </>
          )}

          {sectionKey === 'qa' && (
            <>
              <div className="admin-field">
                <label htmlFor="qa-question">Question *</label>
                <input
                  id="qa-question"
                  className="admin-input"
                  type="text"
                  value={form.question}
                  onChange={(e) => setField('question', e.target.value)}
                  placeholder="e.g., Will lunch and swags be provided?"
                  required
                />
              </div>
              <div className="admin-field">
                <label htmlFor="qa-category">Category Tag</label>
                <input
                  id="qa-category"
                  className="admin-input"
                  type="text"
                  value={form.category}
                  onChange={(e) => setField('category', e.target.value)}
                  placeholder="e.g., General, Venue, Registration, Swags"
                />
              </div>
              <div className="admin-field">
                <label htmlFor="qa-answer">Answer *</label>
                <textarea
                  id="qa-answer"
                  className="admin-input admin-textarea"
                  rows={4}
                  value={form.answer}
                  onChange={(e) => setField('answer', e.target.value)}
                  placeholder="Write a helpful, clear answer for attendees..."
                  required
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
              {meta.label} ({items.length})
            </h4>
            <span className="admin-muted-meta">{publishedCount} published</span>
          </div>

          {items.length === 0 ? (
            <div className="admin-empty-state">
              <Icon size={28} aria-hidden="true" />
              <p>No {meta.label.toLowerCase()} added yet.</p>
              <span>Use the form on the left to add your first entry. Prepare drafts safely before flipping Reveal ON.</span>
            </div>
          ) : (
            <ul className="admin-item-list">
              {items.map((item, idx) => {
                const title = sectionKey === 'qa' ? item.question : item.name;
                const subtitle =
                  sectionKey === 'speakers'
                    ? [item.role, item.company, item.topic].filter(Boolean).join(' · ')
                    : sectionKey === 'sponsors'
                      ? [item.tier, item.description].filter(Boolean).join(' · ')
                      : sectionKey === 'community'
                        ? [item.type, item.city].filter(Boolean).join(' · ')
                        : sectionKey === 'volunteers'
                          ? [item.role, item.team].filter(Boolean).join(' · ')
                          : [item.category, item.answer].filter(Boolean).join(' · ');
                const thumb = item.avatarUrl || item.logoUrl;
                const isPublished = item.published !== false;

                return (
                  <li key={item.id} className={'admin-item-row' + (isPublished ? '' : ' is-draft')}>
                    {sectionKey !== 'qa' && (
                      <div className="admin-item-thumb" aria-hidden="true">
                        {thumb ? <img src={thumb} alt="" /> : <span>{(title || '?').slice(0, 2).toUpperCase()}</span>}
                      </div>
                    )}
                    <div className="admin-item-body">
                      <div className="admin-item-title-line">
                        <strong>{title}</strong>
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
                        disabled={idx === items.length - 1}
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
              <span>Reset all 5 sections back to repository defaults?</span>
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

export function AdminPanel({ enabled }) {
  const [session, setSession] = useState(() => getAdminSession());
  const [content, setContent] = useState(() => loadSiteContent());
  const [activeTab, setActiveTab] = useState('speakers');
  const [toast, setToast] = useState('');
  const toastTimer = useRef(null);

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
        const published = getPublishedItems(section).length;
        return {
          key,
          label: SECTION_META[key].label,
          revealed: Boolean(section?.revealed),
          total: section?.items?.length || 0,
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
                    <span aria-hidden="true" /> {liveSectionsCount} / 5 sections live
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
                        {item.total} {item.total === 1 ? 'entry' : 'entries'} · {item.published} published
                      </span>
                    </button>
                  );
                })}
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
