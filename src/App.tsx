// Repo path: src/App.tsx
import React, { useState, useEffect, createContext, useContext } from 'react';

import ContentComponent from './contentcomponent';
import ChatManagerPublic from './webchatcomponent/webchat';
import ScheduleComponent from './schedulecomponent';
import MarketingComponent from './marketingcomponent/MarketingComponent';
import SettingsComponent from './settingscomponent';
import AdminComponents from './admincomponents';
import AIChatComponent from './aichatcomponent';
import VoiceStudioComponent from './VoiceStudioComponent';
import { useI18n } from './i18n.tsx';
// The one shared Supabase client (src/lib/supabaseClient.ts): it holds the owner's sign-in
// and every component uses it, so all saves, reads and uploads carry that sign-in.
import { supabase as authClient } from './lib/supabaseClient';
import logo3C from './assets/3C Thread To Success logo.png';
import './theme.css';
import { theme, tab as tabStyle, tabActive } from './theme';
import OverviewComponent from './overviewcomponent';

// Theme Context
const ThemeContext = createContext({
  isDarkMode: true
});

const useTheme = () => useContext(ThemeContext);

// =============================================================================
// THEME WRAPPER HOC - From Working Version
// =============================================================================
const withThemeWrapper = (WrappedComponent: React.ComponentType<any>) => {
  return React.forwardRef<any, any>((props, ref) => {
    const { isDarkMode } = useTheme();
    
    // Apply global dark mode styles to the wrapped component
    useEffect(() => {
      const applyDarkModeStyles = () => {
        const style = document.createElement('style');
        style.id = 'dynamic-dark-mode-styles';
        
        // Remove existing dynamic styles
        const existing = document.getElementById('dynamic-dark-mode-styles');
        if (existing) {
          existing.remove();
        }
        
        if (isDarkMode) {
          style.textContent = `
            /* Global dark mode overrides for all components */
            .chat-content *,
            .settings-content *,
            .admin-content *,
            .content-manager *,
            .schedule-content *,
            .marketing-content * {
              color: #f0eaf8 !important;
            }
            
            /* Background overrides */
            .chat-content div[style*="background"],
            .settings-content div[style*="background"],
            .admin-content div[style*="background"],
            .content-manager div[style*="background"],
            .schedule-content div[style*="background"],
            .marketing-content div[style*="background"] {
              background: #150f22 !important;
            }
            
            /* Border overrides */
            .chat-content *[style*="border"],
            .settings-content *[style*="border"],
            .admin-content *[style*="border"],
            .content-manager *[style*="border"],
            .schedule-content *[style*="border"],
            .marketing-content *[style*="border"] {
              border-color: rgba(255, 255, 255, 0.10) !important;
            }
            
            /* Tab navigation buttons */
            .chat-content button[style*="border-bottom"],
            .settings-content button[style*="border-bottom"],
            .admin-content button[style*="border-bottom"] {
              color: #f0eaf8 !important;
              font-weight: bold !important;
              font-size: 12px !important;
            }
            
            /* Input fields */
            .chat-content input,
            .settings-content input,
            .admin-content input,
            .content-manager input,
            .schedule-content input,
            .marketing-content input,
            .chat-content textarea,
            .settings-content textarea,
            .admin-content textarea,
            .content-manager textarea,
            .schedule-content textarea,
            .marketing-content textarea {
              background: #1f1633 !important;
              color: #f0eaf8 !important;
              border-color: rgba(155, 89, 182, 0.35) !important;
            }
            
            /* Buttons */
            .chat-content button,
            .settings-content button,
            .admin-content button,
            .content-manager button,
            .schedule-content button,
            .marketing-content button {
              background: rgba(123, 63, 228, 0.22) !important;
              color: #c084fc !important;
              border-color: rgba(155, 89, 182, 0.45) !important;
            }
            
            /* Cards and containers */
            .chat-content > div,
            .settings-content > div,
            .admin-content > div,
            .content-manager > div,
            .schedule-content > div,
            .marketing-content > div {
              background: #150f22 !important;
              border-color: rgba(255, 255, 255, 0.10) !important;
            }
            
            /* Text elements */
            .chat-content p,
            .settings-content p,
            .admin-content p,
            .content-manager p,
            .schedule-content p,
            .marketing-content p,
            .chat-content span,
            .settings-content span,
            .admin-content span,
            .content-manager span,
            .schedule-content span,
            .marketing-content span,
            .chat-content div,
            .settings-content div,
            .admin-content div,
            .content-manager div,
            .schedule-content div,
            .marketing-content div {
              color: #f0eaf8 !important;
            }

            /* Dropdowns match the inputs */
            .chat-content select,
            .settings-content select,
            .admin-content select,
            .content-manager select,
            .schedule-content select,
            .marketing-content select {
              background-color: #1f1633 !important;
              color: #f0eaf8 !important;
              border-color: rgba(155, 89, 182, 0.35) !important;
            }

            /* Placeholder text */
            .chat-content input::placeholder,
            .settings-content input::placeholder,
            .admin-content input::placeholder,
            .content-manager input::placeholder,
            .schedule-content input::placeholder,
            .marketing-content input::placeholder,
            .chat-content textarea::placeholder,
            .settings-content textarea::placeholder,
            .admin-content textarea::placeholder,
            .content-manager textarea::placeholder,
            .schedule-content textarea::placeholder,
            .marketing-content textarea::placeholder {
              color: #8878a8 !important;
            }

            /* Button hover */
            .chat-content button:hover,
            .settings-content button:hover,
            .admin-content button:hover,
            .content-manager button:hover,
            .schedule-content button:hover,
            .marketing-content button:hover {
              background: rgba(123, 63, 228, 0.38) !important;
              border-color: rgba(155, 89, 182, 0.7) !important;
            }
          `;
        } else {
          style.textContent = `
            /* Light mode - reset any overrides */
            .chat-content *,
            .settings-content *,
            .admin-content *,
            .content-manager *,
            .schedule-content *,
            .marketing-content * {
              color: inherit;
            }
          `;
        }
        
        document.head.appendChild(style);
      };
      
      applyDarkModeStyles();
    }, [isDarkMode]);
    
    return React.createElement(WrappedComponent, { ...props, ref, isDarkMode });
  });
};

