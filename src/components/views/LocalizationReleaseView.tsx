import { useState, useEffect, type RefObject } from 'react';
import { Icon } from '@iconify/react';
import type { PageType, ThemeMode } from '../../types';
import SubpageHeader from '../common/SubpageHeader';
import SubpageQuickNav from '../common/SubpageQuickNav';
import ScrollToTopButton from '../common/ScrollToTopButton';
import { useScrollTop } from '../../hooks/useScrollTop';
import '../../styles/localization.css';
import '../../styles/editorial-bento.css';

interface LocalizationReleaseViewProps {
  theme: ThemeMode;
  onToggleTheme: (event?: React.MouseEvent<HTMLElement> | MouseEvent | { clientX?: number; clientY?: number }) => void;
  onNavigate: (page: PageType) => void;
  onBack?: () => void;
  subpageRef: RefObject<HTMLDivElement | null>;
}

interface PlaygroundSample {
  id: string;
  filename: string;
  tabLabel: string;
  badge: string;
  codeLines: Array<{
    num: number;
    tokens: Array<{
      text: string;
      className?: string;
      isError?: boolean;
      isSuccess?: boolean;
      tooltip?: string;
    }>;
  }>;
  problems: Array<{
    line: number;
    col: number;
    message: string;
    rule: string;
    isSuccess?: boolean;
  }>;
}

interface ExtensionCommand {
  id: string;
  name: string;
  desc: string;
  shortcutWin: string;
  shortcutMac: string;
  isAi?: boolean;
}

