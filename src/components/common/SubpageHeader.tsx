import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, X, Code2, Palette, User, ChevronDown, type LucideIcon } from 'lucide-react';
import type { PageType, ThemeMode } from '../../types';
import MusicButton from './MusicButton';
import SearchButton from './SearchButton';
import { springs } from '../../constants/motion';

interface SubpageHeaderProps {
  theme: ThemeMode;
  onToggleTheme: (event?: React.MouseEvent<HTMLElement> | MouseEvent | { clientX?: number; clientY?: number }) => void;
  onNavigateHome: () => void;
  onBack: () => void;
  currentPage?: PageType;
  onNavigate?: (page: PageType) => void;
  hideNav?: boolean;
  hideBack?: boolean;
  centerText?: string;
  onOpenSearch?: () => void;
}

interface NavTab {
  id: PageType;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
}

const NAV_TABS: NavTab[] = [
  {
    id: 'logic',
    label: 'Code',
    shortLabel: 'Code',
    icon: Code2
  },
  {
    id: 'aesthetics',
    label: 'Graphics',
    shortLabel: 'Graphics',
    icon: Palette
  },
  {
    id: 'about',
    label: 'About',
    shortLabel: 'About',
    icon: User
  }
];

export default function SubpageHeader({
  theme: _theme,
  onToggleTheme: _onToggleTheme,
  onNavigateHome,
  onBack,
  currentPage,
  onNavigate,
  hideNav = false,
  hideBack = false,
  centerText,
  onOpenSearch
}: SubpageHeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [currentPage]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const scrollContainer = document.querySelector('.subpage-container');
    const handleScroll = () => {
      const currentScroll = scrollContainer ? scrollContainer.scrollTop : window.scrollY;
      setIsScrolled(currentScroll > 25);
    };

    if (scrollContainer) {
      scrollContainer.addEventListener('scroll', handleScroll, { passive: true });
    }
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      if (scrollContainer) {
        scrollContainer.removeEventListener('scroll', handleScroll);
      }
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const handleLogoClick = () => {
    onNavigateHome();
    setTimeout(() => {
      const scrollContainer = document.querySelector('.scroll-container');
      if (scrollContainer) scrollContainer.scrollTo({ top: 0 });
    }, 50);
  };

  const handleTabClick = (tabId: PageType) => {
    if (tabId === currentPage) {
      const subpage = document.querySelector('.subpage-container');
      if (subpage) {
        subpage.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else if (onNavigate) {
      onNavigate(tabId);
    }
  };

  return (
    <div
      className={`top-header-row subpage-header-extended ${
        isScrolled ? 'is-scrolled' : 'is-initial'
      }`}
    >
      {/* Left: Brand Logo */}
      <div className="stacked-logo" onClick={handleLogoClick} title="Return to Home">
        <span>PR</span>
        <span>NA</span>
      </div>

      {/* Center: Info text OR Cross-Subpage Quick Nav Switcher */}
      {centerText ? (
        <div className="header-center-info-pill">
          <span className="info-pulse-dot" />
          <span>{centerText}</span>
        </div>
      ) : (
        !hideNav && onNavigate && (
          <nav className="header-quick-nav" aria-label="Subpage navigation">
            {NAV_TABS.map((tab) => {
              const isActive = tab.id === currentPage;
              return (
                <button
                  key={tab.id}
                  type="button"
                  className={`header-nav-pill ${isActive ? 'active' : ''}`}
                  onClick={() => handleTabClick(tab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  title={`Navigate to ${tab.label}`}
                >
                  {(() => { const TabIcon = tab.icon; return <TabIcon size={14} className="header-nav-icon" />; })()}
                  <span className="header-nav-label-full">{tab.label}</span>
                  <span className="header-nav-label-short">{tab.shortLabel}</span>
                  {isActive && <span className="header-nav-active-dot" />}
                </button>
              );
            })}
          </nav>
        )
      )}

      {/* Mobile: Current Page Pill (tapping opens navigation drawer) */}
      {!centerText && !hideNav && onNavigate && (() => {
        const activeTab = NAV_TABS.find((t) => t.id === currentPage);
        if (!activeTab) return null;
        const ActiveIcon = activeTab.icon;
        return (
          <button
            type="button"
            className="header-mobile-current-pill"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-expanded={isMobileMenuOpen}
            aria-label={`Current page: ${activeTab.label}. Tap to switch pages.`}
          >
            <ActiveIcon size={13} aria-hidden="true" />
            <span>{activeTab.shortLabel}</span>
            <ChevronDown size={13} className={`header-mobile-current-chevron ${isMobileMenuOpen ? 'is-open' : ''}`} aria-hidden="true" />
          </button>
        );
      })()}

      {/* Right: Search, Music, Back Button & Mobile Hamburger */}
      <div className="header-buttons">
        {onOpenSearch && <SearchButton onClick={onOpenSearch} variant="header" />}
        <MusicButton variant="header" />
        {!hideBack && (
          <button
            type="button"
            className="theme-toggle-btn header-back-btn"
            onClick={onBack}
            title="Back to Home"
            aria-label="Back to Home"
          >
            <span className="header-back-text-full">
              <span className="back-chevron" aria-hidden="true">‹</span>
              <span>Back</span>
            </span>
            <span className="header-back-text-short">‹</span>
          </button>
        )}
        <button
          type="button"
          className={`theme-mode-toggle-btn header-hamburger-btn ${isMobileMenuOpen ? 'open' : ''}`}
          onClick={() => setIsMobileMenuOpen((prev) => !prev)}
          title={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isMobileMenuOpen}
        >
          {isMobileMenuOpen ? (
            <X size={18} className="header-hamburger-icon" />
          ) : (
            <Menu size={18} className="header-hamburger-icon" />
          )}
        </button>
      </div>

      {/* Mobile Hamburger Dropdown Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              className="mobile-nav-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsMobileMenuOpen(false)}
              aria-hidden="true"
            />
            <motion.nav
              className="mobile-nav-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Navigation Menu"
              initial={{ opacity: 0, y: -16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -16, scale: 0.96 }}
              transition={springs.snappy}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mobile-nav-drawer-header">
                <span className="mobile-nav-section-title">Sections</span>
              </div>
              <div className="mobile-nav-items">
                {NAV_TABS.map((tab) => {
                  const isActive = tab.id === currentPage;
                  const TabIcon = tab.icon;
                  return (
                    <motion.button
                      key={tab.id}
                      type="button"
                      whileTap={{ scale: 0.98 }}
                      className={`mobile-nav-item ${isActive ? 'active' : ''}`}
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        handleTabClick(tab.id);
                      }}
                    >
                      <div className="mobile-nav-item-content">
                        <TabIcon size={18} className="mobile-nav-item-icon" />
                        <span className="mobile-nav-item-label">{tab.label}</span>
                      </div>
                      {isActive && <span className="mobile-nav-active-dot" aria-hidden="true" />}
                    </motion.button>
                  );
                })}
              </div>

              <div className="mobile-nav-divider" />

              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                className="mobile-nav-item mobile-nav-back-item"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onBack();
                }}
              >
                <div className="mobile-nav-item-content">
                  <span className="mobile-nav-back-chevron">‹</span>
                  <span className="mobile-nav-item-label">Back to Home</span>
                </div>
              </motion.button>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
