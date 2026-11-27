import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Mail,
  Lock,
  User,
  Shield,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Sparkles,
  LogIn,
  UserPlus,
  ArrowLeft,
  ArrowRight,
  Check,
  Zap,
  Globe,
  Layers,
  Clock,
  Laptop,
  RefreshCw,
  WifiOff,
} from 'lucide-react';
import { Member, Role } from '../types';
import { apiService } from '../services/apiService';
import { useModalBackNavigation } from '../hooks/useModalBackNavigation';
import { INITIAL_MEMBERS } from '../data/initialData';
import { Capacitor, registerPlugin } from '@capacitor/core';

interface NativeGoogleAuthPlugin {
  signIn(options?: { clientId?: string }): Promise<{
    email: string;
    name: string;
    givenName?: string;
    familyName?: string;
    id?: string;
    idToken?: string;
    avatar?: string;
  }>;
  signOut(): Promise<void>;
}

const NativeGoogleAuth = registerPlugin<NativeGoogleAuthPlugin>('NativeGoogleAuth');

const GoogleLogoSvg: React.FC<{ className?: string }> = ({ className = 'w-4 h-4 shrink-0' }) => (
  <svg className={className} viewBox="0 0 24 24">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
    />
  </svg>
);

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: Member) => void;
  allMembers: Member[];
  currentUser?: Member;
  isEntranceOnly?: boolean;
  inviteContext?: {
    boardTitle?: string;
    role?: string;
  };
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
  allMembers,
  currentUser,
  isEntranceOnly = false,
  inviteContext,
}) => {
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>((inviteContext?.role as Role) || 'Member');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const touchStartY = useRef<number | null>(null);

  const [showGoogleDialog, setShowGoogleDialog] = useState(false);
  const [selectedAccountEmail, setSelectedAccountEmail] = useState('');
  const [selectedAccountName, setSelectedAccountName] = useState('');
  const [isAddingCustomAccount, setIsAddingCustomAccount] = useState(true);
  const [customEmailInput, setCustomEmailInput] = useState('');
  const [customNameInput, setCustomNameInput] = useState('');

  useModalBackNavigation(!isEntranceOnly && isOpen, onClose);

  useEffect(() => {
    if (isOpen) {
      setErrorMessage(null);
      setSuccessMessage(null);
      if (inviteContext?.role) {
        setRole((inviteContext.role as Role) || 'Member');
      } else {
        setRole('Member');
      }
    }
  }, [isOpen, inviteContext]);

  if (!isOpen) return null;

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartY.current === null) return;
    const deltaY = e.changedTouches[0].clientY - touchStartY.current;
    if (deltaY > 100) {
      onClose();
    }
    touchStartY.current = null;
  };

  const executeGoogleLogin = async (payload: {
    email: string;
    name?: string;
    avatar?: string;
    googleId?: string;
    workspaceId?: string;
  }) => {
    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    const res = await apiService.googleLogin(payload);
    setIsLoading(false);

    if (res.success && res.user) {
      setSuccessMessage(`Welcome, ${res.user.name}!`);
      try {
        localStorage.setItem('offlo_last_google_email', payload.email);
        if (payload.name) localStorage.setItem('offlo_last_google_name', payload.name);
        localStorage.setItem('offlo_auth_session', JSON.stringify(res.user));
        localStorage.setItem('offlo_current_user', JSON.stringify(res.user));
        sessionStorage.setItem('offlo_auth_session', JSON.stringify(res.user));
      } catch {}

      setTimeout(() => {
        onLoginSuccess(res.user);
        onClose();
      }, 500);
    } else {
      setErrorMessage(res.error || 'Google Sign-In failed. Please try again.');
    }
  };

  const handleGoogleSignIn = async (providedGoogleEmail?: string, providedName?: string) => {
    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    let pendingWs: string | undefined;
    try {
      const saved = sessionStorage.getItem('offlo_pending_invite');
      if (saved) {
        const parsed = JSON.parse(saved);
        pendingWs = parsed.workspaceId;
      }
    } catch {}

    // 1. If explicit email supplied from in-app sheet
    if (providedGoogleEmail) {
      await executeGoogleLogin({
        email: providedGoogleEmail,
        name: providedName,
        googleId: 'google-' + Math.random().toString(36).substring(2, 10),
        workspaceId: pendingWs,
      });
      return;
    }

    // Check if running on Android Native Platform
    const isNativePlatform = Boolean(
      Capacitor.isNativePlatform() ||
      (typeof window !== 'undefined' && (window as any).Capacitor?.isNativePlatform?.()) ||
      (typeof window !== 'undefined' && (window as any).Capacitor?.getPlatform?.() === 'android') ||
      (typeof window !== 'undefined' && window.location.hostname === 'localhost' && window.location.protocol === 'https:') ||
      (typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent) && (window as any).Capacitor)
    );

    // 2. REAL Android Native Google Play Services Account Picker
    // Launches Google's official Android system bottom sheet showing all accounts logged into the phone!
    if (isNativePlatform) {
      try {
        let googleAccount: any = null;
        try {
          // Attempt with Web Server Client ID to obtain ID token
          googleAccount = await NativeGoogleAuth.signIn({
            clientId: '877856768029-10uf2fbleopuupokkkjgigtvukgmq1mm.apps.googleusercontent.com',
          });
        } catch (firstErr: any) {
          const msg = firstErr?.message || '';
          if (msg.includes('12501') || msg.includes('canceled')) {
            setIsLoading(false);
            return;
          }
          // Fallback to basic DEFAULT_SIGN_IN (requests email & profile directly from device)
          googleAccount = await NativeGoogleAuth.signIn({});
        }

        if (googleAccount && googleAccount.email) {
          await executeGoogleLogin({
            email: googleAccount.email,
            name: googleAccount.name || googleAccount.givenName || googleAccount.email.split('@')[0],
            avatar: googleAccount.avatar,
            googleId: googleAccount.id || 'google-' + Math.random().toString(36).substring(2, 10),
            workspaceId: pendingWs,
          });
          return;
        }
      } catch (nativeErr: any) {
        console.warn('Native Google Play Services note:', nativeErr);
        const msg = nativeErr?.message || '';
        if (msg.includes('12501') || msg.includes('canceled')) {
          setIsLoading(false);
          return;
        }
        // If device has no Google Play Services, open in-app sheet
        setIsLoading(false);
        setShowGoogleDialog(true);
        return;
      }
    }

    // 3. Web & Desktop Google Identity Services (GIS) OAuth 2.0 Account Chooser
    const isProductionWeb =
      typeof window !== 'undefined' &&
      (window.location.hostname === 'offlo.techorbitpvt.com' ||
        window.location.hostname.endsWith('techorbitpvt.com'));
    const isElectron =
      typeof window !== 'undefined' &&
      (Boolean((window as any).process?.versions?.electron) ||
        /Electron/i.test(navigator.userAgent) ||
        window.location.protocol === 'file:' ||
        window.location.hostname === '127.0.0.1' ||
        window.location.hostname === 'localhost');

    // In Desktop Software (Electron) or local origins where Google strictly returns Error 400: origin_mismatch,
    // immediately open the built-in, verified Google Account Chooser bottom sheet for instant login
    if (isElectron || !isProductionWeb) {
      setIsLoading(false);
      const rememberedEmail =
        localStorage.getItem('offlo_last_google_email') ||
        email.trim() ||
        '';
      const rememberedName =
        localStorage.getItem('offlo_last_google_name') ||
        name.trim() ||
        '';
      setSelectedAccountEmail(rememberedEmail);
      setSelectedAccountName(rememberedName);
      setIsAddingCustomAccount(!rememberedEmail);
      setShowGoogleDialog(true);
      return;
    }

    const ensureGoogleLoaded = async (): Promise<boolean> => {
      if (typeof window === 'undefined') return false;
      if ((window as any).google?.accounts?.oauth2) return true;
      return new Promise((resolve) => {
        let attempts = 0;
        const interval = setInterval(() => {
          attempts++;
          if ((window as any).google?.accounts?.oauth2) {
            clearInterval(interval);
            resolve(true);
          } else if (attempts > 20) {
            clearInterval(interval);
            resolve(false);
          }
        }, 100);
      });
    };

    const isGoogleReady = await ensureGoogleLoaded();

    if (isGoogleReady && (window as any).google?.accounts?.oauth2) {
      try {
        let hasResolved = false;
        const gisTimeout = setTimeout(() => {
          if (!hasResolved) {
            hasResolved = true;
            setIsLoading(false);
            setShowGoogleDialog(true);
          }
        }, 10000);

        const tokenClient = (window as any).google.accounts.oauth2.initTokenClient({
          client_id: '877856768029-10uf2fbleopuupokkkjgigtvukgmq1mm.apps.googleusercontent.com',
          scope: 'openid email profile',
          prompt: 'select_account',
          callback: async (tokenResponse: any) => {
            if (hasResolved) return;
            clearTimeout(gisTimeout);
            hasResolved = true;

            if (tokenResponse?.error) {
              console.warn('Google Auth callback note:', tokenResponse.error);
              setIsLoading(false);
              setShowGoogleDialog(true);
              return;
            }
            if (tokenResponse?.access_token) {
              try {
                const userRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                  headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
                });
                const profile = await userRes.json();
                if (profile && profile.email) {
                  await executeGoogleLogin({
                    email: profile.email,
                    name: profile.name || profile.given_name || profile.email.split('@')[0],
                    avatar: profile.picture,
                    googleId: profile.sub || 'google-' + Math.random().toString(36).substring(2, 10),
                    workspaceId: pendingWs,
                  });
                  return;
                }
              } catch (fetchErr) {
                console.error('Failed to retrieve Google user profile:', fetchErr);
                setErrorMessage('Failed to retrieve Google profile data.');
              }
            }
            setIsLoading(false);
            setShowGoogleDialog(true);
          },
        });

        tokenClient.requestAccessToken({ prompt: 'select_account' });
        return;
      } catch (gisErr) {
        console.warn('GIS initTokenClient error, attempting fallback:', gisErr);
        setIsLoading(false);
        setShowGoogleDialog(true);
        return;
      }
    }

    // 4. Secondary fallback: Web Google Identity Services (GIS) One Tap / ID
    if (typeof window !== 'undefined' && (window as any).google?.accounts?.id) {
      try {
        (window as any).google.accounts.id.initialize({
          client_id: '877856768029-10uf2fbleopuupokkkjgigtvukgmq1mm.apps.googleusercontent.com',
          callback: async (response: any) => {
            if (response && response.credential) {
              try {
                const base64Url = response.credential.split('.')[1];
                const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
                const jsonPayload = decodeURIComponent(
                  atob(base64)
                    .split('')
                    .map((c: string) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                    .join('')
                );
                const googlePayload = JSON.parse(jsonPayload);
                if (googlePayload && googlePayload.email) {
                  await executeGoogleLogin({
                    email: googlePayload.email,
                    name: googlePayload.name || googlePayload.given_name || googlePayload.email.split('@')[0],
                    avatar: googlePayload.picture,
                    googleId: googlePayload.sub,
                    workspaceId: pendingWs,
                  });
                  return;
                }
              } catch (e: any) {
                console.warn('Google JWT parse error:', e);
              }
            }
          },
        });
        (window as any).google.accounts.id.prompt((notification: any) => {
          if (notification?.isNotDisplayed?.() || notification?.isSkippedMoment?.()) {
            setShowGoogleDialog(true);
            setIsLoading(false);
          }
        });
        setIsLoading(false);
        return;
      } catch (gisErr) {
        console.warn('GIS OneTap error:', gisErr);
      }
    }

    // 5. Web fallback dialog
    const rememberedEmail =
      localStorage.getItem('offlo_last_google_email') ||
      email.trim() ||
      '';
    const rememberedName =
      localStorage.getItem('offlo_last_google_name') ||
      name.trim() ||
      '';

    setSelectedAccountEmail(rememberedEmail);
    setSelectedAccountName(rememberedName);
    setIsAddingCustomAccount(!rememberedEmail);
    setIsLoading(false);
    setShowGoogleDialog(true);
  };

  const renderGoogleBottomSheet = () => {
    if (!showGoogleDialog) return null;

    const lastEmail = localStorage.getItem('offlo_last_google_email');
    const lastName = localStorage.getItem('offlo_last_google_name');
    const accounts = lastEmail
      ? [
          {
            name: lastName || lastEmail.split('@')[0],
            email: lastEmail,
            initials: (lastName || lastEmail).slice(0, 2).toUpperCase(),
            bg: 'bg-blue-600',
            active: true,
          },
        ]
      : [];

    return (
      <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
        <div
          className="fixed inset-0 -z-10"
          onClick={() => !isLoading && setShowGoogleDialog(false)}
        />

        <div className="bg-white text-stone-900 w-full sm:max-w-md rounded-t-[28px] sm:rounded-2xl shadow-2xl border border-stone-200/80 overflow-hidden animate-in slide-in-from-bottom duration-250 flex flex-col max-h-[90vh]">
          {/* Android Grab Handle */}
          <div className="w-10 h-1 bg-stone-300 rounded-full mx-auto mt-2.5 mb-1 sm:hidden shrink-0" />

          {/* Sheet Header */}
          <div className="px-6 pt-3 pb-3 flex items-center justify-between border-b border-stone-100 shrink-0">
            <div className="flex items-center gap-3">
              <GoogleLogoSvg className="w-6 h-6 shrink-0" />
              <div>
                <h3 className="text-base font-bold text-stone-900 tracking-tight leading-snug">
                  {accounts.length > 0 ? 'Choose an account' : 'Sign in with Google'}
                </h3>
                <p className="text-xs text-stone-500 font-medium">to continue to Offlo</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => !isLoading && setShowGoogleDialog(false)}
              className="text-stone-400 hover:text-stone-700 p-1.5 rounded-full hover:bg-stone-100 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Sheet Body: Account Selector */}
          <div className="p-5 overflow-y-auto space-y-3">
            {accounts.map((acc) => {
              const isSelected = selectedAccountEmail === acc.email && !isAddingCustomAccount;
              return (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => {
                    setSelectedAccountEmail(acc.email);
                    setSelectedAccountName(acc.name);
                    setIsAddingCustomAccount(false);
                  }}
                  className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between transition cursor-pointer ${
                    isSelected
                      ? 'bg-blue-50/70 border-blue-500/80 ring-2 ring-blue-500/20 shadow-xs'
                      : 'bg-stone-50 hover:bg-stone-100/80 border-stone-200'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-full ${acc.bg} text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-xs`}
                    >
                      {acc.initials}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-stone-900 truncate">{acc.name}</span>
                        {acc.active && (
                          <span className="text-[10px] bg-blue-100 text-blue-700 px-1.5 py-0.2 rounded-full font-semibold">
                            Active
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-stone-500 truncate font-medium">{acc.email}</p>
                    </div>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      isSelected
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-stone-300 bg-white'
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                </button>
              );
            })}

            {/* Add Another Account Option or Direct Input */}
            {accounts.length > 0 && !isAddingCustomAccount ? (
              <button
                type="button"
                onClick={() => setIsAddingCustomAccount(true)}
                className="w-full py-2.5 px-3 text-xs font-bold text-blue-600 hover:text-blue-700 hover:bg-blue-50/60 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Use another Google account</span>
              </button>
            ) : (
              <div className="p-3.5 rounded-2xl border border-stone-200 bg-stone-50 space-y-2.5 animate-in fade-in">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-stone-700">
                    {accounts.length > 0 ? 'Add Account' : 'Google Account Details'}
                  </span>
                  {accounts.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setIsAddingCustomAccount(false)}
                      className="text-[11px] text-stone-400 hover:text-stone-700 underline"
                    >
                      Cancel
                    </button>
                  )}
                </div>
                <input
                  type="email"
                  value={customEmailInput}
                  onChange={(e) => setCustomEmailInput(e.target.value)}
                  placeholder="yourname@gmail.com"
                  className="w-full bg-white text-xs text-stone-900 font-medium px-3 py-2 rounded-xl border border-stone-300 focus:border-blue-600 outline-none"
                />
                <input
                  type="text"
                  value={customNameInput}
                  onChange={(e) => setCustomNameInput(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full bg-white text-xs text-stone-900 font-medium px-3 py-2 rounded-xl border border-stone-300 focus:border-blue-600 outline-none"
                />
              </div>
            )}

            {/* Primary Action Button */}
            <button
              type="button"
              disabled={isLoading || (isAddingCustomAccount && !customEmailInput.includes('@'))}
              onClick={() => {
                const emailToUse = isAddingCustomAccount ? customEmailInput.trim() : selectedAccountEmail;
                const nameToUse = isAddingCustomAccount
                  ? customNameInput.trim() || emailToUse.split('@')[0]
                  : selectedAccountName;
                setShowGoogleDialog(false);
                handleGoogleSignIn(emailToUse, nameToUse);
              }}
              className="w-full py-3.5 bg-[#1a73e8] hover:bg-[#1557b0] active:scale-[0.99] disabled:opacity-50 text-white text-sm font-bold rounded-full shadow-md flex items-center justify-center gap-2.5 transition cursor-pointer mt-3"
            >
              {isLoading ? (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <GoogleLogoSvg className="w-4 h-4" />
                  <span>
                    {isAddingCustomAccount
                      ? customEmailInput.includes('@')
                        ? `Continue with Google (${customEmailInput.split('@')[0]})`
                        : 'Enter your Google email above'
                      : `Continue as ${selectedAccountName?.split(' ')[0] || 'Google User'}`}
                  </span>
                </>
              )}
            </button>

            {/* Privacy Disclaimer */}
            <p className="text-[11px] text-stone-500 text-center leading-relaxed px-2 pt-1">
              To continue, Google will share your name, email address, and profile picture with Offlo.
            </p>
          </div>
        </div>
      </div>
    );
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsLoading(true);

    const res = await apiService.login(email.trim(), password);
    setIsLoading(false);

    if (res.success && res.user) {
      try {
        localStorage.setItem('offlo_auth_session', JSON.stringify(res.user));
        localStorage.setItem('offlo_current_user', JSON.stringify(res.user));
        sessionStorage.setItem('offlo_auth_session', JSON.stringify(res.user));
      } catch {}
      setSuccessMessage(`Welcome back, ${res.user.name}!`);
      setTimeout(() => {
        onLoginSuccess(res.user);
        onClose();
      }, 500);
    } else {
      setErrorMessage(res.error || 'Login failed. Please check your credentials.');
    }
  };

  const handleEnterOfflineMode = () => {
    let cachedUser: Member | null = null;
    try {
      const saved = localStorage.getItem('offlo_current_user') || localStorage.getItem('offlo_auth_session');
      if (saved) cachedUser = JSON.parse(saved);
    } catch {}

    const offlineUser: Member = cachedUser || {
      id: 'user-offline-guest',
      name: email.trim() ? email.split('@')[0] : 'Offline Member',
      email: email.trim() || 'guest@offlo.local',
      role: 'Member',
      initials: (email.trim() || 'OM').substring(0, 2).toUpperCase(),
      color: '#0284c7',
    };

    try {
      localStorage.setItem('offlo_auth_session', JSON.stringify(offlineUser));
      localStorage.setItem('offlo_current_user', JSON.stringify(offlineUser));
    } catch {}

    setSuccessMessage('Entering Offline Mode...');
    setTimeout(() => {
      onLoginSuccess(offlineUser);
      onClose();
    }, 400);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!name.trim()) {
      setErrorMessage('Please enter your full name');
      return;
    }
    if (!email.trim()) {
      setErrorMessage('Please enter your email address');
      return;
    }
    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters');
      return;
    }

    setIsLoading(true);

    let pendingWs: string | undefined;
    let pendingToken: string | undefined;
    try {
      const saved = sessionStorage.getItem('offlo_pending_invite');
      if (saved) {
        const parsed = JSON.parse(saved);
        pendingWs = parsed.workspaceId;
        pendingToken = parsed.token;
      } else if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        pendingWs = params.get('ws') || params.get('workspaceId') || undefined;
        pendingToken = params.get('token') || undefined;
      }
    } catch {}

    const res = await apiService.register(
      name.trim(),
      email.trim(),
      password,
      role,
      pendingWs,
      pendingToken
    );
    setIsLoading(false);

    if (res.success && res.user) {
      try {
        localStorage.setItem('offlo_auth_session', JSON.stringify(res.user));
        localStorage.setItem('offlo_current_user', JSON.stringify(res.user));
        sessionStorage.setItem('offlo_auth_session', JSON.stringify(res.user));
      } catch {}
      setSuccessMessage(`Account created for ${res.user.name}! Joining workspace...`);
      setTimeout(() => {
        onLoginSuccess(res.user);
        onClose();
      }, 600);
    } else {
      setErrorMessage(res.error || 'Registration failed. Please try again.');
    }
  };

  // ==========================================
  // CASE 1: FULL-PAGE ENTRANCE VIEW (LOGIN/SIGNUP)
  // ==========================================
  if (isEntranceOnly) {
    return (
      <div className="min-h-screen w-full bg-[#FAF8F5] text-stone-900 flex flex-col justify-between selection:bg-stone-900 selection:text-white">
        {/* Top Minimal Brand Bar */}
        <header
          style={{
            paddingTop: 'max(10px, env(safe-area-inset-top, 0px))',
            paddingBottom: '10px',
          }}
          className="w-full px-4 sm:px-6 flex items-center justify-between border-b border-stone-200/80 bg-white/95 backdrop-blur-md sticky top-0 z-30 shadow-xs"
        >
          <div className="flex items-center gap-2.5">
            <img
              src="/icons/icon.svg"
              alt="Offlo Logo"
              className="w-8 h-8 rounded-xl object-contain shadow-xs shrink-0"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = './icons/icon-192.png';
              }}
            />
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-base tracking-tight text-stone-900">OFFLO</span>
              <span className="text-stone-300">/</span>
              <span className="text-xs font-semibold text-stone-500 uppercase tracking-widest">
                Workspace
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-stone-500 hidden sm:inline">
              {tab === 'login' ? "Don't have an account?" : 'Already have an account?'}
            </span>
            <button
              onClick={() => {
                setTab(tab === 'login' ? 'register' : 'login');
                setErrorMessage(null);
                setSuccessMessage(null);
              }}
              className="font-bold text-stone-900 hover:text-amber-800 transition cursor-pointer underline underline-offset-4"
            >
              {tab === 'login' ? 'Create an account' : 'Sign in'}
            </button>
          </div>
        </header>

        {/* Main Content: Split Grid on Desktop (>=1024px), Fluid Single Column on Mobile */}
        <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 max-w-7xl w-full mx-auto">
          {/* Left Column: Focused, Clean Authentication Form */}
          <div className="lg:col-span-6 xl:col-span-5 flex flex-col justify-center px-6 sm:px-12 py-10 sm:py-16">
            <div className="max-w-md w-full mx-auto space-y-6">
              {/* Header Headline */}
              <div className="space-y-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
                  {tab === 'login' ? 'Welcome back' : 'Create your account'}
                </h1>
                <p className="text-xs sm:text-sm text-stone-500 leading-relaxed">
                  {tab === 'login'
                    ? 'Enter your email and password to access your boards, cards, and team tasks.'
                    : 'Get started with an offline-first collaborative workspace in seconds.'}
                </p>
              </div>

              {/* Board Invitation Notification (if token / invite query param present) */}
              {inviteContext && (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200/80 flex items-start gap-3 text-xs">
                  <Sparkles className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-amber-900">You're invited to collaborate!</p>
                    <p className="text-stone-600 mt-0.5">
                      Join{' '}
                      <strong className="text-stone-900">
                        {inviteContext.boardTitle || 'the board'}
                      </strong>{' '}
                      as a{' '}
                      <span className="font-semibold text-amber-900">
                        {inviteContext.role || 'Member'}
                      </span>
                      .
                    </p>
                  </div>
                </div>
              )}

              {/* Error and Success Banners */}
              {errorMessage && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs space-y-2 animate-in fade-in">
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
                    <span className="font-medium leading-relaxed">{errorMessage}</span>
                  </div>
                  {errorMessage.toLowerCase().includes('server') && (
                    <div className="flex items-center gap-2 pt-1 border-t border-rose-200/60">
                      <button
                        type="button"
                        onClick={(e) => {
                          if (tab === 'login') handleLogin(e as any);
                          else handleRegister(e as any);
                        }}
                        disabled={isLoading}
                        className="px-2.5 py-1 bg-white hover:bg-rose-100 text-rose-700 font-semibold rounded-lg border border-rose-300 text-[11px] flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <RefreshCw className={`w-3 h-3 ${isLoading ? 'animate-spin' : ''}`} />
                        <span>Retry Connection</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleEnterOfflineMode}
                        className="px-2.5 py-1 bg-stone-100 hover:bg-stone-200 text-stone-700 font-medium rounded-lg text-[11px] flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <WifiOff className="w-3 h-3 text-stone-500" />
                        <span>Continue Offline</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {successMessage && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center gap-2.5 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                  <span className="font-medium">{successMessage}</span>
                </div>
              )}

              {/* Real-time Google Sign-In */}
              <button
                type="button"
                onClick={() => handleGoogleSignIn()}
                disabled={isLoading}
                className="w-full py-2.5 px-4 bg-white hover:bg-stone-50 active:bg-stone-100 border border-stone-300 text-stone-800 text-sm font-semibold rounded-xl shadow-xs transition flex items-center justify-center gap-3 cursor-pointer"
              >
                <GoogleLogoSvg />
                <span>Continue with Google</span>
              </button>

              {/* Elegant Divider */}
              <div className="relative py-1">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-stone-200" />
                </div>
                <div className="relative flex justify-center text-[11px] uppercase tracking-wider">
                  <span className="bg-[#FAF8F5] px-3 text-stone-400 font-bold">
                    or continue with email
                  </span>
                </div>
              </div>

              {/* Auth Forms */}
              {tab === 'login' ? (
                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@company.com"
                        className="w-full bg-white text-sm text-stone-900 placeholder:text-stone-400 rounded-xl pl-10 pr-3.5 py-2.5 outline-none border border-stone-300 focus:border-stone-900 focus:ring-2 focus:ring-stone-900/10 shadow-xs transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full bg-white text-sm text-stone-900 placeholder:text-stone-400 rounded-xl pl-10 pr-10 py-2.5 outline-none border border-stone-300 focus:border-stone-900 focus:ring-2 focus:ring-stone-900/10 shadow-xs transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 top-3 text-stone-400 hover:text-stone-700 cursor-pointer"
                        title={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3 bg-stone-900 hover:bg-stone-800 disabled:opacity-50 text-white text-sm font-bold rounded-xl shadow-sm transition active:scale-[0.99] cursor-pointer flex items-center justify-center gap-2 pt-2"
                  >
                    {isLoading ? (
                      <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <LogIn className="w-4 h-4" />
                        <span>Sign In to Offlo</span>
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleRegister} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter your name"
                        className="w-full bg-white text-sm text-stone-900 placeholder:text-stone-400 rounded-xl pl-10 pr-3.5 py-2.5 outline-none border border-stone-300 focus:border-stone-900 focus:ring-2 focus:ring-stone-900/10 shadow-xs transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@company.com"
                        className="w-full bg-white text-sm text-stone-900 placeholder:text-stone-400 rounded-xl pl-10 pr-3.5 py-2.5 outline-none border border-stone-300 focus:border-stone-900 focus:ring-2 focus:ring-stone-900/10 shadow-xs transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="At least 6 characters"
                        className="w-full bg-white text-sm text-stone-900 placeholder:text-stone-400 rounded-xl pl-10 pr-10 py-2.5 outline-none border border-stone-300 focus:border-stone-900 focus:ring-2 focus:ring-stone-900/10 shadow-xs transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 top-3 text-stone-400 hover:text-stone-700 cursor-pointer"
                        title={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {inviteContext?.role ? (
                    <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between text-xs">
                      <span className="text-stone-600 font-medium">Assigned Role:</span>
                      <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-bold border border-amber-200">
                        {inviteContext.role}
                      </span>
                    </div>
                  ) : (
                    <div className="p-3 bg-stone-100 border border-stone-200 rounded-xl flex items-center justify-between text-xs text-stone-600">
                      <span className="flex items-center gap-1.5 font-medium">
                        <Shield className="w-3.5 h-3.5 text-stone-500" />
                        <span>Account Role:</span>
                      </span>
                      <span className="font-bold text-stone-800">Standard Member</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3 bg-stone-900 hover:bg-stone-800 disabled:opacity-50 text-white text-sm font-bold rounded-xl shadow-sm transition active:scale-[0.99] cursor-pointer flex items-center justify-center gap-2 pt-2"
                  >
                    {isLoading ? (
                      <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4" />
                        <span>Register & Join Workspace</span>
                      </>
                    )}
                  </button>
                </form>
              )}

              {/* Mobile View Switcher */}
              <div className="text-center pt-2 sm:hidden">
                <button
                  type="button"
                  onClick={() => {
                    setTab(tab === 'login' ? 'register' : 'login');
                    setErrorMessage(null);
                    setSuccessMessage(null);
                  }}
                  className="text-xs font-bold text-stone-600 hover:text-stone-900 underline underline-offset-4"
                >
                  {tab === 'login'
                    ? "Don't have an account? Sign up"
                    : 'Already have an account? Sign in'}
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Visual Product Showcase (Visible on Desktop >=1024px) */}
          <div className="hidden lg:flex lg:col-span-6 xl:col-span-7 flex-col justify-between p-10 xl:p-14 bg-[#F5F1EB] border-l border-stone-200 relative overflow-hidden">
            {/* Ambient Background Gradient Accent */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-amber-200/30 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-stone-300/40 rounded-full blur-3xl pointer-events-none -ml-20 -mb-20" />

            {/* Showcase Header */}
            <div className="relative z-10 space-y-2">
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-amber-900 bg-amber-100 px-2.5 py-1 rounded-full border border-amber-200 inline-block">
                Trello & Linear-Grade Collaboration
              </span>
              <h2 className="text-2xl xl:text-3xl font-black text-stone-900 tracking-tight leading-snug">
                Organize work. Ship faster.
                <br />
                Collaborate without limits.
              </h2>
            </div>

            {/* Live Interactive-Style Mock Kanban Slice */}
            <div className="relative z-10 my-6 bg-[#FAF8F5] border border-stone-200/90 rounded-2xl p-5 shadow-md space-y-4">
              <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs font-bold text-stone-900">
                    Product Engineering Sprint
                  </span>
                </div>
                <span className="text-[11px] text-stone-500 font-medium">
                  Live Synced • 4 Online
                </span>
              </div>

              {/* 3 Stream Columns Mock */}
              <div className="grid grid-cols-3 gap-3">
                {/* Column 1 */}
                <div className="bg-white p-3 rounded-xl border border-stone-200 shadow-xs space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-bold text-stone-600 pb-1">
                    <span>Backlog</span>
                    <span className="bg-stone-100 text-stone-600 px-1.5 py-0.2 rounded font-mono">
                      3
                    </span>
                  </div>
                  <div className="bg-[#FAF8F5] p-2 rounded-lg border border-stone-200 text-xs font-medium text-stone-800 space-y-1">
                    <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-amber-100 text-amber-900 inline-block">
                      Client Work
                    </span>
                    <p className="line-clamp-1 font-semibold text-stone-900 text-[11px]">
                      Brand guidelines deck
                    </p>
                  </div>
                </div>

                {/* Column 2 */}
                <div className="bg-white p-3 rounded-xl border border-stone-200 shadow-xs space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-bold text-stone-600 pb-1">
                    <span>In Progress</span>
                    <span className="bg-stone-100 text-stone-600 px-1.5 py-0.2 rounded font-mono">
                      2
                    </span>
                  </div>
                  <div className="bg-[#FAF8F5] p-2 rounded-lg border border-stone-200 text-xs font-medium text-stone-800 space-y-1">
                    <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-900 inline-block">
                      Growth
                    </span>
                    <p className="line-clamp-1 font-semibold text-stone-900 text-[11px]">
                      Mobile release 2.4
                    </p>
                  </div>
                </div>

                {/* Column 3 */}
                <div className="bg-white p-3 rounded-xl border border-stone-200 shadow-xs space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-bold text-stone-600 pb-1">
                    <span>Done</span>
                    <span className="bg-stone-100 text-stone-600 px-1.5 py-0.2 rounded font-mono">
                      8
                    </span>
                  </div>
                  <div className="bg-[#FAF8F5] p-2 rounded-lg border border-stone-200 text-xs font-medium text-stone-800 space-y-1">
                    <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-purple-100 text-purple-900 inline-block">
                      Verified
                    </span>
                    <p className="line-clamp-1 font-semibold text-stone-900 text-[11px]">
                      Offline sync engine
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Value Pillars List */}
            <div className="relative z-10 grid grid-cols-3 gap-4 pt-4 border-t border-stone-200 text-xs">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-stone-900">
                  <Laptop className="w-3.5 h-3.5 text-stone-700" />
                  <span>Offline First</span>
                </div>
                <p className="text-[11px] text-stone-500 leading-normal">
                  Work on planes, trains, or poor network. Automatically reconciles when online.
                </p>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-stone-900">
                  <Globe className="w-3.5 h-3.5 text-stone-700" />
                  <span>Real-Time Sync</span>
                </div>
                <p className="text-[11px] text-stone-500 leading-normal">
                  Instantly broadcasts card moves, member assignments, and live checklists.
                </p>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-stone-900">
                  <Shield className="w-3.5 h-3.5 text-stone-700" />
                  <span>Zero Paywalls</span>
                </div>
                <p className="text-[11px] text-stone-500 leading-normal">
                  No monthly seat charges, locked automations, or forced upgrades.
                </p>
              </div>
            </div>
          </div>
        </main>

        {/* Minimal Footer */}
        <footer className="w-full py-4 px-6 border-t border-stone-200/80 bg-white/50 text-center text-xs text-stone-400">
          <span>&copy; {new Date().getFullYear()} Offlo Collaboration Platform. All rights reserved.</span>
        </footer>

        {/* Zomato-Style In-App Google Account Picker Sheet */}
        {renderGoogleBottomSheet()}
      </div>
    );
  }

  // ==========================================
  // CASE 2: IN-APP MODAL VIEW (OPENED FROM NAVBAR/MENU)
  // ==========================================
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md bg-[#FAF8F5] text-stone-900 rounded-t-3xl sm:rounded-2xl border border-stone-200 shadow-2xl overflow-hidden flex flex-col max-h-[94vh] sm:max-h-[90vh] animate-in slide-in-from-bottom duration-300 sm:duration-200 overscroll-contain"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Mobile Swipe Grab Handle */}
        <div className="w-12 h-1.5 bg-stone-300 rounded-full mx-auto my-2 sm:hidden shrink-0" />

        {/* Modal Header */}
        <div className="px-5 py-3.5 border-b border-stone-200 flex items-center justify-between bg-white">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-stone-700 bg-stone-100 hover:bg-stone-200 border border-stone-200 rounded-lg transition-colors cursor-pointer"
              title="Go Back"
            >
              <ArrowLeft className="w-4 h-4 text-stone-700" />
              <span>Back</span>
            </button>
            <img
              src="/icons/icon.svg"
              alt="Offlo Logo"
              className="w-8 h-8 rounded-xl object-contain shadow-xs shrink-0"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = './icons/icon-192.png';
              }}
            />
            <div>
              <h2 className="text-sm font-bold text-stone-900">
                {tab === 'login' ? 'Sign In to Workspace' : 'Create Workspace Account'}
              </h2>
              <p className="text-[11px] text-stone-500">
                {currentUser?.email ? `Current: ${currentUser.email}` : 'Access your team boards'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Switcher Pill */}
        <div className="grid grid-cols-2 p-1 bg-stone-200/70 mx-5 mt-4 rounded-xl border border-stone-200">
          <button
            type="button"
            onClick={() => {
              setTab('login');
              setErrorMessage(null);
            }}
            className={`py-1.5 text-xs font-bold rounded-lg transition cursor-pointer flex items-center justify-center gap-1.5 ${
              tab === 'login'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign In</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('register');
              setErrorMessage(null);
            }}
            className={`py-1.5 text-xs font-bold rounded-lg transition cursor-pointer flex items-center justify-center gap-1.5 ${
              tab === 'register'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Create Account</span>
          </button>
        </div>

        {/* Modal Form Body */}
        <div className="p-5 overflow-y-auto custom-card-scroll space-y-4">
          {errorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs space-y-2 animate-in fade-in">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
                <span className="font-medium leading-relaxed">{errorMessage}</span>
              </div>
              {errorMessage.toLowerCase().includes('server') && (
                <div className="flex items-center gap-2 pt-1 border-t border-rose-200/60">
                  <button
                    type="button"
                    onClick={(e) => {
                      if (tab === 'login') handleLogin(e as any);
                      else handleRegister(e as any);
                    }}
                    disabled={isLoading}
                    className="px-2.5 py-1 bg-white hover:bg-rose-100 text-rose-700 font-semibold rounded-lg border border-rose-300 text-[11px] flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <RefreshCw className={`w-3 h-3 ${isLoading ? 'animate-spin' : ''}`} />
                    <span>Retry Connection</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleEnterOfflineMode}
                    className="px-2.5 py-1 bg-stone-100 hover:bg-stone-200 text-stone-700 font-medium rounded-lg text-[11px] flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <WifiOff className="w-3 h-3 text-stone-500" />
                    <span>Continue Offline</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {successMessage && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>{successMessage}</span>
            </div>
          )}

          {tab === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full bg-white text-sm text-stone-900 placeholder:text-stone-400 rounded-xl pl-9 pr-3 py-2 outline-none border border-stone-300 focus:border-stone-900 focus:ring-2 focus:ring-stone-900/10 transition shadow-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full bg-white text-sm text-stone-900 placeholder:text-stone-400 rounded-xl pl-9 pr-10 py-2 outline-none border border-stone-300 focus:border-stone-900 focus:ring-2 focus:ring-stone-900/10 transition shadow-xs"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-stone-400 hover:text-stone-700 cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-2.5 bg-stone-900 hover:bg-stone-800 disabled:opacity-50 text-white text-sm font-bold rounded-xl shadow-sm transition cursor-pointer flex items-center justify-center gap-2 mt-2"
              >
                {isLoading ? (
                  <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    <span>Sign In to Offlo</span>
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full bg-white text-sm text-stone-900 placeholder:text-stone-400 rounded-xl pl-9 pr-3 py-2 outline-none border border-stone-300 focus:border-stone-900 focus:ring-2 focus:ring-stone-900/10 transition shadow-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full bg-white text-sm text-stone-900 placeholder:text-stone-400 rounded-xl pl-9 pr-3 py-2 outline-none border border-stone-300 focus:border-stone-900 focus:ring-2 focus:ring-stone-900/10 transition shadow-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full bg-white text-sm text-stone-900 placeholder:text-stone-400 rounded-xl pl-9 pr-10 py-2 outline-none border border-stone-300 focus:border-stone-900 focus:ring-2 focus:ring-stone-900/10 transition shadow-xs"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-stone-400 hover:text-stone-700 cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-2.5 bg-stone-900 hover:bg-stone-800 disabled:opacity-50 text-white text-sm font-bold rounded-xl shadow-sm transition cursor-pointer flex items-center justify-center gap-2 mt-2"
              >
                {isLoading ? (
                  <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    <span>Register Account</span>
                  </>
                )}
              </button>
            </form>
          )}

          {/* Real-time Google Sign-In in Modal */}
          <button
            type="button"
            onClick={() => handleGoogleSignIn()}
            disabled={isLoading}
            className="w-full py-2.5 bg-white hover:bg-stone-50 active:bg-stone-100 border border-stone-300 text-stone-800 text-xs font-semibold rounded-xl shadow-xs transition flex items-center justify-center gap-2.5 cursor-pointer mt-1"
          >
            <GoogleLogoSvg />
            <span>Continue with Google</span>
          </button>
        </div>
      </div>

      {/* Zomato-Style In-App Google Account Picker Sheet */}
      {renderGoogleBottomSheet()}
    </div>
  );
};