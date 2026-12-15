import React, { useState, useEffect, useRef } from 'react';
import { Icon } from '@iconify/react';
import {
  type PortfolioContent,
  type TestimonialItem,
  type ExperienceItem,
  type AestheticsExperienceItem,
  type ShowcaseReel,
  extractYouTubeThumbnail,
  getBestYouTubeThumbnail,
  getStoredContent,
  saveStoredContent,
  resetStoredContent,
  exportContentJSON,
  importContentJSON,
  isAdminAuthenticated,
  loginAdmin,
  logoutAdmin
} from '../../services/contentStore';
import { isSupabaseConfigured } from '../../services/supabaseClient';
import { portfolioProjects } from '../../constants/projects';
import { useGitHubRepos } from '../../hooks/useGitHubRepos';
import { PROJECT_GALLERY_MAP } from '../home/AllProjectsModal';
import { renderHighlightedQuote } from '../common/TestimonialsMarquee';
import '../../styles/admin.css';

interface AdminPanelProps {
  onNavigateHome: () => void;
  onNavigateLogic?: () => void;
  onNavigateAesthetics?: () => void;
}

type AdminTab =
  | 'logic-testimonials'
  | 'logic-journey'
  | 'project-media'
  | 'aesthetics-testimonials'
  | 'aesthetics-journey'
  | 'aesthetics-videos'
  | 'settings';

