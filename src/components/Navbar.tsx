import React, { useState, useEffect, useRef } from 'react';
import {
  Trello as KanbanIcon,
  Search,
  Plus,
  Bell,
  HelpCircle,
  Clock,
  Sparkles,
  ChevronDown,
  UserCheck,
  Mail,
  Zap,
  Megaphone,
  Menu,
  X,
  Layers,
  Settings,
  LogIn,
  LogOut,
  UserPlus,
  Briefcase,
  Lock,
  Target,
  Globe,
  FileText,
  Shield,
  ShieldCheck,
  LayoutGrid,
  Home,
  Gift,
  Star
} from 'lucide-react';
import { Member, Workspace, Board, EmailNotification } from '../types';
import { InstallAppButton } from './InstallAppButton';
import { useModalBackNavigation } from '../hooks/useModalBackNavigation';
import { useTranslation } from '../i18n/I18nContext';
import { CURRENT_APP_VERSION } from '../config/version';
import { updateService, UpdateCheckResult } from '../services/updateService';
import { adMobService, isDeveloperUser } from '../services/admob';

interface NavbarProps {
  currentWorkspace: Workspace;
  workspaces: Workspace[];
  onSelectWorkspace: (ws: Workspace) => void;
  boards: Board[];
  currentBoard: Board;
  onSelectBoard: (board: Board) => void;
  currentUser: Member;
  allMembers: Member[];
  onSwitchUser?: (member: Member) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  unreadCount: number;
  onOpenNotifications: () => void;
  onOpenAutomations: () => void;
  onCreateNewCardOrBoard: (type: 'card' | 'board') => void;
  onOpenWorkspaceModal: () => void;
  screenMode?: 'home' | 'board';
  onGoToHome?: () => void;
  realtimeStatus?: 'connected' | 'connecting' | 'fallback_poll' | 'disconnected' | 'offline';
  onForceRefresh?: () => void;
  onOpenAuthModal?: () => void;
  onLogout?: () => void;
  onOpenLeadHunter?: () => void;
  onOpenDemoStudio?: () => void;
  onOpenDocGenerator?: () => void;
  onOpenAutopilot?: () => void;
  onMobileMenuOpenChange?: (isOpen: boolean) => void;
  onOpenLanguageModal?: () => void;
  onOpenWallOfLove?: () => void;
  onPromptUpdate?: (res: UpdateCheckResult) => void;
}