const PLAYGROUND_SAMPLES: PlaygroundSample[] = [
  {
    id: 'copilot-autofix',
    filename: 'WelcomeBanner.tsx',
    tabLabel: 'Copilot AI Quick Fix',
    badge: 'AI Auto-Localize & Hook Injection',
    codeLines: [
      {
        num: 1,
        tokens: [
          { text: 'import { useTranslation } from ', className: 'syn-kw' },
          { text: "'react-i18next'", className: 'syn-str' },
          { text: '; ' },
          { text: '// ✨ Auto-injected hook import', className: 'syn-comment' }
        ]
      },
      {
        num: 2,
        tokens: [
          { text: 'export function ', className: 'syn-kw' },
          { text: 'WelcomeBanner', className: 'syn-fn' },
          { text: '() {' }
        ]
      },
      {
        num: 3,
        tokens: [
          { text: '  const { t } = ', className: 'syn-kw' },
          { text: 'useTranslation();', className: 'syn-fn' },
          { text: ' ' },
          { text: '// ✨ Auto-detected missing declaration', className: 'syn-comment' }
        ]
      },
      {
        num: 4,
        tokens: [
          { text: '  return (' }
        ]
      },
      {
        num: 5,
        tokens: [
          { text: '    <', className: 'syn-tag' },
          { text: 'div ', className: 'syn-tag' },
          { text: 'className', className: 'syn-attr' },
          { text: '="hero-banner">' }
        ]
      },
      {
        num: 6,
        tokens: [
          { text: '      <', className: 'syn-tag' },
          { text: 'h1', className: 'syn-tag' },
          { text: '>{' },
          {
            text: "t('dashboard.welcomeTitle')",
            isSuccess: true,
            tooltip: 'Auto-extracted string replaced with t() and written to en.json'
          },
          { text: '}</', className: 'syn-tag' },
          { text: 'h1', className: 'syn-tag' },
          { text: '>' }
        ]
      },
      {
        num: 7,
        tokens: [
          { text: '      <', className: 'syn-tag' },
          { text: 'button ', className: 'syn-tag' },
          { text: 'type', className: 'syn-attr' },
          { text: '="button">' },
          { text: '{' },
          {
            text: "t('common.save')",
            isSuccess: true,
            tooltip: 'Common action recognized and deduplicated into common.save'
          },
          { text: '}</', className: 'syn-tag' },
          { text: 'button', className: 'syn-tag' },
          { text: '>' }
        ]
      },
      {
        num: 8,
        tokens: [
          { text: '    </', className: 'syn-tag' },
          { text: 'div', className: 'syn-tag' },
          { text: '>' }
        ]
      },
      {
        num: 9,
        tokens: [
          { text: '  );' }
        ]
      },
      {
        num: 10,
        tokens: [
          { text: '}' }
        ]
      }
    ],
    problems: [
      {
        line: 6,
        col: 11,
        message: '✓ [Copilot AI] Extracted "Welcome to Workspace" to locales/en.json -> dashboard.welcomeTitle',
        rule: 'localizationCheck.copilot',
        isSuccess: true
      },
      {
        line: 7,
        col: 15,
        message: '✓ [Dictionary Sync] Deduplicated "Save" into global namespace "common.save"',
        rule: 'localizationCheck.dictionarySync',
        isSuccess: true
      }
    ]
  },
  {
    id: 'jsx-text',
    filename: 'UserDashboard.tsx',
    tabLabel: 'JSX Elements',
    badge: 'Hardcoded Text Detection',
    codeLines: [
      {
        num: 1,
        tokens: [
          { text: 'export function ', className: 'syn-kw' },
          { text: 'UserDashboard', className: 'syn-fn' },
          { text: '() {' }
        ]
      },
      {
        num: 2,
        tokens: [
          { text: '  return (' }
        ]
      },
      {
        num: 3,
        tokens: [
          { text: '    <', className: 'syn-tag' },
          { text: 'div ', className: 'syn-tag' },
          { text: 'className', className: 'syn-attr' },
          { text: '="dashboard-header">' }
        ]
      },
      {
        num: 4,
        tokens: [
          { text: '      <', className: 'syn-tag' },
          { text: 'h1', className: 'syn-tag' },
          { text: '>' },
          {
            text: 'Welcome back to your workspace',
            isError: true,
            tooltip: 'Hardcoded user-facing string detected. Press Alt+L to localize with Copilot.'
          },
          { text: '</', className: 'syn-tag' },
          { text: 'h1', className: 'syn-tag' },
          { text: '>' }
        ]
      },
      {
        num: 5,
        tokens: [
          { text: '      <', className: 'syn-tag' },
          { text: 'p', className: 'syn-tag' },
          { text: '>' },
          {
            text: 'Manage all active projects and deployments seamlessly.',
            isError: true,
            tooltip: 'Hardcoded user-facing string detected in JSX paragraph.'
          },
          { text: '</', className: 'syn-tag' },
          { text: 'p', className: 'syn-tag' },
          { text: '>' }
        ]
      },
      {
        num: 6,
        tokens: [
          { text: '    </', className: 'syn-tag' },
          { text: 'div', className: 'syn-tag' },
          { text: '>' }
        ]
      },
      {
        num: 7,
        tokens: [
          { text: '  );' }
        ]
      },
      {
        num: 8,
        tokens: [
          { text: '}' }
        ]
      }
    ],
    problems: [
      {
        line: 4,
        col: 11,
        message: 'Hardcoded string in JSX text: "Welcome back to your workspace"',
        rule: 'localizationCheck.hardcodedJsxText'
      },
      {
        line: 5,
        col: 10,
        message: 'Hardcoded string in JSX text: "Manage all active projects and deployments seamlessly."',
        rule: 'localizationCheck.hardcodedJsxText'
      }
    ]
  },
  {
    id: 'props-attributes',
    filename: 'ProjectForm.tsx',
    tabLabel: 'Props & Attributes',
    badge: 'Attribute Heuristics',
    codeLines: [
      {
        num: 1,
        tokens: [
          { text: 'export const ', className: 'syn-kw' },
          { text: 'InputField', className: 'syn-fn' },
          { text: ' = () => (' }
        ]
      },
      {
        num: 2,
        tokens: [
          { text: '  <', className: 'syn-tag' },
          { text: 'TextInput', className: 'syn-type' }
        ]
      },
      {
        num: 3,
        tokens: [
          { text: '    id', className: 'syn-attr' },
          { text: '="proj-name-input"', className: 'syn-str' },
          { text: ' ' },
          { text: '// Technical ID (Ignored)', className: 'syn-comment' }
        ]
      },
      {
        num: 4,
        tokens: [
          { text: '    label', className: 'syn-attr' },
          { text: '="' },
          {
            text: 'Project Repository Name',
            isError: true,
            tooltip: 'Hardcoded string in user-facing prop "label".'
          },
          { text: '"' }
        ]
      },
      {
        num: 5,
        tokens: [
          { text: '    placeholder', className: 'syn-attr' },
          { text: '="' },
          {
            text: 'e.g. organization/repo-name',
            isError: true,
            tooltip: 'Hardcoded string in user-facing prop "placeholder".'
          },
          { text: '"' }
        ]
      },
      {
        num: 6,
        tokens: [
          { text: '    aria-label', className: 'syn-attr' },
          { text: '="' },
          {
            text: 'Enter the target repository',
            isError: true,
            tooltip: 'Hardcoded string in accessibility attribute "aria-label".'
          },
          { text: '"' }
        ]
      },
      {
        num: 7,
        tokens: [
          { text: '  />' }
        ]
      },
      {
        num: 8,
        tokens: [
          { text: ');' }
        ]
      }
    ],
    problems: [
      {
        line: 4,
        col: 11,
        message: 'Hardcoded string in prop "label": "Project Repository Name"',
        rule: 'localizationCheck.userFacingProp'
      },
      {
        line: 5,
        col: 17,
        message: 'Hardcoded string in prop "placeholder": "e.g. organization/repo-name"',
        rule: 'localizationCheck.userFacingProp'
      },
      {
        line: 6,
        col: 16,
        message: 'Hardcoded string in prop "aria-label": "Enter the target repository"',
        rule: 'localizationCheck.userFacingProp'
      }
    ]
  },
  {
    id: 'toast-notifications',
    filename: 'authService.ts',
    tabLabel: 'Toast & Alerts',
    badge: 'Function Args',
    codeLines: [
      {
        num: 1,
        tokens: [
          { text: 'async function ', className: 'syn-kw' },
          { text: 'handleLogin', className: 'syn-fn' },
          { text: '(credentials: ', className: 'syn-type' },
          { text: 'AuthPayload', className: 'syn-type' },
          { text: ') {' }
        ]
      },
      {
        num: 2,
        tokens: [
          { text: '  try {' }
        ]
      },
      {
        num: 3,
        tokens: [
          { text: '    await ', className: 'syn-kw' },
          { text: 'api.login(credentials);' }
        ]
      },
      {
        num: 4,
        tokens: [
          { text: '    showNotification(' }
        ]
      },
      {
        num: 5,
        tokens: [
          { text: '      "success", ', className: 'syn-str' },
          { text: '// Status arg skipped', className: 'syn-comment' }
        ]
      },
      {
        num: 6,
        tokens: [
          { text: '      "' },
          {
            text: 'Successfully Authenticated',
            isError: true,
            tooltip: 'Hardcoded notification title string detected.'
          },
          { text: '",' }
        ]
      },
      {
        num: 7,
        tokens: [
          { text: '      "' },
          {
            text: 'Redirecting to your dashboard session...',
            isError: true,
            tooltip: 'Hardcoded notification description message detected.'
          },
          { text: '"' }
        ]
      },
      {
        num: 8,
        tokens: [
          { text: '    );' }
        ]
      },
      {
        num: 9,
        tokens: [
          { text: '  } catch (err) { /* ... */ }' }
        ]
      },
      {
        num: 10,
        tokens: [
          { text: '}' }
        ]
      }
    ],
    problems: [
      {
        line: 6,
        col: 7,
        message: 'Hardcoded string in toast argument [1]: "Successfully Authenticated"',
        rule: 'localizationCheck.notificationArg'
      },
      {
        line: 7,
        col: 7,
        message: 'Hardcoded string in toast argument [2]: "Redirecting to your dashboard session..."',
        rule: 'localizationCheck.notificationArg'
      }
    ]
  },
  {
    id: 'object-literals',
    filename: 'modalConfig.ts',
    tabLabel: 'Object Configs',
    badge: 'Key Heuristics',
    codeLines: [
      {
        num: 1,
        tokens: [
          { text: 'export const ', className: 'syn-kw' },
          { text: 'deleteModalProps', className: 'syn-var' },
          { text: ' = {' }
        ]
      },
      {
        num: 2,
        tokens: [
          { text: '  title: "', className: 'syn-prop' },
          {
            text: 'Confirm Record Deletion',
            isError: true,
            tooltip: 'Hardcoded user-facing string in object key "title".'
          },
          { text: '",' }
        ]
      },
      {
        num: 3,
        tokens: [
          { text: '  message: "', className: 'syn-prop' },
          {
            text: 'This action cannot be undone and will erase all data.',
            isError: true,
            tooltip: 'Hardcoded user-facing string in object key "message".'
          },
          { text: '",' }
        ]
      },
      {
        num: 4,
        tokens: [
          { text: '  confirmText: "', className: 'syn-prop' },
          {
            text: 'Yes, permanently delete',
            isError: true,
            tooltip: 'Hardcoded user-facing string in object key "confirmText".'
          },
          { text: '",' }
        ]
      },
      {
        num: 5,
        tokens: [
          { text: '  variant: "danger"', className: 'syn-str' },
          { text: ' ' },
          { text: '// Internal enum/key (Ignored)', className: 'syn-comment' }
        ]
      },
      {
        num: 6,
        tokens: [
          { text: '};' }
        ]
      }
    ],
    problems: [
      {
        line: 2,
        col: 11,
        message: 'Hardcoded string in object property "title": "Confirm Record Deletion"',
        rule: 'localizationCheck.objectProperty'
      },
      {
        line: 3,
        col: 13,
        message: 'Hardcoded string in object property "message": "This action cannot be undone and will erase all data."',
        rule: 'localizationCheck.objectProperty'
      },
      {
        line: 4,
        col: 17,
        message: 'Hardcoded string in object property "confirmText": "Yes, permanently delete"',
        rule: 'localizationCheck.objectProperty'
      }
    ]
  }
];