export default function AdminPanel({ onNavigateHome }: AdminPanelProps) {
  const isCloudActive = isSupabaseConfigured();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string>('');
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);

  const [currentTab, setCurrentTab] = useState<AdminTab>('logic-testimonials');
  const [content, setContent] = useState<PortfolioContent>(getStoredContent());
  const [toastMessage, setToastMessage] = useState<string>('');

  // Modals / Editing States
  const [editingTestimonial, setEditingTestimonial] = useState<{
    type: 'logic' | 'aesthetics';
    item: TestimonialItem | null;
  } | null>(null);

  const [editingExperience, setEditingExperience] = useState<{
    item: ExperienceItem | null;
    rawTech: string;
  } | null>(null);

  const [editingAestheticsExperience, setEditingAestheticsExperience] = useState<{
    item: AestheticsExperienceItem | null;
  } | null>(null);

  const [editingVideoReel, setEditingVideoReel] = useState<{
    item: ShowcaseReel | null;
    rawTags: string;
  } | null>(null);

  // Settings states
  const [importJsonText, setImportJsonText] = useState('');
  const [copiedSql, setCopiedSql] = useState(false);
  const [selectedProjectMediaId, setSelectedProjectMediaId] = useState<string>('reminder-afk');
  const [newMediaUrlInput, setNewMediaUrlInput] = useState<string>('');
  const [projectMediaSearch, setProjectMediaSearch] = useState<string>('');
  const tabBarRef = useRef<HTMLElement | null>(null);
  const mediaEditorRef = useRef<HTMLDivElement | null>(null);
  const testimonialTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [highlightDraft, setHighlightDraft] = useState('');
  const [selectedQuoteText, setSelectedQuoteText] = useState('');

  // Combined list of projects (curated portfolio projects + all live GitHub repos)
  const { featuredRepos, contributedRepos, otherRepos } = useGitHubRepos();

  const allAdminProjects = React.useMemo(() => {
    const normKey = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
    const slugKey = (s: string) =>
      s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const seen = new Set<string>();
    const list: Array<{
      id: string;
      repoName: string;
      title: string;
      categoryLabel: string;
      tagline: string;
      defaultImages: string[];
    }> = [];

    for (const proj of portfolioProjects) {
      const defaults: string[] = [];
      if (proj.media.gallery && proj.media.gallery.length > 0) {
        for (const g of proj.media.gallery) {
          if (!defaults.includes(g)) defaults.push(g);
        }
      } else if (proj.media.heroImage && !defaults.includes(proj.media.heroImage)) {
        defaults.push(proj.media.heroImage);
      }

      const repoSlug = proj.repoName || proj.id;
      seen.add(normKey(repoSlug));
      seen.add(normKey(proj.id));
      list.push({
        id: proj.id,
        repoName: repoSlug,
        title: proj.title,
        categoryLabel: proj.categoryLabel,
        tagline: proj.tagline,
        defaultImages: defaults,
      });
    }

    for (const repo of [...featuredRepos, ...contributedRepos, ...otherRepos]) {
      const k = normKey(repo.name);
      if (seen.has(k)) continue;
      seen.add(k);
      const mapEntry = PROJECT_GALLERY_MAP[slugKey(repo.name)];
      list.push({
        id: repo.name,
        repoName: repo.name,
        title: repo.name,
        categoryLabel: (repo.language || 'GitHub Repo').toUpperCase(),
        tagline: repo.description || 'GitHub repository',
        defaultImages: mapEntry ? [...mapEntry] : [],
      });
    }

    return list;
  }, [featuredRepos, contributedRepos, otherRepos]);

  const getProjectCustomImagesEntry = (projId: string, repoName?: string): string[] | undefined => {
    if (!content.projectCustomImages) return undefined;
    if (content.projectCustomImages[projId]) return content.projectCustomImages[projId];
    if (repoName && content.projectCustomImages[repoName]) return content.projectCustomImages[repoName];
    const norm = (s: string) => s.toLowerCase().replace(/[.\-_]/g, '');
    const tId = norm(projId);
    const tRepo = repoName ? norm(repoName) : tId;
    for (const [k, v] of Object.entries(content.projectCustomImages)) {
      const nk = norm(k);
      if (nk === tId || nk === tRepo) return v;
    }
    return undefined;
  };

  useEffect(() => {
    isAdminAuthenticated().then((authed) => setIsAuthenticated(authed));
  }, []);

  useEffect(() => {
    const navEl = tabBarRef.current;
    if (!navEl) return;
    const activeTabEl = navEl.querySelector<HTMLElement>('.admin-tab-item.active');
    activeTabEl?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, [currentTab]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };


  // --- PROJECT REPO MEDIA HANDLERS ---
  const handleImageFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    projectId: string,
    repoName?: string
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file (PNG, JPG, WebP, SVG).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const rawDataUrl = event.target?.result as string;
      const img = new Image();
      img.onload = () => {
        const maxDim = 1200;
        let width = img.width;
        let height = img.height;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressedDataUrl = canvas.toDataURL('image/webp', 0.82);
          handleAddProjectImage(projectId, compressedDataUrl, repoName);
        } else {
          handleAddProjectImage(projectId, rawDataUrl, repoName);
        }
      };
      img.onerror = () => {
        handleAddProjectImage(projectId, rawDataUrl, repoName);
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const isValidProjectImageSource = (raw: string): boolean => {
    const trimmed = raw.trim();
    if (!trimmed) return false;
    if (trimmed.startsWith('data:image/')) return true;
    if (trimmed.startsWith('/')) return true;
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
      return false;
    }
  };

  const handleAddProjectImage = (projectId: string, url: string, repoName?: string) => {
    const trimmed = url.trim();
    if (!trimmed) return;
    if (!isValidProjectImageSource(trimmed)) {
      showToast('Invalid image URL. Use https://, http://, /, or an uploaded image.');
      return;
    }
    const existing = (getProjectCustomImagesEntry(projectId, repoName) || []).filter((img) => img !== 'none');
    const updatedList = [...existing, trimmed];
    const updatedMap = {
      ...(content.projectCustomImages || {}),
      [projectId]: updatedList
    };
    if (repoName && repoName !== projectId) {
      updatedMap[repoName] = updatedList;
    }
    const updatedContent: PortfolioContent = {
      ...content,
      projectCustomImages: updatedMap
    };
    handleSaveData(updatedContent, 'Project image uploaded successfully!');
    setNewMediaUrlInput('');
  };

  const handleRemoveCardImage = (projectId: string, repoName?: string) => {
    const updatedMap = {
      ...(content.projectCustomImages || {}),
      [projectId]: ['none']
    };
    if (repoName && repoName !== projectId) {
      updatedMap[repoName] = ['none'];
    }
    const updatedContent: PortfolioContent = {
      ...content,
      projectCustomImages: updatedMap
    };
    handleSaveData(updatedContent, 'Image removed from repo card.');
  };

  const handleRemoveProjectImage = (projectId: string, indexToRemove: number, repoName?: string) => {
    const currentImages = (getProjectCustomImagesEntry(projectId, repoName) || []).filter((img) => img !== 'none');
    if (currentImages.length <= 1) {
      handleRemoveCardImage(projectId, repoName);
      return;
    }
    const updatedList = currentImages.filter((_, idx) => idx !== indexToRemove);
    const updatedMap = {
      ...(content.projectCustomImages || {}),
      [projectId]: updatedList
    };
    if (repoName && repoName !== projectId) {
      updatedMap[repoName] = updatedList;
    }
    const updatedContent: PortfolioContent = {
      ...content,
      projectCustomImages: updatedMap
    };
    handleSaveData(updatedContent, 'Project image removed.');
  };

  const handleMakeHeroProjectImage = (projectId: string, index: number, repoName?: string) => {
    const currentImages = [...((getProjectCustomImagesEntry(projectId, repoName) || []).filter((img) => img !== 'none'))];
    if (index <= 0 || index >= currentImages.length) return;
    const item = currentImages.splice(index, 1)[0];
    currentImages.unshift(item);
    const updatedMap = {
      ...(content.projectCustomImages || {}),
      [projectId]: currentImages
    };
    if (repoName && repoName !== projectId) {
      updatedMap[repoName] = currentImages;
    }
    const updatedContent: PortfolioContent = {
      ...content,
      projectCustomImages: updatedMap
    };
    handleSaveData(updatedContent, 'Set as primary hero image.');
  };

  const handleResetProjectMedia = (projectId: string, repoName?: string) => {
    const updatedMap = { ...(content.projectCustomImages || {}) };
    delete updatedMap[projectId];
    if (repoName) delete updatedMap[repoName];
    const norm = (s: string) => s.toLowerCase().replace(/[.\-_]/g, '');
    const tId = norm(projectId);
    const tRepo = repoName ? norm(repoName) : tId;
    for (const k of Object.keys(updatedMap)) {
      const nk = norm(k);
      if (nk === tId || nk === tRepo) {
        delete updatedMap[k];
      }
    }
    const updatedContent: PortfolioContent = {
      ...content,
      projectCustomImages: updatedMap
    };
    handleSaveData(updatedContent, 'Restored default image for repo card.');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setIsLoggingIn(true);

    try {
      const res = await loginAdmin(email, password);
      if (res.success) {
        setIsAuthenticated(true);
        setAuthError('');
        setPassword('');
        setEmail('');
        showToast('Welcome back, Admin! (Connected to Supabase)');
      } else {
        setAuthError(res.error || 'Authentication failed. Please check your credentials.');
      }
    } catch (err: any) {
      setAuthError(err?.message || 'Login error occurred.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logoutAdmin();
    setIsAuthenticated(false);
    showToast('Logged out successfully.');
  };

  const handleSaveData = (newContent: PortfolioContent, message: string) => {
    setContent(newContent);
    saveStoredContent(newContent, true);
    showToast(isCloudActive ? `${message} (Synced to Cloud)` : message);
  };

  // --- TESTIMONIAL HANDLERS ---
  const handleSaveTestimonial = (item: TestimonialItem, type: 'logic' | 'aesthetics') => {
    const key = type === 'logic' ? 'logicTestimonials' : 'aestheticsTestimonials';
    const list = [...content[key]];
    const index = list.findIndex(t => t.id === item.id);

    if (index >= 0) {
      list[index] = item;
    } else {
      list.unshift(item);
    }

    handleSaveData({ ...content, [key]: list }, `${type === 'logic' ? 'Logic' : 'Aesthetics'} testimonial saved!`);
    setEditingTestimonial(null);
  };

  const handleDeleteTestimonial = (id: string, type: 'logic' | 'aesthetics') => {
    if (!window.confirm('Are you sure you want to delete this testimonial?')) return;
    const key = type === 'logic' ? 'logicTestimonials' : 'aestheticsTestimonials';
    const list = content[key].filter(t => t.id !== id);
    handleSaveData({ ...content, [key]: list }, 'Testimonial deleted.');
  };

  const handleMoveTestimonial = (index: number, direction: 'up' | 'down', type: 'logic' | 'aesthetics') => {
    const key = type === 'logic' ? 'logicTestimonials' : 'aestheticsTestimonials';
    const list = [...content[key]];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= list.length) return;
    const temp = list[index];
    list[index] = list[targetIndex];
    list[targetIndex] = temp;
    handleSaveData({ ...content, [key]: list }, 'Testimonial order updated.');
  };

  // --- LOGIC EXPERIENCE HANDLERS ---
  const handleSaveExperience = (item: ExperienceItem) => {
    const list = [...content.logicExperience];
    const index = list.findIndex(e => e.id === item.id);

    if (index >= 0) {
      list[index] = item;
    } else {
      list.unshift(item);
    }

    handleSaveData({ ...content, logicExperience: list }, 'Developer Journey experience saved!');
    setEditingExperience(null);
  };

  const handleDeleteExperience = (id: string) => {
    if (!window.confirm('Are you sure you want to delete this experience entry?')) return;
    const list = content.logicExperience.filter(e => e.id !== id);
    handleSaveData({ ...content, logicExperience: list }, 'Experience deleted.');
  };

  const handleMoveExperience = (index: number, direction: 'up' | 'down') => {
    const list = [...content.logicExperience];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= list.length) return;
    const temp = list[index];
    list[index] = list[targetIndex];
    list[targetIndex] = temp;
    handleSaveData({ ...content, logicExperience: list }, 'Experience order updated.');
  };

  const handleToggleExperienceVisibility = (id: string) => {
    const list = content.logicExperience.map(e => e.id === id ? { ...e, hidden: !e.hidden } : e);
    const target = list.find(e => e.id === id);
    handleSaveData(
      { ...content, logicExperience: list },
      target?.hidden ? 'Experience hidden from website.' : 'Experience is now visible on website.'
    );
  };

  // --- AESTHETICS EXPERIENCE HANDLERS ---
  const handleSaveAestheticsExperience = (item: AestheticsExperienceItem) => {
    const list = [...content.aestheticsExperience];
    const index = list.findIndex(e => e.id === item.id);

    if (index >= 0) {
      list[index] = item;
    } else {
      list.unshift(item);
    }

    handleSaveData({ ...content, aestheticsExperience: list }, 'Creative Journey experience saved!');
    setEditingAestheticsExperience(null);
  };

  const handleDeleteAestheticsExperience = (id: string) => {
    if (!window.confirm('Are you sure you want to delete this creative experience?')) return;
    const list = content.aestheticsExperience.filter(e => e.id !== id);
    handleSaveData({ ...content, aestheticsExperience: list }, 'Creative experience deleted.');
  };

  const handleMoveAestheticsExperience = (index: number, direction: 'up' | 'down') => {
    const list = [...content.aestheticsExperience];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= list.length) return;
    const temp = list[index];
    list[index] = list[targetIndex];
    list[targetIndex] = temp;
    handleSaveData({ ...content, aestheticsExperience: list }, 'Creative experience order updated.');
  };

  const handleToggleAestheticsExperienceVisibility = (id: string) => {
    const list = content.aestheticsExperience.map(e => e.id === id ? { ...e, hidden: !e.hidden } : e);
    const target = list.find(e => e.id === id);
    handleSaveData(
      { ...content, aestheticsExperience: list },
      target?.hidden ? 'Creative experience hidden from website.' : 'Creative experience is now visible on website.'
    );
  };

  // --- VIDEO REELS HANDLERS ---
  const handleSaveVideoReel = (item: ShowcaseReel) => {
    const list = [...(content.videoReels || [])];
    const index = list.findIndex(v => v.id === item.id);

    if (index >= 0) {
      list[index] = item;
    } else {
      list.unshift(item);
    }

    handleSaveData({ ...content, videoReels: list }, 'Video Showcase reel saved!');
    setEditingVideoReel(null);
  };

  const handleDeleteVideoReel = (id: string) => {
    if (!window.confirm('Are you sure you want to delete this video reel?')) return;
    const list = (content.videoReels || []).filter(v => v.id !== id);
    handleSaveData({ ...content, videoReels: list }, 'Video reel deleted.');
  };

  const handleMoveVideoReel = (index: number, direction: 'up' | 'down') => {
    const list = [...(content.videoReels || [])];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= list.length) return;
    const temp = list[index];
    list[index] = list[targetIndex];
    list[targetIndex] = temp;
    handleSaveData({ ...content, videoReels: list }, 'Video reel order updated.');
  };

  // --- SETTINGS HANDLERS ---
  const handleResetToDefaults = () => {
    if (window.confirm('WARNING: This will reset all testimonials, journeys, and video reels back to factory defaults. Continue?')) {
      const resetData = resetStoredContent();
      setContent(resetData);
      showToast('Content successfully reset to default portfolio data.');
    }
  };

  const handleExport = () => {
    const json = exportContentJSON();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `portfolio-content-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON exported!');
  };

  const handleImport = () => {
    if (!importJsonText.trim()) return;
    const res = importContentJSON(importJsonText);
    if (res.success) {
      setContent(getStoredContent());
      setImportJsonText('');
      showToast('Backup JSON successfully imported!');
    } else {
      alert(`Import error: ${res.error}`);
    }
  };

  const sqlSchemaSnippet = `-- 1. Create table for portfolio content
create table if not exists portfolio_content (
  id text primary key,
  data jsonb not null,
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

-- 2. Enable Row Level Security (RLS)
alter table portfolio_content enable row level security;

-- 3. Policy: Public visitors can view the portfolio
create policy "Public can read portfolio content"
  on portfolio_content for select
  using (true);

-- 4. Policy: Authenticated admin can save edits
create policy "Admin can modify portfolio content"
  on portfolio_content for all
  using (auth.role() = 'authenticated');`;

  const copySqlSnippet = () => {
    navigator.clipboard.writeText(sqlSchemaSnippet);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2500);
    showToast('SQL Schema copied to clipboard!');
  };

  // --- RENDER: LOGIN FORM IF NOT AUTHENTICATED ---
  if (!isAuthenticated) {
    return (
      <div className="admin-login-wrapper">
        <div className="admin-login-backdrop" aria-hidden="true" />

        <div className="admin-login-shell">
          {/* Left Pane: Clean Pill-Style Sign-In Form */}
          <div className="admin-login-form-pane">
            <div className="admin-login-brand">
              <span className="admin-login-brand-name">pramuditha.dev</span>
              <span className="admin-login-brand-tag">ADMIN</span>
            </div>

            <h2 className="admin-login-title">
              Enter your
              <br />
              studio panel
            </h2>

            <p className="admin-login-desc">
              Sign in with your Supabase Admin Account to manage projects, journeys, and media.
            </p>

            <form onSubmit={handleLogin} className="admin-login-form">
              <div className="admin-login-field">
                <label className="sr-only" htmlFor="admin-email-input">
                  Admin Email
                </label>
                <input
                  id="admin-email-input"
                  type="email"
                  className="admin-login-pill-input"
                  placeholder="Admin email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoFocus
                  required
                />
              </div>

              <div className="admin-login-field admin-login-field--password">
                <label className="sr-only" htmlFor="admin-password-input">
                  Admin Password
                </label>
                <input
                  id="admin-password-input"
                  type={showPassword ? 'text' : 'password'}
                  className="admin-login-pill-input"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="admin-password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  <Icon icon={showPassword ? 'mdi:eye-off-outline' : 'mdi:eye-outline'} />
                </button>
              </div>

              {authError && <div className="admin-error-text">{authError}</div>}

              <button type="submit" disabled={isLoggingIn} className="admin-login-submit-btn">
                <span>{isLoggingIn ? 'Verifying...' : 'Sign In'}</span>
                <Icon icon="mdi:arrow-right" />
              </button>
            </form>

            <div className="admin-login-footer">
              <span>Want to return to site?</span>
              <button type="button" onClick={onNavigateHome} className="admin-link-btn">
                Back to Portfolio
              </button>
            </div>
          </div>

          {/* Right Pane: Character Banner Visual + Floating Callout Pins */}
          <div className="admin-login-visual-pane" aria-hidden="true">
            <div className="admin-login-visual-surface">
              <img
                src="/images/admin-login-banner.avif"
                alt=""
                className="admin-login-visual-img"
              />
              <div className="admin-login-visual-overlay" />

              {/* Floating Glass Pin 1: Top-left */}
              <div className="admin-vis-pin admin-vis-pin--top">
                <span className="admin-vis-pin-stem" />
                <div className="admin-vis-pill-card">
                  <span className="admin-vis-pill-icon">
                    <Icon icon="mdi:shield-lock-outline" />
                  </span>
                  <div>
                    <small>Supabase Auth</small>
                    <strong>RLS Protected</strong>
                  </div>
                </div>
              </div>

              {/* Floating Glass Pin 2: Mid-right */}
              <div className="admin-vis-pin admin-vis-pin--mid">
                <div className="admin-vis-glass-card">
                  <span className="admin-vis-glass-title">
                    {isCloudActive ? 'Live Sync' : 'Local Mode'}
                  </span>
                  <span className="admin-vis-glass-sub">
                    Manage projects, journeys &amp; showcase reels
                  </span>
                </div>
                <span className="admin-vis-pin-stem admin-vis-pin-stem--down" />
              </div>

              {/* Floating Pill 3: Bottom-center */}
              <div className="admin-vis-pin admin-vis-pin--bottom">
                <span className="admin-vis-route-badge">pramuditha.studio</span>
                <span className="admin-vis-route-dot" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- RENDER: AUTHENTICATED DASHBOARD ---
  const totalReviews =
    content.logicTestimonials.length + content.aestheticsTestimonials.length;
  const totalMilestones =
    content.logicExperience.length + content.aestheticsExperience.length;
  const totalMediaItems =
    Object.keys(content.projectCustomImages || {}).length + (content.videoReels || []).length;

  type RoleTrack = 'developer' | 'designer' | 'settings';
  const activeTrack: RoleTrack =
    currentTab === 'settings'
      ? 'settings'
      : currentTab.startsWith('aesthetics')
        ? 'designer'
        : 'developer';

  const trackTabs: Record<
    Exclude<RoleTrack, 'settings'>,
    Array<{ id: AdminTab; label: string; icon: string; count: number }>
  > = {
    developer: [
      { id: 'logic-journey', label: 'Journey', icon: 'mdi:timeline-text-outline', count: content.logicExperience.length },
      { id: 'logic-testimonials', label: 'Testimonials', icon: 'mdi:code-tags', count: content.logicTestimonials.length },
      { id: 'project-media', label: 'Repo Media', icon: 'mdi:folder-multiple-image', count: allAdminProjects.length },
    ],
    designer: [
      { id: 'aesthetics-journey', label: 'Journey', icon: 'mdi:movie-open-outline', count: content.aestheticsExperience.length },
      { id: 'aesthetics-testimonials', label: 'Testimonials', icon: 'mdi:palette-outline', count: content.aestheticsTestimonials.length },
      { id: 'aesthetics-videos', label: 'Video Reels', icon: 'mdi:video-vintage', count: (content.videoReels || []).length },
    ],
  };

  return (
    <div className={`admin-dashboard-container is-track-${activeTrack}`}>
      {/* Toast Notification */}
      {toastMessage && (
        <div className="admin-toast">
          <Icon icon="mdi:check-circle-outline" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Pill Schedule / Status Bar */}
      <header className="admin-schedule-bar">
        <div className="admin-schedule-dark-segment">
          <div className="admin-header-brand">
            <div className={`admin-badge-dot ${isCloudActive ? 'cloud' : ''}`} />
            <span className="admin-schedule-brand-name">pramuditha.studio</span>
          </div>

          <div className="admin-schedule-status-pill">
            <Icon icon={isCloudActive ? 'mdi:cloud-check' : 'mdi:database-outline'} />
            <span>{isCloudActive ? 'Supabase Live Sync' : 'Local Mode'}</span>
          </div>
        </div>

        <div className="admin-schedule-lime-segment">
          <span className="admin-schedule-summary">
            {totalReviews + totalMilestones + totalMediaItems} active entries
          </span>

          <div className="admin-header-actions">
            <button type="button" onClick={onNavigateHome} className="admin-schedule-action-btn">
              <span>View Site</span>
              <Icon icon="mdi:arrow-top-right" />
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="admin-schedule-action-btn is-logout"
            >
              <Icon icon="mdi:logout" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Workspace Hero Title + KPI Counters */}
      <section className="admin-workspace-hero" aria-label="Workspace overview">
        <div className="admin-workspace-title-group">
          <button
            type="button"
            className="admin-workspace-back-btn"
            onClick={onNavigateHome}
            title="Back to Portfolio"
            aria-label="Back to Portfolio"
          >
            <Icon icon="mdi:arrow-left" />
          </button>

          <h1 className="admin-workspace-heading">
            W<span className="admin-workspace-o">O</span>RKSPACE
          </h1>

          {/* Simple 3-Way Role Track Switcher: Developer | Designer | Settings */}
          <div className="admin-track-switcher" role="tablist" aria-label="Workspace Track">
            <button
              type="button"
              role="tab"
              aria-selected={activeTrack === 'developer'}
              className={`admin-track-btn is-dev ${activeTrack === 'developer' ? 'active' : ''}`}
              onClick={() => {
                if (activeTrack !== 'developer') setCurrentTab('logic-journey');
              }}
            >
              <Icon icon="mdi:code-braces" />
              <span>Developer</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTrack === 'designer'}
              className={`admin-track-btn is-design ${activeTrack === 'designer' ? 'active' : ''}`}
              onClick={() => {
                if (activeTrack !== 'designer') setCurrentTab('aesthetics-journey');
              }}
            >
              <Icon icon="mdi:palette-outline" />
              <span>Designer</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTrack === 'settings'}
              className={`admin-track-btn is-settings ${activeTrack === 'settings' ? 'active' : ''}`}
              onClick={() => setCurrentTab('settings')}
            >
              <Icon icon="mdi:cog-outline" />
              <span>Settings</span>
            </button>
          </div>
        </div>

        <div className="admin-workspace-kpis">
          <div className="admin-kpi-stat">
            <strong>{totalReviews}</strong>
            <span>Reviews</span>
          </div>
          <div className="admin-kpi-stat">
            <strong>{totalMilestones}</strong>
            <span>Milestones</span>
          </div>
          <div className="admin-kpi-stat">
            <strong>{allAdminProjects.length}</strong>
            <span>Repos</span>
          </div>
        </div>
      </section>

      {/* Clean Single-Column Workspace Body with Track Sub-tabs */}
      <div className="admin-workspace-body is-clean-layout">
        <div className="admin-workspace-main-col">
          {activeTrack !== 'settings' && (
            <nav ref={tabBarRef} className="admin-tab-bar" aria-label={`${activeTrack} sections`}>
              <span className={`admin-track-badge is-${activeTrack}`}>
                {activeTrack === 'developer' ? 'DEVELOPER TRACK' : 'DESIGNER TRACK'}
              </span>
              {trackTabs[activeTrack].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className={`admin-tab-item ${currentTab === tab.id ? 'active' : ''}`}
                  onClick={() => setCurrentTab(tab.id)}
                >
                  <Icon icon={tab.icon} />
                  <span>{tab.label}</span>
                  <span className="admin-tab-count">{tab.count}</span>
                </button>
              ))}
            </nav>
          )}

          {/* Main Content Area */}
          <main className="admin-main-content">
        {/* TAB 1: LOGIC TESTIMONIALS */}
        {currentTab === 'logic-testimonials' && (
          <div className="admin-section">
            <div className="admin-section-header">
              <div>
                <h2 className="admin-section-heading">Logic &amp; Systems Testimonials</h2>
                <p className="admin-section-subheading">Manage peer reviews and recommendations on the Logic subpage.</p>
              </div>
              <button
                type="button"
                className="admin-primary-btn"
                onClick={() =>
                  setEditingTestimonial({
                    type: 'logic',
                    item: {
                      id: `log-test-${Date.now()}`,
                      name: '',
                      role: '',
                      avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=P`,
                      text: ''
                    }
                  })
                }
              >
                <Icon icon="mdi:plus" />
                <span>Add Testimonial</span>
              </button>
            </div>

            <div className="admin-cards-list">
              {content.logicTestimonials.length === 0 ? (
                <div className="admin-empty-state">No testimonials found. Click "Add Testimonial" to create one.</div>
              ) : (
                content.logicTestimonials.map((t, idx) => (
                  <div key={t.id} className="admin-card-item">
                    <div className="admin-card-header">
                      <div className="admin-avatar-preview">
                        <img src={t.avatarUrl} alt={t.name} />
                      </div>
                      <div className="admin-card-meta">
                        <h4 className="admin-card-title">{t.name || 'Untitled Person'}</h4>
                        <span className="admin-card-role">{t.role || 'No role provided'}</span>
                      </div>
                      <div className="admin-item-actions">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMoveTestimonial(idx, 'up', 'logic')}
                          className="admin-icon-action-btn"
                          title="Move up"
                        >
                          <Icon icon="mdi:arrow-up" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === content.logicTestimonials.length - 1}
                          onClick={() => handleMoveTestimonial(idx, 'down', 'logic')}
                          className="admin-icon-action-btn"
                          title="Move down"
                        >
                          <Icon icon="mdi:arrow-down" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingTestimonial({ type: 'logic', item: { ...t } })}
                          className="admin-icon-action-btn edit"
                          title="Edit"
                        >
                          <Icon icon="mdi:pencil-outline" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteTestimonial(t.id, 'logic')}
                          className="admin-icon-action-btn delete"
                          title="Delete"
                        >
                          <Icon icon="mdi:trash-can-outline" />
                        </button>
                      </div>
                    </div>
                    <p className="admin-card-body-text">{t.text}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 2: LOGIC DEVELOPER JOURNEY */}
        {currentTab === 'logic-journey' && (
          <div className="admin-section">
            <div className="admin-section-header">
              <div>
                <h2 className="admin-section-heading">Logic: Developer Journey Timeline</h2>
                <p className="admin-section-subheading">Manage work experience, roles, and accomplishments for the Logic subpage.</p>
              </div>
              <button
                type="button"
                className="admin-primary-btn"
                onClick={() =>
                  setEditingExperience({
                    item: {
                      id: `exp-${Date.now()}`,
                      company: '',
                      role: '',
                      title: '',
                      duration: `${new Date().getFullYear()} - Present`,
                      tech: ['React', 'TypeScript'],
                      accomplishments: ['']
                    },
                    rawTech: 'React, TypeScript'
                  })
                }
              >
                <Icon icon="mdi:plus" />
                <span>Add Experience</span>
              </button>
            </div>

            <div className="admin-cards-list">
              {content.logicExperience.length === 0 ? (
                <div className="admin-empty-state">No experience entries found. Click "Add Experience" to create one.</div>
              ) : (
                content.logicExperience.map((exp, idx) => (
                  <div key={exp.id} className={`admin-card-item${exp.hidden ? ' is-hidden' : ''}`}>
                    <div className="admin-card-header">
                      <div className="admin-card-meta">
                        <div className="admin-meta-tag-row">
                          <span className="admin-pill-tag">{exp.duration}</span>
                          {exp.hidden && (
                            <span className="admin-hidden-badge">
                              <Icon icon="mdi:eye-off-outline" />
                              <span>Hidden from Site</span>
                            </span>
                          )}
                        </div>
                        <h4 className="admin-card-title">
                          {exp.title} <span className="highlight-company">@ {exp.company}</span>
                        </h4>
                        <span className="admin-card-role">{exp.role}</span>
                      </div>
                      <div className="admin-item-actions">
                        <button
                          type="button"
                          onClick={() => handleToggleExperienceVisibility(exp.id)}
                          className={`admin-icon-action-btn ${exp.hidden ? 'hidden-state' : 'visible-state'}`}
                          title={exp.hidden ? "Currently HIDDEN from site. Click to SHOW." : "Currently VISIBLE on site. Click to HIDE."}
                        >
                          <Icon icon={exp.hidden ? "mdi:eye-off-outline" : "mdi:eye-outline"} />
                        </button>
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMoveExperience(idx, 'up')}
                          className="admin-icon-action-btn"
                          title="Move up"
                        >
                          <Icon icon="mdi:arrow-up" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === content.logicExperience.length - 1}
                          onClick={() => handleMoveExperience(idx, 'down')}
                          className="admin-icon-action-btn"
                          title="Move down"
                        >
                          <Icon icon="mdi:arrow-down" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingExperience({ item: { ...exp }, rawTech: exp.tech.join(', ') })}
                          className="admin-icon-action-btn edit"
                          title="Edit"
                        >
                          <Icon icon="mdi:pencil-outline" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteExperience(exp.id)}
                          className="admin-icon-action-btn delete"
                          title="Delete"
                        >
                          <Icon icon="mdi:trash-can-outline" />
                        </button>
                      </div>
                    </div>

                    <div className="admin-experience-bullets">
                      <strong>Accomplishments ({exp.accomplishments.length}):</strong>
                      <ul>
                        {exp.accomplishments.map((acc, aIdx) => (
                          <li key={aIdx}>{acc}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="admin-tags-row">
                      {exp.tech.map((t, tIdx) => (
                        <span key={tIdx} className="admin-tech-tag">{t}</span>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 3: VIDEO SHOWCASE REELS */}
        {currentTab === 'aesthetics-videos' && (
          <div className="admin-section">
            <div className="admin-section-header">
              <div>
                <h2 className="admin-section-heading">Aesthetics: Video Showcase Reels</h2>
                <p className="admin-section-subheading">
                  Manage featured video editing, motion graphics, and VFX reels shown on the Aesthetics page.
                </p>
              </div>
              <button
                type="button"
                className="admin-primary-btn"
                onClick={() =>
                  setEditingVideoReel({
                    item: {
                      id: `video-${Date.now()}`,
                      title: '',
                      year: `${new Date().getFullYear()}`,
                      duration: '1 MIN 30 SEC',
                      rating: '9.0',
                      role: 'Video Editing',
                      tags: ['Cinematic', 'Motion Graphics'],
                      description: '',
                      thumbnail: '',
                      videoUrl: ''
                    },
                    rawTags: 'Cinematic, Motion Graphics'
                  })
                }
              >
                <Icon icon="mdi:plus" />
                <span>Add Video Reel</span>
              </button>
            </div>

            <div className="admin-cards-list">
              {(!content.videoReels || content.videoReels.length === 0) ? (
                <div className="admin-empty-state">No video reels found. Click "Add Video Reel" to create one.</div>
              ) : (
                content.videoReels.map((reel, idx) => (
                  <div key={reel.id} className="admin-card-item admin-video-card-item">
                    <div className="admin-video-row">
                      <div className="admin-video-thumb-preview">
                        {reel.thumbnail ? (
                          <img src={reel.thumbnail} alt={reel.title} />
                        ) : (
                          <div className="admin-video-thumb-placeholder">
                            <Icon icon="mdi:video-outline" />
                          </div>
                        )}
                        <div className="admin-video-play-badge">
                          <Icon icon="mdi:play" />
                        </div>
                      </div>

                      <div className="admin-video-info-col">
                        <div className="admin-video-top-meta">
                          <span className="admin-pill-tag">{reel.year} &nbsp;•&nbsp; {reel.duration}</span>
                          <span className="admin-video-role-tag">{reel.role}</span>
                        </div>
                        <h4 className="admin-card-title">{reel.title || 'Untitled Video Reel'}</h4>
                        <a
                          href={reel.videoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="admin-video-url-link"
                          title="Open video URL"
                        >
                          <Icon icon="mdi:link-variant" />
                          <span>{reel.videoUrl || 'No URL specified'}</span>
                        </a>
                        <p className="admin-card-body-text">{reel.description}</p>
                        <div className="admin-tags-row">
                          {reel.tags.map((tag, tIdx) => (
                            <span key={tIdx} className="admin-tech-tag">{tag}</span>
                          ))}
                        </div>
                      </div>

                      <div className="admin-item-actions vertical">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMoveVideoReel(idx, 'up')}
                          className="admin-icon-action-btn"
                          title="Move up"
                        >
                          <Icon icon="mdi:arrow-up" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === content.videoReels.length - 1}
                          onClick={() => handleMoveVideoReel(idx, 'down')}
                          className="admin-icon-action-btn"
                          title="Move down"
                        >
                          <Icon icon="mdi:arrow-down" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingVideoReel({ item: { ...reel }, rawTags: reel.tags.join(', ') })}
                          className="admin-icon-action-btn edit"
                          title="Edit video reel"
                        >
                          <Icon icon="mdi:pencil-outline" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteVideoReel(reel.id)}
                          className="admin-icon-action-btn delete"
                          title="Delete video reel"
                        >
                          <Icon icon="mdi:trash-can-outline" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 4: AESTHETICS TESTIMONIALS */}
        {currentTab === 'aesthetics-testimonials' && (
          <div className="admin-section">
            <div className="admin-section-header">
              <div>
                <h2 className="admin-section-heading">Aesthetics &amp; Motion Client Feedback</h2>
                <p className="admin-section-subheading">Manage creative client feedback and reviews on Aesthetics &amp; Motion.</p>
              </div>
              <button
                type="button"
                className="admin-primary-btn"
                onClick={() =>
                  setEditingTestimonial({
                    type: 'aesthetics',
                    item: {
                      id: `aes-test-${Date.now()}`,
                      name: '',
                      role: '',
                      avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=A`,
                      text: ''
                    }
                  })
                }
              >
                <Icon icon="mdi:plus" />
                <span>Add Client Feedback</span>
              </button>
            </div>

            <div className="admin-cards-list">
              {content.aestheticsTestimonials.length === 0 ? (
                <div className="admin-empty-state">No feedback entries found. Click "Add Client Feedback" to create one.</div>
              ) : (
                content.aestheticsTestimonials.map((t, idx) => (
                  <div key={t.id} className="admin-card-item">
                    <div className="admin-card-header">
                      <div className="admin-avatar-preview">
                        <img src={t.avatarUrl} alt={t.name} />
                      </div>
                      <div className="admin-card-meta">
                        <h4 className="admin-card-title">{t.name || 'Untitled Person'}</h4>
                        <span className="admin-card-role">{t.role || 'No role provided'}</span>
                      </div>
                      <div className="admin-item-actions">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMoveTestimonial(idx, 'up', 'aesthetics')}
                          className="admin-icon-action-btn"
                          title="Move up"
                        >
                          <Icon icon="mdi:arrow-up" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === content.aestheticsTestimonials.length - 1}
                          onClick={() => handleMoveTestimonial(idx, 'down', 'aesthetics')}
                          className="admin-icon-action-btn"
                          title="Move down"
                        >
                          <Icon icon="mdi:arrow-down" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingTestimonial({ type: 'aesthetics', item: { ...t } })}
                          className="admin-icon-action-btn edit"
                          title="Edit"
                        >
                          <Icon icon="mdi:pencil-outline" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteTestimonial(t.id, 'aesthetics')}
                          className="admin-icon-action-btn delete"
                          title="Delete"
                        >
                          <Icon icon="mdi:trash-can-outline" />
                        </button>
                      </div>
                    </div>
                    <p className="admin-card-body-text">{t.text}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 5: AESTHETICS CREATIVE JOURNEY */}
        {currentTab === 'aesthetics-journey' && (
          <div className="admin-section">
            <div className="admin-section-header">
              <div>
                <h2 className="admin-section-heading">Aesthetics: Creative Journey Timeline</h2>
                <p className="admin-section-subheading">Manage milestones for video editing, graphics, and visual creative roles.</p>
              </div>
              <button
                type="button"
                className="admin-primary-btn"
                onClick={() =>
                  setEditingAestheticsExperience({
                    item: {
                      id: `aes-exp-${Date.now()}`,
                      company: '',
                      role: '',
                      title: '',
                      duration: `${new Date().getFullYear()} - Present`,
                      accomplishments: ['']
                    }
                  })
                }
              >
                <Icon icon="mdi:plus" />
                <span>Add Creative Experience</span>
              </button>
            </div>

            <div className="admin-cards-list">
              {content.aestheticsExperience.length === 0 ? (
                <div className="admin-empty-state">No creative milestones found. Click "Add Creative Experience" to create one.</div>
              ) : (
                content.aestheticsExperience.map((exp, idx) => (
                  <div key={exp.id} className={`admin-card-item${exp.hidden ? ' is-hidden' : ''}`}>
                    <div className="admin-card-header">
                      <div className="admin-card-meta">
                        <div className="admin-meta-tag-row">
                          <span className="admin-pill-tag">{exp.duration}</span>
                          {exp.hidden && (
                            <span className="admin-hidden-badge">
                              <Icon icon="mdi:eye-off-outline" />
                              <span>Hidden from Site</span>
                            </span>
                          )}
                        </div>
                        <h4 className="admin-card-title">
                          {exp.title} <span className="highlight-company">@ {exp.company}</span>
                        </h4>
                        <span className="admin-card-role">{exp.role}</span>
                      </div>
                      <div className="admin-item-actions">
                        <button
                          type="button"
                          onClick={() => handleToggleAestheticsExperienceVisibility(exp.id)}
                          className={`admin-icon-action-btn ${exp.hidden ? 'hidden-state' : 'visible-state'}`}
                          title={exp.hidden ? "Currently HIDDEN from site. Click to SHOW." : "Currently VISIBLE on site. Click to HIDE."}
                        >
                          <Icon icon={exp.hidden ? "mdi:eye-off-outline" : "mdi:eye-outline"} />
                        </button>
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMoveAestheticsExperience(idx, 'up')}
                          className="admin-icon-action-btn"
                          title="Move up"
                        >
                          <Icon icon="mdi:arrow-up" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === content.aestheticsExperience.length - 1}
                          onClick={() => handleMoveAestheticsExperience(idx, 'down')}
                          className="admin-icon-action-btn"
                          title="Move down"
                        >
                          <Icon icon="mdi:arrow-down" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingAestheticsExperience({ item: { ...exp } })}
                          className="admin-icon-action-btn edit"
                          title="Edit"
                        >
                          <Icon icon="mdi:pencil-outline" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteAestheticsExperience(exp.id)}
                          className="admin-icon-action-btn delete"
                          title="Delete"
                        >
                          <Icon icon="mdi:trash-can-outline" />
                        </button>
                      </div>
                    </div>

                    <div className="admin-experience-bullets">
                      <strong>Accomplishments ({exp.accomplishments.length}):</strong>
                      <ul>
                        {exp.accomplishments.map((acc, aIdx) => (
                          <li key={aIdx}>{acc}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB: PROJECT & REPO MEDIA UPLOAD */}
        {currentTab === 'project-media' && (
          <div className="admin-section">
            <div className="admin-section-header">
              <div>
                <h2 className="admin-section-heading">Project &amp; Repo Card Media Manager</h2>
                <p className="admin-section-subheading">
                  Upload custom screenshots, live previews, or banners to each project card on your portfolio. Uploaded images instantly reflect on the showcase cards and inspector modal.
                </p>
              </div>
            </div>

            <div className="admin-media-manager-layout">
              {/* Left: Project Selector */}
              <div className="admin-project-selector-panel">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', marginBottom: '0.35rem' }}>
                  <h3 className="admin-project-selector-title" style={{ margin: 0 }}>
                    Select Repo / Project ({allAdminProjects.length})
                  </h3>
                  <input
                    type="search"
                    className="admin-media-url-input admin-project-search-input"
                    placeholder="Search repos & projects..."
                    value={projectMediaSearch}
                    onChange={(e) => setProjectMediaSearch(e.target.value)}
                    aria-label="Filter projects"
                  />
                </div>

                <div className="admin-project-list">
                {allAdminProjects
                  .filter((p) => {
                    const q = projectMediaSearch.trim().toLowerCase();
                    if (!q) return true;
                    return (
                      p.title.toLowerCase().includes(q) ||
                      p.repoName.toLowerCase().includes(q) ||
                      p.categoryLabel.toLowerCase().includes(q)
                    );
                  })
                  .map((proj) => {
                    const customList = getProjectCustomImagesEntry(proj.id, proj.repoName);
                    const isRemoved = customList && (customList.length === 0 || customList[0] === 'none');
                    const hasCustom = customList && customList.length > 0 && customList[0] !== 'none';
                    const count = isRemoved ? 0 : (hasCustom ? customList.length : proj.defaultImages.length);
                    const isSelected = selectedProjectMediaId === proj.id || selectedProjectMediaId === proj.repoName;

                    return (
                      <button
                        key={proj.id}
                        type="button"
                        className={`admin-project-select-item ${isSelected ? 'active' : ''}`}
                        onClick={() => {
                          setSelectedProjectMediaId(proj.id);
                          if (window.innerWidth <= 900) {
                            window.requestAnimationFrame(() => {
                              mediaEditorRef.current?.scrollIntoView({
                                behavior: 'smooth',
                                block: 'start',
                              });
                            });
                          }
                        }}
                      >
                        <div className="admin-project-select-info">
                          <span className="admin-project-select-name">{proj.title}</span>
                          <span className="admin-project-select-cat">{proj.categoryLabel}</span>
                        </div>
                        {isRemoved ? (
                          <span className="admin-project-img-count removed" title="Image removed by admin">
                            No img
                          </span>
                        ) : hasCustom ? (
                          <span className="admin-project-img-count custom" title="Custom image uploaded">
                            {count} img
                          </span>
                        ) : (
                          <span className="admin-project-img-count" title="Default project graphics">
                            {count} img
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right: Media Editor Pane */}
              {(() => {
                const activeProject =
                  allAdminProjects.find((p) => p.id === selectedProjectMediaId || p.repoName === selectedProjectMediaId) ||
                  allAdminProjects[0];
                const customList = getProjectCustomImagesEntry(activeProject.id, activeProject.repoName);
                const isImageRemoved = Boolean(customList && (customList.length === 0 || customList[0] === 'none'));
                const hasCustomMedia = Boolean(customList && customList.length > 0 && customList[0] !== 'none');
                const activeImages = isImageRemoved
                  ? []
                  : (hasCustomMedia ? (customList as string[]) : activeProject.defaultImages);

                return (
                  <div ref={mediaEditorRef} className="admin-media-editor-panel">
                    <div className="admin-media-editor-header">
                      <div>
                        <h3 className="admin-media-project-title">{activeProject.title}</h3>
                        <p className="admin-media-project-sub">{activeProject.tagline}</p>
                      </div>

                      <div className="admin-media-header-actions">
                        {!isImageRemoved && activeImages.length > 0 && (
                          <button
                            type="button"
                            className="admin-danger-btn"
                            onClick={() => handleRemoveCardImage(activeProject.id, activeProject.repoName)}
                            title="Remove preview image completely from this repo card"
                          >
                            <Icon icon="mdi:image-off-outline" />
                            <span>Remove Image</span>
                          </button>
                        )}

                        {(isImageRemoved || hasCustomMedia) && activeProject.defaultImages.length > 0 && (
                          <button
                            type="button"
                            className="admin-secondary-btn"
                            onClick={() => handleResetProjectMedia(activeProject.id, activeProject.repoName)}
                            title="Restore original default project graphic / screenshot"
                          >
                            <Icon icon="mdi:restore" />
                            <span>Restore Default Image</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Upload Dropzone */}
                    <div className="admin-media-upload-box">
                      <div className="admin-upload-icon-wrap">
                        <Icon icon="mdi:cloud-upload-outline" />
                      </div>
                      <p className="admin-upload-prompt-text">
                        Click or browse to upload an image from your computer
                      </p>
                      <p className="admin-upload-hint">
                        Supports PNG, JPG, WebP, SVG. Automatically optimized client-side for fast loading.
                      </p>
                      <button type="button" className="admin-upload-btn-styled">
                        <Icon icon="mdi:folder-upload-outline" />
                        <span>Choose File to Upload</span>
                      </button>
                      <input
                        type="file"
                        accept="image/*"
                        className="admin-file-input-hidden"
                        onChange={(e) => handleImageFileUpload(e, activeProject.id, activeProject.repoName)}
                        aria-label="Upload project image"
                      />
                    </div>

                    {/* Direct Image URL input */}
                    <div className="admin-media-url-row">
                      <input
                        type="url"
                        className="admin-media-url-input"
                        placeholder="Or paste an external image URL (e.g. https://... or Supabase Storage link)"
                        value={newMediaUrlInput}
                        onChange={(e) => setNewMediaUrlInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddProjectImage(activeProject.id, newMediaUrlInput, activeProject.repoName);
                          }
                        }}
                      />
                      <button
                        type="button"
                        className="admin-media-add-url-btn"
                        onClick={() => handleAddProjectImage(activeProject.id, newMediaUrlInput, activeProject.repoName)}
                      >
                        <Icon icon="mdi:plus" />
                        <span>Add URL</span>
                      </button>
                    </div>

                    {/* Current Images Gallery */}
                    <div className="admin-media-gallery-section">
                      <h4 className="admin-gallery-title">
                        Assigned Media Gallery ({activeImages.length})
                        {isImageRemoved
                          ? ' · Image Removed'
                          : hasCustomMedia
                          ? ' · Custom Admin Uploads'
                          : ' · Default Project Graphics'}
                      </h4>

                      {isImageRemoved ? (
                        <div className="admin-media-empty-card">
                          <Icon icon="mdi:image-off-outline" width="40" height="40" color="#ff6b6b" />
                          <h4>Image Removed from this Repo Card</h4>
                          <p>
                            This card currently has no image assigned and will display the clean window header placeholder on your live portfolio.
                          </p>
                          {activeProject.defaultImages.length > 0 && (
                            <button
                              type="button"
                              className="admin-secondary-btn"
                              onClick={() => handleResetProjectMedia(activeProject.id, activeProject.repoName)}
                              style={{ marginTop: '0.4rem' }}
                            >
                              <Icon icon="mdi:restore" />
                              <span>Restore Default Image</span>
                            </button>
                          )}
                        </div>
                      ) : activeImages.length === 0 ? (
                        <div className="admin-media-empty-card">
                          <Icon icon="mdi:image-outline" width="40" height="40" />
                          <h4>No Image Assigned</h4>
                          <p>
                            This repo currently has no preview image. Upload a screenshot above or paste an image URL to assign one.
                          </p>
                        </div>
                      ) : (
                        <div className="admin-media-cards-grid">
                          {activeImages.map((imgUrl, imgIdx) => {
                            const isHero = imgIdx === 0;

                            return (
                              <div key={imgIdx} className={`admin-media-card ${isHero ? 'is-hero' : ''}`}>
                                <div className="admin-media-thumb-wrap">
                                  <img
                                    src={imgUrl}
                                    alt={`Screenshot ${imgIdx + 1}`}
                                    className="admin-media-thumb-img"
                                  />
                                  {isHero && (
                                    <span className="admin-hero-badge">
                                      <Icon icon="mdi:star" /> Hero Card Image
                                    </span>
                                  )}
                                </div>

                                <div className="admin-media-card-actions">
                                  {!isHero && hasCustomMedia ? (
                                    <button
                                      type="button"
                                      className="admin-make-hero-btn"
                                      onClick={() => handleMakeHeroProjectImage(activeProject.id, imgIdx, activeProject.repoName)}
                                      title="Make this the primary hero image for the repo card"
                                    >
                                      <Icon icon="mdi:arrow-up-bold" />
                                      <span>Make Hero</span>
                                    </button>
                                  ) : (
                                    <span style={{ fontSize: '0.7rem', opacity: 0.6 }}>Image #{imgIdx + 1}</span>
                                  )}

                                  <button
                                    type="button"
                                    className="admin-delete-media-btn"
                                    onClick={() => {
                                      if (hasCustomMedia) {
                                        handleRemoveProjectImage(activeProject.id, imgIdx, activeProject.repoName);
                                      } else {
                                        handleRemoveCardImage(activeProject.id, activeProject.repoName);
                                      }
                                    }}
                                    title="Remove this image from the repo card"
                                    aria-label="Remove image"
                                  >
                                    <Icon icon="mdi:trash-can-outline" width="16" height="16" />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {/* TAB 6: SETTINGS & SUPABASE */}
        {currentTab === 'settings' && (
          <div className="admin-section settings-section">
            <h2 className="admin-section-heading">Settings &amp; Cloud Database</h2>
            <p className="admin-section-subheading">Manage your Supabase cloud synchronization, backup and restore data.</p>

            <div className="admin-settings-grid">
              {/* Supabase Cloud Setup Card */}
              <div className="admin-settings-card full-width">
                <h3 className="settings-card-title">
                  <Icon icon={isCloudActive ? 'mdi:cloud-check' : 'mdi:cloud-upload-outline'} />
                  <span>Supabase Cloud Integration</span>
                  {isCloudActive ? (
                    <span className="admin-status-pill success">Connected &amp; Live Sync Active</span>
                  ) : (
                    <span className="admin-status-pill warning">Not Connected</span>
                  )}
                </h3>

                <p className="settings-card-desc">
                  When connected to Supabase, any edits you make in the Admin Panel (from your laptop or mobile) are saved to a secure PostgreSQL database and <strong>immediately update the site for all visitors worldwide</strong>.
                </p>

                <div className="admin-supabase-guide">
                  <h4 className="supabase-guide-title">
                    <Icon icon="mdi:numeric-1-circle" />
                    <span>Quick 60-Second Setup:</span>
                  </h4>
                  <ol className="supabase-steps-list">
                    <li>Create a free project at <a href="https://supabase.com" target="_blank" rel="noreferrer">supabase.com</a>.</li>
                    <li>Go to <strong>SQL Editor</strong> in your Supabase dashboard and run this script:</li>
                  </ol>

                  <div className="admin-sql-block">
                    <div className="admin-sql-header">
                      <span>SQL Setup Script</span>
                      <button type="button" onClick={copySqlSnippet} className="admin-sql-copy-btn">
                        <Icon icon={copiedSql ? 'mdi:check' : 'mdi:content-copy'} />
                        <span>{copiedSql ? 'Copied!' : 'Copy SQL'}</span>
                      </button>
                    </div>
                    <pre className="admin-sql-code">{sqlSchemaSnippet}</pre>
                  </div>

                  <ol start={3} className="supabase-steps-list">
                    <li>Add your project credentials to <code>.env.local</code> (or GitHub Secrets for production):</li>
                  </ol>
                  <pre className="admin-env-snippet">
                    {`VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key`}
                  </pre>
                </div>
              </div>

              {/* Export & Import */}
              <div className="admin-settings-card">
                <h3 className="settings-card-title">
                  <Icon icon="mdi:cloud-sync-outline" />
                  <span>Export &amp; Import Backup</span>
                </h3>
                <p className="settings-card-desc">
                  Download a complete JSON backup of your testimonials, journeys, and video reels.
                </p>
                <div className="settings-actions-row">
                  <button type="button" onClick={handleExport} className="admin-secondary-btn">
                    <Icon icon="mdi:download-outline" />
                    <span>Download JSON Backup</span>
                  </button>
                </div>

                <div className="import-box-wrap">
                  <label>Restore from JSON String:</label>
                  <textarea
                    rows={3}
                    className="admin-textarea"
                    placeholder="Paste exported JSON here..."
                    value={importJsonText}
                    onChange={(e) => setImportJsonText(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={handleImport}
                    disabled={!importJsonText.trim()}
                    className="admin-primary-btn"
                  >
                    <Icon icon="mdi:upload-outline" />
                    <span>Import JSON</span>
                  </button>
                </div>
              </div>

              {/* Reset to Factory Defaults */}
              <div className="admin-settings-card danger-zone">
                <h3 className="settings-card-title danger">
                  <Icon icon="mdi:alert-octagon-outline" />
                  <span>Reset All Data</span>
                </h3>
                <p className="settings-card-desc">
                  Restores all testimonials, journey entries, and video reels back to the original built-in project defaults.
                </p>
                <button type="button" onClick={handleResetToDefaults} className="admin-danger-btn">
                  <Icon icon="mdi:refresh" />
                  <span>Reset to Factory Defaults</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
        </div>
      </div>

      {/* --- EDIT TESTIMONIAL MODAL --- */}
      {editingTestimonial && editingTestimonial.item && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal-box">
            <div className="admin-modal-header">
              <h3>
                {editingTestimonial.item.name ? 'Edit Testimonial' : 'New Testimonial'}{' '}
                <small>({editingTestimonial.type === 'logic' ? 'Logic & Systems' : 'Aesthetics'})</small>
              </h3>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setEditingTestimonial(null)}
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (editingTestimonial.item) {
                  handleSaveTestimonial(editingTestimonial.item, editingTestimonial.type);
                }
              }}
              className="admin-modal-form"
            >
              <div className="admin-form-group">
                <label>Person Name *</label>
                <input
                  type="text"
                  required
                  className="admin-input"
                  placeholder="e.g. Thavinya Wijesinghe"
                  value={editingTestimonial.item.name}
                  onChange={(e) => {
                    const val = e.target.value;
                    const seed = val.trim() ? encodeURIComponent(val.trim()) : 'User';
                    setEditingTestimonial({
                      ...editingTestimonial,
                      item: {
                        ...editingTestimonial.item!,
                        name: val,
                        avatarUrl: editingTestimonial.item!.avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${seed}`
                      }
                    });
                  }}
                />
              </div>

              <div className="admin-form-group">
                <label>Role &amp; Company *</label>
                <input
                  type="text"
                  required
                  className="admin-input"
                  placeholder="e.g. Senior Business Analyst @ LOLC Technologies"
                  value={editingTestimonial.item.role}
                  onChange={(e) =>
                    setEditingTestimonial({
                      ...editingTestimonial,
                      item: { ...editingTestimonial.item!, role: e.target.value }
                    })
                  }
                />
              </div>

              <div className="admin-form-group">
                <label>Avatar Photo / Icon URL</label>
                <div className="admin-input-btn-group">
                  <input
                    type="url"
                    className="admin-input"
                    placeholder="https://api.dicebear.com/7.x/initials/svg?seed=..."
                    value={editingTestimonial.item.avatarUrl}
                    onChange={(e) =>
                      setEditingTestimonial({
                        ...editingTestimonial,
                        item: { ...editingTestimonial.item!, avatarUrl: e.target.value }
                      })
                    }
                  />
                  <button
                    type="button"
                    className="admin-secondary-btn small"
                    onClick={() => {
                      const seed = editingTestimonial.item?.name.trim() || 'User';
                      setEditingTestimonial({
                        ...editingTestimonial,
                        item: {
                          ...editingTestimonial.item!,
                          avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(seed)}`
                        }
                      });
                    }}
                  >
                    DiceBear
                  </button>
                </div>
              </div>

              <div className="admin-form-group">
                <div className="admin-highlight-label-row">
                  <label>Testimonial Text *</label>
                  <button
                    type="button"
                    className={`admin-highlight-select-btn ${selectedQuoteText ? 'is-ready' : ''}`}
                    disabled={!selectedQuoteText}
                    onClick={() => {
                      const clean = selectedQuoteText.trim();
                      if (!clean || !editingTestimonial?.item) return;
                      const current = editingTestimonial.item.highlights ?? [];
                      const exists = current.some(
                        (h) => h.toLowerCase() === clean.toLowerCase()
                      );
                      const next = exists
                        ? current.filter((h) => h.toLowerCase() !== clean.toLowerCase())
                        : [...current, clean];
                      setEditingTestimonial({
                        ...editingTestimonial,
                        item: { ...editingTestimonial.item, highlights: next },
                      });
                      setSelectedQuoteText('');
                    }}
                    title="Select any words in the quote below, then click to highlight them"
                  >
                    <Icon icon="mdi:marker" />
                    {selectedQuoteText
                      ? (editingTestimonial.item.highlights ?? []).some(
                          (h) => h.toLowerCase() === selectedQuoteText.trim().toLowerCase()
                        )
                        ? 'Remove Selection Highlight'
                        : 'Highlight Selected Text'
                      : 'Select text to highlight'}
                  </button>
                </div>
                <textarea
                  ref={testimonialTextareaRef}
                  rows={6}
                  required
                  className="admin-textarea"
                  placeholder="Paste or write the full testimonial feedback..."
                  value={editingTestimonial.item.text}
                  onSelect={(e) => {
                    const el = e.currentTarget;
                    const slice = el.value.slice(el.selectionStart, el.selectionEnd).trim();
                    setSelectedQuoteText(slice.length >= 2 ? slice : '');
                  }}
                  onMouseUp={(e) => {
                    const el = e.currentTarget;
                    const slice = el.value.slice(el.selectionStart, el.selectionEnd).trim();
                    setSelectedQuoteText(slice.length >= 2 ? slice : '');
                  }}
                  onKeyUp={(e) => {
                    const el = e.currentTarget;
                    const slice = el.value.slice(el.selectionStart, el.selectionEnd).trim();
                    setSelectedQuoteText(slice.length >= 2 ? slice : '');
                  }}
                  onChange={(e) =>
                    setEditingTestimonial({
                      ...editingTestimonial,
                      item: { ...editingTestimonial.item!, text: e.target.value }
                    })
                  }
                />
                <small className="admin-highlight-hint">
                  Drag to select any words above and click <strong>Highlight Selected Text</strong> (or type phrases below).
                </small>
              </div>

              <div className="admin-form-group">
                <label>Highlighted Phrases</label>
                {(editingTestimonial.item.highlights ?? []).length > 0 && (
                  <div className="admin-highlight-chips">
                    {(editingTestimonial.item.highlights ?? []).map((phrase) => (
                      <span key={phrase} className="admin-highlight-chip">
                        <span>{phrase}</span>
                        <button
                          type="button"
                          aria-label={`Remove ${phrase}`}
                          onClick={() => {
                            const next = (editingTestimonial.item?.highlights ?? []).filter(
                              (h) => h !== phrase
                            );
                            setEditingTestimonial({
                              ...editingTestimonial,
                              item: { ...editingTestimonial.item!, highlights: next },
                            });
                          }}
                        >
                          <Icon icon="mdi:close" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                <div className="admin-highlight-add-row">
                  <input
                    type="text"
                    className="admin-input"
                    placeholder="Or type a phrase to highlight and press Add..."
                    value={highlightDraft}
                    onChange={(e) => setHighlightDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        const clean = highlightDraft.trim();
                        if (!clean || !editingTestimonial?.item) return;
                        const current = editingTestimonial.item.highlights ?? [];
                        if (!current.some((h) => h.toLowerCase() === clean.toLowerCase())) {
                          setEditingTestimonial({
                            ...editingTestimonial,
                            item: {
                              ...editingTestimonial.item,
                              highlights: [...current, clean],
                            },
                          });
                        }
                        setHighlightDraft('');
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="admin-secondary-btn"
                    onClick={() => {
                      const clean = highlightDraft.trim();
                      if (!clean || !editingTestimonial?.item) return;
                      const current = editingTestimonial.item.highlights ?? [];
                      if (!current.some((h) => h.toLowerCase() === clean.toLowerCase())) {
                        setEditingTestimonial({
                          ...editingTestimonial,
                          item: {
                            ...editingTestimonial.item,
                            highlights: [...current, clean],
                          },
                        });
                      }
                      setHighlightDraft('');
                    }}
                  >
                    + Add
                  </button>
                </div>

                {editingTestimonial.item.text.trim().length > 0 && (
                  <div className="admin-highlight-preview">
                    <span className="admin-highlight-preview-label">Live Highlight Preview</span>
                    <p className="admin-highlight-preview-body">
                      &ldquo;
                      {renderHighlightedQuote(
                        editingTestimonial.item.text,
                        editingTestimonial.item.highlights
                      )}
                      &rdquo;
                    </p>
                  </div>
                )}
              </div>

              <div className="admin-modal-actions">
                <button
                  type="button"
                  onClick={() => {
                    setEditingTestimonial(null);
                    setHighlightDraft('');
                    setSelectedQuoteText('');
                  }}
                  className="admin-secondary-btn"
                >
                  Cancel
                </button>
                <button type="submit" className="admin-primary-btn">
                  Save Testimonial
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- EDIT LOGIC EXPERIENCE MODAL --- */}
      {editingExperience && editingExperience.item && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal-box">
            <div className="admin-modal-header">
              <h3>
                {editingExperience.item.title ? 'Edit Developer Experience' : 'New Developer Experience'}
              </h3>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setEditingExperience(null)}
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (editingExperience.item) {
                  const finalTech = editingExperience.rawTech
                    .split(',')
                    .map((t) => t.trim())
                    .filter(Boolean);
                  handleSaveExperience({
                    ...editingExperience.item,
                    tech: finalTech
                  });
                }
              }}
              className="admin-modal-form"
            >
              <div className="admin-form-row">
                <div className="admin-form-group flex-1">
                  <label>Job Title *</label>
                  <input
                    type="text"
                    required
                    className="admin-input"
                    placeholder="e.g. Associate Software Engineer"
                    value={editingExperience.item.title}
                    onChange={(e) =>
                      setEditingExperience({
                        ...editingExperience,
                        item: { ...editingExperience.item!, title: e.target.value }
                      })
                    }
                  />
                </div>
                <div className="admin-form-group flex-1">
                  <label>Company *</label>
                  <input
                    type="text"
                    required
                    className="admin-input"
                    placeholder="e.g. LOLC Technologies"
                    value={editingExperience.item.company}
                    onChange={(e) =>
                      setEditingExperience({
                        ...editingExperience,
                        item: { ...editingExperience.item!, company: e.target.value }
                      })
                    }
                  />
                </div>
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group flex-1">
                  <label>Role / Team Description *</label>
                  <input
                    type="text"
                    required
                    className="admin-input"
                    placeholder="e.g. Fusion X Team - Fullstack Developer"
                    value={editingExperience.item.role}
                    onChange={(e) =>
                      setEditingExperience({
                        ...editingExperience,
                        item: { ...editingExperience.item!, role: e.target.value }
                      })
                    }
                  />
                </div>
                <div className="admin-form-group flex-1">
                  <label>Duration *</label>
                  <input
                    type="text"
                    required
                    className="admin-input"
                    placeholder="e.g. 2023 - Present"
                    value={editingExperience.item.duration}
                    onChange={(e) =>
                      setEditingExperience({
                        ...editingExperience,
                        item: { ...editingExperience.item!, duration: e.target.value }
                      })
                    }
                  />
                </div>
              </div>

              <div className="admin-form-group">
                <label>Tech Stack (Comma-separated)</label>
                <input
                  type="text"
                  className="admin-input"
                  placeholder="React, TypeScript, Redux, Spring Boot, Git"
                  value={editingExperience.rawTech}
                  onChange={(e) =>
                    setEditingExperience({
                      ...editingExperience,
                      rawTech: e.target.value
                    })
                  }
                />
              </div>

              <div className="admin-form-group">
                <div className="admin-field-header-row">
                  <label>Accomplishments / Key Responsibilities</label>
                  <span className="admin-field-hint">Add bullet points individually or click "+ Add Bullet Point"</span>
                </div>

                <div className="admin-bullets-builder">
                  {editingExperience.item.accomplishments.map((acc, accIdx) => (
                    <div key={accIdx} className="admin-bullet-input-row">
                      <span className="admin-bullet-marker">•</span>
                      <input
                        type="text"
                        className="admin-input flex-1"
                        placeholder={`Accomplishment bullet #${accIdx + 1}`}
                        value={acc}
                        onChange={(e) => {
                          const updated = [...editingExperience.item!.accomplishments];
                          updated[accIdx] = e.target.value;
                          setEditingExperience({
                            ...editingExperience,
                            item: { ...editingExperience.item!, accomplishments: updated }
                          });
                        }}
                      />
                      <button
                        type="button"
                        className="admin-icon-action-btn delete"
                        onClick={() => {
                          const updated = editingExperience.item!.accomplishments.filter((_, i) => i !== accIdx);
                          setEditingExperience({
                            ...editingExperience,
                            item: {
                              ...editingExperience.item!,
                              accomplishments: updated.length ? updated : ['']
                            }
                          });
                        }}
                        title="Delete bullet"
                      >
                        <Icon icon="mdi:close" />
                      </button>
                    </div>
                  ))}

                  <div className="admin-bullet-builder-actions">
                    <button
                      type="button"
                      className="admin-secondary-btn small"
                      onClick={() => {
                        setEditingExperience({
                          ...editingExperience,
                          item: {
                            ...editingExperience.item!,
                            accomplishments: [...editingExperience.item!.accomplishments, '']
                          }
                        });
                      }}
                    >
                      <Icon icon="mdi:plus" />
                      <span>Add Bullet Point</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="admin-form-group">
                <label className="admin-checkbox-container">
                  <input
                    type="checkbox"
                    checked={!editingExperience.item.hidden}
                    onChange={(e) =>
                      setEditingExperience({
                        ...editingExperience,
                        item: { ...editingExperience.item!, hidden: !e.target.checked }
                      })
                    }
                  />
                  <span>Visible on Public Portfolio Website</span>
                </label>
              </div>

              <div className="admin-modal-actions">
                <button type="button" onClick={() => setEditingExperience(null)} className="admin-secondary-btn">
                  Cancel
                </button>
                <button type="submit" className="admin-primary-btn">
                  Save Experience
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- EDIT VIDEO REEL MODAL --- */}
      {editingVideoReel && editingVideoReel.item && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal-box">
            <div className="admin-modal-header">
              <h3>
                {editingVideoReel.item.title ? 'Edit Video Reel' : 'New Video Reel'}
              </h3>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setEditingVideoReel(null)}
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (editingVideoReel.item) {
                  const finalTags = editingVideoReel.rawTags
                    .split(',')
                    .map((t) => t.trim())
                    .filter(Boolean);
                  handleSaveVideoReel({
                    ...editingVideoReel.item,
                    tags: finalTags
                  });
                }
              }}
              className="admin-modal-form"
            >
              <div className="admin-form-group">
                <label>Video URL * (YouTube link or Direct Video URL)</label>
                <input
                  type="url"
                  required
                  className="admin-input"
                  placeholder="https://youtu.be/..."
                  value={editingVideoReel.item.videoUrl}
                  onChange={(e) => {
                    const url = e.target.value;
                    const autoThumb = extractYouTubeThumbnail(url);
                    setEditingVideoReel({
                      ...editingVideoReel,
                      item: {
                        ...editingVideoReel.item!,
                        videoUrl: url,
                        thumbnail: (!editingVideoReel.item!.thumbnail || editingVideoReel.item!.thumbnail.includes('img.youtube.com') || editingVideoReel.item!.thumbnail.includes('i.ytimg.com')) && autoThumb
                          ? autoThumb
                          : editingVideoReel.item!.thumbnail
                      }
                    });
                  }}
                />
              </div>

              <div className="admin-form-group">
                <label>Thumbnail Image URL *</label>
                <div className="admin-input-btn-group">
                  <input
                    type="url"
                    required
                    className="admin-input"
                    placeholder="https://i.ytimg.com/vi/.../maxresdefault.jpg or image URL"
                    value={editingVideoReel.item.thumbnail}
                    onChange={(e) =>
                      setEditingVideoReel({
                        ...editingVideoReel,
                        item: { ...editingVideoReel.item!, thumbnail: e.target.value }
                      })
                    }
                  />
                  <button
                    type="button"
                    className="admin-secondary-btn small"
                    onClick={async () => {
                      const autoThumb = await getBestYouTubeThumbnail(editingVideoReel.item?.videoUrl || '');
                      if (autoThumb) {
                        setEditingVideoReel({
                          ...editingVideoReel,
                          item: { ...editingVideoReel.item!, thumbnail: autoThumb }
                        });
                      } else {
                        alert('Could not auto-detect a YouTube ID from the Video URL. Please paste the thumbnail link directly.');
                      }
                    }}
                  >
                    Auto-Fetch YouTube Thumb
                  </button>
                </div>
                {editingVideoReel.item.thumbnail && (
                  <div className="admin-thumb-preview-wrap">
                    <img
                      src={editingVideoReel.item.thumbnail}
                      alt="Thumbnail preview"
                      onError={(e) => {
                        const target = e.currentTarget;
                        if (target.src.includes('maxresdefault.jpg')) {
                          target.src = target.src.replace('maxresdefault.jpg', 'sddefault.jpg');
                        } else if (target.src.includes('sddefault.jpg')) {
                          target.src = target.src.replace('sddefault.jpg', 'hqdefault.jpg');
                        } else if (target.src.includes('hqdefault.jpg')) {
                          target.src = target.src.replace('hqdefault.jpg', 'mqdefault.jpg');
                        }
                      }}
                    />
                  </div>
                )}
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group flex-1">
                  <label>Video Title *</label>
                  <input
                    type="text"
                    required
                    className="admin-input"
                    placeholder="e.g. Adsync Pitch Video"
                    value={editingVideoReel.item.title}
                    onChange={(e) =>
                      setEditingVideoReel({
                        ...editingVideoReel,
                        item: { ...editingVideoReel.item!, title: e.target.value }
                      })
                    }
                  />
                </div>
                <div className="admin-form-group flex-1">
                  <label>Role / Category *</label>
                  <input
                    type="text"
                    required
                    className="admin-input"
                    placeholder="e.g. Marketing Promo / Pitch, Teaser Video"
                    value={editingVideoReel.item.role}
                    onChange={(e) =>
                      setEditingVideoReel({
                        ...editingVideoReel,
                        item: { ...editingVideoReel.item!, role: e.target.value }
                      })
                    }
                  />
                </div>
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group flex-1">
                  <label>Year *</label>
                  <input
                    type="text"
                    required
                    className="admin-input"
                    placeholder="e.g. 2025"
                    value={editingVideoReel.item.year}
                    onChange={(e) =>
                      setEditingVideoReel({
                        ...editingVideoReel,
                        item: { ...editingVideoReel.item!, year: e.target.value }
                      })
                    }
                  />
                </div>
                <div className="admin-form-group flex-1">
                  <label>Duration *</label>
                  <input
                    type="text"
                    required
                    className="admin-input"
                    placeholder="e.g. 2 MIN 06 SEC"
                    value={editingVideoReel.item.duration}
                    onChange={(e) =>
                      setEditingVideoReel({
                        ...editingVideoReel,
                        item: { ...editingVideoReel.item!, duration: e.target.value }
                      })
                    }
                  />
                </div>
              </div>

              <div className="admin-form-group">
                <label>Tags (Comma-separated)</label>
                <input
                  type="text"
                  className="admin-input"
                  placeholder="Promo, Marketing, Pitch, VFX"
                  value={editingVideoReel.rawTags}
                  onChange={(e) =>
                    setEditingVideoReel({
                      ...editingVideoReel,
                      rawTags: e.target.value
                    })
                  }
                />
              </div>

              <div className="admin-form-group">
                <label>Description *</label>
                <textarea
                  rows={4}
                  required
                  className="admin-textarea"
                  placeholder="Explain the video concept, storytelling techniques, motion design, tools used, etc..."
                  value={editingVideoReel.item.description}
                  onChange={(e) =>
                    setEditingVideoReel({
                      ...editingVideoReel,
                      item: { ...editingVideoReel.item!, description: e.target.value }
                    })
                  }
                />
              </div>

              <div className="admin-modal-actions">
                <button
                  type="button"
                  onClick={() => setEditingVideoReel(null)}
                  className="admin-secondary-btn"
                >
                  Cancel
                </button>
                <button type="submit" className="admin-primary-btn">
                  Save Video Reel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- EDIT AESTHETICS EXPERIENCE MODAL --- */}
      {editingAestheticsExperience && editingAestheticsExperience.item && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal-box">
            <div className="admin-modal-header">
              <h3>
                {editingAestheticsExperience.item.title ? 'Edit Creative Experience' : 'New Creative Experience'}
              </h3>
              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setEditingAestheticsExperience(null)}
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (editingAestheticsExperience.item) {
                  handleSaveAestheticsExperience(editingAestheticsExperience.item);
                }
              }}
              className="admin-modal-form"
            >
              <div className="admin-form-row">
                <div className="admin-form-group flex-1">
                  <label>Title / Role Name *</label>
                  <input
                    type="text"
                    required
                    className="admin-input"
                    placeholder="e.g. Video Editor / Graphic Designer"
                    value={editingAestheticsExperience.item.title}
                    onChange={(e) =>
                      setEditingAestheticsExperience({
                        item: { ...editingAestheticsExperience.item!, title: e.target.value }
                      })
                    }
                  />
                </div>
                <div className="admin-form-group flex-1">
                  <label>Company / Organization *</label>
                  <input
                    type="text"
                    required
                    className="admin-input"
                    placeholder="e.g. Sentered Media"
                    value={editingAestheticsExperience.item.company}
                    onChange={(e) =>
                      setEditingAestheticsExperience({
                        item: { ...editingAestheticsExperience.item!, company: e.target.value }
                      })
                    }
                  />
                </div>
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group flex-1">
                  <label>Role Meta / Details *</label>
                  <input
                    type="text"
                    required
                    className="admin-input"
                    placeholder="e.g. Video Production / Level 2 Seller"
                    value={editingAestheticsExperience.item.role}
                    onChange={(e) =>
                      setEditingAestheticsExperience({
                        item: { ...editingAestheticsExperience.item!, role: e.target.value }
                      })
                    }
                  />
                </div>
                <div className="admin-form-group flex-1">
                  <label>Duration *</label>
                  <input
                    type="text"
                    required
                    className="admin-input"
                    placeholder="e.g. 2023 - 2025"
                    value={editingAestheticsExperience.item.duration}
                    onChange={(e) =>
                      setEditingAestheticsExperience({
                        item: { ...editingAestheticsExperience.item!, duration: e.target.value }
                      })
                    }
                  />
                </div>
              </div>

              <div className="admin-form-group">
                <div className="admin-field-header-row">
                  <label>Key Accomplishments / Responsibilities</label>
                  <span className="admin-field-hint">Add bullet points individually or click "+ Add Bullet Point"</span>
                </div>

                <div className="admin-bullets-builder">
                  {editingAestheticsExperience.item.accomplishments.map((acc, accIdx) => (
                    <div key={accIdx} className="admin-bullet-input-row">
                      <span className="admin-bullet-marker">•</span>
                      <input
                        type="text"
                        className="admin-input flex-1"
                        placeholder={`Accomplishment bullet #${accIdx + 1}`}
                        value={acc}
                        onChange={(e) => {
                          const updated = [...editingAestheticsExperience.item!.accomplishments];
                          updated[accIdx] = e.target.value;
                          setEditingAestheticsExperience({
                            item: { ...editingAestheticsExperience.item!, accomplishments: updated }
                          });
                        }}
                      />
                      <button
                        type="button"
                        className="admin-icon-action-btn delete"
                        onClick={() => {
                          const updated = editingAestheticsExperience.item!.accomplishments.filter((_, i) => i !== accIdx);
                          setEditingAestheticsExperience({
                            item: {
                              ...editingAestheticsExperience.item!,
                              accomplishments: updated.length ? updated : ['']
                            }
                          });
                        }}
                        title="Delete bullet"
                      >
                        <Icon icon="mdi:close" />
                      </button>
                    </div>
                  ))}

                  <div className="admin-bullet-builder-actions">
                    <button
                      type="button"
                      className="admin-secondary-btn small"
                      onClick={() => {
                        setEditingAestheticsExperience({
                          item: {
                            ...editingAestheticsExperience.item!,
                            accomplishments: [...editingAestheticsExperience.item!.accomplishments, '']
                          }
                        });
                      }}
                    >
                      <Icon icon="mdi:plus" />
                      <span>Add Bullet Point</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="admin-form-group">
                <label className="admin-checkbox-container">
                  <input
                    type="checkbox"
                    checked={!editingAestheticsExperience.item.hidden}
                    onChange={(e) =>
                      setEditingAestheticsExperience({
                        item: { ...editingAestheticsExperience.item!, hidden: !e.target.checked }
                      })
                    }
                  />
                  <span>Visible on Public Portfolio Website</span>
                </label>
              </div>

              <div className="admin-modal-actions">
                <button
                  type="button"
                  onClick={() => setEditingAestheticsExperience(null)}
                  className="admin-secondary-btn"
                >
                  Cancel
                </button>
                <button type="submit" className="admin-primary-btn">
                  Save Creative Experience
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
