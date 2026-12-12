import { useState, useEffect, useCallback, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from '@iconify/react';
import type { PageType, ThemeMode } from '../../types';
import SubpageHeader from '../common/SubpageHeader';
import SubpageQuickNav from '../common/SubpageQuickNav';
import ScrollToTopButton from '../common/ScrollToTopButton';
import { useScrollTop } from '../../hooks/useScrollTop';
import '../../styles/reminder.css';
import '../../styles/editorial-bento.css';

interface ReminderReleaseViewProps {
  theme: ThemeMode;
  onToggleTheme: (event?: React.MouseEvent<HTMLElement> | MouseEvent | { clientX?: number; clientY?: number }) => void;
  onNavigate: (page: PageType) => void;
  onBack?: () => void;
  subpageRef: RefObject<HTMLDivElement | null>;
}

interface ReleaseNoteItem {
  title?: string;
  text: string;
}

interface ReleaseAssetItem {
  name: string;
  browser_download_url: string;
  size?: number;
  download_count?: number;
  platform: 'windows' | 'mac-arm64' | 'mac-x64' | 'mac-universal' | 'other';
  label: string;
  archLabel: string;
  fileExt: string;
}

interface GitHubReleaseData {
  tag_name?: string;
  name?: string;
  body?: string;
  published_at?: string;
  html_url?: string;
  assets?: Array<{
    name: string;
    browser_download_url: string;
    size?: number;
    download_count?: number;
  }>;
}

const REPO_URL = 'https://github.com/PramudithaN/reminder.afk';
const FALLBACK_RELEASE_TAG = 'v1.0.0';
const FALLBACK_RELEASE_URL = 'https://github.com/PramudithaN/reminder.afk/releases/tag/v1.0.0';
const RELEASE_EXE_URL = 'https://github.com/PramudithaN/reminder.afk/releases/download/v1.0.0/reminder.afk.exe';
const RELEASE_MAC_ARM_URL = 'https://github.com/PramudithaN/reminder.afk/releases/download/v1.0.0/reminder.afk-Mac-arm64-1.0.0.dmg';
const RELEASE_MAC_INTEL_URL = 'https://github.com/PramudithaN/reminder.afk/releases/download/v1.0.0/reminder.afk-Mac-x64-1.0.0.dmg';
const RELEASE_MAC_UNIVERSAL_URL = 'https://github.com/PramudithaN/reminder.afk/releases/download/v1.0.0/reminder.afk-Mac-arm64-1.0.0.dmg';
const CLONE_CMD = 'git clone https://github.com/PramudithaN/reminder.afk.git';

function classifyAsset(name: string, url: string, size?: number, downloadCount?: number): ReleaseAssetItem {
  const lower = name.toLowerCase();
  let platform: ReleaseAssetItem['platform'] = 'other';
  let label = name;
  let archLabel = '';
  let fileExt = '';

  if (lower.endsWith('.exe') && lower !== 'elevate.exe') {
    platform = 'windows';
    label = 'Windows Installer';
    archLabel = 'x64 (64-bit)';
    fileExt = '.exe';
  } else if (lower.endsWith('.dmg') || lower.endsWith('.pkg') || (lower.endsWith('.zip') && (lower.includes('mac') || lower.includes('darwin') || lower.includes('apple')))) {
    fileExt = lower.endsWith('.dmg') ? '.dmg' : lower.endsWith('.pkg') ? '.pkg' : '.zip';
    if (lower.includes('arm64') || lower.includes('aarch64') || lower.includes('apple') || lower.includes('m1') || lower.includes('m2') || lower.includes('m3') || lower.includes('m4') || lower.includes('silicon')) {
      platform = 'mac-arm64';
      label = 'macOS Apple Silicon';
      archLabel = 'ARM64 (M1/M2/M3/M4)';
    } else if (lower.includes('x64') || lower.includes('x86_64') || lower.includes('intel')) {
      platform = 'mac-x64';
      label = 'macOS Intel';
      archLabel = 'x64 (Intel Core)';
    } else {
      platform = 'mac-universal';
      label = 'macOS Universal';
      archLabel = 'Universal / DMG';
    }
  }

  return {
    name,
    browser_download_url: url,
    size,
    download_count: downloadCount,
    platform,
    label,
    archLabel,
    fileExt
  };
}

const FALLBACK_RELEASE_NOTES: ReleaseNoteItem[] = [
  {
    title: 'Asset Packaging',
    text: 'Integrated static asset bundling via Vite to resolve .glb binaries relative to the application runtime, ensuring zero runtime resolution errors in packaged builds.'
  },
  {
    title: 'Render Stability',
    text: 'Decoupled 2D UI elements from 3D transform matrices to guarantee crisp typography and eliminate GPU subpixel compositing artifacts.'
  },
  {
    title: 'Fault Tolerance',
    text: 'Implemented React Suspense boundaries and custom Error Boundaries around WebGL components to prevent UI lockouts.'
  },
  {
    title: 'Single Instance & Cross-Platform',
    text: 'Enforces single-instance desktop execution on Windows and macOS to prevent duplicate background processes.'
  }
];

function cleanMarkdownTokens(str: string): string {
  return str
    .replace(/\*\*/g, '')
    .replace(/`/g, '')
    .trim();
}

function renderFormattedText(text: string): React.ReactNode {
  // Matches markdown links [text](url), bold **text**, inline code `code`, raw URLs, and @mentions
  const regex = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|\*\*([^*]+)\*\*|`([^`]+)`|(https?:\/\/[^\s)]+)|(@[a-zA-Z0-9_-]+)/g;
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      const rawPiece = text.substring(lastIndex, match.index).replace(/\*\*/g, '').replace(/`/g, '');
      if (rawPiece) nodes.push(rawPiece);
    }

    if (match[1] && match[2]) {
      // 1. Markdown link: [text](url)
      nodes.push(
        <a
          key={match.index}
          href={match[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="release-note-link"
        >
          {cleanMarkdownTokens(match[1])}
          <Icon icon="mdi:open-in-new" className="inline-link-icon" />
        </a>
      );
    } else if (match[3]) {
      // 2. Bold text: **text**
      nodes.push(
        <strong key={match.index} className="release-inline-bold">
          {cleanMarkdownTokens(match[3])}
        </strong>
      );
    } else if (match[4]) {
      // 3. Inline code / tag: `text`
      nodes.push(
        <code key={match.index} className="release-inline-code">
          {cleanMarkdownTokens(match[4])}
        </code>
      );
    } else if (match[5]) {
      // 4. Raw URL: https://...
      const rawUrl = match[5].replace(/[.,;:]$/, '');
      const displayText = rawUrl.replace(/^https?:\/\/(www\.)?github\.com\//, '');
      nodes.push(
        <a
          key={match.index}
          href={rawUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="release-note-link"
        >
          {displayText.length > 35 ? `${displayText.substring(0, 32)}...` : displayText}
          <Icon icon="mdi:open-in-new" className="inline-link-icon" />
        </a>
      );
    } else if (match[6]) {
      // 5. User mention: @username
      const username = match[6].substring(1);
      nodes.push(
        <a
          key={match.index}
          href={`https://github.com/${username}`}
          target="_blank"
          rel="noopener noreferrer"
          className="release-user-mention"
        >
          {match[6]}
        </a>
      );
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    const rawTail = text.substring(lastIndex).replace(/\*\*/g, '').replace(/`/g, '');
    if (rawTail) nodes.push(rawTail);
  }

  return nodes.length > 0 ? nodes : cleanMarkdownTokens(text);
}

function parseReleaseNotes(body: string | undefined): ReleaseNoteItem[] {
  if (!body || !body.trim()) return FALLBACK_RELEASE_NOTES;

  const lines = body
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('---'));

  const items: ReleaseNoteItem[] = [];

  for (const line of lines) {
    if (line.startsWith('#')) {
      const headingText = line.replace(/^#+\s*/, '').trim();
      if (headingText && !headingText.toLowerCase().includes("what's changed")) {
        items.push({
          title: cleanMarkdownTokens(headingText),
          text: ''
        });
      }
      continue;
    }

    const cleaned = line.replace(/^[-*•\d.]+\s*/, '').trim();
    if (!cleaned) continue;

    // 1. Check for **Title:** text or **Title**: text
    const boldTitleMatch = cleaned.match(/^\*\*([^*]+)\*\*[:\s]*(.*)$/);
    if (boldTitleMatch) {
      items.push({
        title: cleanMarkdownTokens(boldTitleMatch[1]).replace(/:$/, '').trim(),
        text: boldTitleMatch[2].replace(/^:\s*/, '').trim()
      });
      continue;
    }

    // 2. Check for Title**: text (handles orphan ** before colon)
    const orphanBoldMatch = cleaned.match(/^([A-Za-z0-9 _-]{2,30})\*\*[:\s]*(.*)$/);
    if (orphanBoldMatch) {
      items.push({
        title: cleanMarkdownTokens(orphanBoldMatch[1]).replace(/:$/, '').trim(),
        text: orphanBoldMatch[2].replace(/^:\s*/, '').trim()
      });
      continue;
    }

    // 3. Check for `Title`: text or `Title:` text
    const codeTitleMatch = cleaned.match(/^`([^`]+)`[:\s]*(.*)$/);
    if (codeTitleMatch && codeTitleMatch[2]) {
      items.push({
        title: cleanMarkdownTokens(codeTitleMatch[1]).replace(/:$/, '').trim(),
        text: codeTitleMatch[2].replace(/^:\s*/, '').trim()
      });
      continue;
    }

    // 4. Check for Title: text (short title, 2-30 chars)
    const colonMatch = cleaned.match(/^([A-Za-z0-9 _-]{2,30}):\s+(.*)$/);
    if (colonMatch) {
      items.push({
        title: cleanMarkdownTokens(colonMatch[1]).trim(),
        text: colonMatch[2].trim()
      });
      continue;
    }

    items.push({ text: cleaned });
  }

  return items.length > 0 ? items : FALLBACK_RELEASE_NOTES;
}

interface ScreenshotItem {
  id: string;
  src: string;
  title: string;
  category: string;
  subtitle: string;
  description: string;
  terminalHeader: string;
  features: string[];
  icon: string;
}

const APP_SCREENSHOTS: ScreenshotItem[] = [
  {
    id: 'desktop-alert',
    src: '/images/Screenshot 2026-09-03 003651.avif',
    title: '3D Companion Break Interrupt',
    category: '3D Character Trigger',
    subtitle: 'Full-Screen Transparent Overlay & 20-20-20 Alert',
    description: 'When the break timer elapses, an animated 3D companion appears over your desktop alongside a clean dark modal guiding you through the 20-20-20 eye strain relief protocol.',
    terminalHeader: 'system_interrupt.sh | Visual Cortex Rest Protocol',
    features: ['WebGL hardware accelerated 3D animation', 'Soft background dimming effect', 'Single-click acknowledgment & resume'],
    icon: 'mdi:robot'
  },
  {
    id: 'desktop-config',
    src: '/images/Screenshot 2026-09-03 003630.avif',
    title: 'Desktop Configuration Modal',
    category: 'System Dialog',
    subtitle: 'Custom Intervals & Companion Preferences',
    description: 'Clean macOS/Linux-styled dark configuration dialog allowing you to customize eye rest intervals, posture stretch intervals, sound toggles, and switch 3D character models.',
    terminalHeader: 'system_config.sh | Custom Break Durations & Sound',
    features: ['Hot-swappable 3D render entities', 'Custom eye rest & stretch intervals', 'Mute toggle & launch at startup switch'],
    icon: 'mdi:tune-variant'
  },
  {
    id: 'desktop-tray',
    src: '/images/Screenshot 2026-09-03 003623.avif',
    title: 'System Tray & Menu Bar Daemon',
    category: 'Background Service',
    subtitle: 'Silent Background Taskbar & Menu Bar Operation',
    description: 'Runs silently in the Windows taskbar system tray or macOS menu bar with zero distraction, live status hover tooltips, and instant single-click sound muting.',
    terminalHeader: 'explorer.exe / menu_bar | System Tray & Menu Bar Integration',
    features: ['Ultra-low CPU & memory background footprint', 'Live status tooltip indicators', 'Single-instance background daemon'],
    icon: 'mdi:tray-full'
  }
];

export default function ReminderReleaseView({
  theme,
  onToggleTheme,
  onNavigate,
  onBack,
  subpageRef
}: ReminderReleaseViewProps) {
  const { showScrollTop, scrollToTop } = useScrollTop('reminder', subpageRef);
  const [copied, setCopied] = useState(false);
  const [downloadingPlatform, setDownloadingPlatform] = useState<string | null>(null);
  const [trayPreviewMuted, setTrayPreviewMuted] = useState(false);
  const [activeScreenshotIdx, setActiveScreenshotIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(0);
  const [installTab, setInstallTab] = useState<'windows' | 'mac'>('windows');

  // Dynamic GitHub Release State
  const [releaseTag, setReleaseTag] = useState<string>(FALLBACK_RELEASE_TAG);
  const [releaseUrl, setReleaseUrl] = useState<string>(FALLBACK_RELEASE_URL);
  const [windowsDownloadUrl, setWindowsDownloadUrl] = useState<string>(RELEASE_EXE_URL);
  const [macArmDownloadUrl, setMacArmDownloadUrl] = useState<string>(RELEASE_MAC_ARM_URL);
  const [macIntelDownloadUrl, setMacIntelDownloadUrl] = useState<string>(RELEASE_MAC_INTEL_URL);
  const [macUniversalDownloadUrl, setMacUniversalDownloadUrl] = useState<string>(RELEASE_MAC_UNIVERSAL_URL);
  const [releaseNotes, setReleaseNotes] = useState<ReleaseNoteItem[]>(FALLBACK_RELEASE_NOTES);
  const [releaseDate, setReleaseDate] = useState<string | null>(null);

  // Detect user operating system for recommendations
  const [detectedOS, setDetectedOS] = useState<'windows' | 'mac'>('windows');

  useEffect(() => {
    if (typeof window !== 'undefined' && typeof navigator !== 'undefined') {
      const ua = (navigator.userAgent || '').toLowerCase();
      const platform = ((navigator as unknown as { userAgentData?: { platform?: string } }).userAgentData?.platform || navigator.platform || '').toLowerCase();
      if (ua.includes('mac') || platform.includes('mac')) {
        setDetectedOS('mac');
        setInstallTab('mac');
      } else {
        setDetectedOS('windows');
        setInstallTab('windows');
      }
    }
  }, []);

  // Fetch latest GitHub release details dynamically on mount
  useEffect(() => {
    let isMounted = true;

    async function fetchLatestRelease() {
      try {
        const res = await fetch('https://api.github.com/repos/PramudithaN/reminder.afk/releases/latest');
        if (!res.ok) return;
        const data: GitHubReleaseData = await res.json();
        if (!isMounted) return;

        const currentTag = data.tag_name || FALLBACK_RELEASE_TAG;
        if (data.tag_name) {
          setReleaseTag(data.tag_name);
        }
        if (data.html_url) {
          setReleaseUrl(data.html_url);
        }
        if (data.published_at) {
          const date = new Date(data.published_at);
          if (!isNaN(date.getTime())) {
            setReleaseDate(
              date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
              })
            );
          }
        }
        if (data.body) {
          const parsed = parseReleaseNotes(data.body);
          setReleaseNotes(parsed);
        }

        // Set default tag-based fallback urls
        const tagVer = currentTag.replace(/^v/i, '');
        const tagExeUrl = `https://github.com/PramudithaN/reminder.afk/releases/download/${currentTag}/reminder.afk.exe`;
        const tagArmUrl = `https://github.com/PramudithaN/reminder.afk/releases/download/${currentTag}/reminder.afk-Mac-arm64-${tagVer}.dmg`;
        const tagIntelUrl = `https://github.com/PramudithaN/reminder.afk/releases/download/${currentTag}/reminder.afk-Mac-x64-${tagVer}.dmg`;
        const tagUniversalUrl = tagArmUrl;

        setWindowsDownloadUrl(tagExeUrl);
        setMacArmDownloadUrl(tagArmUrl);
        setMacIntelDownloadUrl(tagIntelUrl);
        setMacUniversalDownloadUrl(tagUniversalUrl);

        if (data.assets && data.assets.length > 0) {
          const classified = data.assets.map((a) =>
            classifyAsset(a.name, a.browser_download_url, a.size, a.download_count)
          );

          const winAsset =
            classified.find((a) => a.platform === 'windows' && a.name.toLowerCase().includes('setup')) ||
            classified.find((a) => a.platform === 'windows');
          if (winAsset?.browser_download_url) {
            setWindowsDownloadUrl(winAsset.browser_download_url);
          }

          const macArmAsset =
            classified.find((a) => a.platform === 'mac-arm64' && a.fileExt === '.dmg') ||
            classified.find((a) => a.platform === 'mac-arm64');
          if (macArmAsset?.browser_download_url) {
            setMacArmDownloadUrl(macArmAsset.browser_download_url);
          }

          const macIntelAsset =
            classified.find((a) => a.platform === 'mac-x64' && a.fileExt === '.dmg') ||
            classified.find((a) => a.platform === 'mac-x64');
          if (macIntelAsset?.browser_download_url) {
            setMacIntelDownloadUrl(macIntelAsset.browser_download_url);
          }

          const macUniversalAsset = classified.find((a) => a.platform === 'mac-universal');
          if (macUniversalAsset?.browser_download_url) {
            setMacUniversalDownloadUrl(macUniversalAsset.browser_download_url);
          }
        }
      } catch {
        // Retain fallback values on network error or rate limit
      }
    }

    fetchLatestRelease();

    return () => {
      isMounted = false;
    };
  }, []);

  const openLightbox = (idx: number) => {
    setLightboxIdx(idx);
    setLightboxOpen(true);
  };

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false);
  }, []);

  const nextLightbox = useCallback(() => {
    setLightboxIdx((i) => (i + 1) % APP_SCREENSHOTS.length);
  }, []);

  const prevLightbox = useCallback(() => {
    setLightboxIdx((i) => (i - 1 + APP_SCREENSHOTS.length) % APP_SCREENSHOTS.length);
  }, []);

  // Lightbox keyboard navigation
  useEffect(() => {
    if (!lightboxOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') nextLightbox();
      if (e.key === 'ArrowLeft') prevLightbox();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxOpen, closeLightbox, nextLightbox, prevLightbox]);

  // Lock scroll when lightbox is open
  useEffect(() => {
    if (!lightboxOpen) return;
    const prevBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [lightboxOpen]);

  const handleCopyClone = async () => {
    try {
      await navigator.clipboard.writeText(CLONE_CMD);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  // Direct download handler: downloads targeted platform binary from GitHub Releases
  const handleDirectDownload = (url: string, filename: string, platformKey: string, e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    setDownloadingPlatform(platformKey);

    const targetUrl = url || windowsDownloadUrl || RELEASE_EXE_URL;

    // Trigger direct binary download from GitHub Releases
    const a = document.createElement('a');
    a.href = targetUrl;
    a.setAttribute('download', filename);
    a.setAttribute('target', '_blank');
    a.setAttribute('rel', 'noopener noreferrer');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    setTimeout(() => setDownloadingPlatform(null), 1500);
  };

  return (
    <>
      <div
        ref={subpageRef as RefObject<HTMLDivElement>}
        className={`subpage-container reminder-subpage ${theme}-theme`}
      >
        <div className="subpage-scroll-content">
          {/* Top Header: PRNA (Left) | Releases Center Text (Middle) | Theme Toggle (Right Corner) */}
          <SubpageHeader
            theme={theme}
            onToggleTheme={onToggleTheme}
            onNavigateHome={() => onNavigate('home')}
            onBack={onBack ?? (() => onNavigate('home'))}
            currentPage="reminder"
            onNavigate={onNavigate}
            hideNav={true}
            centerText="Releases | Scroll down for more info"
          />

          {/* Subpage Title & Subtitle matching site hierarchy */}
          <h1 className="subpage-title">reminder.afk</h1>
          <p className="subpage-subtitle">3D Desktop Break Assistant · {releaseTag} Release</p>

          <div className="reminder-content-wrapper">
            {/* Pure Swiss-Editorial Bento Dashboard */}
            <section className="bento-shell" aria-label="Reminder.afk Bento Showcase">
              <div className="bento-topbar">
                <div className="bento-topbar__brand">
                  <span className="bento-topbar__grid-icon" aria-hidden="true">
                    <span /><span /><span />
                    <span /><span /><span />
                    <span /><span /><span />
                  </span>
                  <span>REMINDER.AFK</span>
                </div>
                <div className="bento-topbar__metrics">
                  <div className="bento-topbar__item">
                    <span className="bento-topbar__k">PROTOCOL</span>
                    <span className="bento-topbar__v">20-20-20 RULE</span>
                  </div>
                  <div className="bento-topbar__item">
                    <span className="bento-topbar__k">RELEASE</span>
                    <span className="bento-topbar__v bento-topbar__v--lime">{releaseTag}</span>
                  </div>
                  <div className="bento-topbar__item">
                    <span className="bento-topbar__k">RENDERER</span>
                    <span className="bento-topbar__v">WEBGL / R3F</span>
                  </div>
                  <div className="bento-topbar__item">
                    <span className="bento-topbar__k">PLATFORMS</span>
                    <span className="bento-topbar__v">WIN · MACOS</span>
                  </div>
                </div>
                <div className="bento-topbar__status">
                  <span className="bento-topbar__dot" />
                  <span>ONLINE</span>
                </div>
              </div>

              <div className="bento-grid">
                <div className="bento-tile bento-tile--span-2 bento-tile--tall">
                  <div>
                    <div className="bento-tile__head">
                      <span className="bento-tile__label">DESKTOP BREAK ASSISTANT · {releaseTag}</span>
                      <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="bento-tile__arrow-btn" aria-label="GitHub Repository">&#8599;</a>
                    </div>
                    <h2 className="bento-tile__editorial-title" style={{ marginTop: '1rem', fontSize: 'clamp(1.45rem, 2.5vw, 2rem)' }}>
                      COMBAT WORKSTATION FATIGUE WITH 3D COMPANIONS.
                    </h2>
                    <p className="bento-tile__copy" style={{ marginTop: '0.75rem', textTransform: 'none', fontSize: '0.82rem', color: 'var(--site-ink-secondary)' }}>
                      Built with Electron, React 19, and React Three Fiber, enforcing the 20-20-20 eye rest rule and posture breaks across Windows and macOS.
                    </p>
                  </div>
                  <div>
                    <div className="bento-actions">
                      <button
                        type="button"
                        onClick={(e) => handleDirectDownload(windowsDownloadUrl, 'reminder.afk.exe', 'hero-win', e)}
                        className={`bento-btn ${detectedOS === 'windows' ? 'bento-btn--primary' : ''}`}
                      >
                        <Icon icon={downloadingPlatform === 'hero-win' ? 'mdi:loading' : 'mdi:microsoft-windows'} width="15" />
                        <span>{downloadingPlatform === 'hero-win' ? 'Downloading...' : `Windows .exe`}</span>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleDirectDownload(macArmDownloadUrl || macUniversalDownloadUrl, 'reminder.afk-arm64.dmg', 'hero-mac-arm', e)}
                        className={`bento-btn ${detectedOS === 'mac' ? 'bento-btn--primary' : 'bento-btn--cobalt'}`}
                      >
                        <Icon icon={downloadingPlatform === 'hero-mac-arm' ? 'mdi:loading' : 'mdi:apple'} width="15" />
                        <span>{downloadingPlatform === 'hero-mac-arm' ? 'Downloading...' : `macOS ARM64`}</span>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleDirectDownload(macIntelDownloadUrl || macUniversalDownloadUrl, 'reminder.afk-x64.dmg', 'hero-mac-intel', e)}
                        className="bento-btn"
                      >
                        <Icon icon="mdi:apple" width="15" />
                        <span>macOS Intel</span>
                      </button>
                      <button type="button" className="bento-btn" onClick={handleCopyClone}>
                        <Icon icon={copied ? 'mdi:check' : 'mdi:content-copy'} width="14" />
                        <span>{copied ? 'Copied!' : 'git clone'}</span>
                      </button>
                    </div>
                    <div className="bento-tile__foot">
                      <span>ELECTRON · REACT 19 · R3F</span>
                      <span>MIT OPEN SOURCE</span>
                    </div>
                  </div>
                </div>

                <div className="bento-tile bento-tile--cobalt">
                  <div className="bento-tile__head">
                    <span className="bento-tile__label">EYE BREAK CADENCE</span>
                    <span>&#8942;</span>
                  </div>
                  <div className="bento-tile__metric-row">
                    <span className="bento-tile__value">20m</span>
                    <span className="bento-tile__denom">/ 20S</span>
                  </div>
                </div>

                <div className="bento-tile bento-tile--cobalt bento-tile--tall">
                  <svg className="bento-wireframe-svg" viewBox="0 0 120 120" fill="none" aria-hidden="true">
                    <circle cx="90" cy="30" r="52" stroke="white" strokeWidth="1" />
                    <line x1="38" y1="30" x2="118" y2="30" stroke="white" strokeWidth="1" />
                    <line x1="90" y1="0" x2="90" y2="82" stroke="white" strokeWidth="1" />
                  </svg>
                  <div className="bento-tile__head">
                    <span className="bento-tile__label">ERGONOMIC DESIGN</span>
                  </div>
                  <div>
                    <h3 className="bento-tile__editorial-title">AESTHETIC-USABILITY EFFECT.</h3>
                    <p className="bento-tile__copy">
                      CALM 3D COMPANIONS AND PROCEDURAL CHIMES KEEP BREAKS CONSISTENT WITHOUT DISRUPTING FLOW.
                    </p>
                    <div className="bento-dots" aria-hidden="true">
                      <span className="is-on" /><span /><span /><span />
                    </div>
                  </div>
                </div>

                <div className="bento-tile">
                  <div className="bento-tile__head">
                    <span className="bento-tile__label">3D COMPANIONS</span>
                    <span>&#8942;</span>
                  </div>
                  <div className="bento-tile__metric-row">
                    <span className="bento-tile__value">04</span>
                    <span className="bento-tile__denom">/ GLB</span>
                  </div>
                  <div className="bento-tile__foot">
                    <span>REAL-TIME ANIMATED</span>
                    <span>TRAY SYNC</span>
                  </div>
                </div>

                {/* Row 3-4: Interactive Interface Preview (Span 3) */}
                <div className="bento-tile bento-tile--span-3" style={{ gap: '0.65rem' }}>
                  <div className="bento-tile__head" style={{ flexWrap: 'wrap', gap: '0.6rem' }}>
                    <span className="bento-tile__label">INTERFACE PREVIEW · {APP_SCREENSHOTS[activeScreenshotIdx].category}</span>
                    <div className="bento-tabs">
                      {APP_SCREENSHOTS.map((shot, idx) => (
                        <button
                          key={shot.id}
                          type="button"
                          className={`bento-tab ${activeScreenshotIdx === idx ? 'is-active' : ''}`}
                          onClick={() => setActiveScreenshotIdx(idx)}
                        >
                          {shot.title}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div
                    className="bento-img-frame"
                    onClick={() => openLightbox(activeScreenshotIdx)}
                    title="Click to inspect full resolution"
                  >
                    <img
                      src={APP_SCREENSHOTS[activeScreenshotIdx].src}
                      alt={APP_SCREENSHOTS[activeScreenshotIdx].title}
                    />
                  </div>

                  <div className="bento-tile__foot" style={{ marginTop: '0.25rem' }}>
                    <span>{APP_SCREENSHOTS[activeScreenshotIdx].subtitle}</span>
                    <span>CLICK IMAGE TO EXPAND &#8599;</span>
                  </div>
                </div>

                {/* Row 3-4 Col 4: Focus Ring + Wellness Matrix + Tray Toggle */}
                <div className="bento-tile" style={{ justifyContent: 'space-between' }}>
                  <div>
                    <div className="bento-tile__head">
                      <span className="bento-tile__label">FOCUS BALANCE</span>
                    </div>
                    <div className="bento-ring-wrap">
                      <svg className="bento-ring-svg" viewBox="0 0 100 100" aria-hidden="true">
                        <circle cx="50" cy="50" r="40" fill="none" stroke="var(--site-border)" strokeWidth="7" />
                        <circle cx="50" cy="50" r="40" fill="none" stroke="var(--site-secondary)" strokeWidth="7" strokeDasharray="251.2" strokeDashoffset="36" strokeLinecap="butt" />
                      </svg>
                      <div className="bento-ring-center">
                        <span className="bento-ring-num">8.6</span>
                        <span className="bento-ring-sub">WORK-REST INDEX</span>
                      </div>
                    </div>
                  </div>

                  <div style={{ marginTop: '1rem', paddingTop: '0.85rem', borderTop: '1px solid var(--site-border)' }}>
                    <div className="bento-tile__head">
                      <span className="bento-tile__label">TRAY AUDIO STATE</span>
                      <button
                        type="button"
                        className="bento-tab is-active"
                        onClick={() => setTrayPreviewMuted((p) => !p)}
                      >
                        {trayPreviewMuted ? 'MUTED' : 'ACTIVE'}
                      </button>
                    </div>
                    <div className="bento-bars" style={{ marginTop: '0.75rem', justifyContent: 'space-between' }} aria-hidden="true">
                      <div className="bento-bar-col"><div className="bento-bar" style={{ height: '32px' }} /><span className="bento-bar-tag">EYE</span></div>
                      <div className="bento-bar-col"><div className="bento-bar" style={{ height: '46px' }} /><span className="bento-bar-tag">NECK</span></div>
                      <div className="bento-bar-col"><div className="bento-bar bento-bar--active" style={{ height: '66px' }} /><span className="bento-bar-tag">AFK</span></div>
                      <div className="bento-bar-col"><div className="bento-bar" style={{ height: '50px' }} /><span className="bento-bar-tag">H2O</span></div>
                      <div className="bento-bar-col"><div className="bento-bar" style={{ height: '36px' }} /><span className="bento-bar-tag">CHIME</span></div>
                    </div>
                  </div>
                </div>

                {/* Row 5: Install Guide (Span 2) + Release Notes (Span 2) */}
                <div className="bento-tile bento-tile--span-2">
                  <div className="bento-tile__head">
                    <span className="bento-tile__label">INSTALLATION STEPS</span>
                    <div className="bento-tabs">
                      <button type="button" className={`bento-tab ${installTab === 'windows' ? 'is-active' : ''}`} onClick={() => setInstallTab('windows')}>Windows</button>
                      <button type="button" className={`bento-tab ${installTab === 'mac' ? 'is-active' : ''}`} onClick={() => setInstallTab('mac')}>macOS</button>
                    </div>
                  </div>
                  <div className="bento-list">
                    {installTab === 'windows' ? (
                      <>
                        <div className="bento-list-row"><strong>01 / Download</strong><span>Get reminder.afk.exe ({releaseTag})</span></div>
                        <div className="bento-list-row"><strong>02 / SmartScreen</strong><span>Click More info &#8594; Run anyway</span></div>
                        <div className="bento-list-row"><strong>03 / System Tray</strong><span>Runs silently in taskbar tray</span></div>
                      </>
                    ) : (
                      <>
                        <div className="bento-list-row"><strong>01 / Architecture</strong><span>Choose Apple Silicon (ARM64) or Intel</span></div>
                        <div className="bento-list-row"><strong>02 / Applications</strong><span>Drag reminder.afk.app to /Applications</span></div>
                        <div className="bento-list-row"><strong>03 / Authorize</strong><span>Control-click &#8594; Open on first launch</span></div>
                      </>
                    )}
                  </div>
                </div>

                <div className="bento-tile bento-tile--span-2">
                  <div className="bento-tile__head">
                    <span className="bento-tile__label">{releaseTag} RELEASE NOTES {releaseDate ? `· ${releaseDate}` : ''}</span>
                    <a href={releaseUrl} target="_blank" rel="noopener noreferrer" className="bento-tile__arrow-btn" aria-label="View Release">&#8599;</a>
                  </div>
                  <div className="bento-list">
                    {releaseNotes.slice(0, 4).map((note, idx) => (
                      <div key={idx} className="bento-list-row" style={{ alignItems: 'flex-start', flexDirection: 'column', gap: '2px' }}>
                        {note.title && <strong>{renderFormattedText(note.title)}</strong>}
                        {note.text && <span style={{ color: 'var(--site-ink-muted)', fontSize: '0.74rem' }}>{renderFormattedText(note.text)}</span>}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bottom Stone Action Tile (Span 4) */}
                <div className="bento-tile bento-tile--stone bento-tile--span-4">
                  <div className="bento-tile__head">
                    <span className="bento-tile__label">DESKTOP INSTALLERS · WINDOWS &amp; MACOS</span>
                    <a href={releaseUrl} target="_blank" rel="noopener noreferrer" className="bento-tile__arrow-btn" aria-label="View GitHub Releases">&#8599;</a>
                  </div>
                  <div className="bento-tile__metric-row">
                    <h3 className="bento-tile__editorial-title" style={{ margin: 0 }}>READY TO UPGRADE WORKSTATION HEALTH</h3>
                    <span className="bento-tile__denom">ELECTRON / {releaseTag}</span>
                  </div>
                </div>
              </div>
            </section>

            <SubpageQuickNav currentPage="reminder" onNavigate={onNavigate} theme={theme} />
          </div>
        </div>
      </div>

      <ScrollToTopButton visible={showScrollTop} onClick={scrollToTop} />

      {/* Lightbox Portal for High-Resolution Screenshots */}
      {lightboxOpen && createPortal(
        <div className="reminder-lightbox-overlay" onClick={closeLightbox} aria-modal="true" role="dialog">
          <button
            type="button"
            className="reminder-lightbox-close"
            onClick={closeLightbox}
            aria-label="Close fullscreen preview"
          >
            <Icon icon="mdi:close" width="24" height="24" />
          </button>

          <div className="reminder-lightbox-header">
            <div className="reminder-lightbox-title-wrap">
              <span className="reminder-lightbox-category">{APP_SCREENSHOTS[lightboxIdx].category}</span>
              <h3 className="reminder-lightbox-title">{APP_SCREENSHOTS[lightboxIdx].title}</h3>
            </div>
            <div className="reminder-lightbox-counter">
              {lightboxIdx + 1} / {APP_SCREENSHOTS.length}
            </div>
          </div>

          {APP_SCREENSHOTS.length > 1 && (
            <button
              type="button"
              className="reminder-lightbox-nav reminder-lightbox-prev"
              onClick={(e) => {
                e.stopPropagation();
                prevLightbox();
              }}
              aria-label="Previous image"
            >
              <Icon icon="mdi:chevron-left" width="28" height="28" />
            </button>
          )}

          <div className="reminder-lightbox-img-wrap" onClick={(e) => e.stopPropagation()}>
            <img
              key={APP_SCREENSHOTS[lightboxIdx].src}
              src={APP_SCREENSHOTS[lightboxIdx].src}
              alt={APP_SCREENSHOTS[lightboxIdx].title}
              className="reminder-lightbox-img"
            />
            <div className="reminder-lightbox-caption">
              <p>{APP_SCREENSHOTS[lightboxIdx].description}</p>
            </div>
          </div>

          {APP_SCREENSHOTS.length > 1 && (
            <button
              type="button"
              className="reminder-lightbox-nav reminder-lightbox-next"
              onClick={(e) => {
                e.stopPropagation();
                nextLightbox();
              }}
              aria-label="Next image"
            >
              <Icon icon="mdi:chevron-right" width="28" height="28" />
            </button>
          )}
        </div>,
        document.body
      )}
    </>
  );
}