const EXTENSION_COMMANDS: ExtensionCommand[] = [
  {
    id: 'localizationCheck.localizeWithCopilot',
    name: 'Add Localization with Copilot',
    desc: 'Extracts selected text, replaces it with clean translation code, and saves it straight to your language dictionary.',
    shortcutWin: 'Alt + L',
    shortcutMac: '⌥ Option + L',
    isAi: true
  },
  {
    id: 'localizationCheck.localizeAllInFile',
    name: 'Localize All in Current File with Copilot',
    desc: 'Scans the entire open file and automatically converts all untranslated text with AI in a single pass.',
    shortcutWin: 'Alt + Shift + L',
    shortcutMac: '⌥ Option + ⇧ Shift + L',
    isAi: true
  },
  {
    id: 'localizationCheck.flagHardcoded',
    name: 'Flag Pattern as Hardcoded Rule (Report & Learn)',
    desc: 'Teach the extension a new text pattern to watch for across your project and share feedback.',
    shortcutWin: 'Alt + F',
    shortcutMac: '⌥ Option + F'
  },
  {
    id: 'localizationCheck.markFalsePositive',
    name: 'Mark / Ignore as False Positive (Report & Learn)',
    desc: 'Tells the extension to ignore internal IDs, code keys, or non-translatable technical text.',
    shortcutWin: 'Alt + M',
    shortcutMac: '⌥ Option + M'
  },
  {
    id: 'localizationCheck.scanFile',
    name: 'Re-scan Current File',
    desc: 'Instantly checks your current file for any missed hardcoded text and refreshes warnings.',
    shortcutWin: 'Alt + S',
    shortcutMac: '⌥ Option + S'
  },
  {
    id: 'localizationCheck.run',
    name: 'Run Full Check (git staged)',
    desc: 'Checks all your newly modified and staged files at once before committing changes.',
    shortcutWin: 'Alt + R',
    shortcutMac: '⌥ Option + R'
  }
];