// =============================================================================
// SIMPLE AUTH - No Ownership Issues, Hobby Plan Compatible
// =============================================================================

const AUTHORIZED_USER = process.env.REACT_APP_AUTHORIZED_USER || 'Anica-blip';

// Sign-in uses the shared client (imported above as authClient). It is the same client the
// data components use, so after sign-in they all carry the owner's session.
// PKCE flow and the session name (sb-3c-control-center-owner-login) are set in src/lib/supabaseClient.ts.

interface AuthenticatedUser {
  login: string;
  name: string;
  email: string;
  avatar_url: string;
  lastLogin: string;
}

// GitHub Login Screen - real sign-in through Supabase (owner only)
const GitHubLoginScreen = ({ notice }: { notice?: string }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGitHubLogin = async () => {
    setIsLoading(true);
    setError('');

    const { error: signInError } = await authClient.auth.signInWithOAuth({
      provider: 'github',
      options: { redirectTo: `${window.location.origin}/` }
    });

    if (signInError) {
      setError('Sign-in could not be started. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <div className="cc-login-page">
      <style>{`
        .cc-login-page {
          position: fixed;
          inset: 0;
          overflow-y: auto;
          padding: 20px 0;
          box-sizing: border-box;
          background: #3b1f5e;
          display: flex;
          flex-direction: column;
          align-items: center;
          font-family: 'Open Sans', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        }
        .cc-login-card {
          box-sizing: border-box;
          width: min(420px, 90vw);
          margin-top: auto;
          padding: 40px 36px 32px;
          background: #2d1650;
          border-radius: 18px;
          box-shadow: 0 8px 40px rgba(0, 0, 0, 0.45);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 14px;
          text-align: center;
        }
        .cc-login-logo {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          border: 2px solid rgba(255, 255, 255, 0.25);
          overflow: hidden;
          margin-bottom: 4px;
          background: #1a0b2e;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .cc-login-logo img { width: 100%; height: 100%; object-fit: cover; }
        .cc-login-title {
          font-size: 1.6rem;
          font-weight: 800;
          color: #ffffff;
          letter-spacing: 0.01em;
        }
        .cc-login-sub {
          font-size: 0.95rem;
          color: rgba(196, 181, 245, 0.65);
          line-height: 1.5;
          margin-top: -4px;
        }
        .cc-login-btn {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          margin-top: 10px;
          padding: 15px 20px;
          background: linear-gradient(135deg, #7c3aed, #a855f7);
          border: none;
          border-radius: 50px;
          color: #ffffff;
          font-family: inherit;
          font-size: 0.88rem;
          font-weight: 700;
          letter-spacing: 0.06em;
          cursor: pointer;
          transition: all 0.18s ease;
          box-shadow: 0 4px 20px rgba(124, 58, 237, 0.45);
        }
        .cc-login-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 28px rgba(124, 58, 237, 0.65);
        }
        .cc-login-btn:active:not(:disabled) { transform: scale(0.97); }
        .cc-login-btn:disabled { opacity: 0.55; cursor: not-allowed; }
        .cc-login-btn svg { width: 18px; height: 18px; fill: #ffffff; flex-shrink: 0; }
        .cc-login-status {
          font-size: 0.73rem;
          color: rgba(196, 181, 245, 0.5);
          min-height: 18px;
          line-height: 1.5;
        }
        .cc-login-status.error { color: #f87171; }
        .cc-login-status.loading {
          color: rgba(168, 85, 247, 0.9);
          animation: cc-login-pulse 1.8s ease-in-out infinite;
        }
        .cc-login-watermark {
          margin-top: 20px;
          margin-bottom: auto;
          font-size: 0.75rem;
          color: rgba(255, 255, 255, 0.3);
          text-align: center;
          line-height: 1.5;
          padding: 0 12px;
        }
        @keyframes cc-login-pulse {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 1; }
        }
      `}</style>

      <div className="cc-login-card">
        <div className="cc-login-logo">
          <img src={logo3C} alt="3C Logo" />
        </div>
        <div className="cc-login-title">3C Thread To Success</div>
        <div className="cc-login-sub">Control Centre Dashboard</div>

        <button
          className="cc-login-btn"
          onClick={handleGitHubLogin}
          disabled={isLoading}
        >
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
          </svg>
          Continue with GitHub
        </button>

        <div
          className={`cc-login-status${isLoading ? ' loading' : (error || notice) ? ' error' : ''}`}
          aria-live="polite"
        >
          {isLoading ? 'Redirecting to GitHub…' : (error || notice)}
        </div>
      </div>

      <div className="cc-login-watermark">
        Designed and Built with ❤️ by Claude (Anthropic) × Chef Anica · 3C Thread To Success™ Cooking Lab 🧪👨‍🍳
      </div>
    </div>
  );
};

// The Overview tab now lives in src/overviewcomponent.tsx (imported above).

// =============================================================================
// THEMED COMPONENT WRAPPERS - From Working Version
// =============================================================================

const ThemedContentComponent = withThemeWrapper(ContentComponent);
const ThemedChatManagerPublic = withThemeWrapper(ChatManagerPublic);
const ThemedScheduleComponent = withThemeWrapper(ScheduleComponent);
const ThemedMarketingComponent = withThemeWrapper(MarketingComponent);
const ThemedSettingsComponent = withThemeWrapper(SettingsComponent);
const ThemedAdminComponents = withThemeWrapper(AdminComponents);

// =============================================================================
// MAIN APP - With Working Patterns Applied + I18N
// =============================================================================
function App() {
  const [activeSection, setActiveSection] = useState('overview');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isDarkMode] = useState(true);
  const [currentLanguage, setCurrentLanguage] = useState('en-GB');
  const [githubUser, setGitHubUser] = useState<AuthenticatedUser | null>(null);
  const [loginNotice, setLoginNotice] = useState('');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showLanguageDropdown, setShowLanguageDropdown] = useState(false);
  // Mobile: folding sidebar menu (only used below 768px; desktop is unchanged)
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    const onResize = () => { if (window.innerWidth > 768) setMenuOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOpen(false); };
    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('resize', onResize); window.removeEventListener('keydown', onKey); };
  }, []);
  
  const { t, setLanguage: setI18nLanguage } = useI18n();

  // Make setActiveSection available globally for overview quick actions
  useEffect(() => {
    (window as any).setActiveSection = setActiveSection;
  }, []);

  useEffect(() => {
    document.body.style.backgroundColor = theme.colors.bg;
    const root = document.getElementById('root');
    if (root) {
      (root as HTMLElement).style.backgroundColor = theme.colors.bg;
    }
  }, [isDarkMode]);
  
  // Online/offline status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Check authentication status on load (real Supabase session + owner check)
  useEffect(() => {
    const checkAuth = async () => {
      const language = localStorage.getItem('3c-language') || 'en-GB';
      setCurrentLanguage(language);
      setI18nLanguage(language);

      // Remove the old browser flags so they can never grant access again
      localStorage.removeItem('3c-github-auth');
      localStorage.removeItem('3c-github-user');
      localStorage.removeItem('github_oauth_state');

      try {
        // Show a message if GitHub or Supabase sent the sign-in back with an error
        const urlError = new URLSearchParams(window.location.search).get('error_description');
        if (urlError) {
          setLoginNotice('Sign-in was not completed. Please try again.');
          window.history.replaceState({}, document.title, window.location.pathname);
        }

        const { data: { session } } = await authClient.auth.getSession();

        if (session) {
          const { data: isOwner, error: ownerError } = await authClient.rpc('is_owner');
          const meta = session.user.user_metadata || {};
          const githubLogin = meta.user_name || meta.preferred_username || '';

          if (!ownerError && isOwner === true && githubLogin === AUTHORIZED_USER) {
            handleLogin({
              login: githubLogin,
              name: meta.full_name || meta.name || githubLogin,
              email: session.user.email || '',
              avatar_url: meta.avatar_url || `https://github.com/${githubLogin}.png`,
              lastLogin: new Date().toISOString()
            });
          } else {
            await authClient.auth.signOut({ scope: 'local' });
            setLoginNotice('That account is not the owner account.');
          }
        }
      } catch (e) {
        console.error('Sign-in check failed');
        setLoginNotice('Sign-in could not be checked. Please try again.');
      }

      setIsLoading(false);
    };

    checkAuth();

    // If the session ends (signed out here, in another tab, or it can no longer refresh)
    const { data: listener } = authClient.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        setIsAuthenticated(false);
        setGitHubUser(null);
      }
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, [setI18nLanguage]);

  const handleLogin = (userData: AuthenticatedUser) => {
    if (userData.login !== AUTHORIZED_USER) {
      alert(`Access denied. Only ${AUTHORIZED_USER} is authorized.`);
      return;
    }
    setIsAuthenticated(true);
    setGitHubUser(userData);
  };

  const handleLogout = async () => {
    if (confirm('Are you sure you want to logout?')) {
      try {
        await authClient.auth.signOut({ scope: 'local' });
      } catch (e) {
        console.error('Sign-out failed');
      }
      localStorage.removeItem('3c-github-auth');
      localStorage.removeItem('3c-github-user');
      setIsAuthenticated(false);
      setGitHubUser(null);
      setActiveSection('overview');
      window.location.hash = '';
    }
  };

  const changeLanguage = (lang: string) => {
    setCurrentLanguage(lang);
    setI18nLanguage(lang);
    setShowLanguageDropdown(false);
  };

  const languages = [
    { code: 'en-GB', name: 'English (UK)', flag: '🇬🇧' },
    { code: 'pt-PT', name: 'Português', flag: '🇵🇹' },
    { code: 'fr-FR', name: 'Français', flag: '🇫🇷' },
    { code: 'de-DE', name: 'Deutsch', flag: '🇩🇪' }
  ];

  const navigationItems = [
    { id: 'overview', icon: '🧵', label: t('nav.overview'), available: true },
    { id: 'content-manager', icon: '📄', label: t('nav.content'), available: true },
    { id: 'webchat-public', icon: '💬', label: t('nav.webchat'), available: true },
    { id: 'schedule-manager', icon: '📅', label: t('nav.schedule'), available: true },
    { id: 'marketing-center', icon: '🧠', label: t('nav.marketing'), available: true },
    { id: 'dashboard-settings', icon: '⚙️', label: t('nav.settings'), available: true },
    { id: 'admin-center', icon: '🔧', label: t('nav.admin'), available: true },
    { id: 'voice-studio', icon: '🎙️', label: 'Voice Studio', available: true }
  ];

  const bottomNavItem = { 
    id: 'ai-chat-manager', 
    icon: '🤖', 
    label: 'AI Chat Manager', 
    available: true, // Show always
    note: 'Admin/Brand feature'
  };
  
  // Loading screen
  if (isLoading) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
      }}>
        <div style={{ textAlign: 'center', color: 'white' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>💎</div>
          <div style={{ fontSize: '18px' }}>Loading 3C Thread To Success...</div>
          <div style={{ fontSize: '14px', marginTop: '8px', opacity: 0.8 }}>Professional Dashboard</div>
        </div>
      </div>
    );
  }

  // Show login if not authenticated
  if (!isAuthenticated) {
    return <GitHubLoginScreen notice={loginNotice} />;
  }

  // Main authenticated app
  return (
    <ThemeContext.Provider value={{ isDarkMode }}>
      <div className="cc-root" style={{
        display: 'flex',
        minHeight: '100vh',
        backgroundColor: theme.colors.bg,
        backgroundImage: 'radial-gradient(ellipse 800px 800px at 50% 25%, rgba(75, 31, 200, 0.18) 0%, rgba(45, 13, 107, 0.08) 50%, transparent 70%)',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed',
        color: theme.colors.text,
        fontFamily: theme.font
      }}>
        <style>{`
          .cc-burger { display: none; }
          .cc-scrim { display: none; }
          @media (max-width: 768px) {
            .cc-side {
              position: fixed !important;
              top: 0; left: 0;
              height: 100vh; height: 100dvh !important;
              width: 280px !important;
              max-width: 85vw;
              z-index: 3000;
              transform: translateX(-105%);
              transition: transform 0.25s ease;
            }
            .cc-side.cc-open { transform: translateX(0); box-shadow: 0 0 40px rgba(0, 0, 0, 0.6); }
            .cc-scrim.cc-open {
              display: block;
              position: fixed; inset: 0;
              background: rgba(0, 0, 0, 0.55);
              z-index: 2999;
            }
            .cc-burger { display: flex; }
            .cc-strip { padding: 0 12px !important; gap: 8px !important; }
            .cc-main > div { padding-left: 12px !important; padding-right: 12px !important; }
          }
        `}</style>

        {/* Dark scrim behind the folded menu (mobile only) */}
        <div className={`cc-scrim${menuOpen ? ' cc-open' : ''}`} onClick={() => setMenuOpen(false)} />

        {/* Sidebar Navigation */}
        <div className={`cc-side${menuOpen ? ' cc-open' : ''}`} style={{
          width: '280px',
          flexShrink: 0,
          position: 'sticky',
          top: 0,
          height: '100vh',
          overflowY: 'auto',
          backgroundColor: theme.colors.sidebar,
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          borderRight: `1px solid ${theme.colors.cardBorder}`,
          padding: '20px 0',
          display: 'flex',
          flexDirection: 'column'
        }}>
          <div style={{
            padding: '0 20px 30px 20px',
            borderBottom: `1px solid ${theme.colors.cardBorder}`,
            marginBottom: '20px'
          }}>
            <h2 style={{
              margin: '0',
              color: theme.colors.text,
              fontSize: '20px',
              fontWeight: 'bold'
            }}>
              {t('dashboard.title')}
            </h2>
            <p style={{
              margin: '5px 0 0 0',
              color: theme.colors.text3,
              fontSize: '14px'
            }}>
              {t('dashboard.subtitle')}
            </p>
          </div>

          <div style={{ flex: '1', padding: '0 10px' }}>
            {navigationItems.map((item) => (
              <button
                key={item.id}
                onClick={() => { setActiveSection(item.id); setMenuOpen(false); }}
                style={{
                  ...(activeSection === item.id ? tabActive : tabStyle),
                  width: '100%',
                  padding: '12px 15px',
                  marginBottom: '5px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: activeSection === item.id ? 'bold' : 'normal',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  transition: 'all 0.2s'
                }}
                onMouseOver={(e) => {
                  if (activeSection !== item.id) e.currentTarget.style.backgroundColor = theme.colors.cardHover;
                }}
                onMouseOut={(e) => {
                  if (activeSection !== item.id) e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <span style={{ fontSize: '16px' }}>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}

            {/* Render the special bottom nav item with green bar */}
            {bottomNavItem.available && (
              <button
                key={bottomNavItem.id}
                onClick={() => { setActiveSection(bottomNavItem.id); setMenuOpen(false); }}
                style={{
                  width: '100%',
                  padding: '12px 15px',
                  margin: '30px 0 0 0',
                  backgroundColor: activeSection === bottomNavItem.id
                    ? theme.colors.btnBg
                    : 'transparent',
                  color: activeSection === bottomNavItem.id
                    ? theme.colors.ok
                    : theme.colors.text2,
                  border: '1px solid transparent',
                  borderLeft: activeSection === bottomNavItem.id
                    ? `6px solid ${theme.colors.ok}`
                    : '6px solid transparent',
                  borderRadius: theme.radiusSm,
                  textAlign: 'left',
                  cursor: 'pointer',
                  fontFamily: theme.font,
                  fontSize: '14px',
                  fontWeight: activeSection === bottomNavItem.id ? 'bold' : 'normal',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  transition: 'all 0.2s'
                }}
                onMouseOver={(e) => {
                  if (activeSection !== bottomNavItem.id) e.currentTarget.style.backgroundColor = theme.colors.cardHover;
                }}
                onMouseOut={(e) => {
                  if (activeSection !== bottomNavItem.id) e.currentTarget.style.backgroundColor = 'transparent';
                }}
                title={bottomNavItem.note}
              >
                <span style={{ fontSize: '16px' }}>{bottomNavItem.icon}</span>
                <span>{bottomNavItem.label}</span>
              </button>
            )}
          </div>
        </div>

        {/* RIGHT SIDE: one header strip + one working area (sized to this column, not the screen) */}
        <div style={{ flex: '1', minWidth: 0, display: 'flex', flexDirection: 'column' }}>

          {/* Header strip - avatar, language, logout */}
          {isAuthenticated && (
            <div className="cc-strip" style={{
              position: 'sticky',
              top: 0,
              zIndex: 1000,
              height: '56px',
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: '12px',
              padding: '0 20px',
              backgroundColor: theme.colors.sidebar,
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              borderBottom: '1px solid rgba(0, 212, 200, 0.12)'
            }}>
              {/* ☰ menu button (mobile only) */}
              <button
                className="cc-burger"
                onClick={() => setMenuOpen(true)}
                aria-label="Open menu"
                style={{
                  marginRight: 'auto',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '40px',
                  height: '40px',
                  background: theme.colors.btnBg,
                  border: `1px solid ${theme.colors.btnBorder}`,
                  borderRadius: theme.radiusSm,
                  color: theme.colors.text,
                  fontSize: '20px',
                  cursor: 'pointer'
                }}
              >
                ☰
              </button>

              {/* Avatar with Online Status - First Position */}
              {githubUser && (
                <div style={{ position: 'relative' }}>
                  <img
                    src={githubUser.avatar_url}
                    alt={githubUser.name}
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      border: `2px solid ${theme.colors.btnBorder}`
                    }}
                  />
                  {/* Online/Offline Status Indicator */}
                  <div style={{
                    position: 'absolute',
                    bottom: '-2px',
                    right: '-2px',
                    width: '12px',
                    height: '12px',
                    borderRadius: '50%',
                    backgroundColor: isOnline ? theme.colors.ok : theme.colors.bad,
                    border: `2px solid ${theme.colors.bg}`,
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.2)'
                  }} />
                </div>
              )}

              {/* Language Dropdown */}
              <div style={{ position: 'relative' }}>
                <button
                  onClick={() => setShowLanguageDropdown(!showLanguageDropdown)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: theme.colors.text2,
                    fontSize: '20px',
                    cursor: 'pointer',
                    padding: '4px',
                    borderRadius: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                  title="Select Language"
                >
                  {languages.find(lang => lang.code === currentLanguage)?.flag || '🇬🇧'}
                  <span style={{ fontSize: '12px' }}>▼</span>
                </button>

                {showLanguageDropdown && (
                  <div style={{
                    position: 'absolute',
                    top: '100%',
                    right: '0',
                    marginTop: '4px',
                    backgroundColor: '#140830',
                    border: `1px solid ${theme.colors.btnBorder}`,
                    borderRadius: theme.radiusSm,
                    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)',
                    minWidth: '150px',
                    zIndex: 1001
                  }}>
                    {languages.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => changeLanguage(lang.code)}
                        style={{
                          width: '100%',
                          padding: '8px 12px',
                          border: 'none',
                          textAlign: 'left',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          fontSize: '14px',
                          color: theme.colors.text,
                          backgroundColor: currentLanguage === lang.code ? theme.colors.btnBg : 'transparent'
                        }}
                        onMouseOver={(e) => {
                          if (currentLanguage !== lang.code) {
                            e.currentTarget.style.backgroundColor = theme.colors.cardHover;
                          }
                        }}
                        onMouseOut={(e) => {
                          if (currentLanguage !== lang.code) {
                            e.currentTarget.style.backgroundColor = 'transparent';
                          }
                        }}
                      >
                        <span style={{ fontSize: '16px' }}>{lang.flag}</span>
                        <span>{lang.name}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Logout - SVG icon */}
              <button
                onClick={handleLogout}
                style={{
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '8px',
                  borderRadius: theme.radiusSm,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'background-color 0.2s',
                  color: theme.colors.text2
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)';
                  e.currentTarget.style.color = theme.colors.bad;
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = theme.colors.text2;
                }}
                title="Logout"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                  <polyline points="16 17 21 12 16 7"/>
                  <line x1="21" y1="12" x2="9" y2="12"/>
                </svg>
              </button>
            </div>
          )}

          {/* Close dropdown when clicking outside */}
          {showLanguageDropdown && (
            <div
              style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                zIndex: 999
              }}
              onClick={() => setShowLanguageDropdown(false)}
            />
          )}

          {/* MAIN CONTENT AREA - the one working area */}
          <div className="cc-main" style={{ flex: '1', minWidth: 0 }}>
          {activeSection === 'overview' && <OverviewComponent />}
          {activeSection === 'content-manager' && (
            <div style={{ 
              minHeight: '100%',
              backgroundColor: 'transparent',
              padding: '20px'
            }}>
              <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                <div style={{
                  backgroundColor: theme.colors.card,
                  border: `1px solid ${theme.colors.cardBorder}`,
                  boxShadow: isDarkMode 
                    ? '0 4px 6px -1px rgba(0, 0, 0, 0.3)' 
                    : '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  borderRadius: '8px',
                  padding: '20px',
                  marginBottom: '20px'
                }}>
                  <h1 style={{
                    fontSize: '20px',
                    fontWeight: 'bold',
                    color: theme.colors.text,
                    margin: '0 0 8px 0'
                  }}>
                    📄 {t('nav.content')}
                  </h1>
                  <p style={{
                    color: theme.colors.text2,
                    fontSize: '14px',
                    margin: '0'
                  }}>
                    {t('content.subtitle')}
                  </p>
                </div>
                <div className="content-manager">
                  <ThemedContentComponent />
                </div>
              </div>
            </div>
          )}
          {activeSection === 'webchat-public' && (
            <div style={{ 
              minHeight: '100%',
              backgroundColor: 'transparent',
              padding: '20px'
            }}>
              <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                <div style={{
                  backgroundColor: theme.colors.card,
                  border: `1px solid ${theme.colors.cardBorder}`,
                  boxShadow: isDarkMode 
                    ? '0 4px 6px -1px rgba(0, 0, 0, 0.3)' 
                    : '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  borderRadius: '8px',
                  padding: '20px',
                  marginBottom: '20px'
                }}>
                  <h1 style={{
                    fontSize: '20px',
                    fontWeight: 'bold',
                    color: theme.colors.text,
                    margin: '0 0 8px 0'
                  }}>
                    💬 {t('nav.webchat')}
                  </h1>
                  <p style={{
                    color: theme.colors.text2,
                    fontSize: '14px',
                    margin: '0'
                  }}>
                    Manage customer communications, support emails, and notifications
                  </p>
                </div>
                <div className="chat-content">
                  <ThemedChatManagerPublic />
                </div>
              </div>
            </div>
          )}
          {activeSection === 'schedule-manager' && (
            <div style={{ 
              minHeight: '100%',
              backgroundColor: 'transparent',
              padding: '20px'
            }}>
              <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                <div style={{
                  backgroundColor: theme.colors.card,
                  border: `1px solid ${theme.colors.cardBorder}`,
                  boxShadow: isDarkMode 
                    ? '0 4px 6px -1px rgba(0, 0, 0, 0.3)' 
                    : '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  borderRadius: '8px',
                  padding: '20px',
                  marginBottom: '20px'
                }}>
                  <h1 style={{
                    fontSize: '20px',
                    fontWeight: 'bold',
                    color: theme.colors.text,
                    margin: '0 0 8px 0'
                  }}>
                    📅 {t('nav.schedule')}
                  </h1>
                  <p style={{
                    color: theme.colors.text2,
                    fontSize: '14px',
                    margin: '0'
                  }}>
                    Schedule posts and track their delivery status
                  </p>
                </div>
                <div className="schedule-content">
                  <ThemedScheduleComponent />
                </div>
              </div>
            </div>
          )}
          {activeSection === 'marketing-center' && (
            <div style={{ 
              minHeight: '100%',
              backgroundColor: 'transparent',
              padding: '20px'
            }}>
              <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                <div style={{
                  backgroundColor: theme.colors.card,
                  border: `1px solid ${theme.colors.cardBorder}`,
                  boxShadow: isDarkMode 
                    ? '0 4px 6px -1px rgba(0, 0, 0, 0.3)' 
                    : '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  borderRadius: '8px',
                  padding: '20px',
                  marginBottom: '20px'
                }}>
                  <h1 style={{
                    fontSize: '20px',
                    fontWeight: 'bold',
                    color: theme.colors.text,
                    margin: '0 0 8px 0'
                  }}>
                    🧠 {t('nav.marketing')}
                  </h1>
                  <p style={{
                    color: theme.colors.text2,
                    fontSize: '14px',
                    margin: '0'
                  }}>
                    Comprehensive dashboard for persona management, content strategy, and analytics
                  </p>
                </div>
                <div className="marketing-content">
                  <ThemedMarketingComponent />
                </div>
              </div>
            </div>
          )}
          {activeSection === 'dashboard-settings' && (
            <div style={{ 
              minHeight: '100%',
              backgroundColor: 'transparent',
              padding: '20px'
            }}>
              <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                <div style={{
                  backgroundColor: theme.colors.card,
                  border: `1px solid ${theme.colors.cardBorder}`,
                  boxShadow: isDarkMode 
                    ? '0 4px 6px -1px rgba(0, 0, 0, 0.3)' 
                    : '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  borderRadius: '8px',
                  padding: '20px',
                  marginBottom: '20px'
                }}>
                  <h1 style={{
                    fontSize: '20px',
                    fontWeight: 'bold',
                    color: theme.colors.text,
                    margin: '0 0 8px 0'
                  }}>
                    ⚙️ {t('nav.settings')}
                  </h1>
                  <p style={{
                    color: theme.colors.text2,
                    fontSize: '14px',
                    margin: '0'
                  }}>
                    Configure social platforms, Telegram channels, and character profiles
                  </p>
                </div>
                <div className="settings-content">
                  <ThemedSettingsComponent />
                </div>
              </div>
            </div>
          )}
          {activeSection === 'admin-center' && (
            <div style={{ 
              minHeight: '100%',
              backgroundColor: 'transparent',
              padding: '20px'
            }}>
              <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                <div style={{
                  backgroundColor: theme.colors.card,
                  border: `1px solid ${theme.colors.cardBorder}`,
                  boxShadow: isDarkMode 
                    ? '0 4px 6px -1px rgba(0, 0, 0, 0.3)' 
                    : '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  borderRadius: '8px',
                  padding: '20px',
                  marginBottom: '20px'
                }}>
                  <h1 style={{
                    fontSize: '20px',
                    fontWeight: 'bold',
                    color: theme.colors.text,
                    margin: '0 0 8px 0'
                  }}>
                    🔧 {t('nav.admin')}
                  </h1>
                  <p style={{
                    color: theme.colors.text2,
                    fontSize: '14px',
                    margin: '0'
                  }}>
                    Advanced configuration, templates, and system management
                  </p>
                </div>
                <div className="admin-content">
                  <ThemedAdminComponents />
                </div>
              </div>
            </div>
          )}

          {/* NEW: AI Chat Manager section */}
          {activeSection === 'ai-chat-manager' && <AIChatComponent
              isDarkMode={isDarkMode}
              getAccessToken={async () => {
                const { data } = await authClient.auth.getSession();
                return data.session?.access_token ?? null;
              }}
            />}

          {/* Voice Studio section */}
          {activeSection === 'voice-studio' && <VoiceStudioComponent isDarkMode={isDarkMode} />}
          </div>
        </div>
      </div>
    </ThemeContext.Provider>
  );
}