const NavbarComponent: React.FC<NavbarProps> = ({
  currentWorkspace,
  workspaces,
  onSelectWorkspace,
  boards,
  currentBoard,
  onSelectBoard,
  currentUser,
  allMembers,
  onSwitchUser,
  searchQuery,
  onSearchChange,
  unreadCount,
  onOpenNotifications,
  onOpenAutomations,
  onCreateNewCardOrBoard,
  onOpenWorkspaceModal,
  screenMode = 'board',
  onGoToHome,
  realtimeStatus = 'connected',
  onForceRefresh,
  onOpenAuthModal,
  onLogout,
  onOpenLeadHunter,
  onOpenDemoStudio,
  onOpenDocGenerator,
  onOpenAutopilot,
  onMobileMenuOpenChange,
  onOpenLanguageModal,
  onOpenWallOfLove,
  onPromptUpdate,
}) => {
  const { t, currentLanguage } = useTranslation();
  const [workspaceMenuOpen, setWorkspaceMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [createMenuOpen, setCreateMenuOpen] = useState(false);
  const [recentMenuOpen, setRecentMenuOpen] = useState(false);
  const [corporateMenuOpen, setCorporateMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchActive, setMobileSearchActive] = useState(false);
  const [updateStatus, setUpdateStatus] = useState<string | null>(null);
  const [isCheckingUpdate, setIsCheckingUpdate] = useState(false);
  const isAdmin = currentUser?.role === 'Admin';
  const isDeveloper = isDeveloperUser(currentUser);
  const [isDevModeUnlocked, setIsDevModeUnlocked] = useState(false);
  const devTapCountRef = useRef(0);
  const devTapTimeoutRef = useRef<any>(null);

  const canShowDeveloperShield = isDeveloper || isDevModeUnlocked;

  const handleDevBadgeTap = (e: React.MouseEvent) => {
    e.stopPropagation();
    devTapCountRef.current += 1;
    if (devTapTimeoutRef.current) clearTimeout(devTapTimeoutRef.current);
    devTapTimeoutRef.current = setTimeout(() => {
      devTapCountRef.current = 0;
    }, 2000);

    if (devTapCountRef.current >= 5) {
      setIsDevModeUnlocked(true);
      adMobService.syncUserShield(currentUser, true);
      alert('🛠️ Developer Mode Unlocked: AdMob Iron Shield controls are now accessible on this device.');
      devTapCountRef.current = 0;
    }
  };

  const [isDeveloperShieldActive, setIsDeveloperShieldActive] = useState(() =>
    adMobService.isDeveloperShieldActive()
  );

  useEffect(() => {
    return adMobService.onDeveloperShieldChange((active) => {
      setIsDeveloperShieldActive(active);
    });
  }, []);

  useEffect(() => {
    // Synchronize developer safe mode strictly with user credentials or dev mode unlock
    adMobService.syncUserShield(currentUser, isDevModeUnlocked);
  }, [currentUser, isDevModeUnlocked]);

  const handleCheckUpdates = async () => {
    setIsCheckingUpdate(true);
    setUpdateStatus('Checking...');
    try {
      const res = await updateService.checkForUpdate(true);
      if (res && res.hasUpdate) {
        setUpdateStatus(null);
        setUserMenuOpen(false);
        if (onPromptUpdate) {
          onPromptUpdate(res);
        }
      } else {
        setUpdateStatus(`Up to date (v${CURRENT_APP_VERSION.versionName})`);
        setTimeout(() => setUpdateStatus(null), 3500);
      }
    } catch {
      setUpdateStatus('Check failed');
      setTimeout(() => setUpdateStatus(null), 3000);
    } finally {
      setIsCheckingUpdate(false);
    }
  };

  const updateMobileMenu = (open: boolean) => {
    setMobileMenuOpen(open);
    onMobileMenuOpenChange?.(open);
  };

  useModalBackNavigation(mobileMenuOpen, () => {
    updateMobileMenu(false);
  });

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  return (
    <header
      style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
      className={`bg-[#0b1424] text-slate-200 border-b border-white/10 px-2 sm:px-3 min-h-[48px] flex items-center justify-between select-none relative shadow-sm transition-all duration-200 ${
        mobileMenuOpen ? 'z-[70]' : 'z-30'
      }`}
    >
      {/* Mobile Search Active Overlay */}
      {mobileSearchActive && (
        <div className="absolute inset-0 bg-[#0b1424] z-40 flex items-center px-3 gap-2">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            id="nav-search-input-mobile"
            type="text"
            placeholder="Search tasks, cards, labels..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            autoFocus
            className="flex-1 bg-[#1b263b] text-sm text-slate-100 placeholder-slate-400 rounded-md px-3 py-1.5 outline-none border border-blue-500"
          />
          <button
            onClick={() => {
              setMobileSearchActive(false);
              onSearchChange('');
            }}
            className="p-1.5 text-slate-400 hover:text-white rounded cursor-pointer"
            title="Close search"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Left side: Offlo Logo & Nav links */}
      <div className="flex items-center gap-1 sm:gap-2">
        {/* Mobile Hamburger Toggle Button */}
        <button
          id="btn-nav-mobile-menu"
          onClick={() => updateMobileMenu(!mobileMenuOpen)}
          className="p-1.5 hover:bg-white/10 rounded text-slate-300 hover:text-white transition-colors cursor-pointer md:hidden"
          title="Open Mobile Navigation Menu"
        >
          {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>

        {/* App grid icon */}
        <button
          id="btn-app-grid"
          className="p-1.5 hover:bg-white/10 rounded text-slate-300 hover:text-white transition-colors cursor-pointer hidden sm:block"
          title="Offlo Apps"
        >
          <div className="grid grid-cols-3 gap-0.5 w-4 h-4">
            {[...Array(9)].map((_, i) => (
              <span key={i} className="w-1 h-1 bg-current rounded-full"></span>
            ))}
          </div>
        </button>

        {/* Offlo Brand Logo */}
        <button
          onClick={onGoToHome}
          className="flex items-center gap-2 px-1.5 py-1 hover:bg-white/10 rounded-lg cursor-pointer transition-colors group"
          title="Go to Offlo Home (Boards & Workspaces)"
        >
          <img
            src="/icons/icon.svg"
            alt="Offlo Logo"
            className="w-6 h-6 rounded-md object-contain shrink-0 shadow-xs group-hover:scale-105 transition-transform"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = './icons/icon-192.png';
            }}
          />
          <span className="font-bold text-base tracking-tight text-white font-sans">Offlo</span>
        </button>

        {/* Dedicated Boards Breadcrumb Pill when inside a Board */}
        {screenMode === 'board' && onGoToHome && (
          <button
            onClick={onGoToHome}
            className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/10 hover:bg-white/20 text-slate-200 hover:text-white text-xs font-semibold transition-all cursor-pointer"
            title="Return to Home (Workspaces & Boards)"
          >
            <span className="text-white/40">/</span>
            <span>Boards</span>
          </button>
        )}

        {/* Workspaces Dropdown */}
        <div className="relative hidden md:block">
          <button
            id="btn-nav-workspaces"
            onClick={() => {
              setWorkspaceMenuOpen(!workspaceMenuOpen);
              setUserMenuOpen(false);
              setCreateMenuOpen(false);
              setRecentMenuOpen(false);
            }}
            className="flex items-center gap-1 text-sm font-medium px-2.5 py-1.5 rounded hover:bg-white/10 text-slate-200 hover:text-white transition-colors cursor-pointer"
          >
            <span>Workspaces</span>
            <ChevronDown className="w-3.5 h-3.5 opacity-70" />
          </button>

          {workspaceMenuOpen && (
            <div className="absolute top-full left-0 mt-1 w-64 bg-[#1e293b] border border-white/10 rounded-lg shadow-2xl py-2 z-50 text-slate-200">
              <div className="px-3 py-1 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Current Workspace
              </div>
              <div className="px-3 py-2 border-b border-white/10 flex items-center gap-2">
                <div className="w-7 h-7 bg-gradient-to-tr from-blue-600 to-indigo-500 rounded flex items-center justify-center font-bold text-white text-xs">
                  {currentWorkspace.name.charAt(0)}
                </div>
                <div className="truncate flex-1">
                  <p className="text-sm font-medium text-white truncate">{currentWorkspace.name}</p>
                  <p className="text-xs text-slate-400">{currentWorkspace.members.length} members</p>
                </div>
              </div>

              <div className="px-3 pt-2 pb-1 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Your Workspaces
              </div>
              {workspaces.map((ws) => {
                const isPersonal = ws.type === 'personal' || ws.id.startsWith('ws-personal');
                return (
                  <button
                    key={ws.id}
                    onClick={() => {
                      onSelectWorkspace(ws);
                      setWorkspaceMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-sm flex items-center justify-between hover:bg-white/10 cursor-pointer ${
                      ws.id === currentWorkspace.id ? 'text-blue-400 font-semibold' : 'text-slate-300'
                    }`}
                  >
                    <span className="truncate flex items-center gap-1.5 min-w-0">
                      {isPersonal && <Lock className="w-3.5 h-3.5 text-purple-400 shrink-0" />}
                      <span className="truncate">{ws.name}</span>
                      {isPersonal && (
                        <span className="text-[10px] text-purple-300 bg-purple-500/20 px-1 py-0.5 rounded border border-purple-500/30 shrink-0">
                          Private
                        </span>
                      )}
                    </span>
                    {ws.id === currentWorkspace.id && <span className="text-xs shrink-0 ml-1">✓</span>}
                  </button>
                );
              })}

              <div className="border-t border-white/10 mt-1 pt-1">
                <button
                  onClick={() => {
                    onOpenWorkspaceModal();
                    setWorkspaceMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 text-xs text-blue-400 hover:bg-white/10 flex items-center gap-1.5 font-medium cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Workspace Settings & Members</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Wall of Love (Community Reviews) */}
        {onOpenWallOfLove && (
          <button
            id="btn-nav-wall-of-love"
            onClick={onOpenWallOfLove}
            className="hidden md:flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded hover:bg-white/10 text-amber-300 hover:text-white transition-colors cursor-pointer bg-gradient-to-r from-amber-500/15 to-yellow-500/10 border border-amber-500/25 shadow-xs"
            title="Wall of Love: Community Reviews & VIP Shoutouts"
          >
            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
            <span>Wall of Love ⭐</span>
          </button>
        )}

        {/* Corporate Studio Dropdown */}
        <div className="relative hidden md:block">
          <button
            id="btn-nav-corporate"
            onClick={() => {
              setCorporateMenuOpen(!corporateMenuOpen);
              setWorkspaceMenuOpen(false);
              setUserMenuOpen(false);
              setCreateMenuOpen(false);
              setRecentMenuOpen(false);
            }}
            className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded hover:bg-white/10 text-amber-300 hover:text-white transition-colors cursor-pointer bg-amber-500/10 border border-amber-500/20"
            title="Corporate B2B Suite: Leads, Demos, SRS"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Corporate Studio</span>
            <ChevronDown className="w-3.5 h-3.5 opacity-70" />
          </button>

          {corporateMenuOpen && (
            <div className="absolute top-full left-0 mt-1 w-64 bg-[#1e293b] border border-white/15 rounded-xl shadow-2xl py-2 z-50 text-slate-200">
              <div className="px-3 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Corporate B2B Engines
              </div>

              <button
                onClick={() => {
                  onOpenLeadHunter?.();
                  setCorporateMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 text-sm hover:bg-white/10 flex items-start gap-2.5 cursor-pointer"
              >
                <div className="w-6 h-6 rounded-lg bg-orange-500/20 text-orange-400 flex items-center justify-center shrink-0 mt-0.5">
                  <Target className="w-3.5 h-3.5" />
                </div>
                <div>
                  <p className="font-semibold text-white text-xs">Auto Client Hunter</p>
                  <p className="text-[11px] text-slate-400">Discover & audit target corporate leads</p>
                </div>
              </button>

              <button
                onClick={() => {
                  onOpenDemoStudio?.();
                  setCorporateMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 text-sm hover:bg-white/10 flex items-start gap-2.5 cursor-pointer"
              >
                <div className="w-6 h-6 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                  <Globe className="w-3.5 h-3.5" />
                </div>
                <div>
                  <p className="font-semibold text-white text-xs">Demo Website Studio</p>
                  <p className="text-[11px] text-slate-400">Generate interactive client prototypes</p>
                </div>
              </button>

              <button
                onClick={() => {
                  onOpenDocGenerator?.();
                  setCorporateMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 text-sm hover:bg-white/10 flex items-start gap-2.5 cursor-pointer"
              >
                <div className="w-6 h-6 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0 mt-0.5">
                  <FileText className="w-3.5 h-3.5" />
                </div>
                <div>
                  <p className="font-semibold text-white text-xs">SRS & PRD Generator</p>
                  <p className="text-[11px] text-slate-400">IEEE 830 documentation & quotations</p>
                </div>
              </button>

              <div className="my-1 border-t border-white/10" />

              <button
                onClick={() => {
                  onOpenAutopilot?.();
                  setCorporateMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 text-sm hover:bg-white/10 flex items-start gap-2.5 cursor-pointer bg-emerald-500/5 hover:bg-emerald-500/10"
              >
                <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <p className="font-semibold text-emerald-300 text-xs">Autonomous Pilot Mode</p>
                    <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-[9px] font-bold text-emerald-300 border border-emerald-500/30">
                      SAFE B
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">Zero-touch hunting with Domain Armor</p>
                </div>
              </button>
            </div>
          )}
        </div>

        {/* Boards Main Menu Dropdown */}
        <div className="relative hidden sm:block">
          <button
            id="btn-nav-boards"
            onClick={() => {
              setRecentMenuOpen(!recentMenuOpen);
              setWorkspaceMenuOpen(false);
              setUserMenuOpen(false);
              setCreateMenuOpen(false);
            }}
            className="flex items-center gap-1.5 text-sm font-medium px-2.5 py-1.5 rounded hover:bg-white/10 text-slate-200 hover:text-white transition-colors cursor-pointer"
            title="Browse all Boards"
          >
            <LayoutGrid className="w-3.5 h-3.5 text-slate-300" />
            <span>Boards</span>
            <ChevronDown className="w-3.5 h-3.5 opacity-70" />
          </button>

          {recentMenuOpen && (
            <div className="absolute top-full left-0 mt-1 w-64 bg-[#1e293b] border border-white/10 rounded-lg shadow-2xl py-2 z-50 text-slate-200 animate-in fade-in zoom-in-95 duration-100">
              <div className="flex items-center justify-between px-3 py-1 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                <span>All Boards ({boards.length})</span>
                {onCreateNewCardOrBoard && (
                  <button
                    onClick={() => {
                      onCreateNewCardOrBoard('board');
                      setRecentMenuOpen(false);
                    }}
                    className="text-blue-400 hover:underline cursor-pointer flex items-center gap-0.5"
                    title="Create board"
                  >
                    <Plus className="w-3 h-3" />
                    <span>New</span>
                  </button>
                )}
              </div>
              <div className="max-h-64 overflow-y-auto custom-card-scroll">
                {boards.map((b) => (
                  <button
                    key={b.id}
                    onClick={() => {
                      onSelectBoard(b);
                      setRecentMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-sm flex items-center justify-between hover:bg-white/10 cursor-pointer ${
                      b.id === currentBoard.id ? 'text-blue-400 font-bold bg-white/5' : 'text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <div
                        className="w-4 h-4 rounded shrink-0"
                        style={{ background: b.background }}
                      />
                      <span className="truncate">{b.title}</span>
                    </div>
                    {b.id === currentBoard.id && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">
                        Current
                      </span>
                    )}
                  </button>
                ))}
              </div>
              {onGoToHome && (
                <div className="border-t border-white/10 mt-1 pt-1 px-2">
                  <button
                    onClick={() => {
                      onGoToHome();
                      setRecentMenuOpen(false);
                    }}
                    className="w-full text-left px-2 py-1.5 text-xs text-slate-400 hover:text-white hover:bg-white/5 rounded flex items-center gap-2 cursor-pointer transition-colors"
                  >
                    <Home className="w-3.5 h-3.5" />
                    <span>View all boards & templates</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Create Button with Menu */}
        <div className="relative">
          <button
            id="btn-nav-create"
            onClick={() => {
              setCreateMenuOpen(!createMenuOpen);
              setWorkspaceMenuOpen(false);
              setUserMenuOpen(false);
              setRecentMenuOpen(false);
            }}
            className="flex items-center gap-1 sm:gap-1.5 bg-[#0052cc] hover:bg-[#0747a6] text-white text-xs sm:text-sm font-semibold px-2 sm:px-3 py-1.5 rounded transition-all shadow-sm cursor-pointer"
            title="Create Card or Board"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span className="hidden xs:inline">Create</span>
          </button>

          {createMenuOpen && (
            <div className="absolute top-full left-0 mt-1 w-56 bg-[#1e293b] border border-white/10 rounded-lg shadow-2xl py-2 z-50 text-slate-200">
              <button
                onClick={() => {
                  onCreateNewCardOrBoard('card');
                  setCreateMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 text-sm hover:bg-white/10 flex items-start gap-2 cursor-pointer"
              >
                <div className="w-5 h-5 mt-0.5 bg-blue-500/20 text-blue-400 rounded flex items-center justify-center">
                  <Plus className="w-3.5 h-3.5" />
                </div>
                <div>
                  <p className="font-medium text-white">Create Card</p>
                  <p className="text-xs text-slate-400">Add a new task card to active list</p>
                </div>
              </button>
              <button
                onClick={() => {
                  onCreateNewCardOrBoard('board');
                  setCreateMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 text-sm hover:bg-white/10 flex items-start gap-2 cursor-pointer border-t border-white/5"
              >
                <div className="w-5 h-5 mt-0.5 bg-purple-500/20 text-purple-400 rounded flex items-center justify-center">
                  <KanbanIcon className="w-3.5 h-3.5" />
                </div>
                <div>
                  <p className="font-medium text-white">Create Board</p>
                  <p className="text-xs text-slate-400">A board is made of cards ordered on lists</p>
                </div>
              </button>
              <button
                onClick={() => {
                  onOpenWorkspaceModal();
                  setCreateMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 text-sm hover:bg-white/10 flex items-start gap-2 cursor-pointer border-t border-white/5"
              >
                <div className="w-5 h-5 mt-0.5 bg-emerald-500/20 text-emerald-400 rounded flex items-center justify-center">
                  <Briefcase className="w-3.5 h-3.5" />
                </div>
                <div>
                  <p className="font-medium text-white">Create Workspace</p>
                  <p className="text-xs text-slate-400">A collaborative team environment</p>
                </div>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Middle: Search bar (Desktop & Tablet) */}
      <div className="hidden sm:flex flex-1 max-w-md mx-2 sm:mx-6">
        <div className="relative flex items-center w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
          <input
            id="nav-search-input"
            type="text"
            placeholder="Search tasks, labels, cards..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full bg-[#1b263b] hover:bg-[#22314d] focus:bg-[#253655] text-sm text-slate-100 placeholder-slate-400 rounded-md pl-9 pr-3 py-1.5 outline-none border border-transparent focus:border-blue-500 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-2 text-xs text-slate-400 hover:text-white px-1 cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Right side: Mobile Search button, Butler/Automations, Notifications, Help, User Avatar */}
      <div className="flex items-center gap-1 sm:gap-2">
        {/* Mobile Search button */}
        <button
          onClick={() => setMobileSearchActive(true)}
          className="p-1.5 text-slate-300 hover:text-white hover:bg-white/10 rounded transition-colors sm:hidden cursor-pointer"
          title="Search cards"
        >
          <Search className="w-4 h-4" />
        </button>

        {/* Butler / Automation Quick Trigger (Admin Only) */}
        {isAdmin && (
          <button
            id="btn-nav-automations"
            onClick={onOpenAutomations}
            className="p-1.5 text-slate-300 hover:text-amber-300 hover:bg-white/10 rounded transition-colors relative cursor-pointer"
            title="Automated Email Notification Rules (Admin Only)"
          >
            <Zap className="w-4 h-4" />
          </button>
        )}

        {/* Announcements Megaphone */}
        <button
          id="btn-nav-announcements"
          onClick={() => {
            alert("Offlo Updates & News:\n• Fully responsive interface on mobile, tablet & desktop\n• Multi-view split workspace with real-time drag-and-drop\n• Custom labels & automated email triggers active!");
          }}
          className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-white/10 rounded transition-colors hidden md:block cursor-pointer"
          title="Announcements & Product Updates"
        >
          <Megaphone className="w-4 h-4" />
        </button>

        {/* Notifications Bell with unread counter */}
        <button
          id="btn-nav-notifications"
          onClick={onOpenNotifications}
          className="p-1.5 text-slate-300 hover:text-white hover:bg-white/10 rounded transition-colors relative cursor-pointer"
          title="Notifications"
        >
          <Bell className="w-4 h-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 bg-rose-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center border-2 border-[#0b1424]">
              {unreadCount}
            </span>
          )}
        </button>

        {/* Live / Offline Status Indicator */}
        <button
          onClick={onForceRefresh}
          title={
            realtimeStatus === 'offline'
              ? 'Offline Mode - Changes saved locally on this device'
              : 'Live Sync Active. Click to refresh.'
          }
          className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border border-white/10 bg-white/5 hover:bg-white/10 text-slate-300 transition cursor-pointer"
        >
          <span className="relative flex h-2 w-2">
            {realtimeStatus !== 'offline' && (
              <span
                className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  realtimeStatus === 'connected' ? 'bg-emerald-400' : 'bg-blue-400'
                }`}
              ></span>
            )}
            <span
              className={`relative inline-flex rounded-full h-2 w-2 ${
                realtimeStatus === 'connected'
                  ? 'bg-emerald-500'
                  : realtimeStatus === 'offline'
                  ? 'bg-amber-400'
                  : 'bg-blue-500'
              }`}
            ></span>
          </span>
          <span className="text-[11px] font-medium tracking-wide text-slate-300">
            {realtimeStatus === 'offline' ? 'Offline' : 'Live'}
          </span>
        </button>

        {/* Install App Button */}
        <InstallAppButton variant="nav" />

        {/* Global Multi-Language Selector Pill */}
        {onOpenLanguageModal && (
          <button
            id="btn-nav-language"
            onClick={onOpenLanguageModal}
            className="flex items-center gap-1 sm:gap-1.5 px-2 py-1 rounded-md text-xs font-semibold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition cursor-pointer"
            title={`${t('nav_language')}: ${currentLanguage.nativeName}`}
          >
            <span className="text-sm leading-none">{currentLanguage.flag}</span>
            <span className="hidden sm:inline uppercase text-[11px] font-bold text-slate-200">{currentLanguage.code}</span>
          </button>
        )}

        {/* Help Icon */}
        <button
          className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-white/10 rounded transition-colors hidden sm:block cursor-pointer"
          title="Information & Shortcuts"
          onClick={() => {
            alert("Offlo Shortcuts:\n• Swipe/scroll lists horizontally\n• Tap/click any card to edit details\n• Type 'tomorrow' or '30 Sept' in card title to auto-set due date\n• Tap Bell or Zap to check automated email notifications!");
          }}
        >
          <HelpCircle className="w-4 h-4" />
        </button>

        {/* Active User Switcher / Profile Avatar (SA in screenshot) */}
        <div className="relative">
          <button
            id="btn-nav-user-profile"
            onClick={() => {
              setUserMenuOpen(!userMenuOpen);
              setWorkspaceMenuOpen(false);
              setCreateMenuOpen(false);
              setRecentMenuOpen(false);
            }}
            className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white shadow-sm ring-1 ring-white/20 hover:ring-white/50 transition-all cursor-pointer"
            style={{ backgroundColor: currentUser.color || '#7c3aed' }}
            title={`Active User: ${currentUser.name} (${currentUser.email})`}
          >
            {currentUser.initials}
          </button>

          {userMenuOpen && (
            <div className="absolute top-full right-0 mt-1 w-72 bg-[#1e293b] border border-white/10 rounded-lg shadow-2xl py-2 z-50 text-slate-200">
              <div className="px-3 py-2 border-b border-white/10">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Account</p>
                <div className="flex items-center gap-2 mt-1">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white"
                    style={{ backgroundColor: currentUser.color }}
                  >
                    {currentUser.initials}
                  </div>
                  <div className="truncate">
                    <p className="text-sm font-semibold text-white">{currentUser.name}</p>
                    <p className="text-xs text-slate-400 truncate">{currentUser.email}</p>
                  </div>
                </div>
                <div className="mt-2 text-[11px] bg-blue-500/10 text-blue-300 px-2 py-0.5 rounded border border-blue-500/20 inline-block font-medium">
                  Role: {currentUser.role}
                </div>
              </div>

              <div className="mt-2 pt-1 px-3 space-y-1">
                {onOpenAuthModal && (
                  <button
                    type="button"
                    onClick={() => {
                      onOpenAuthModal();
                      setUserMenuOpen(false);
                    }}
                    className="w-full text-left py-2 px-2.5 text-xs text-white bg-blue-600 hover:bg-blue-700 rounded-lg flex items-center gap-2 cursor-pointer font-semibold shadow-xs transition mb-1"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Sign in with Google / Switch</span>
                  </button>
                )}

                {onOpenWorkspaceModal && (
                  <button
                    type="button"
                    onClick={() => {
                      onOpenWorkspaceModal();
                      setUserMenuOpen(false);
                    }}
                    className="w-full text-left py-1.5 text-xs text-slate-300 hover:text-white flex items-center gap-2 cursor-pointer transition"
                  >
                    <Briefcase className="w-3.5 h-3.5 text-blue-400" />
                    <span>Workspace & Privacy Settings</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    onOpenNotifications();
                    setUserMenuOpen(false);
                  }}
                  className="w-full text-left py-1.5 text-xs text-slate-300 hover:text-white flex items-center gap-2 cursor-pointer transition"
                >
                  <Bell className="w-3.5 h-3.5 text-amber-400" />
                  <span>Notifications</span>
                </button>

                <button
                  type="button"
                  disabled={isCheckingUpdate}
                  onClick={handleCheckUpdates}
                  className="w-full text-left py-1.5 px-2 text-xs text-slate-300 hover:text-white flex items-center justify-between cursor-pointer transition rounded-lg hover:bg-slate-800/60"
                  title="Check Google Play for Offlo updates"
                >
                  <div className="flex items-center gap-2">
                    <Sparkles className={`w-3.5 h-3.5 text-indigo-400 ${isCheckingUpdate ? 'animate-spin' : ''}`} />
                    <span className="truncate">{updateStatus || 'Check for Updates'}</span>
                  </div>
                  <span
                    onClick={handleDevBadgeTap}
                    className="text-[10px] bg-indigo-950/70 text-indigo-300 px-1.5 py-0.5 rounded font-mono border border-indigo-500/30 shrink-0 select-none cursor-pointer"
                    title="Offlo Version (Tap 5x for Developer Mode)"
                  >
                    v{CURRENT_APP_VERSION.versionName}
                  </span>
                </button>

                <InstallAppButton variant="menu-item" />

                {/* 🛡️ AdMob Developer Safety Iron Shield Toggle (Strictly Developer Only) */}
                {canShowDeveloperShield && (
                  <div className="pt-2 pb-1 border-t border-white/10 mt-1">
                    <div className="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700/60 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <Shield className={`w-3.5 h-3.5 ${isDeveloperShieldActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                          <span className="text-[11px] font-bold text-white tracking-wide">Developer Ad Shield</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const next = !isDeveloperShieldActive;
                            adMobService.setDeveloperShield(next);
                            setIsDeveloperShieldActive(next);
                          }}
                          className={`w-9 h-5 rounded-full transition-colors relative cursor-pointer ${
                            isDeveloperShieldActive ? 'bg-emerald-500' : 'bg-slate-600'
                          }`}
                          title="Toggle Developer Safe Mode to protect AdMob account"
                        >
                          <div
                            className={`w-3.5 h-3.5 rounded-full bg-white transition-transform absolute top-0.5 ${
                              isDeveloperShieldActive ? 'left-5' : 'left-0.5'
                            }`}
                          />
                        </button>
                      </div>
                      <p className="text-[10px] text-slate-300 leading-tight">
                        {isDeveloperShieldActive
                          ? '🛡️ 100% Ban-Proof: All live ads blocked on this device while you use your app.'
                          : '⚠️ Live ads enabled. Turn ON to prevent self-impression AdMob bans.'}
                      </p>
                    </div>
                  </div>
                )}

                {onLogout && (
                  <button
                    type="button"
                    onClick={() => {
                      onLogout();
                      setUserMenuOpen(false);
                    }}
                    className="w-full text-left py-1.5 px-2.5 text-xs text-rose-300 hover:text-rose-100 hover:bg-rose-500/15 rounded-lg flex items-center gap-2 cursor-pointer font-medium border border-rose-500/20 transition mt-2"
                  >
                    <LogOut className="w-3.5 h-3.5 text-rose-400" />
                    <span>Log Out</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Slide-Down Drawer for Workspaces, Boards & Shortcuts */}
      {mobileMenuOpen && (
        <div
          style={{
            top: 'calc(3rem + max(0px, env(safe-area-inset-top)))',
            paddingBottom: 'calc(max(32px, env(safe-area-inset-bottom)) + 120px)',
          }}
          onWheel={(e) => e.stopPropagation()}
          onTouchMove={(e) => e.stopPropagation()}
          className="md:hidden fixed inset-x-0 bottom-0 z-[70] bg-[#FAF8F5] overflow-y-auto overscroll-contain custom-card-scroll p-4 text-stone-900 border-t border-stone-200 flex flex-col gap-5 shadow-2xl animate-in slide-in-from-top-2 duration-200"
        >
          {/* Workspaces Section */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-stone-500">
              <span>Workspaces</span>
              <button
                onClick={() => {
                  onOpenWorkspaceModal();
                  updateMobileMenu(false);
                }}
                className="text-stone-900 font-semibold hover:underline text-xs"
              >
                Settings
              </button>
            </div>
            <div className="space-y-1.5">
              {workspaces.map((ws) => {
                const isPersonal = ws.type === 'personal' || ws.id.startsWith('ws-personal');
                const isPublic = ws.visibility === 'public';
                const isActive = ws.id === currentWorkspace.id;
                return (
                  <button
                    key={ws.id}
                    onClick={() => {
                      onSelectWorkspace(ws);
                      updateMobileMenu(false);
                    }}
                    className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-sm transition cursor-pointer ${
                      isActive
                        ? 'bg-amber-50/90 border-amber-300 text-stone-900 shadow-xs'
                        : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white shadow-xs shrink-0 ${
                          isPersonal
                            ? 'bg-gradient-to-tr from-purple-600 to-indigo-600'
                            : 'bg-gradient-to-tr from-amber-600 to-orange-500'
                        }`}
                      >
                        {isPersonal ? <Lock className="w-3.5 h-3.5" /> : ws.name.charAt(0)}
                      </div>
                      <div className="flex flex-col text-left min-w-0 flex-1">
                        <span className="truncate font-bold text-stone-900 leading-tight">
                          {ws.name}
                        </span>
                        <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                          <span
                            className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border leading-none ${
                              isPersonal
                                ? 'bg-purple-100 text-purple-700 border-purple-200'
                                : 'bg-blue-100 text-blue-700 border-blue-200'
                            }`}
                          >
                            {isPersonal ? '👤 Personal' : '🏢 Team'}
                          </span>
                          <span
                            className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border leading-none flex items-center gap-0.5 ${
                              isPublic
                                ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
                                : 'bg-indigo-100 text-indigo-700 border-indigo-200'
                            }`}
                          >
                            {isPublic ? (
                              <>
                                <Globe className="w-2.5 h-2.5 text-emerald-600" />
                                <span>Public</span>
                              </>
                            ) : (
                              <>
                                <Lock className="w-2.5 h-2.5 text-indigo-600" />
                                <span>Private</span>
                              </>
                            )}
                          </span>
                        </div>
                      </div>
                    </div>
                    {isActive && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-200 text-amber-950 border border-amber-300 shrink-0 ml-1">
                        Active
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Boards in Current Workspace */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-stone-500">
              <span>Boards ({boards.length})</span>
              <button
                onClick={() => {
                  onCreateNewCardOrBoard('board');
                  updateMobileMenu(false);
                }}
                className="text-stone-900 font-semibold hover:underline text-xs flex items-center gap-1"
              >
                <Plus className="w-3 h-3" />
                <span>New Board</span>
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {boards.map((b) => (
                <button
                  key={b.id}
                  onClick={() => {
                    onSelectBoard(b);
                    updateMobileMenu(false);
                  }}
                  className={`p-2.5 rounded-xl text-left border flex flex-col justify-between h-20 transition cursor-pointer relative overflow-hidden shadow-xs ${
                    b.id === currentBoard?.id
                      ? 'border-stone-900 ring-2 ring-stone-900 shadow-md'
                      : 'border-stone-200 hover:border-stone-400'
                  }`}
                  style={{ background: b.background }}
                >
                  <div className="absolute inset-0 bg-black/40 pointer-events-none" />
                  <span className="relative z-10 text-xs font-bold text-white drop-shadow truncate">
                    {b.title}
                  </span>
                  {b.id === currentBoard?.id && (
                    <span className="relative z-10 text-[10px] bg-stone-900 text-white px-2 py-0.5 rounded-full font-bold self-start">
                      Active
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Wall of Love (Community Reviews & Stories) */}
          {onOpenWallOfLove && (
            <div className="space-y-2 pt-2 border-t border-stone-200">
              <button
                onClick={() => {
                  onOpenWallOfLove();
                  updateMobileMenu(false);
                }}
                className="w-full p-2.5 bg-gradient-to-br from-yellow-50 to-amber-50 hover:bg-yellow-100 rounded-xl border border-yellow-200 shadow-xs flex items-center gap-2.5 text-xs font-bold text-yellow-950 cursor-pointer transition"
              >
                <Star className="w-4 h-4 text-yellow-600 fill-yellow-500 shrink-0" />
                <div className="text-left">
                  <p className="leading-tight">Wall of Love ⭐</p>
                  <p className="text-[10px] font-normal text-yellow-700">Reviews & Community Shoutouts</p>
                </div>
              </button>
            </div>
          )}

          {/* Quick Actions & Navigation */}
          <div className="space-y-2 pt-2 border-t border-stone-200">
            <p className="text-xs font-bold uppercase tracking-wider text-stone-500">Quick Actions</p>
            <div className="grid grid-cols-2 gap-2">
              {onOpenLanguageModal && (
                <button
                  id="btn-drawer-language"
                  onClick={() => {
                    onOpenLanguageModal();
                    updateMobileMenu(false);
                  }}
                  className="p-3 bg-white hover:bg-stone-100 rounded-xl border border-stone-200 shadow-xs flex items-center justify-between text-xs font-semibold text-stone-800 cursor-pointer transition col-span-2"
                >
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-emerald-600" />
                    <span className="font-bold text-stone-900">{t('nav_language')}</span>
                    <span className="text-stone-500 font-normal">({currentLanguage.nativeName})</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-stone-100 px-2 py-0.5 rounded-lg border border-stone-200 text-xs font-bold">
                    <span>{currentLanguage.flag}</span>
                    <span className="uppercase">{currentLanguage.code}</span>
                  </div>
                </button>
              )}

              <button
                onClick={() => {
                  onCreateNewCardOrBoard('card');
                  updateMobileMenu(false);
                }}
                className="p-3 bg-white hover:bg-stone-100 rounded-xl border border-stone-200 shadow-xs flex items-center gap-2 text-xs font-semibold text-stone-800 cursor-pointer transition"
              >
                <Plus className="w-4 h-4 text-blue-600" />
                <span>Create Card</span>
              </button>

              {isAdmin && (
                <button
                  onClick={() => {
                    onOpenAutomations();
                    updateMobileMenu(false);
                  }}
                  className="p-3 bg-white hover:bg-stone-100 rounded-xl border border-stone-200 shadow-xs flex items-center gap-2 text-xs font-semibold text-stone-800 cursor-pointer transition"
                >
                  <Zap className="w-4 h-4 text-amber-600" />
                  <span>Automations (Admin)</span>
                </button>
              )}

              <button
                onClick={() => {
                  onOpenNotifications();
                  updateMobileMenu(false);
                }}
                className="p-3 bg-white hover:bg-stone-100 rounded-xl border border-stone-200 shadow-xs flex items-center gap-2 text-xs font-semibold text-stone-800 cursor-pointer transition"
              >
                <Bell className="w-4 h-4 text-amber-600" />
                <span>Notifications ({unreadCount})</span>
              </button>

              <button
                onClick={() => {
                  onGoToHome?.();
                  updateMobileMenu(false);
                }}
                className="p-3 bg-white hover:bg-stone-100 rounded-xl border border-stone-200 shadow-xs flex items-center gap-2 text-xs font-semibold text-stone-800 cursor-pointer transition"
              >
                <Layers className="w-4 h-4 text-purple-600" />
                <span>All Boards Home</span>
              </button>

              <button
                onClick={() => {
                  onOpenLeadHunter?.();
                  updateMobileMenu(false);
                }}
                className="p-3 bg-orange-50 hover:bg-orange-100 rounded-xl border border-orange-200 shadow-xs flex items-center gap-2 text-xs font-semibold text-orange-950 cursor-pointer transition"
              >
                <Target className="w-4 h-4 text-orange-600" />
                <span>Auto Client Hunter</span>
              </button>

              <button
                onClick={() => {
                  onOpenDemoStudio?.();
                  updateMobileMenu(false);
                }}
                className="p-3 bg-sky-50 hover:bg-sky-100 rounded-xl border border-sky-200 shadow-xs flex items-center gap-2 text-xs font-semibold text-sky-950 cursor-pointer transition"
              >
                <Globe className="w-4 h-4 text-sky-600" />
                <span>Demo Studio</span>
              </button>

              <button
                onClick={() => {
                  onOpenDocGenerator?.();
                  updateMobileMenu(false);
                }}
                className="col-span-2 p-3 bg-indigo-50 hover:bg-indigo-100 rounded-xl border border-indigo-200 shadow-xs flex items-center gap-2 text-xs font-semibold text-indigo-950 cursor-pointer transition"
              >
                <FileText className="w-4 h-4 text-indigo-600" />
                <span>SRS & PRD Document Generator</span>
              </button>

              <button
                onClick={() => {
                  onOpenAutopilot?.();
                  updateMobileMenu(false);
                }}
                className="col-span-2 p-3 bg-emerald-50 hover:bg-emerald-100 rounded-xl border border-emerald-200 shadow-xs flex items-center justify-between text-xs font-semibold text-emerald-950 cursor-pointer transition"
              >
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Autonomous Pilot Mode (Safe B)</span>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-[10px] text-emerald-900 font-bold border border-emerald-300">
                  Armed
                </span>
              </button>
            </div>
          </div>

          {/* Active User Account & Logout */}
          <div className="space-y-3 pt-3 border-t border-stone-200">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-white border border-stone-200 shadow-xs">
              <span
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs text-white font-bold shrink-0 shadow-xs"
                style={{ backgroundColor: currentUser.color }}
              >
                {currentUser.initials}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-stone-900 truncate">{currentUser.name}</p>
                <p className="text-[10px] text-stone-500 truncate">{currentUser.email}</p>
              </div>
              <span
                onClick={handleDevBadgeTap}
                className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-stone-100 text-stone-800 border border-stone-200 select-none cursor-pointer"
                title="Offlo Role (Tap 5x for Developer Mode)"
              >
                {currentUser.role}
              </span>
            </div>

            <div className="pt-1 space-y-2">
              {onOpenAuthModal && (
                <button
                  type="button"
                  onClick={() => {
                    onOpenAuthModal();
                    updateMobileMenu(false);
                  }}
                  className="w-full py-2.5 px-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-xs transition cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign in with Google / Switch User</span>
                </button>
              )}
              <InstallAppButton variant="menu-item" />

              {/* 🛡️ AdMob Developer Safety Iron Shield Toggle (Strictly Developer Only) */}
              {canShowDeveloperShield && (
                <div className="p-3 rounded-xl bg-stone-100 border border-stone-200/80 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <Shield className={`w-3.5 h-3.5 ${isDeveloperShieldActive ? 'text-emerald-600' : 'text-stone-500'}`} />
                      <span className="text-xs font-bold text-stone-800 tracking-wide">Developer Ad Shield</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const next = !isDeveloperShieldActive;
                        adMobService.setDeveloperShield(next);
                        setIsDeveloperShieldActive(next);
                      }}
                      className={`w-9 h-5 rounded-full transition-colors relative cursor-pointer ${
                        isDeveloperShieldActive ? 'bg-emerald-500' : 'bg-stone-300'
                      }`}
                      title="Toggle Developer Safe Mode to protect AdMob account"
                    >
                      <div
                        className={`w-3.5 h-3.5 rounded-full bg-white transition-transform absolute top-0.5 ${
                          isDeveloperShieldActive ? 'left-5' : 'left-0.5'
                        }`}
                      />
                    </button>
                  </div>
                  <p className="text-[10px] text-stone-600 leading-tight">
                    {isDeveloperShieldActive
                      ? '🛡️ 100% Ban-Proof: All live ads blocked on this phone.'
                      : '⚠️ Live ads enabled. Turn ON to prevent AdMob self-impression ban.'}
                  </p>
                </div>
              )}
            </div>

            {onLogout && (
              <button
                type="button"
                onClick={() => {
                  onLogout();
                  updateMobileMenu(false);
                }}
                className="w-full p-3 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-800 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition shadow-xs mt-2"
              >
                <LogOut className="w-4 h-4 text-rose-600" />
                <span>Log Out from Offlo</span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export const Navbar = React.memo(NavbarComponent);