const REPO_URL = 'https://github.com/PramudithaN/localization-check';
const FALLBACK_VERSION = 'v0.4.8';
const CLONE_CMD = 'git clone https://github.com/PramudithaN/localization-check.git';
const VSCODE_INSTALL_CMD = 'code --install-extension localizationFinder.localization-check';

export default function LocalizationReleaseView({
  theme,
  onToggleTheme,
  onNavigate,
  onBack,
  subpageRef
}: LocalizationReleaseViewProps) {
  const { showScrollTop, scrollToTop } = useScrollTop('localization', subpageRef);
  const [activeSampleId, setActiveSampleId] = useState<string>('copilot-autofix');
  const [copiedClone, setCopiedClone] = useState(false);
  const [copiedInstallCmd, setCopiedInstallCmd] = useState(false);
  const [copiedConfig, setCopiedConfig] = useState(false);
  const [copiedCommand, setCopiedCommand] = useState<string | null>(null);

  // Dynamic GitHub Release details
  const [versionTag, setVersionTag] = useState<string>(FALLBACK_VERSION);
  const [releaseUrl, setReleaseUrl] = useState<string>(`${REPO_URL}/releases`);
  const [starCount, setStarCount] = useState<number | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function fetchRepoData() {
      try {
        const [relRes, repoRes] = await Promise.all([
          fetch('https://api.github.com/repos/PramudithaN/localization-check/releases/latest'),
          fetch('https://api.github.com/repos/PramudithaN/localization-check')
        ]);

        if (relRes.ok) {
          const relData = await relRes.json();
          if (isMounted && relData.tag_name) {
            setVersionTag(relData.tag_name);
            if (relData.html_url) setReleaseUrl(relData.html_url);
          }
        }

        if (repoRes.ok) {
          const repoData = await repoRes.json();
          if (isMounted && typeof repoData.stargazers_count === 'number') {
            setStarCount(repoData.stargazers_count);
          }
        }
      } catch {
        // Retain fallbacks on network limits
      }
    }

    fetchRepoData();

    return () => {
      isMounted = false;
    };
  }, []);

  const activeSample =
    PLAYGROUND_SAMPLES.find((s) => s.id === activeSampleId) || PLAYGROUND_SAMPLES[0];

  const handleCopyClone = async () => {
    try {
      await navigator.clipboard.writeText(CLONE_CMD);
      setCopiedClone(true);
      setTimeout(() => setCopiedClone(false), 2000);
    } catch {
      // fallback
    }
  };

  const handleCopyInstall = async () => {
    try {
      await navigator.clipboard.writeText(VSCODE_INSTALL_CMD);
      setCopiedInstallCmd(true);
      setTimeout(() => setCopiedInstallCmd(false), 2000);
    } catch {
      // fallback
    }
  };

  const handleCopyCommand = async (cmd: string) => {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedCommand(cmd);
      setTimeout(() => setCopiedCommand(null), 2000);
    } catch {
      // fallback
    }
  };

  const settingsConfigJson = `{
  "localizationCheck.scriptPath": "scripts/check-localization.js",
  "localizationCheck.scanOnSave": true,
  "localizationCheck.severity": "error",
  "localizationCheck.ignoredPatterns": [
    "**/test/**",
    "**/*.spec.ts",
    "**/*.stories.tsx"
  ]
}`;

  const handleCopyConfig = async () => {
    try {
      await navigator.clipboard.writeText(settingsConfigJson);
      setCopiedConfig(true);
      setTimeout(() => setCopiedConfig(false), 2000);
    } catch {
      // fallback
    }
  };

  return (
    <>
      <div
        ref={subpageRef as RefObject<HTMLDivElement>}
        className={`subpage-container localization-subpage ${theme}-theme`}
      >
        <div className="subpage-scroll-content">
          {/* Top Header */}
          <SubpageHeader
            theme={theme}
            onToggleTheme={onToggleTheme}
            onNavigateHome={() => onNavigate('home')}
            onBack={onBack ?? (() => onNavigate('home'))}
            currentPage="localization"
            onNavigate={onNavigate}
            hideNav={true}
            centerText="VS Code Extension | Localization Check"
          />

          {/* Subpage Title */}
          <h1 className="subpage-title">localization-check</h1>
          <p className="subpage-subtitle">
            VS Code Extension · AI Translation Assistant · Multi-Language Ready · {versionTag}
          </p>

          <div className="localization-content-wrapper">
            {/* Pure Swiss-Editorial Bento Dashboard */}
            <section className="bento-shell" aria-label="Localization Check Bento Showcase">
              <div className="bento-topbar">
                <div className="bento-topbar__brand">
                  <span className="bento-topbar__grid-icon" aria-hidden="true">
                    <span /><span /><span />
                    <span /><span /><span />
                    <span /><span /><span />
                  </span>
                  <span>LOCALIZATION.CHECK</span>
                </div>
                <div className="bento-topbar__metrics">
                  <div className="bento-topbar__item">
                    <span className="bento-topbar__k">ENGINE</span>
                    <span className="bento-topbar__v">AST + COPILOT</span>
                  </div>
                  <div className="bento-topbar__item">
                    <span className="bento-topbar__k">RELEASE</span>
                    <span className="bento-topbar__v bento-topbar__v--lime">{versionTag}</span>
                  </div>
                  <div className="bento-topbar__item">
                    <span className="bento-topbar__k">STARS</span>
                    <span className="bento-topbar__v">{starCount ?? '-'}</span>
                  </div>
                  <div className="bento-topbar__item">
                    <span className="bento-topbar__k">LICENSE</span>
                    <span className="bento-topbar__v">MIT OPEN</span>
                  </div>
                </div>
                <div className="bento-topbar__status">
                  <span className="bento-topbar__dot" />
                  <span>ACTIVE</span>
                </div>
              </div>

              <div className="bento-grid">
                <div className="bento-tile bento-tile--span-2 bento-tile--tall">
                  <div>
                    <div className="bento-tile__head">
                      <span className="bento-tile__label">VS CODE EXTENSION · {versionTag}</span>
                      <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="bento-tile__arrow-btn" aria-label="GitHub Repository">&#8599;</a>
                    </div>
                    <h2 className="bento-tile__editorial-title" style={{ marginTop: '1rem', fontSize: 'clamp(1.45rem, 2.5vw, 2rem)' }}>
                      CATCH &amp; TRANSLATE HARDCODED TEXT BEFORE IT REACHES USERS.
                    </h2>
                    <p className="bento-tile__copy" style={{ marginTop: '0.75rem', textTransform: 'none', fontSize: '0.82rem', color: 'var(--site-ink-secondary)' }}>
                      Watches JSX, TSX, and HTML as you type, flagging untranslated UI copy and turning raw strings into clean i18n keys with GitHub Copilot AI.
                    </p>
                  </div>
                  <div>
                    <div className="bento-actions">
                      <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="bento-btn bento-btn--primary">
                        <Icon icon="mdi:github" width="15" />
                        <span>GitHub Repo</span>
                      </a>
                      <a href={releaseUrl} target="_blank" rel="noopener noreferrer" className="bento-btn bento-btn--cobalt">
                        <Icon icon="mdi:package-variant-closed" width="15" />
                        <span>Releases &amp; VSIX</span>
                      </a>
                      <button type="button" className="bento-btn" onClick={handleCopyInstall}>
                        <Icon icon={copiedInstallCmd ? 'mdi:check' : 'mdi:content-copy'} width="14" />
                        <span>{copiedInstallCmd ? 'Copied!' : 'code --install'}</span>
                      </button>
                      <button type="button" className="bento-btn" onClick={handleCopyClone}>
                        <Icon icon={copiedClone ? 'mdi:check' : 'mdi:git'} width="14" />
                        <span>{copiedClone ? 'Copied!' : 'git clone'}</span>
                      </button>
                    </div>
                    <div className="bento-tile__foot">
                      <span>VSCODE ^1.84+</span>
                      <span>REACT-I18NEXT · EN.JSON</span>
                    </div>
                  </div>
                </div>

                <div className="bento-tile bento-tile--cobalt">
                  <div className="bento-tile__head">
                    <span className="bento-tile__label">DETECTION PASS</span>
                    <span>&#8942;</span>
                  </div>
                  <div className="bento-tile__metric-row">
                    <span className="bento-tile__value">0.4s</span>
                    <span className="bento-tile__denom">/ FILE</span>
                  </div>
                </div>

                <div className="bento-tile bento-tile--cobalt bento-tile--tall">
                  <svg className="bento-wireframe-svg" viewBox="0 0 120 120" fill="none" aria-hidden="true">
                    <circle cx="90" cy="30" r="52" stroke="white" strokeWidth="1" />
                    <line x1="38" y1="30" x2="118" y2="30" stroke="white" strokeWidth="1" />
                    <line x1="90" y1="0" x2="90" y2="82" stroke="white" strokeWidth="1" />
                  </svg>
                  <div className="bento-tile__head">
                    <span className="bento-tile__label">CORE PRINCIPLE</span>
                  </div>
                  <div>
                    <h3 className="bento-tile__editorial-title">ZERO HARDCODED STRINGS.</h3>
                    <p className="bento-tile__copy">
                      AUTOMATICALLY FLAGS UNTRANSLATED UI COPY IN STAGED CHANGES AND SYNCS CLEAN KEYS.
                    </p>
                    <div className="bento-dots" aria-hidden="true">
                      <span className="is-on" /><span /><span /><span />
                    </div>
                  </div>
                </div>

                <div className="bento-tile">
                  <div className="bento-tile__head">
                    <span className="bento-tile__label">SUPPORTED RULES</span>
                    <span>&#8942;</span>
                  </div>
                  <div className="bento-tile__metric-row">
                    <span className="bento-tile__value">12</span>
                    <span className="bento-tile__denom">/ AST</span>
                  </div>
                  <div className="bento-tile__foot">
                    <span>ZERO FALSE POSITIVES</span>
                    <span>DIFF SCOPED</span>
                  </div>
                </div>

                <div className="bento-tile bento-tile--span-3" style={{ gap: '0.75rem' }}>
                  <div className="bento-tile__head" style={{ flexWrap: 'wrap', gap: '0.6rem' }}>
                    <span className="bento-tile__label">LIVE AST INSPECTOR · {activeSample.filename}</span>
                    <div className="bento-tabs">
                      {PLAYGROUND_SAMPLES.map((sample) => (
                        <button
                          key={sample.id}
                          type="button"
                          className={`bento-tab ${activeSampleId === sample.id ? 'is-active' : ''}`}
                          onClick={() => setActiveSampleId(sample.id)}
                        >
                          {sample.tabLabel}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="lc-playground-card" style={{ margin: 0 }}>
                    <div className="lc-editor-body">
                      <div className="lc-code-content">
                        {activeSample.codeLines.map((line) => (
                          <div key={line.num} className="lc-code-line">
                            <span className="lc-line-num">{line.num}</span>
                            <span>
                              {line.tokens.map((tok, tIdx) => (
                                <span
                                  key={tIdx}
                                  className={`${tok.className || ''} ${tok.isError ? 'lc-squiggle-error' : ''} ${tok.isSuccess ? 'lc-squiggle-success' : ''}`}
                                  title={tok.tooltip}
                                >
                                  {tok.text}
                                </span>
                              ))}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="lc-problems-panel">
                      <div className="lc-problems-bar">
                        <span className="lc-problems-title">
                          <Icon
                            icon={activeSample.id === 'copilot-autofix' ? 'mdi:check-circle-outline' : 'mdi:alert-circle-outline'}
                            width="14"
                            height="14"
                            color={activeSample.id === 'copilot-autofix' ? 'var(--site-primary)' : 'var(--site-secondary)'}
                          />
                          <span>
                            {activeSample.id === 'copilot-autofix'
                              ? `AI AUTO-LOCALIZATION APPLIED (${activeSample.problems.length})`
                              : `PROBLEMS (${activeSample.problems.length})`}
                          </span>
                        </span>
                        <span>{activeSample.badge}</span>
                      </div>
                      {activeSample.problems.map((p, idx) => (
                        <div key={idx} className={`lc-problem-item ${p.isSuccess ? 'item-success' : ''}`}>
                          <Icon
                            icon={p.isSuccess ? 'mdi:check-circle' : 'mdi:close-circle'}
                            width="13"
                            height="13"
                            color={p.isSuccess ? 'var(--site-primary)' : 'var(--site-secondary)'}
                          />
                          <span>{p.message}</span>
                          <span className="lc-problem-loc">[{p.rule}] Ln {p.line}, Col {p.col}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="bento-tile" style={{ justifyContent: 'space-between' }}>
                  <div>
                    <div className="bento-tile__head">
                      <span className="bento-tile__label">ACCURACY INDEX</span>
                    </div>
                    <div className="bento-ring-wrap">
                      <svg className="bento-ring-svg" viewBox="0 0 100 100" aria-hidden="true">
                        <circle cx="50" cy="50" r="40" fill="none" stroke="var(--site-border)" strokeWidth="7" />
                        <circle cx="50" cy="50" r="40" fill="none" stroke="var(--site-secondary)" strokeWidth="7" strokeDasharray="251.2" strokeDashoffset="22" strokeLinecap="butt" />
                      </svg>
                      <div className="bento-ring-center">
                        <span className="bento-ring-num">92%</span>
                        <span className="bento-ring-sub">AST PRECISION</span>
                      </div>
                    </div>
                  </div>

                  <div style={{ marginTop: '1.25rem', paddingTop: '0.85rem', borderTop: '1px solid var(--site-border)' }}>
                    <div className="bento-tile__head">
                      <span className="bento-tile__label">COVERAGE</span>
                      <span className="bento-tile__denom">100%</span>
                    </div>
                    <div className="bento-bars" style={{ marginTop: '0.6rem', justifyContent: 'space-between' }} aria-hidden="true">
                      <div className="bento-bar-col"><div className="bento-bar" style={{ height: '30px' }} /><span className="bento-bar-tag">JSX</span></div>
                      <div className="bento-bar-col"><div className="bento-bar" style={{ height: '44px' }} /><span className="bento-bar-tag">TSX</span></div>
                      <div className="bento-bar-col"><div className="bento-bar bento-bar--active" style={{ height: '66px' }} /><span className="bento-bar-tag">I18N</span></div>
                      <div className="bento-bar-col"><div className="bento-bar" style={{ height: '48px' }} /><span className="bento-bar-tag">KEY</span></div>
                      <div className="bento-bar-col"><div className="bento-bar" style={{ height: '38px' }} /><span className="bento-bar-tag">GIT</span></div>
                    </div>
                  </div>
                </div>

                <div className="bento-tile">
                  <div className="bento-tile__head">
                    <span className="bento-tile__label">01 / COPILOT AI</span>
                    <span>&#8942;</span>
                  </div>
                  <h3 className="bento-tile__editorial-title" style={{ marginTop: '0.75rem', fontSize: '1.05rem' }}>ONE-CLICK FIXES</h3>
                  <p className="bento-tile__copy" style={{ textTransform: 'none', fontSize: '0.76rem' }}>
                    Convert plain text into localized keys instantly with GitHub Copilot.
                  </p>
                  <div className="bento-tile__foot"><span>ALT + L</span><span>BATCH</span></div>
                </div>

                <div className="bento-tile">
                  <div className="bento-tile__head">
                    <span className="bento-tile__label">02 / HOOK INJECT</span>
                    <span>&#8942;</span>
                  </div>
                  <h3 className="bento-tile__editorial-title" style={{ marginTop: '0.75rem', fontSize: '1.05rem' }}>AUTO SETUP</h3>
                  <p className="bento-tile__copy" style={{ textTransform: 'none', fontSize: '0.76rem' }}>
                    Automatically injects React translation hooks and clean imports.
                  </p>
                  <div className="bento-tile__foot"><span>REACT</span><span>NEXT.JS</span></div>
                </div>

                <div className="bento-tile">
                  <div className="bento-tile__head">
                    <span className="bento-tile__label">03 / DICTIONARY</span>
                    <span>&#8942;</span>
                  </div>
                  <h3 className="bento-tile__editorial-title" style={{ marginTop: '0.75rem', fontSize: '1.05rem' }}>DEDUPLICATION</h3>
                  <p className="bento-tile__copy" style={{ textTransform: 'none', fontSize: '0.76rem' }}>
                    Saves new strings to en.json and reuses common labels cleanly.
                  </p>
                  <div className="bento-tile__foot"><span>EN.JSON</span><span>SYNC</span></div>
                </div>

                <div className="bento-tile">
                  <div className="bento-tile__head">
                    <span className="bento-tile__label">04 / HEURISTICS</span>
                    <span>&#8942;</span>
                  </div>
                  <h3 className="bento-tile__editorial-title" style={{ marginTop: '0.75rem', fontSize: '1.05rem' }}>UI &amp; ARIA SCAN</h3>
                  <p className="bento-tile__copy" style={{ textTransform: 'none', fontSize: '0.76rem' }}>
                    Flags buttons, alerts, and accessibility labels while skipping IDs.
                  </p>
                  <div className="bento-tile__foot"><span>ARIA</span><span>TOASTS</span></div>
                </div>

                <div className="bento-tile bento-tile--span-2">
                  <div className="bento-tile__head">
                    <span className="bento-tile__label">COMMANDS &amp; SHORTCUTS</span>
                    <span>&#8942;</span>
                  </div>
                  <div className="bento-list">
                    {EXTENSION_COMMANDS.map((cmd) => (
                      <div key={cmd.id} className="bento-list-row">
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          <strong style={{ fontSize: '0.78rem' }}>{cmd.name}</strong>
                          <span style={{ fontSize: '0.7rem', color: 'var(--site-ink-muted)' }}>{cmd.shortcutWin} · {cmd.shortcutMac}</span>
                        </div>
                        <button type="button" className="bento-btn" style={{ padding: '0.3rem 0.55rem', fontSize: '0.64rem' }} onClick={() => handleCopyCommand(cmd.id)}>
                          <Icon icon={copiedCommand === cmd.id ? 'mdi:check' : 'mdi:content-copy'} width="12" />
                          <span>{copiedCommand === cmd.id ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bento-tile bento-tile--span-2">
                  <div className="bento-tile__head">
                    <span className="bento-tile__label">WORKSPACE SETTINGS.JSON</span>
                    <button type="button" className="bento-btn" style={{ padding: '0.3rem 0.6rem', fontSize: '0.64rem' }} onClick={handleCopyConfig}>
                      <Icon icon={copiedConfig ? 'mdi:check' : 'mdi:content-copy'} width="12" />
                      <span>{copiedConfig ? 'Copied!' : 'Copy JSON'}</span>
                    </button>
                  </div>
                  <pre className="lc-config-pre" style={{ marginTop: '0.75rem', fontSize: '0.72rem', overflowX: 'auto' }}>
                    <code>{settingsConfigJson}</code>
                  </pre>
                  <div className="bento-tile__foot">
                    <span>CLI: {VSCODE_INSTALL_CMD}</span>
                    <span>SOURCE: {CLONE_CMD}</span>
                  </div>
                </div>

                <div className="bento-tile bento-tile--stone bento-tile--span-4">
                  <div className="bento-tile__head">
                    <span className="bento-tile__label">EXTENSION PACKAGE &amp; RELEASES</span>
                    <a href={releaseUrl} target="_blank" rel="noopener noreferrer" className="bento-tile__arrow-btn" aria-label="Download VSIX">&#8599;</a>
                  </div>
                  <div className="bento-tile__metric-row">
                    <h3 className="bento-tile__editorial-title" style={{ margin: 0 }}>VSIX &amp; CLI READY</h3>
                    <span className="bento-tile__denom">MIT / {versionTag}</span>
                  </div>
                </div>
              </div>
            </section>

            <SubpageQuickNav currentPage="localization" onNavigate={onNavigate} theme={theme} />
          </div>
        </div>
      </div>

      <ScrollToTopButton visible={showScrollTop} onClick={scrollToTop} />
    </>
  );
}