const AiChatManagerComponent = () => {
  const { isDarkMode } = useTheme();
  
  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: isDarkMode ? '#0f172a' : '#f8fafc',
      paddingTop: '80px',
      padding: '80px 20px 20px 20px'
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto'
      }}>
        {/* Header */}
        <div style={{
          backgroundColor: isDarkMode ? '#1e293b' : 'white',
          boxShadow: isDarkMode 
            ? '0 4px 6px -1px rgba(0, 0, 0, 0.3)' 
            : '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
          borderRadius: '8px',
          padding: '20px',
          marginBottom: '20px',
          border: `1px solid ${isDarkMode ? '#334155' : '#8b5cf6'}`
        }}>
          <h1 style={{
            fontSize: '20px',
            fontWeight: 'bold',
            color: isDarkMode ? '#60a5fa' : '#8b5cf6',
            margin: '0 0 8px 0'
          }}>
            🤖 AI Chat Manager
          </h1>
          <p style={{
            color: isDarkMode ? '#94a3b8' : '#6b7280',
            fontSize: '14px',
            margin: '0'
          }}>
            Advanced AI conversation management and automation
          </p>
        </div>

        {/* Coming Soon Content */}
        <div style={{
          backgroundColor: isDarkMode ? '#1e293b' : 'white',
          borderRadius: '8px',
          boxShadow: isDarkMode 
            ? '0 4px 6px -1px rgba(0, 0, 0, 0.3)' 
            : '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
          padding: '60px',
          textAlign: 'center',
          border: isDarkMode ? '1px solid #334155' : '1px solid #e5e7eb'
        }}>
          <div style={{
            fontSize: '96px',
            marginBottom: '24px'
          }}>
            🤖
          </div>
          <h2 style={{
            fontSize: '32px',
            fontWeight: 'bold',
            color: isDarkMode ? '#60a5fa' : '#8b5cf6',
            marginBottom: '16px',
            margin: '0 0 16px 0'
          }}>
            AI Chat Manager
          </h2>
          <h3 style={{
            fontSize: '20px',
            color: isDarkMode ? '#94a3b8' : '#6b7280',
            marginBottom: '24px',
            margin: '0 0 24px 0'
          }}>
            Coming Soon
          </h3>
          <p style={{
            fontSize: '16px',
            color: isDarkMode ? '#94a3b8' : '#6b7280',
            maxWidth: '600px',
            margin: '0 auto 32px auto',
            lineHeight: '1.6'
          }}>
            Advanced AI conversation management, automated responses, intelligent routing, 
            and comprehensive analytics for your customer communications. This feature will 
            integrate with all your existing chat platforms and provide powerful automation tools.
          </p>
          
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '16px',
            maxWidth: '800px',
            margin: '0 auto 32px auto'
          }}>
            <div style={{
              padding: '16px',
              backgroundColor: isDarkMode ? '#334155' : '#f8fafc',
              borderRadius: '8px',
              border: isDarkMode ? '1px solid #475569' : '1px solid #e5e7eb'
            }}>
              <div style={{ fontSize: '24px', marginBottom: '8px' }}>🧠</div>
              <div style={{ fontSize: '14px', fontWeight: 'bold', color: isDarkMode ? '#f8fafc' : '#374151' }}>Smart Routing</div>
            </div>
            <div style={{
              padding: '16px',
              backgroundColor: isDarkMode ? '#334155' : '#f8fafc',
              borderRadius: '8px',
              border: isDarkMode ? '1px solid #475569' : '1px solid #e5e7eb'
            }}>
              <div style={{ fontSize: '24px', marginBottom: '8px' }}>⚡</div>
              <div style={{ fontSize: '14px', fontWeight: 'bold', color: isDarkMode ? '#f8fafc' : '#374151' }}>Auto Responses</div>
            </div>
            <div style={{
              padding: '16px',
              backgroundColor: isDarkMode ? '#334155' : '#f8fafc',
              borderRadius: '8px',
              border: isDarkMode ? '1px solid #475569' : '1px solid #e5e7eb'
            }}>
              <div style={{ fontSize: '24px', marginBottom: '8px' }}>📊</div>
              <div style={{ fontSize: '14px', fontWeight: 'bold', color: isDarkMode ? '#f8fafc' : '#374151' }}>Analytics</div>
            </div>
            <div style={{
              padding: '16px',
              backgroundColor: isDarkMode ? '#334155' : '#f8fafc',
              borderRadius: '8px',
              border: isDarkMode ? '1px solid #475569' : '1px solid #e5e7eb'
            }}>
              <div style={{ fontSize: '24px', marginBottom: '8px' }}>🔗</div>
              <div style={{ fontSize: '14px', fontWeight: 'bold', color: isDarkMode ? '#f8fafc' : '#374151' }}>Multi-Platform</div>
            </div>
          </div>

          <div style={{
            display: 'inline-block',
            padding: '12px 24px',
            backgroundColor: isDarkMode ? '#3b82f6' + '20' : '#e0e7ff',
            color: isDarkMode ? '#60a5fa' : '#4338ca',
            borderRadius: '20px',
            fontSize: '14px',
            fontWeight: 'bold'
          }}>
            🚀 Admin/Brand Feature
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
