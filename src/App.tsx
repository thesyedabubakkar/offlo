import React, { useState, useEffect, useMemo, useRef } from 'react';
import { App as CapApp } from '@capacitor/app';
import { triggerSafeConfetti } from './utils/safeConfetti';
import {
  INITIAL_WORKSPACES,
  INITIAL_BOARDS,
  INITIAL_CARDS,
  INITIAL_MEMBERS,
  INITIAL_LABELS,
  INITIAL_NOTIFICATIONS,
  INITIAL_AUTOMATION_SETTINGS,
} from './data/initialData';
import {
  Workspace,
  Board,
  Card,
  Member,
  Label,
  EmailNotification,
  AutomationSettings,
  ActiveView,
  ScreenMode,
  Role,
  LayoutOrientation,
} from './types';
import { apiService, RealtimeEvent } from './services/apiService';
import { generateAutomatedEmail } from './utils/emailService';
import { Navbar } from './components/Navbar';
import { BoardHeader } from './components/BoardHeader';
import { KanbanBoard } from './components/KanbanBoard';
import { OffloHome } from './components/OffloHome';
import { CardDetailModal } from './components/CardDetailModal';
import { AutomatedEmailModal } from './components/AutomatedEmailModal';
import { NotificationCenterModal } from './components/NotificationCenterModal';
import { CustomLabelsModal } from './components/CustomLabelsModal';
import { ShareModal } from './components/ShareModal';
import { BoardSwitcherModal } from './components/BoardSwitcherModal';
import { WorkspaceModal } from './components/WorkspaceModal';
import { BottomDock } from './components/BottomDock';
import { PlannerView } from './components/PlannerView';
import { MultiViewWorkspace } from './components/MultiViewWorkspace';
import { AuthModal } from './components/AuthModal';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { UpdatePromptModal } from './components/UpdatePromptModal';
import { InAppUpdateBanner } from './components/InAppUpdateBanner';
import { LanguageSelectorModal } from './components/LanguageSelectorModal';
import { SplashScreen } from '@capacitor/splash-screen';
import {
  findActiveAlarms,
  acknowledgeAlarm,
  snoozeAlarm,
  ActiveAlarmItem,
  requestAlarmNotificationPermission,
  initNotificationChannel,
  setupNotificationTapListener,
  syncAllCardNativeNotifications,
  scheduleCardNotification,
  cancelCardNotification,
  showSystemNotification,
  playAlarmChime,
  triggerDeviceVibrate,
} from './utils/deadlineAlarmService';
import { updateService, UpdateCheckResult, FlexibleUpdateInstallStatus } from './services/updateService';
import type { CorporateLead } from './components/corporate/LeadHunterModal';
import { exportBoardToJson, exportBoardToCsv, exportBoardToPdf, exportBoardToMarkdown, importBoardFromJson } from './utils/boardExportImport';
import { ButlerRule } from './types';
import { dailyTaskAutomationService } from './services/dailyTaskAutomationService';
import { TemplateAutomation } from './data/templates';
import { Mail, CheckCircle2, X } from 'lucide-react';
import confetti from 'canvas-confetti';
import { WallOfLoveModal } from './components/community/WallOfLoveModal';

// Lazy load heavy corporate & utility modals for production performance
const DocumentGeneratorModal = React.lazy(() =>
  import('./components/corporate/DocumentGeneratorModal').then((m) => ({
    default: m.DocumentGeneratorModal,
  }))
);
const DemoStudioModal = React.lazy(() =>
  import('./components/corporate/DemoStudioModal').then((m) => ({
    default: m.DemoStudioModal,
  }))
);
const LeadHunterModal = React.lazy(() =>
  import('./components/corporate/LeadHunterModal').then((m) => ({
    default: m.LeadHunterModal,
  }))
);
const ColdPitchModal = React.lazy(() =>
  import('./components/corporate/ColdPitchModal').then((m) => ({
    default: m.ColdPitchModal,
  }))
);
const AutopilotControlModal = React.lazy(() =>
  import('./components/corporate/AutopilotControlModal').then((m) => ({
    default: m.AutopilotControlModal,
  }))
);
import { AdMobBanner } from './components/AdMobBanner';
import { AdMobInterstitialModal } from './components/AdMobInterstitialModal';
import { AdMobRewardedModal } from './components/AdMobRewardedModal';
import { AdUnlockModal } from './components/AdUnlockModal';
import { InAppReviewModal } from './components/InAppReviewModal';
import { adMobService } from './services/admob';
import { adGateService } from './services/adGateService';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Capacitor } from '@capacitor/core';
const ButlerAutomationModal = React.lazy(() =>
  import('./components/ButlerAutomationModal').then((m) => ({
    default: m.ButlerAutomationModal,
  }))
);

const STORAGE_KEYS = {
  WORKSPACES: 'offlo_workspaces_v1',
  BOARDS: 'offlo_boards_v1',
  CARDS: 'offlo_cards_v1',
  MEMBERS: 'offlo_members_v1',
  NOTIFICATIONS: 'offlo_notifications_v1',
  SETTINGS: 'offlo_settings_v1',
  ACTIVE_VIEW: 'offlo_active_view_v1',
  SELECTED_VIEWS: 'offlo_selected_views_v1',
  LAYOUT_ORIENTATION: 'offlo_layout_orientation',
  SPLIT_RATIO: 'offlo_split_ratio',
  BUTLER_RULES: 'offlo_butler_rules_v1',
};

// Safe storage helper that reads new offlo keys with fallback to previous keys
const getStoredData = (key: string, legacyKey?: string) => {
  try {
    return localStorage.getItem(key) || (legacyKey ? localStorage.getItem(legacyKey) : null);
  } catch (e) {
    return null;
  }
};

export const DEFAULT_LOCAL_USER: Member = {
  id: 'user-local',
  name: 'Local User',
  email: 'local@offlo.app',
  initials: 'LU',
  role: 'Admin',
  color: '#0065ff',
};

export default function App() {
  // Real-time network connectivity state (for seamless zero-network offline resilience)
  const [isOnline, setIsOnline] = useState<boolean>(() => {
    return typeof navigator !== 'undefined' ? navigator.onLine : true;
  });

  // Saved session and authentication checking
  const [currentUser, setCurrentUser] = useState<Member | null>(() => {
    const savedSession = getStoredData('offlo_auth_session') || getStoredData('offlo_current_user');
    if (savedSession) {
      try {
        const u = JSON.parse(savedSession);
        if (u && (u.id || u.email)) return u;
      } catch {}
    }
    return null;
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    const savedSession = getStoredData('offlo_auth_session') || getStoredData('offlo_current_user');
    if (savedSession) {
      try {
        const u = JSON.parse(savedSession);
        if (u && (u.id || u.email)) return true;
      } catch {}
    }
    return false;
  });

  // Workspaces state (initialized with stored or pre-cached initial workspaces)
  const [workspaces, setWorkspaces] = useState<Workspace[]>(() => {
    const saved = getStoredData(STORAGE_KEYS.WORKSPACES);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch {}
    }
    return INITIAL_WORKSPACES;
  });

  const [currentWorkspaceId, setCurrentWorkspaceId] = useState<string>(() => {
    return workspaces[0]?.id || INITIAL_WORKSPACES[0]?.id || 'ws-techorbit';
  });

  // Boards state (initialized with stored or pre-cached initial boards)
  const [boards, setBoards] = useState<Board[]>(() => {
    const saved = getStoredData(STORAGE_KEYS.BOARDS);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch {}
    }
    return INITIAL_BOARDS;
  });

  const [currentBoardId, setCurrentBoardId] = useState<string>(() => {
    return boards[0]?.id || INITIAL_BOARDS[0]?.id || 'board-techorbit';
  });

  // Cards state (initialized with stored or pre-cached initial cards)
  const [cards, setCards] = useState<Record<string, Card>>(() => {
    const saved = getStoredData(STORAGE_KEYS.CARDS);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object' && Object.keys(parsed).length > 0) return parsed;
      } catch {}
    }
    return INITIAL_CARDS;
  });

  // Members state (initialized with stored or pre-cached initial members)
  const [members, setMembers] = useState<Member[]>(() => {
    const saved = getStoredData(STORAGE_KEYS.MEMBERS);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch {}
    }
    return INITIAL_MEMBERS;
  });

  // Workspace / Board Invite Deep Link processing state
  const [pendingInvite, setPendingInvite] = useState<{
    joinType?: 'board' | 'workspace';
    boardId?: string;
    workspaceId?: string;
    role: Role;
    token?: string;
  } | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const params = new URLSearchParams(window.location.search);
      const joinParam = params.get('join');
      const bid = params.get('bid') || params.get('boardId');
      const wsId = params.get('ws') || params.get('workspaceId');
      const role = ((params.get('role') as Role) || 'Member');
      const token = params.get('token') || undefined;

      if (joinParam === 'workspace' && wsId) {
        const invite = {
          joinType: 'workspace' as const,
          workspaceId: wsId,
          role,
          token,
        };
        sessionStorage.setItem('offlo_pending_invite', JSON.stringify(invite));
        return invite;
      }

      if (bid) {
        const invite = {
          joinType: 'board' as const,
          boardId: bid,
          workspaceId: wsId || undefined,
          role,
          token,
        };
        sessionStorage.setItem('offlo_pending_invite', JSON.stringify(invite));
        return invite;
      }
      const saved = sessionStorage.getItem('offlo_pending_invite');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {}
    return null;
  });

  // Automated Email Notifications state
  const [notifications, setNotifications] = useState<EmailNotification[]>(() => {
    const saved = getStoredData(STORAGE_KEYS.NOTIFICATIONS, 'trello_notifications_v1');
    return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
  });

  const [automationSettings, setAutomationSettings] = useState<AutomationSettings>(() => {
    const saved = getStoredData(STORAGE_KEYS.SETTINGS, 'trello_settings_v1');
    return saved ? JSON.parse(saved) : INITIAL_AUTOMATION_SETTINGS;
  });

  // View state: 'board' | 'planner' | 'inbox'
  const [activeView, setActiveView] = useState<ActiveView>(() => {
    const saved = getStoredData(STORAGE_KEYS.ACTIVE_VIEW, 'trello_active_view_v1');
    return (saved as ActiveView) || 'board';
  });

  // Multi-view selection: support any combination (planner and board, planner and inbox, board, planner, inbox and board)
  const [selectedViews, setSelectedViews] = useState<ActiveView[]>(() => {
    const saved = getStoredData(STORAGE_KEYS.SELECTED_VIEWS, 'trello_selected_views_v1');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {
        // ignore fallback
      }
    }
    return ['board'];
  });

  // Customizable layout orientation: 'side-by-side' (columns) | 'stacked' (rows)
  const [layoutOrientation, setLayoutOrientation] = useState<LayoutOrientation>(() => {
    const saved = getStoredData(STORAGE_KEYS.LAYOUT_ORIENTATION, 'trello_layout_orientation');
    return (saved as LayoutOrientation) || 'side-by-side';
  });

  // Split ratio for 2 panels: percentage (20 to 80, default 50)
  const [splitRatio, setSplitRatio] = useState<number>(() => {
    const saved = getStoredData(STORAGE_KEYS.SPLIT_RATIO, 'trello_split_ratio');
    return saved ? Number(saved) : 50;
  });

  // Screen mode: 'home' (Main Entrance) | 'board' (Kanban Board)
  const [screenMode, setScreenMode] = useState<ScreenMode>('home');

  // Corporate B2B Suite Modals State
  const [showDocModal, setShowDocModal] = useState(false);
  const [docCardId, setDocCardId] = useState<string | undefined>(undefined);
  const [showDemoModal, setShowDemoModal] = useState(false);
  const [demoCardId, setDemoCardId] = useState<string | undefined>(undefined);
  const [demoLead, setDemoLead] = useState<CorporateLead | undefined>(undefined);
  const [showLeadHunterModal, setShowLeadHunterModal] = useState(false);
  const [showColdPitchModal, setShowColdPitchModal] = useState(false);
  const [showAutopilotModal, setShowAutopilotModal] = useState(false);
  const [pitchData, setPitchData] = useState<{
    toEmail: string;
    toName: string;
    subject: string;
    bodyHtml: string;
  }>({
    toEmail: '',
    toName: '',
    subject: '',
    bodyHtml: '',
  });

  const handleOpenDocModal = (cardId?: string) => {
    setDocCardId(cardId);
    setShowDocModal(true);
  };

  const handleOpenDemoModal = (cardId?: string, lead?: CorporateLead) => {
    setDemoCardId(cardId);
    setDemoLead(lead);
    setShowDemoModal(true);
  };

  const handleOpenLeadHunter = () => {
    setShowLeadHunterModal(true);
  };

  const handleOpenAutopilot = () => {
    setShowAutopilotModal(true);
  };

  const handleOpenAutomations = () => {
    // Open automations modal directly so all active users can inspect and configure rules
    setIsEmailModalOpen(true);
  };

  const handleLeadConvertedToCard = async (newCardId: string, listId: string) => {
    const liveState = await apiService.fetchFullState(currentUser?.id, currentUser?.email);
    if (liveState?.cards) {
      setCards(liveState.cards);
    }
    if (liveState?.boards) {
      setBoards(liveState.boards);
    }
    setSyncNotification('✓ Qualified Lead converted to Kanban Card!');
    setTimeout(() => setSyncNotification(null), 4000);
    triggerSafeConfetti({ particleCount: 50, spread: 65, origin: { y: 0.6 } });
  };

  const handleSendPitch = (data: { toEmail: string; toName: string; subject: string; bodyHtml: string }) => {
    setPitchData(data);
    setShowColdPitchModal(true);
  };

  // Initialize Native Android Status Bar, Splash Screen dismissal & Real-Time Google AdMob SDK on startup
  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      StatusBar.setOverlaysWebView({ overlay: false }).catch(() => {});
      StatusBar.setBackgroundColor({ color: '#090d16' }).catch(() => {});
      StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
      // Smoothly dismiss the native splash screen as soon as React is ready
      SplashScreen.hide({ fadeOutDuration: 300 }).catch(() => {});
    }
    adMobService.initialize();
  }, []);

  // Persist view state & layout options
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_VIEW, activeView);
  }, [activeView]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SELECTED_VIEWS, JSON.stringify(selectedViews));
  }, [selectedViews]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LAYOUT_ORIENTATION, layoutOrientation);
  }, [layoutOrientation]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SPLIT_RATIO, String(splitRatio));
  }, [splitRatio]);

  // Network connection change watcher for instant zero-lag offline status & reconnection sync
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setSyncNotification('Back online. Syncing...');
      handleForceRefresh();
    };
    const handleOffline = () => {
      setIsOnline(false);
      setRealtimeStatus('offline');
      setSyncNotification('Offline mode. Changes saved locally.');
      setTimeout(() => setSyncNotification(null), 4000);
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Handle invitation link arrival: auto-enroll and navigate to invited workspace/board upon authentication
  useEffect(() => {
    if (!isAuthenticated || !pendingInvite || !currentUser?.id) return;

    // Case A: Workspace Invitation Join Link
    if (pendingInvite.joinType === 'workspace' || (!pendingInvite.boardId && pendingInvite.workspaceId)) {
      const targetWsId = pendingInvite.workspaceId!;
      apiService.joinWorkspace(targetWsId, pendingInvite.token || '', currentUser.id, pendingInvite.role)
        .then((res) => {
          if (res.success) {
            handleForceRefresh();
            setCurrentWorkspaceId(targetWsId);
            setSyncNotification(`Joined workspace ${res.workspaceName || ''}!`);
            setTimeout(() => setSyncNotification(null), 4000);
            confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
          } else {
            console.warn('[Offlo] Join workspace:', res.error);
          }
        })
        .catch(console.error);

      if (typeof window !== 'undefined' && window.location.search) {
        const cleanUrl = window.location.origin + window.location.pathname;
        window.history.replaceState({}, document.title, cleanUrl);
      }
      try {
        sessionStorage.removeItem('offlo_pending_invite');
      } catch {}
      setPendingInvite(null);
      return;
    }

    // Case B: Board Invitation Join Link
    if (pendingInvite.boardId) {
      const targetBoardId = pendingInvite.boardId;
      const targetWsId = pendingInvite.workspaceId;
      apiService
        .joinBoard(targetBoardId, targetWsId, pendingInvite.token, currentUser.id, pendingInvite.role)
        .then((res) => {
          if (res.success) {
            handleForceRefresh();
            if (res.workspaceId) {
              setCurrentWorkspaceId(res.workspaceId);
            }
            setCurrentBoardId(targetBoardId);
            setScreenMode('board');
            setActiveView('board');
            setSyncNotification(`Joined board ${res.boardTitle || ''}!`);
            setTimeout(() => setSyncNotification(null), 4000);
            confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
          } else {
            console.warn('[Offlo] Join board error:', res.error);
          }
        })
        .catch(console.error);

      // Clean URL params seamlessly without page refresh
      if (typeof window !== 'undefined' && window.location.search) {
        const cleanUrl = window.location.origin + window.location.pathname;
        window.history.replaceState({}, document.title, cleanUrl);
      }
      try {
        sessionStorage.removeItem('offlo_pending_invite');
      } catch {}
      setPendingInvite(null);
      return;
    }
  }, [isAuthenticated, pendingInvite, currentUser?.id]);

  // Background Autopilot Heartbeat Worker (Safe Mode B)
  // Automatically triggers autonomous prospecting & outbox drip every 60s while platform is active
  useEffect(() => {
    // Initial pulse on app startup
    apiService.runAutopilotCycle().catch(() => {});

    const pilotInterval = setInterval(() => {
      apiService.runAutopilotCycle()
        .then((res) => {
          if (res && res.status === 'completed' && Array.isArray(res.actions) && res.actions.length > 0) {
            const hasNewLead = res.actions.some((a: string) => a.includes('AUTOPILOT_PIPELINE') || a.includes('DISCOVERED'));
            const hasDispatched = res.actions.some((a: string) => a.includes('DISPATCHED_ITEM'));
            if (hasNewLead) {
              setSyncNotification('✦ Autopilot discovered & staged a new corporate prospect!');
              setTimeout(() => setSyncNotification(null), 4000);
            } else if (hasDispatched) {
              setSyncNotification('🚀 Autopilot delivered queued concept pitch via SMTP!');
              setTimeout(() => setSyncNotification(null), 4000);
            }
          }
        })
        .catch(() => {});
    }, 60000);

    return () => clearInterval(pilotInterval);
  }, []);

  const handleToggleView = (view: ActiveView) => {
    setSelectedViews((prev) => {
      if (prev.includes(view)) {
        if (prev.length <= 1) return prev; // keep at least 1 view open
        const updated = prev.filter((v) => v !== view);
        setActiveView(updated[0]);
        return updated;
      } else {
        // Maintain clean, logical visual ordering: inbox, planner, board, engineering
        const viewOrder: ActiveView[] = ['inbox', 'planner', 'board', 'engineering'];
        const updated = viewOrder.filter((v) => prev.includes(v) || v === view);
        setActiveView(view);
        return updated;
      }
    });
  };

  const handleSoloView = (view: ActiveView) => {
    setSelectedViews([view]);
    setActiveView(view);
  };

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilterLabelId, setActiveFilterLabelId] = useState<string | null>(null);
  const [activeFilterMemberId, setActiveFilterMemberId] = useState<string | null>(null);

  // Modals state
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);
  const [selectedCardTab, setSelectedCardTab] = useState<'overview' | 'engineering'>('overview');

  const handleOpenCard = React.useCallback((card: Card, tab: 'overview' | 'engineering' = 'overview') => {
    setSelectedCard(card);
    setSelectedCardTab(tab);
  }, []);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isNotificationCenterOpen, setIsNotificationCenterOpen] = useState(false);
  const [isLabelsModalOpen, setIsLabelsModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isBoardSwitcherOpen, setIsBoardSwitcherOpen] = useState(false);
  const [isWorkspaceModalOpen, setIsWorkspaceModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isAdMobInterstitialOpen, setIsAdMobInterstitialOpen] = useState(false);
  const [isAdMobRewardedOpen, setIsAdMobRewardedOpen] = useState(false);
  const [isExportAdUnlockOpen, setIsExportAdUnlockOpen] = useState(false);
  const pendingExportActionRef = useRef<(() => void) | null>(null);
  const [milestoneToast, setMilestoneToast] = useState<{ isOpen: boolean; count: number } | null>(null);
  const [isLanguageModalOpen, setIsLanguageModalOpen] = useState(false);
  const [isButlerModalOpen, setIsButlerModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [isWallOfLoveOpen, setIsWallOfLoveOpen] = useState(false);
  const [completedTasksCount, setCompletedTasksCount] = useState(() => {
    try {
      return parseInt(localStorage.getItem('offlo_completed_tasks_count') || '0', 10);
    } catch {
      return 0;
    }
  });

  // Offlo Butler Rules State (Trello Butler Rules)
  const [butlerRules, setButlerRules] = useState<ButlerRule[]>(() => {
    const saved = getStoredData(STORAGE_KEYS.BUTLER_RULES);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return [
      {
        id: 'rule-checklist-done',
        title: 'Checklist 100% -> Auto Move to Done',
        description: 'When all items on a card\'s checklist are completed, automatically move the card to the "Done" list.',
        trigger: 'checklist_completed',
        action: 'move_to_done',
        enabled: true,
        executionsCount: 3,
      },
      {
        id: 'rule-done-due-complete',
        title: 'Move to Done -> Mark Due Date Complete',
        description: 'When a card is moved into the "Done" list, automatically mark its due date as complete.',
        trigger: 'moved_to_done',
        action: 'mark_due_complete',
        enabled: true,
        executionsCount: 5,
      },
      {
        id: 'rule-new-card-priority',
        title: 'New Card -> Default Priority',
        description: 'When a card is created in Backlog or To Do, initialize custom priority to Normal.',
        trigger: 'card_created',
        action: 'mark_due_complete',
        enabled: true,
        executionsCount: 2,
      },
    ];
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.BUTLER_RULES, JSON.stringify(butlerRules));
    } catch (e) {}
  }, [butlerRules]);

  const handleToggleButlerRule = (ruleId: string) => {
    setButlerRules((prev) =>
      prev.map((r) => (r.id === ruleId ? { ...r, enabled: !r.enabled } : r))
    );
  };

  const handleTriggerTestButlerRule = (ruleId: string) => {
    setButlerRules((prev) =>
      prev.map((r) =>
        r.id === ruleId
          ? { ...r, executionsCount: r.executionsCount + 1, lastExecutedAt: new Date().toISOString() }
          : r
      )
    );
    confetti({ particleCount: 50, spread: 50, origin: { y: 0.7 } });
  };

  const [deleteConfirmState, setDeleteConfirmState] = useState<{
    isOpen: boolean;
    itemType: 'board' | 'workspace';
    itemId: string;
    itemTitle: string;
    affectedCountText?: string;
  }>({
    isOpen: false,
    itemType: 'board',
    itemId: '',
    itemTitle: '',
  });

  // Transient toast for automated email notification dispatch
  const [toastMessage, setToastMessage] = useState<{
    id: string;
    title: string;
    recipient: string;
  } | null>(null);

  // In-app update notification & flexible update downloaded state
  const [pendingUpdate, setPendingUpdate] = useState<UpdateCheckResult | null>(null);
  const [isUpdateDownloaded, setIsUpdateDownloaded] = useState(false);

  // Real native Google AdMob banner loaded state (for dynamic responsive bottom layout)
  const isNative = adMobService.isNative();
  const [isNativeBannerLoaded, setIsNativeBannerLoaded] = useState(() =>
    adMobService.getIsNativeBannerLoaded()
  );

  useEffect(() => {
    const unsubscribe = adMobService.onBannerStateChange((loaded) => {
      setIsNativeBannerLoaded(loaded);
    });
    return unsubscribe;
  }, []);

  // 🛡️ Automatic Developer Ad Shield sync with currentUser:
  // Strict: Only the developer account (thesyedabubakkar@gmail.com / user-sa) gets the shield.
  // All other users have it deactivated so live AdMob ads serve properly and earn revenue.
  useEffect(() => {
    adMobService.syncUserShield(currentUser);
  }, [currentUser]);

  // Check for app updates via official Google Play In-App Updates (Play Core) & setup download listener
  useEffect(() => {
    let unmountListener = () => {};

    updateService
      .setupFlexibleUpdateListener((state) => {
        if (state.installStatus === FlexibleUpdateInstallStatus.DOWNLOADED) {
          setIsUpdateDownloaded(true);
        }
      })
      .then((cleanup) => {
        unmountListener = cleanup;
      });

    const updateCheckTimer = setTimeout(() => {
      updateService
        .checkForUpdate()
        .then((res) => {
          if (res && res.hasUpdate) {
            if (res.isDownloadedReadyToInstall) {
              setIsUpdateDownloaded(true);
            } else {
              setPendingUpdate(res);
            }
          }
        })
        .catch(() => {});
    }, 2800);

    return () => {
      clearTimeout(updateCheckTimer);
      unmountListener();
    };
  }, []);

  // Graceful interstitial ad presentation helper (for natural view transitions)
  const triggerInterstitialAd = () => {
    if (currentWorkspace?.isPro) return;

    if (adMobService.isNative()) {
      adMobService
        .showInterstitial()
        .then((shown) => {
          if (shown) {
            adGateService.recordInterstitialShown();
          }
        })
        .catch(() => {
          setIsAdMobInterstitialOpen(true);
          adGateService.recordInterstitialShown();
        });
    } else {
      setIsAdMobInterstitialOpen(true);
      adGateService.recordInterstitialShown();
    }
  };

  // Natural break transition helper: returns to home and shows capped interstitial only if due
  const handleNavigateToHome = () => {
    if (screenMode === 'board' && !currentWorkspace?.isPro && adGateService.canShowNaturalBreakAd()) {
      triggerInterstitialAd();
    }
    setScreenMode('home');
  };

  // Auto-hide native bottom banner when any modal or card editor is active to prevent UI overlap
  const isAnyModalActive = Boolean(
    selectedCard ||
    isShareModalOpen ||
    isWorkspaceModalOpen ||
    isAuthModalOpen ||
    isAdMobInterstitialOpen ||
    isAdMobRewardedOpen ||
    isExportAdUnlockOpen ||
    deleteConfirmState.isOpen ||
    isWallOfLoveOpen ||
    isEmailModalOpen ||
    isButlerModalOpen ||
    isNotificationCenterOpen ||
    isLanguageModalOpen ||
    isReviewModalOpen ||
    isLabelsModalOpen ||
    isBoardSwitcherOpen
  );

  useEffect(() => {
    if (isAnyModalActive) {
      adMobService.suspendBannerForModal();
      return () => {
        adMobService.resumeBannerFromModal();
      };
    }
  }, [isAnyModalActive]);

  // Synchronized refs for zero-jitter performance across background workers and intervals
  const cardsRef = useRef(cards);
  cardsRef.current = cards;
  const boardsRef = useRef(boards);
  boardsRef.current = boards;
  const membersRef = useRef(members);
  membersRef.current = members;
  const automationSettingsRef = useRef(automationSettings);
  automationSettingsRef.current = automationSettings;
  const currentUserRef = useRef(currentUser);
  currentUserRef.current = currentUser;

  // Real-Time Native Android Notification & Alarm Engine (Zero intrusive modal popups)
  useEffect(() => {
    requestAlarmNotificationPermission();
    initNotificationChannel();
    setupNotificationTapListener();
    syncAllCardNativeNotifications(cardsRef.current, boardsRef.current);

    const checkAlarms = () => {
      try {
        const cardsList = Object.values(cardsRef.current || {}) as Card[];
        if (cardsList.length === 0) return;
        const found = findActiveAlarms(cardsList, boardsRef.current || []);
        if (found.length > 0) {
          found.forEach((item) => {
            // Dispatch real-time system notification directly to Android notification shade
            showSystemNotification(
              `⏰ Task Reminder: ${item.card.title}`,
              item.isOverdue ? 'This task is overdue!' : 'This task is due now.',
              item.card.id
            );
            playAlarmChime();
            triggerDeviceVibrate();
            acknowledgeAlarm(item.card.id, item.dueTimestamp);
          });
        }
      } catch (err) {
        console.warn('[DeadlineAlarm] checkAlarms caught error:', err);
      }
    };

    checkAlarms();
    const interval = setInterval(checkAlarms, 15000);
    return () => clearInterval(interval);
  }, []);

  // Sync scheduled native Android notifications whenever cards or boards change
  useEffect(() => {
    const timer = setTimeout(() => {
      syncAllCardNativeNotifications(cards, boards);
    }, 1200);
    return () => clearTimeout(timer);
  }, [cards, boards]);

  // Handle native notification tap to open the card directly
  useEffect(() => {
    const handleOpenFromNotification = (e: any) => {
      const cardId = e?.detail?.cardId;
      if (cardId && cardsRef.current[cardId]) {
        handleOpenCard(cardsRef.current[cardId]);
      }
    };
    window.addEventListener('offlo:open-card-from-notification', handleOpenFromNotification);
    return () => window.removeEventListener('offlo:open-card-from-notification', handleOpenFromNotification);
  }, [handleOpenCard]);

  // Performance tracking refs for zero-jitter optimistic card updating and SSE echo suppression
  const cardSaveDebounceTimers = useRef<Record<string, any>>({});
  const localCardMutations = useRef<Record<string, number>>({});

  // Realtime Live Connection & MySQL State
  const [realtimeStatus, setRealtimeStatus] = useState<
    'connected' | 'connecting' | 'fallback_poll' | 'disconnected' | 'offline'
  >(() => (typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'connecting'));
  const [syncNotification, setSyncNotification] = useState<string | null>(null);

  // Realtime Event Handler
  const handleRealtimeEvent = (event: RealtimeEvent) => {
    switch (event.eventType) {
      case 'card_updated':
        if (event.payload && event.payload.id) {
          const lastLocalTime = localCardMutations.current[event.payload.id] || 0;
          const isRecentLocalSave = Date.now() - lastLocalTime < 1800;
          setCards((prev) => {
            if (isRecentLocalSave && prev[event.payload.id]) {
              // Suppress overwriting active typing edits from local echo
              return prev;
            }
            return { ...prev, [event.payload.id]: event.payload };
          });
          if (selectedCard?.id === event.payload.id && !isRecentLocalSave) {
            setSelectedCard(event.payload);
          }
        }
        break;
      case 'card_deleted':
        if (event.entityId) {
          setCards((prev) => {
            const next = { ...prev };
            delete next[event.entityId];
            return next;
          });
          setBoards((prev) =>
            prev.map((b) => ({
              ...b,
              lists: b.lists.map((l) => ({
                ...l,
                cardIds: l.cardIds.filter((cid) => cid !== event.entityId),
              })),
            }))
          );
        }
        break;
      case 'lists_batch_updated':
        if (event.payload?.lists) {
          setBoards((prev) =>
            prev.map((b) => (b.id === event.entityId ? { ...b, lists: event.payload.lists } : b))
          );
        }
        break;
      case 'board_updated':
        if (event.payload && event.payload.id) {
          setBoards((prev) =>
            prev.map((b) => (b.id === event.payload.id ? { ...b, ...event.payload } : b))
          );
        }
        break;
      case 'user_registered':
        if (event.payload && event.payload.id) {
          setMembers((prev) => {
            if (prev.some((m) => m.id === event.payload.id)) return prev;
            return [...prev, event.payload];
          });
          setSyncNotification(`Live: ${event.payload.name} joined`);
          setTimeout(() => setSyncNotification(null), 3000);
        }
        break;
      case 'user_login':
        if (event.payload && event.payload.id) {
          setSyncNotification(`Live: ${event.payload.name} logged in`);
          setTimeout(() => setSyncNotification(null), 3000);
        }
        break;
      case 'notification_created':
        if (event.payload && event.payload.id) {
          const myEmail = (currentUser?.email || '').toLowerCase().trim();
          const targetEmail = (event.payload.toEmail || '').toLowerCase().trim();
          // Strictly isolate notifications to currentUser
          if (myEmail && targetEmail && myEmail !== targetEmail) {
            break;
          }
          setNotifications((prev) => [
            event.payload,
            ...prev.filter((n) => n.id !== event.payload.id),
          ]);
        }
        break;
      case 'settings_updated':
        if (event.payload) {
          setAutomationSettings(event.payload);
        }
        break;
      default:
        break;
    }
  };

  // Initial Database Hydration + SSE Realtime Subscription
  useEffect(() => {
    let isMounted = true;
    let unsubscribe: (() => void) | null = null;

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setRealtimeStatus('offline');
    }

    apiService.fetchFullState(currentUser?.id, currentUser?.email).then((state) => {
      if (!isMounted) return;
      if (!state) {
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
          setRealtimeStatus('offline');
        } else {
          setRealtimeStatus('disconnected');
        }
        return;
      }
      let userWorkspaces = state.workspaces || [];
      if (userWorkspaces.length === 0 && currentUser?.id) {
        const safeSuffix = currentUser.id.replace(/^user-/, '') || Date.now().toString();
        const personalWsId = `ws-personal-${safeSuffix}`;
        const newWs: Workspace = {
          id: personalWsId,
          name: `${(currentUser.name || 'My').split(' ')[0]}'s Workspace`,
          description: 'Private personal workspace - visible only to you.',
          type: 'personal',
          ownerId: currentUser.id,
          visibility: 'private',
          shareRole: 'Member',
          shareEnabled: false,
          boardIds: [],
          members: [currentUser],
        };
        userWorkspaces = [newWs];
        if (typeof navigator !== 'undefined' && navigator.onLine) {
          apiService.saveWorkspace(newWs);
        }
      }
      setWorkspaces(userWorkspaces);
      setBoards(state.boards || []);
      setCards(state.cards || {});
      setMembers(state.members || (currentUser ? [currentUser] : []));
      if (state.notifications) setNotifications(state.notifications);
      if (state.settings) setAutomationSettings(state.settings);

      setRealtimeStatus('connected');

      // Start Realtime Subscription (SSE + fast poll fallback)
      unsubscribe = apiService.subscribe(
        state.lastEventId || 0,
        (ev) => {
          if (isMounted) handleRealtimeEvent(ev);
        },
        (status) => {
          if (isMounted) setRealtimeStatus(status);
        }
      );
    });

    return () => {
      isMounted = false;
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, []);

  const handleForceRefresh = async () => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setRealtimeStatus('offline');
      setSyncNotification('Offline mode. Changes saved locally.');
      setTimeout(() => setSyncNotification(null), 3000);
      return;
    }
    setRealtimeStatus('connecting');
    const state = await apiService.fetchFullState(currentUser?.id, currentUser?.email);
    if (state) {
      if (state.workspaces) setWorkspaces(state.workspaces);
      if (state.boards) setBoards(state.boards);
      if (state.cards) setCards(state.cards);
      if (state.members) setMembers(state.members);
      if (state.notifications) setNotifications(state.notifications);
      if (state.settings) setAutomationSettings(state.settings);
      setRealtimeStatus('connected');
      setSyncNotification('Synced');
      setTimeout(() => setSyncNotification(null), 3000);
    } else {
      setRealtimeStatus(typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'disconnected');
    }
  };

  // Heartbeat to keep active online status in MySQL
  useEffect(() => {
    if (currentUser?.id && typeof navigator !== 'undefined' && navigator.onLine) {
      apiService.heartbeat(currentUser.id);
      const interval = setInterval(() => {
        if (typeof navigator !== 'undefined' && navigator.onLine) {
          apiService.heartbeat(currentUser.id);
        }
      }, 25000);
      return () => clearInterval(interval);
    }
  }, [currentUser?.id]);

  const handleLoginSuccess = async (user: Member) => {
    setCurrentUser(user);
    setIsAuthenticated(true);
    setMembers((prev) => {
      const exists = prev.some((m) => m.id === user.id);
      if (exists) {
        return prev.map((m) => (m.id === user.id ? user : m));
      }
      return [...prev, user];
    });
    try {
      localStorage.setItem('offlo_auth_session', JSON.stringify(user));
      localStorage.setItem('offlo_current_user', JSON.stringify(user));
      sessionStorage.setItem('offlo_auth_session', JSON.stringify(user));
    } catch {}
    setSyncNotification(`Welcome back, ${user.name} (${user.role})`);
    setTimeout(() => setSyncNotification(null), 3000);

    // Rehydrate state strictly for this user (loads their isolated personal workspace and notifications)
    const state = await apiService.fetchFullState(user.id, user.email);
    if (state) {
      let userWorkspaces = state.workspaces || [];
      if (userWorkspaces.length === 0) {
        const safeSuffix = user.id.replace(/^user-/, '') || Date.now().toString();
        const personalWsId = `ws-personal-${safeSuffix}`;
        const newWs: Workspace = {
          id: personalWsId,
          name: `${(user.name || 'My').split(' ')[0]}'s Workspace`,
          description: 'Private personal workspace - visible only to you.',
          type: 'personal',
          ownerId: user.id,
          visibility: 'private',
          shareRole: 'Member',
          shareEnabled: false,
          boardIds: [],
          members: [user],
        };
        userWorkspaces = [newWs];
        apiService.saveWorkspace(newWs);
      }
      setWorkspaces(userWorkspaces);
      setBoards(state.boards || []);
      setCards(state.cards || {});
      setMembers(state.members || [user]);
      if (state.notifications) setNotifications(state.notifications);
      if (userWorkspaces[0]) setCurrentWorkspaceId(userWorkspaces[0].id);
      if (state.boards && state.boards[0]) setCurrentBoardId(state.boards[0].id);
    }
  };

  const handleLogout = async () => {
    if (currentUser?.id) {
      apiService.logout(currentUser.id);
    }
    try {
      localStorage.removeItem('offlo_auth_session');
      localStorage.removeItem('offlo_current_user');
      localStorage.removeItem(STORAGE_KEYS.WORKSPACES);
      localStorage.removeItem(STORAGE_KEYS.BOARDS);
      localStorage.removeItem(STORAGE_KEYS.CARDS);
      localStorage.removeItem(STORAGE_KEYS.MEMBERS);
      sessionStorage.removeItem('offlo_auth_session');
    } catch {}
    setCurrentUser(null);
    setIsAuthenticated(false);
    setIsAuthModalOpen(false);
    // Purge in-memory state completely
    setWorkspaces([]);
    setBoards([]);
    setCards({});
    setMembers([]);
    setCurrentWorkspaceId('');
    setCurrentBoardId('');
    setSyncNotification('Logged out from workspace');
    setTimeout(() => setSyncNotification(null), 3000);
  };

  // Local persistence synchronization (debounced to eliminate UI thread lag on rapid edits)
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.WORKSPACES, JSON.stringify(workspaces));
  }, [workspaces]);

  useEffect(() => {
    const timer = setTimeout(() => {
      localStorage.setItem(STORAGE_KEYS.BOARDS, JSON.stringify(boards));
    }, 400);
    return () => clearTimeout(timer);
  }, [boards]);

  useEffect(() => {
    const timer = setTimeout(() => {
      localStorage.setItem(STORAGE_KEYS.CARDS, JSON.stringify(cards));
    }, 400);
    return () => clearTimeout(timer);
  }, [cards]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MEMBERS, JSON.stringify(members));
  }, [members]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(automationSettings));
  }, [automationSettings]);

  // Global Native Android Hardware & Gesture Back Button Handler
  useEffect(() => {
    let backHandle: { remove: () => Promise<void> } | null = null;
    try {
      CapApp.addListener('backButton', () => {
        // 1. Close active modals in order
        if (selectedCard) {
          setSelectedCard(null);
          return;
        }
        if (isNotificationCenterOpen) {
          setIsNotificationCenterOpen(false);
          return;
        }
        if (isWorkspaceModalOpen) {
          setIsWorkspaceModalOpen(false);
          return;
        }
        if (isShareModalOpen) {
          setIsShareModalOpen(false);
          return;
        }
        if (isBoardSwitcherOpen) {
          setIsBoardSwitcherOpen(false);
          return;
        }
        if (isLabelsModalOpen) {
          setIsLabelsModalOpen(false);
          return;
        }
        if (isEmailModalOpen) {
          setIsEmailModalOpen(false);
          return;
        }
        if (isButlerModalOpen) {
          setIsButlerModalOpen(false);
          return;
        }
        if (showDocModal) {
          setShowDocModal(false);
          return;
        }
        if (showDemoModal) {
          setShowDemoModal(false);
          return;
        }
        if (showLeadHunterModal) {
          setShowLeadHunterModal(false);
          return;
        }
        if (showAutopilotModal) {
          setShowAutopilotModal(false);
          return;
        }
        // 2. If inside a board, return to home
        if (screenMode === 'board') {
          setScreenMode('home');
          return;
        }
        // 3. Otherwise exit app gracefully
        CapApp.exitApp();
      }).then((handle) => {
        backHandle = handle;
      }).catch(() => {});
    } catch {
      // not in Capacitor
    }

    return () => {
      if (backHandle) {
        backHandle.remove();
      }
    };
  }, [
    selectedCard,
    isNotificationCenterOpen,
    isWorkspaceModalOpen,
    isShareModalOpen,
    isBoardSwitcherOpen,
    isLabelsModalOpen,
    isEmailModalOpen,
    isButlerModalOpen,
    showDocModal,
    showDemoModal,
    showLeadHunterModal,
    showAutopilotModal,
    screenMode,
  ]);

  // Deep-Link & Android App URL Open Listener
  useEffect(() => {
    let urlHandle: { remove: () => Promise<void> } | null = null;
    try {
      CapApp.addListener('appUrlOpen', (event) => {
        try {
          if (!event.url) return;
          let params: URLSearchParams;
          if (event.url.includes('?')) {
            params = new URLSearchParams(event.url.substring(event.url.indexOf('?')));
          } else {
            try {
              params = new URL(event.url).searchParams;
            } catch {
              params = new URLSearchParams();
            }
          }
          const joinParam = params.get('join');
          const bid = params.get('bid') || params.get('boardId');
          const wsId = params.get('ws') || params.get('workspaceId');
          const role = ((params.get('role') as Role) || 'Member');
          const token = params.get('token') || undefined;

          if (joinParam === 'workspace' && wsId) {
            setPendingInvite({
              joinType: 'workspace',
              workspaceId: wsId,
              role,
              token,
            });
          } else if (bid) {
            setPendingInvite({
              joinType: 'board',
              boardId: bid,
              workspaceId: wsId || undefined,
              role,
              token,
            });
          }
        } catch (e) {
          console.warn('[Offlo] Error parsing deep link:', e);
        }
      }).then((handle) => {
        urlHandle = handle;
      }).catch(() => {});
    } catch {}

    return () => {
      if (urlHandle) {
        urlHandle.remove();
      }
    };
  }, []);

  // Strictly isolated workspaces visible to currentUser (with complete offline/guest fallback)
  const visibleWorkspaces = useMemo(() => {
    if (!currentUser?.id) {
      // In offline / guest mode, show all local workspaces
      return workspaces.length > 0 ? workspaces : INITIAL_WORKSPACES;
    }
    const filtered = workspaces.filter((ws) => {
      const isPersonal = ws.type === 'personal' || ws.id.startsWith('ws-personal');
      const isMember = ws.members?.some(
        (m) =>
          m.id === currentUser.id ||
          (m.email && currentUser.email && m.email.toLowerCase() === currentUser.email.toLowerCase())
      );

      if (isPersonal) {
        if (ws.ownerId === currentUser.id) return true;
        if (
          ws.id === `ws-personal-${currentUser.id.replace('user-', '')}` ||
          (currentUser.id === 'user-sa' && ws.id === 'ws-personal')
        ) return true;
        // If collaborator has been explicitly enrolled into this workspace, allow access
        return !!isMember;
      }

      // Team / Shared Workspaces (including ws-techorbit and custom):
      // Visible ONLY to owner or explicitly enrolled member
      const isOwner = ws.ownerId === currentUser.id || (currentUser.id === 'user-sa' && ws.id === 'ws-techorbit');
      return !!(isOwner || isMember);
    });
    return filtered.length > 0 ? filtered : (workspaces.length > 0 ? workspaces : INITIAL_WORKSPACES);
  }, [workspaces, currentUser]);

  // Strictly isolated boards visible to currentUser (with complete offline/guest fallback)
  const visibleBoards = useMemo(() => {
    const activeWsList = visibleWorkspaces.length > 0 ? visibleWorkspaces : (workspaces.length > 0 ? workspaces : INITIAL_WORKSPACES);
    const visibleWsIds = new Set(activeWsList.map((w) => w.id));
    const filtered = boards.filter((b) => {
      if (visibleWsIds.size > 0 && !visibleWsIds.has(b.workspaceId)) return false;
      if (!currentUser?.id) return true;
      if (b.visibility === 'private' && b.ownerId) {
        if (b.ownerId === currentUser.id) return true;
        // Allow if user is an enrolled member of the board's workspace
        const targetWs = activeWsList.find((w) => w.id === b.workspaceId);
        const isWsMember = targetWs?.members?.some(
          (m) =>
            m.id === currentUser.id ||
            (m.email && currentUser.email && m.email.toLowerCase() === currentUser.email.toLowerCase())
        );
        return !!isWsMember;
      }
      return true;
    });
    return filtered.length > 0 ? filtered : (boards.length > 0 ? boards : INITIAL_BOARDS);
  }, [boards, visibleWorkspaces, workspaces, currentUser]);

  // Fallback workspace synthesized strictly for currentUser
  const fallbackWorkspace: Workspace = useMemo(() => {
    return {
      id: currentUser ? `ws-personal-${currentUser.id.replace('user-', '')}` : 'ws-personal',
      name: currentUser ? `${(currentUser.name || 'My').split(' ')[0]}'s Workspace` : 'Personal Workspace',
      description: 'Private personal workspace',
      type: 'personal',
      ownerId: currentUser?.id || 'user-local',
      visibility: 'private',
      shareRole: 'Member',
      shareEnabled: false,
      boardIds: [],
      members: currentUser ? [currentUser] : [DEFAULT_LOCAL_USER],
    };
  }, [currentUser]);

  // Fallback empty board synthesized strictly for currentUser
  const fallbackBoard: Board = useMemo(() => {
    return {
      id: 'board-new',
      workspaceId: fallbackWorkspace.id,
      title: 'My First Board',
      background: 'linear-gradient(135deg, #FAF8F5 0%, #F5F0EA 50%, #ECE5DB 100%)',
      starred: false,
      visibility: 'private',
      ownerId: currentUser?.id || 'user-local',
      lists: [],
      labels: [],
    };
  }, [fallbackWorkspace.id, currentUser?.id]);

  // Derived current board and workspace (never undefined to prevent offline render crashes)
  const currentWorkspace: Workspace =
    visibleWorkspaces.find((w) => w.id === currentWorkspaceId) ||
    visibleWorkspaces[0] ||
    workspaces[0] ||
    fallbackWorkspace;
  const currentBoard: Board =
    visibleBoards.find((b) => b.id === currentBoardId) ||
    visibleBoards[0] ||
    boards[0] ||
    fallbackBoard;

  // Notifications scoped strictly to currentUser
  const userNotifications = useMemo(() => {
    if (!currentUser) return [];
    const myEmail = (currentUser.email || '').toLowerCase().trim();
    const myName = (currentUser.name || '').toLowerCase().trim();

    return notifications.filter((n) => {
      const targetEmail = (n.toEmail || '').toLowerCase().trim();
      const targetName = (n.toName || '').toLowerCase().trim();
      return (myEmail && targetEmail === myEmail) || (myName && targetName === myName);
    });
  }, [notifications, currentUser]);

  const unreadNotificationCount = useMemo(() => {
    return userNotifications.filter((n) => !n.read).length;
  }, [userNotifications]);
  const unreadEmailCount = unreadNotificationCount;

  // Automated Email Dispatch Helper
  const dispatchAutomatedEmail = async (
    triggerType: 'card_assigned' | 'card_moved' | 'due_date_set' | 'comment_added' | 'card_completed' | 'member_invited' | 'workspace_invited',
    recipient?: Member,
    cardTitle?: string,
    listTitle?: string,
    details?: string,
    workspaceId?: string,
    workspaceName?: string,
    token?: string
  ) => {
    if (!automationSettings.enabled) return;

    // Check specific settings (invitations bypass since they are explicit administrative invites)
    if (triggerType === 'card_assigned' && !automationSettings.notifyOnAssign) return;
    if (triggerType === 'card_moved' && !automationSettings.notifyOnMove) return;
    if (triggerType === 'due_date_set' && !automationSettings.notifyOnDueDate) return;
    if (triggerType === 'comment_added' && !automationSettings.notifyOnComment) return;
    if (triggerType === 'card_completed' && !automationSettings.notifyOnComplete) return;

    // Determine target recipient(s)
    const targetRecipients: { name: string; email: string; role?: Role }[] = [];

    // 1. If explicit recipient was provided
    if (recipient && recipient.email) {
      targetRecipients.push({ name: recipient.name, email: recipient.email, role: recipient.role });
    }

    // 2. If no explicit recipient was provided, never broadcast to fallback admins or unassigned users.
    if (targetRecipients.length === 0) {
      return;
    }

    for (const rec of targetRecipients) {
      const email = generateAutomatedEmail({
        triggerType,
        recipient: { ...currentUser, name: rec.name, email: rec.email, role: rec.role || currentUser.role },
        actor: currentUser,
        boardTitle: currentBoard?.title || 'Workspace',
        boardId: triggerType === 'workspace_invited' ? undefined : currentBoard?.id,
        workspaceId: workspaceId || currentWorkspace?.id,
        workspaceName: workspaceName || currentWorkspace?.name,
        token,
        cardTitle,
        listTitle,
        details,
      });

      const isForMe = currentUser?.email && rec.email.toLowerCase() === currentUser.email.toLowerCase();
      if (isForMe) {
        setNotifications((prev) => [email, ...prev]);
      }
      apiService.saveNotification(email);

      // Show popup toast
      setToastMessage({
        id: email.id,
        title: email.subject,
        recipient: rec.email,
      });

      setTimeout(() => {
        setToastMessage((prev) => (prev?.id === email.id ? null : prev));
      }, 4500);
    }
  };

  // Card Management
  const handleAddCard = React.useCallback((listId: string, title: string, dueDate?: string) => {
    const targetBoardId = currentBoardId || boardsRef.current[0]?.id || 'board-techorbit';
    const newCardId = `card-${Date.now()}`;
    const newCard: Card = {
      id: newCardId,
      listId,
      title,
      description: '',
      labelIds: [],
      memberIds: [currentUserRef.current?.id || 'user-local'], // assign creator safely
      dueDate,
      dueComplete: false,
      checklists: [],
      comments: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setCards((prev) => ({ ...prev, [newCardId]: newCard }));
    scheduleCardNotification(newCard);
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      apiService.saveCard(newCard);
    }

    // If card was created with a due date, trigger automated due date notification!
    if (dueDate && currentUserRef.current) {
      dispatchAutomatedEmail('due_date_set', currentUserRef.current, title, `Due on ${dueDate}`);
    }

    // Append to list in current board
    setBoards((prev) =>
      prev.map((b) => {
        if (b.id === targetBoardId) {
          const updatedLists = b.lists.map((l) =>
            l.id === listId ? { ...l, cardIds: [...l.cardIds, newCardId] } : l
          );
          if (typeof navigator !== 'undefined' && navigator.onLine) {
            apiService.saveLists(b.id, updatedLists);
          }
          return {
            ...b,
            lists: updatedLists,
          };
        }
        return b;
      })
    );
  }, [currentBoardId]);

  const handleUpdateCard = React.useCallback((updatedCard: Card) => {
    const wasAlreadyComplete = cardsRef.current[updatedCard.id]?.dueComplete;
    if (updatedCard.dueComplete && !wasAlreadyComplete) {
      const { isMilestone, totalCompleted } = adGateService.recordTaskCompleted();
      if (isMilestone && !currentWorkspace?.isPro) {
        setMilestoneToast({ isOpen: true, count: totalCompleted });
      }
    }

    localCardMutations.current[updatedCard.id] = Date.now();
    setCards((prev) => ({ ...prev, [updatedCard.id]: updatedCard }));
    setSelectedCard((prev) => (prev?.id === updatedCard.id ? updatedCard : prev));
    scheduleCardNotification(updatedCard);
    if (cardSaveDebounceTimers.current[updatedCard.id]) {
      clearTimeout(cardSaveDebounceTimers.current[updatedCard.id]);
    }
    cardSaveDebounceTimers.current[updatedCard.id] = setTimeout(() => {
      apiService.saveCard(updatedCard);
    }, 250);
  }, []);

  const handleDeleteCard = React.useCallback((cardId: string) => {
    cancelCardNotification(cardId);
    setCards((prev) => {
      const copy = { ...prev };
      delete copy[cardId];
      return copy;
    });
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      apiService.deleteCard(cardId);
    }

    setBoards((prev) =>
      prev.map((b) => {
        const updatedLists = b.lists.map((l) => ({
          ...l,
          cardIds: l.cardIds.filter((id) => id !== cardId),
        }));
        if (b.id === currentBoardId) {
          if (typeof navigator !== 'undefined' && navigator.onLine) {
            apiService.saveLists(b.id, updatedLists);
          }
        }
        return {
          ...b,
          lists: updatedLists,
        };
      })
    );

    setSelectedCard((prev) => (prev?.id === cardId ? null : prev));
  }, [currentBoardId]);

  // Move Card between lists or reorder (memoized with useCallback for high FPS dragging)
  const handleMoveCard = React.useCallback((
    cardId: string,
    sourceListId: string,
    destListId: string,
    newIndex: number
  ) => {
    const targetCard = cardsRef.current[cardId];
    if (!targetCard) return;

    // Update listId on card
    if (sourceListId !== destListId) {
      const activeBoard = boardsRef.current.find((b) => b.id === currentBoardId) || boardsRef.current[0];
      const destList = activeBoard?.lists?.find((l) => l.id === destListId);
      const isDoneList = destList && /(done|finish|complet)/i.test(destList.title);

      let nextDueComplete = targetCard.dueComplete;
      if (isDoneList && automationSettingsRef.current.autoCompleteOnMoveToDone) {
        nextDueComplete = true;
      }

      handleUpdateCard({ ...targetCard, listId: destListId, dueComplete: nextDueComplete });

      // Trigger automated email notification for card movement!
      const membersToNotify = targetCard.memberIds
        .map((mId) => membersRef.current.find((m) => m.id === mId))
        .filter(Boolean) as Member[];

      if (membersToNotify.length > 0) {
        membersToNotify.forEach((m) => {
          dispatchAutomatedEmail('card_moved', m, targetCard.title, destList?.title || 'new list');
        });
      } else if (currentUserRef.current) {
        dispatchAutomatedEmail('card_moved', currentUserRef.current, targetCard.title, destList?.title || 'new list');
      }

      // Butler Smart Rule: If moved to a "Done" list and auto-completed
      if (isDoneList && automationSettingsRef.current.autoCompleteOnMoveToDone && !targetCard.dueComplete) {
        confetti({ particleCount: 75, spread: 70, origin: { y: 0.6 } });
        if (currentUserRef.current) {
          dispatchAutomatedEmail(
            'card_completed',
            currentUserRef.current,
            targetCard.title,
            `Card automatically completed upon being moved to ${destList?.title || 'Done'}`
          );
        }
      }

      // Moment of Achievement Trigger: In-App 5-Star Review Prompt
      if (isDoneList) {
        try {
          const nextCount = parseInt(localStorage.getItem('offlo_completed_tasks_count') || '0', 10) + 1;
          localStorage.setItem('offlo_completed_tasks_count', nextCount.toString());
          setCompletedTasksCount(nextCount);
          const hasPrompted = localStorage.getItem('offlo_review_prompted');
          if (!hasPrompted && (nextCount === 3 || nextCount === 7)) {
            setTimeout(() => {
              setIsReviewModalOpen(true);
            }, 1200);
          }
        } catch {}
      }
    }

    setBoards((prev) =>
      prev.map((b) => {
        if (b.id !== currentBoardId) return b;

        const updatedLists = b.lists.map((list) => {
          let updatedCardIds = [...list.cardIds];

          if (list.id === sourceListId) {
            updatedCardIds = updatedCardIds.filter((id) => id !== cardId);
          }

          if (list.id === destListId) {
            if (sourceListId === destListId) {
              updatedCardIds = updatedCardIds.filter((id) => id !== cardId);
            }
            updatedCardIds.splice(newIndex, 0, cardId);
          }

          return { ...list, cardIds: updatedCardIds };
        });

        if (typeof navigator !== 'undefined' && navigator.onLine) {
          apiService.saveLists(b.id, updatedLists);
        }
        return { ...b, lists: updatedLists };
      })
    );
  }, [currentBoardId, handleUpdateCard]);

  // Move List reordering (memoized)
  const handleMoveList = React.useCallback((sourceIndex: number, destIndex: number) => {
    setBoards((prev) =>
      prev.map((b) => {
        if (b.id !== currentBoardId) return b;
        const newLists = [...b.lists];
        const [movedList] = newLists.splice(sourceIndex, 1);
        newLists.splice(destIndex, 0, movedList);
        if (typeof navigator !== 'undefined' && navigator.onLine) {
          apiService.saveLists(b.id, newLists);
        }
        return { ...b, lists: newLists };
      })
    );
  }, [currentBoardId]);

  // List Management (memoized)
  const handleAddList = React.useCallback((title: string) => {
    const newListId = `list-${Date.now()}`;
    setBoards((prev) =>
      prev.map((b) => {
        if (b.id === currentBoardId) {
          const updatedLists = [
            ...b.lists,
            { id: newListId, boardId: b.id, title, cardIds: [] },
          ];
          if (typeof navigator !== 'undefined' && navigator.onLine) {
            apiService.saveLists(b.id, updatedLists);
          }
          return {
            ...b,
            lists: updatedLists,
          };
        }
        return b;
      })
    );
  }, [currentBoardId]);

  const handleDeleteList = React.useCallback((listId: string) => {
    setBoards((prev) =>
      prev.map((b) => {
        if (b.id === currentBoardId) {
          const updatedLists = b.lists.filter((l) => l.id !== listId);
          if (typeof navigator !== 'undefined' && navigator.onLine) {
            apiService.saveLists(b.id, updatedLists);
          }
          return {
            ...b,
            lists: updatedLists,
          };
        }
        return b;
      })
    );
  }, [currentBoardId]);

  const handleUpdateListTitle = React.useCallback((listId: string, title: string) => {
    setBoards((prev) =>
      prev.map((b) => {
        if (b.id === currentBoardId) {
          const updatedLists = b.lists.map((l) => (l.id === listId ? { ...l, title } : l));
          if (typeof navigator !== 'undefined' && navigator.onLine) {
            apiService.saveLists(b.id, updatedLists);
          }
          return {
            ...b,
            lists: updatedLists,
          };
        }
        return b;
      })
    );
  }, [currentBoardId]);

  // Board Management
  const handleCreateBoard = (
    title: string,
    background: string,
    starterLists?: { title: string; cards?: any[] }[],
    templateAutomations?: TemplateAutomation[]
  ) => {
    const newBoardId = `board-${Date.now()}`;
    const newCardsMap: Record<string, Card> = {};

    const createdLists =
      starterLists && starterLists.length > 0
        ? starterLists.map((sl, lIdx) => {
            const listId = `list-${Date.now()}-${lIdx}`;
            const cardIds: string[] = [];
            if (sl.cards) {
              sl.cards.forEach((cardItem: any, cIdx: number) => {
                const cardId = `card-${Date.now()}-${lIdx}-${cIdx}`;
                cardIds.push(cardId);
                const isObj = typeof cardItem === 'object' && cardItem !== null;
                const cardTitle = isObj ? cardItem.title : String(cardItem);
                const priority = isObj && cardItem.priority ? cardItem.priority : 'Medium';
                const tag = isObj && cardItem.tag ? cardItem.tag : undefined;
                const checklistRaw = isObj && Array.isArray(cardItem.checklist) ? cardItem.checklist : [];

                const checklists = checklistRaw.length > 0 ? [{
                  id: `chk-${Date.now()}-${lIdx}-${cIdx}`,
                  title: 'Tasks',
                  items: checklistRaw.map((ci: string, iIdx: number) => ({
                    id: `chkitem-${Date.now()}-${lIdx}-${cIdx}-${iIdx}`,
                    text: ci,
                    completed: false,
                  })),
                }] : [];

                newCardsMap[cardId] = {
                  id: cardId,
                  listId,
                  title: cardTitle,
                  description: `Created from ${title} template.${tag ? ` [${tag}]` : ''}`,
                  labelIds: [],
                  memberIds: [currentUser?.id || 'user-local'],
                  dueComplete: false,
                  checklists,
                  comments: [],
                  createdAt: new Date().toISOString(),
                  updatedAt: new Date().toISOString(),
                  customFields: {
                    priority: priority,
                  },
                };
              });
            }
            return {
              id: listId,
              boardId: newBoardId,
              title: sl.title,
              cardIds,
            };
          })
        : [
            { id: `list-${Date.now()}-1`, boardId: newBoardId, title: 'To Do', cardIds: [] },
            { id: `list-${Date.now()}-2`, boardId: newBoardId, title: 'In Progress', cardIds: [] },
            { id: `list-${Date.now()}-3`, boardId: newBoardId, title: 'Done', cardIds: [] },
          ];

    if (Object.keys(newCardsMap).length > 0) {
      setCards((prev) => ({ ...prev, ...newCardsMap }));
    }

    // Auto-register embedded template automations if provided
    if (templateAutomations && templateAutomations.length > 0) {
      const newRules: ButlerRule[] = templateAutomations.map((a, idx) => ({
        id: `tpl-rule-${Date.now()}-${idx}`,
        title: a.name,
        description: `${a.triggerDescription} ➔ ${a.actionDescription}`,
        trigger: 'checklist_completed',
        action: 'move_to_done',
        enabled: a.enabledByDefault,
        executionsCount: 0,
      }));
      setButlerRules((prev) => [...prev, ...newRules]);
    }

    const isPersonalWs =
      currentWorkspace.type === 'personal' ||
      currentWorkspace.id.startsWith('ws-personal') ||
      (currentWorkspace.members && currentWorkspace.members.length <= 1);

    const newBoard: Board = {
      id: newBoardId,
      workspaceId: currentWorkspace.id,
      title,
      background,
      starred: false,
      visibility: isPersonalWs ? 'private' : 'workspace',
      labels: currentBoard ? currentBoard.labels : INITIAL_LABELS,
      lists: createdLists,
    };

    setBoards((prev) => [...prev, newBoard]);
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      apiService.saveBoard(newBoard);
      if (Object.keys(newCardsMap).length > 0) {
        Object.values(newCardsMap).forEach((c) => apiService.saveCard(c));
      }
    }
    setCurrentBoardId(newBoardId);
    setActiveView('board');
  };

  // Daily Task Routine Automation Runner
  const handleTriggerDailyRoutines = (force = true) => {
    if (!currentBoard) return;
    const result = dailyTaskAutomationService.executeDailyAutomations({
      board: currentBoard,
      cards,
      currentUser,
      force,
    });

    if (result.tasksCreated > 0 || result.tasksEscalated > 0) {
      setCards(result.updatedCards);
      setBoards((prev) =>
        prev.map((b) => (b.id === result.updatedBoard.id ? result.updatedBoard : b))
      );
      apiService.saveBoard(result.updatedBoard);
      Object.values(result.updatedCards).forEach((c) => {
        if (!cards[c.id] || cards[c.id].customFields?.priority !== c.customFields?.priority) {
          apiService.saveCard(c);
        }
      });
      setSyncNotification(`⚡ ${result.summary}`);
      setTimeout(() => setSyncNotification(null), 4500);
      confetti({ particleCount: 40, spread: 60, origin: { y: 0.6 } });
    } else {
      setSyncNotification(`⚡ ${result.summary}`);
      setTimeout(() => setSyncNotification(null), 3000);
    }
  };

  // Run daily routines check once per day when a board is opened
  useEffect(() => {
    if (currentBoard && !dailyTaskAutomationService.hasRunToday()) {
      handleTriggerDailyRoutines(false);
    }
  }, [currentBoard?.id]);

  const handleToggleStar = () => {
    setBoards((prev) =>
      prev.map((b) => {
        if (b.id === currentBoard.id) {
          const updated = { ...b, starred: !b.starred };
          apiService.saveBoard(updated);
          return updated;
        }
        return b;
      })
    );
  };

  const handleUpdateBoardBackground = (bg: string) => {
    setBoards((prev) =>
      prev.map((b) => {
        if (b.id === currentBoard.id) {
          const updated = { ...b, background: bg };
          apiService.saveBoard(updated);
          return updated;
        }
        return b;
      })
    );
  };

  const handleUpdateBoardTitle = (title: string) => {
    setBoards((prev) =>
      prev.map((b) => {
        if (b.id === currentBoard.id) {
          const updated = { ...b, title };
          apiService.saveBoard(updated);
          return updated;
        }
        return b;
      })
    );
  };

  const handleUpdateBoardVisibility = (visibility: 'workspace' | 'private' | 'public') => {
    setBoards((prev) =>
      prev.map((b) => {
        if (b.id === currentBoard.id) {
          const updated = { ...b, visibility };
          apiService.saveBoard(updated);
          return updated;
        }
        return b;
      })
    );
  };

  // Workspace & Board Deletion / Duplication Management
  const triggerDeleteBoard = (boardId: string) => {
    const targetBoard = boards.find((b) => b.id === boardId);
    if (!targetBoard) return;
    const cardCount = targetBoard.lists.reduce((acc, l) => acc + l.cardIds.length, 0);
    setDeleteConfirmState({
      isOpen: true,
      itemType: 'board',
      itemId: boardId,
      itemTitle: targetBoard.title,
      affectedCountText: `${targetBoard.lists.length} lists and ${cardCount} cards will be permanently removed.`,
    });
  };

  const triggerDeleteWorkspace = (workspaceId: string) => {
    const targetWs = workspaces.find((w) => w.id === workspaceId);
    if (!targetWs) return;
    setDeleteConfirmState({
      isOpen: true,
      itemType: 'workspace',
      itemId: workspaceId,
      itemTitle: targetWs.name,
      affectedCountText: `${targetWs.boardIds.length} boards and ${targetWs.members.length} members are in this workspace.`,
    });
  };

  const handleDeleteBoard = async (boardId: string) => {
    // 1. Remove from boards state
    setBoards((prev) => prev.filter((b) => b.id !== boardId));

    // 2. Remove associated cards from cards state
    const targetBoard = boards.find((b) => b.id === boardId);
    if (targetBoard) {
      const boardCardIds = new Set<string>(targetBoard.lists.flatMap((l) => l.cardIds));
      setCards((prev) => {
        const copy = { ...prev };
        boardCardIds.forEach((cId: string) => delete copy[cId]);
        return copy;
      });
    }

    // 3. Remove board ID from workspaces
    setWorkspaces((prev) =>
      prev.map((ws) => ({
        ...ws,
        boardIds: ws.boardIds.filter((id) => id !== boardId),
      }))
    );

    // 4. Switch active board if deleted
    if (currentBoardId === boardId) {
      const remainingBoards = boards.filter(
        (b) =>
          b.id !== boardId &&
          (currentWorkspace.boardIds.includes(b.id) || b.workspaceId === currentWorkspace.id)
      );
      if (remainingBoards.length > 0) {
        setCurrentBoardId(remainingBoards[0].id);
      } else {
        const otherBoard = boards.find((b) => b.id !== boardId);
        if (otherBoard) {
          setCurrentBoardId(otherBoard.id);
        }
      }
    }

    // 5. Call API
    await apiService.deleteBoard(boardId);
  };

  const handleDuplicateBoard = async (sourceBoardId: string) => {
    const srcBoard = boards.find((b) => b.id === sourceBoardId) || (currentBoard?.id === sourceBoardId ? currentBoard : undefined);
    if (!srcBoard) return;

    // 1. Try server-side duplication
    let duplicated = await apiService.duplicateBoard(
      sourceBoardId,
      `${srcBoard.title} (Copy)`,
      currentWorkspace.id
    );

    // 2. Offline / local fallback if server call fails or device is offline
    if (!duplicated) {
      const timestamp = Date.now();
      const newBoardId = `board-dup-${timestamp}`;
      const listIdMap: Record<string, string> = {};
      const newCards: Record<string, Card> = {};

      const newLists = srcBoard.lists.map((l, lIdx) => {
        const newListId = `list-dup-${timestamp}-${lIdx}`;
        listIdMap[l.id] = newListId;
        const newCardIds: string[] = [];

        l.cardIds.forEach((cId, cIdx) => {
          const originalCard = cards[cId];
          if (originalCard) {
            const newCardId = `card-dup-${timestamp}-${cIdx}`;
            newCardIds.push(newCardId);
            newCards[newCardId] = {
              ...originalCard,
              id: newCardId,
              listId: newListId,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            };
          }
        });

        return {
          ...l,
          id: newListId,
          boardId: newBoardId,
          cardIds: newCardIds,
        };
      });

      duplicated = {
        ...srcBoard,
        id: newBoardId,
        title: `${srcBoard.title} (Copy)`,
        workspaceId: currentWorkspace.id,
        starred: false,
        lists: newLists,
      };

      setCards((prev) => ({ ...prev, ...newCards }));
      apiService.saveBoard(duplicated);
      Object.values(newCards).forEach((nc) => apiService.saveCard(nc));
    }

    if (duplicated) {
      setBoards((prev) => [...prev, duplicated!]);
      setWorkspaces((prev) =>
        prev.map((ws) =>
          ws.id === currentWorkspace.id
            ? { ...ws, boardIds: [...ws.boardIds, duplicated!.id] }
            : ws
        )
      );
      setCurrentBoardId(duplicated.id);
      setSyncNotification(`✓ Duplicated "${srcBoard.title}"!`);
      setTimeout(() => setSyncNotification(null), 3000);
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
    }
  };

  const handleExportJson = async () => {
    const success = await exportBoardToJson(currentBoard, cards);
    if (success) {
      setSyncNotification('✓ Exported board to JSON!');
      setTimeout(() => setSyncNotification(null), 3000);
    }
  };

  const runExportCsv = async () => {
    const success = await exportBoardToCsv(currentBoard, cards);
    if (success) {
      setSyncNotification('✓ Exported cards to CSV spreadsheet!');
      setTimeout(() => setSyncNotification(null), 3000);
    }
  };

  const handleExportCsv = async () => {
    if (currentWorkspace?.isPro || adGateService.isExportUnlocked()) {
      await runExportCsv();
      return;
    }

    pendingExportActionRef.current = () => {
      runExportCsv();
    };
    setIsExportAdUnlockOpen(true);
  };

  const runExportPdf = async () => {
    const success = await exportBoardToPdf(currentBoard, cards, members);
    if (success) {
      setSyncNotification('✓ Exported board to PDF report!');
      setTimeout(() => setSyncNotification(null), 3000);
    }
  };

  const handleExportPdf = async () => {
    if (currentWorkspace?.isPro || adGateService.isExportUnlocked()) {
      await runExportPdf();
      return;
    }

    pendingExportActionRef.current = () => {
      runExportPdf();
    };
    setIsExportAdUnlockOpen(true);
  };

  const handleExportMarkdown = async () => {
    const success = await exportBoardToMarkdown(currentBoard, cards, members);
    if (success) {
      setSyncNotification('✓ Exported summary to Markdown!');
      setTimeout(() => setSyncNotification(null), 3000);
    }
  };

  const handleImportBoard = async (file: File) => {
    try {
      const { board: newBoard, cards: importedCards } = await importBoardFromJson(
        file,
        currentWorkspaceId
      );
      setBoards((prev) => [newBoard, ...prev]);
      setCards((prev) => {
        const next = { ...prev };
        importedCards.forEach((c) => {
          next[c.id] = c;
        });
        return next;
      });
      setWorkspaces((prev) =>
        prev.map((ws) =>
          ws.id === currentWorkspaceId
            ? { ...ws, boardIds: [newBoard.id, ...ws.boardIds] }
            : ws
        )
      );
      setCurrentBoardId(newBoard.id);
      confetti({ particleCount: 75, spread: 65, origin: { y: 0.6 } });
      setSyncNotification(`✓ Successfully imported board: ${newBoard.title}`);
      setTimeout(() => setSyncNotification(null), 4000);
    } catch (err) {
      alert((err as Error).message);
    }
  };

  const handleDeleteWorkspace = async (workspaceId: string) => {
    if (workspaces.length <= 1) {
      alert('Cannot delete the only remaining workspace.');
      return;
    }

    const otherWorkspace = workspaces.find((w) => w.id !== workspaceId);
    if (otherWorkspace) {
      setCurrentWorkspaceId(otherWorkspace.id);
      const firstBoard = boards.find((b) => otherWorkspace.boardIds.includes(b.id));
      if (firstBoard) setCurrentBoardId(firstBoard.id);
    }

    setWorkspaces((prev) => prev.filter((w) => w.id !== workspaceId));
    await apiService.deleteWorkspace(workspaceId);
  };

  const handleCreateWorkspace = (name: string, description: string, visibility: 'private' | 'team' = 'private') => {
    const newWsId = `ws-${Date.now()}`;
    const token = Math.random().toString(36).substring(2, 14) + Math.random().toString(36).substring(2, 14);
    const newWs: Workspace = {
      id: newWsId,
      name,
      description,
      type: 'team',
      ownerId: currentUser?.id || 'user-local',
      visibility,
      shareToken: token,
      shareRole: 'Member',
      shareEnabled: true,
      members: currentUser ? [currentUser] : [DEFAULT_LOCAL_USER],
      boardIds: [],
    };
    setWorkspaces((prev) => {
      const next = [...prev, newWs];
      if (typeof navigator !== 'undefined' && navigator.onLine) {
        apiService.saveWorkspace(newWs);
      }
      return next;
    });
    setCurrentWorkspaceId(newWsId);
    setSyncNotification(`Created workspace "${name}"`);
    setTimeout(() => setSyncNotification(null), 3000);
  };

  const handleInviteWorkspaceMember = async (
    workspaceId: string,
    email: string,
    name: string,
    role: Role
  ) => {
    const ws = workspaces.find((w) => w.id === workspaceId);
    if (!ws) return;

    const normalizedEmail = email.trim().toLowerCase();
    let resolvedMember = members.find((m) => m.email.toLowerCase() === normalizedEmail);
    if (!resolvedMember) {
      try {
        const remoteUser = await apiService.lookupMemberByEmail(normalizedEmail);
        if (remoteUser) resolvedMember = remoteUser;
      } catch {}
    }

    const memberId = resolvedMember ? resolvedMember.id : `user-${Date.now()}`;
    const initials = (name || resolvedMember?.name || email)
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();

    const newMember: Member = {
      id: memberId,
      name: name || resolvedMember?.name || email.split('@')[0],
      email: normalizedEmail,
      initials,
      role,
      color: resolvedMember?.color || '#2563eb',
      avatar: resolvedMember?.avatar,
    };

    // Send email with workspace invitation
    await dispatchAutomatedEmail(
      'workspace_invited',
      newMember,
      ws.name,
      undefined,
      ws.name,
      ws.id,
      ws.name,
      ws.shareToken
    );

    // Also enroll in local state & database
    const existing = ws.members.find((m) => m.id === newMember.id || m.email.toLowerCase() === normalizedEmail);
    const updatedMembers = existing
      ? ws.members.map((m) => (m.id === newMember.id || m.email.toLowerCase() === normalizedEmail ? newMember : m))
      : [...ws.members, newMember];
    const updatedWs = { ...ws, members: updatedMembers };
    setWorkspaces((prev) => prev.map((w) => (w.id === ws.id ? updatedWs : w)));
    await apiService.saveWorkspace(updatedWs);
  };

  const handleResetWorkspaceShareToken = async (workspaceId: string): Promise<string | null> => {
    const res = await apiService.resetWorkspaceShareToken(workspaceId);
    if (res.success && res.shareToken) {
      setWorkspaces((prev) =>
        prev.map((w) => (w.id === workspaceId ? { ...w, shareToken: res.shareToken } : w))
      );
      setSyncNotification('Invite link revoked & refreshed');
      setTimeout(() => setSyncNotification(null), 3000);
      return res.shareToken;
    }
    return null;
  };

  // Labels Management
  const handleSaveLabel = (savedLabel: Label) => {
    setBoards((prev) =>
      prev.map((b) => {
        if (b.id === currentBoard.id) {
          const exists = b.labels.some((l) => l.id === savedLabel.id);
          const updatedLabels = exists
            ? b.labels.map((l) => (l.id === savedLabel.id ? savedLabel : l))
            : [...b.labels, savedLabel];
          return { ...b, labels: updatedLabels };
        }
        return b;
      })
    );
  };

  const handleDeleteLabel = (labelId: string) => {
    setBoards((prev) =>
      prev.map((b) => {
        if (b.id === currentBoard.id) {
          return {
            ...b,
            labels: b.labels.filter((l) => l.id !== labelId),
          };
        }
        return b;
      })
    );

    // Remove label from all cards
    setCards((prev) => {
      const updated = { ...prev };
      Object.keys(updated).forEach((id) => {
        updated[id] = {
          ...updated[id],
          labelIds: updated[id].labelIds.filter((lbl) => lbl !== labelId),
        };
      });
      return updated;
    });
  };

  // Member Collaboration & Invites
  const handleInviteMember = async (name: string, email: string, role: Role) => {
    const normalizedEmail = email.trim().toLowerCase();
    let resolvedMember = members.find((m) => m.email.toLowerCase() === normalizedEmail);
    if (!resolvedMember) {
      try {
        const remoteUser = await apiService.lookupMemberByEmail(normalizedEmail);
        if (remoteUser) resolvedMember = remoteUser;
      } catch {}
    }

    const memberId = resolvedMember ? resolvedMember.id : `user-${Date.now()}`;
    const colors = ['#059669', '#2563eb', '#7c3aed', '#db2777', '#d97706', '#0891b2'];
    const assignedColor = resolvedMember?.color || colors[members.length % colors.length];
    const initials = (name || resolvedMember?.name || email)
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();

    const newMember: Member = {
      id: memberId,
      name: name || resolvedMember?.name || email.split('@')[0],
      email: normalizedEmail,
      initials,
      role,
      color: assignedColor,
      avatar: resolvedMember?.avatar,
    };

    setMembers((prev) => {
      const exists = prev.some((m) => m.id === newMember.id || m.email.toLowerCase() === normalizedEmail);
      const next = exists
        ? prev.map((m) => (m.id === newMember.id || m.email.toLowerCase() === normalizedEmail ? newMember : m))
        : [...prev, newMember];
      apiService.saveMembers(next);
      return next;
    });

    const updatedWsMembers = currentWorkspace.members.some(
      (m) => m.id === newMember.id || m.email.toLowerCase() === normalizedEmail
    )
      ? currentWorkspace.members.map((m) =>
          m.id === newMember.id || m.email.toLowerCase() === normalizedEmail ? newMember : m
        )
      : [...currentWorkspace.members, newMember];

    const updatedWs: Workspace = {
      ...currentWorkspace,
      members: updatedWsMembers,
    };

    setWorkspaces((prev) =>
      prev.map((ws) => (ws.id === currentWorkspace.id ? updatedWs : ws))
    );
    apiService.saveWorkspace(updatedWs);

    // Attach new member strictly to current board if open, and promote to 'workspace' visibility if it was private
    if (currentBoard) {
      const existingBrdMembers = currentBoard.members || [];
      const updatedBrdMembers = existingBrdMembers.some(
        (m) => m.id === newMember.id || m.email.toLowerCase() === normalizedEmail
      )
        ? existingBrdMembers.map((m) =>
            m.id === newMember.id || m.email.toLowerCase() === normalizedEmail ? newMember : m
          )
        : [...existingBrdMembers, newMember];

      const updatedBrd: Board = {
        ...currentBoard,
        visibility: currentBoard.visibility === 'private' ? 'workspace' : currentBoard.visibility,
        members: updatedBrdMembers,
        memberIds: updatedBrdMembers.map((m) => m.id),
      };
      setBoards((prev) => prev.map((b) => (b.id === updatedBrd.id ? updatedBrd : b)));
      apiService.saveBoard(updatedBrd);
    }

    // Dispatch automated invitation email with complete workspace and board details
    dispatchAutomatedEmail(
      'member_invited',
      newMember,
      currentBoard?.title || 'Board',
      undefined,
      role,
      currentWorkspace.id,
      currentWorkspace.name,
      currentWorkspace.shareToken || currentBoard?.shareToken
    );
    setSyncNotification(`✓ Invitation sent to ${email}`);
    setTimeout(() => setSyncNotification(null), 3000);
  };

  const handleUpdateWorkspaceMemberRole = (memberId: string, newRole: Role) => {
    const targetMember = currentWorkspace.members.find((m) => m.id === memberId);
    const updatedWs: Workspace = {
      ...currentWorkspace,
      members: currentWorkspace.members.map((m) =>
        m.id === memberId ? { ...m, role: newRole } : m
      ),
    };

    setWorkspaces((prev) =>
      prev.map((ws) => (ws.id === currentWorkspace.id ? updatedWs : ws))
    );
    apiService.saveWorkspace(updatedWs);

    setMembers((prev) => {
      const next = prev.map((m) => (m.id === memberId ? { ...m, role: newRole } : m));
      apiService.saveMembers(next);
      return next;
    });

    setSyncNotification(`⚡ Role for ${targetMember?.name || 'collaborator'} updated to ${newRole}`);
    setTimeout(() => setSyncNotification(null), 3000);
  };

  const handleRemoveWorkspaceMember = (memberId: string) => {
    if (currentWorkspace.members.length <= 1) {
      setSyncNotification('⚠️ Workspace must have at least one member');
      setTimeout(() => setSyncNotification(null), 3000);
      return;
    }

    if (currentWorkspace.ownerId && currentWorkspace.ownerId === memberId) {
      setSyncNotification('⚠️ Please transfer workspace ownership before removing the owner');
      setTimeout(() => setSyncNotification(null), 3500);
      return;
    }

    const removedMember = currentWorkspace.members.find((m) => m.id === memberId);
    const updatedMembers = currentWorkspace.members.filter((m) => m.id !== memberId);
    const updatedWs: Workspace = {
      ...currentWorkspace,
      members: updatedMembers,
    };

    setWorkspaces((prev) =>
      prev.map((ws) => (ws.id === currentWorkspace.id ? updatedWs : ws))
    );
    apiService.saveWorkspace(updatedWs);

    // Check if member is in another workspace
    const inOtherWs = workspaces.some(
      (ws) => ws.id !== currentWorkspace.id && ws.members.some((m) => m.id === memberId)
    );
    if (!inOtherWs) {
      setMembers((prev) => {
        const next = prev.filter((m) => m.id !== memberId);
        apiService.saveMembers(next);
        return next;
      });
    }

    // Unassign removed member from cards
    setCards((prev) => {
      let hasChanges = false;
      const updated: Record<string, Card> = {};
      Object.keys(prev).forEach((cid) => {
        const c = prev[cid];
        if (c.memberIds && c.memberIds.includes(memberId)) {
          hasChanges = true;
          updated[cid] = {
            ...c,
            memberIds: c.memberIds.filter((id) => id !== memberId),
          };
          apiService.saveCard(updated[cid]);
        } else {
          updated[cid] = c;
        }
      });
      return hasChanges ? updated : prev;
    });

    setSyncNotification(`Collaborator ${removedMember?.name || ''} removed from workspace`);
    setTimeout(() => setSyncNotification(null), 3000);
  };

  const handleTransferWorkspaceOwnership = (newOwnerId: string) => {
    const newOwner = currentWorkspace.members.find((m) => m.id === newOwnerId);
    if (!newOwner) return;

    const updatedWs: Workspace = {
      ...currentWorkspace,
      ownerId: newOwnerId,
      members: currentWorkspace.members.map((m) =>
        m.id === newOwnerId ? { ...m, role: 'Admin' } : m
      ),
    };

    setWorkspaces((prev) =>
      prev.map((ws) => (ws.id === currentWorkspace.id ? updatedWs : ws))
    );
    apiService.saveWorkspace(updatedWs);

    setMembers((prev) => {
      const next = prev.map((m) => (m.id === newOwnerId ? { ...m, role: 'Admin' } : m));
      apiService.saveMembers(next);
      return next;
    });

    setSyncNotification(`👑 Workspace ownership transferred to ${newOwner.name}!`);
    setTimeout(() => setSyncNotification(null), 4000);
    confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
  };

  // Test email trigger
  const handleTriggerTestEmail = () => {
    const targetEmail = automationSettings.defaultEmail || currentUser?.email || 'thesyedabubakkar@gmail.com';
    const testRecipient: Member = {
      id: 'test-recipient',
      name: currentUser?.name || 'Admin',
      email: targetEmail,
      initials: 'TA',
      role: 'Admin',
      color: '#7c3aed',
    };

    const email = generateAutomatedEmail({
      triggerType: 'due_date_set',
      recipient: testRecipient,
      actor: currentUser || DEFAULT_LOCAL_USER,
      boardTitle: currentBoard?.title || 'Offlo Workspace',
      cardTitle: 'Studio Pipeline (Live Test)',
      listTitle: 'Ready for Review',
      details: 'Automated email notification verification test dispatched successfully via Offlo SMTP.',
    });

    setNotifications((prev) => [email, ...prev]);
    apiService.saveNotification(email);

    setToastMessage({
      id: email.id,
      title: email.subject,
      recipient: testRecipient.email,
    });

    setTimeout(() => {
      setToastMessage((prev) => (prev?.id === email.id ? null : prev));
    }, 4500);

    confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
  };

  // REAL-TIME LOGIN ONLY AS ENTRANCE GATE
  if (!isAuthenticated || !currentUser) {
    const invitedBoard = pendingInvite
      ? boards.find((b) => b.id === pendingInvite.boardId)
      : undefined;
    return (
      <AuthModal
        isOpen={true}
        isEntranceOnly={true}
        onClose={() => {}}
        onLoginSuccess={handleLoginSuccess}
        allMembers={members}
        currentUser={currentUser || undefined}
        inviteContext={
          pendingInvite
            ? {
                boardTitle: invitedBoard?.title || 'Offlo Workspace',
                role: pendingInvite.role,
              }
            : undefined
        }
      />
    );
  }

  // Active workspace scoped members
  const activeWorkspaceMembers = currentWorkspace.members && currentWorkspace.members.length > 0
    ? currentWorkspace.members
    : [currentUser];

  // Active board scoped members (strictly isolated to current board or fallback to workspace members)
  const activeBoardMembers = currentBoard?.members && currentBoard.members.length > 0
    ? currentBoard.members
    : activeWorkspaceMembers;

  return (
    <div
      className="min-h-screen flex flex-col font-sans relative overflow-hidden"
      style={{
        background:
          screenMode === 'home'
            ? '#FAF8F5'
            : currentBoard?.background ||
              'linear-gradient(135deg, #FAF8F5 0%, #F5F0EA 50%, #ECE5DB 100%)',
      }}
    >
      {/* 1. Global Top Navigation Bar */}
      <Navbar
        currentWorkspace={currentWorkspace}
        workspaces={visibleWorkspaces}
        onSelectWorkspace={(ws) => {
          setCurrentWorkspaceId(ws.id);
          const firstBoard = visibleBoards.find((b) => ws.boardIds.includes(b.id)) || boards.find((b) => ws.boardIds.includes(b.id));
          if (firstBoard) setCurrentBoardId(firstBoard.id);
        }}
        boards={visibleBoards}
        currentBoard={currentBoard || fallbackBoard}
        onSelectBoard={(b) => {
          setCurrentBoardId(b.id);
          setScreenMode('board');
          setActiveView('board');
        }}
        currentUser={currentUser}
        allMembers={activeWorkspaceMembers}
        onSwitchUser={setCurrentUser}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        unreadCount={unreadNotificationCount}
        onOpenNotifications={() => setIsNotificationCenterOpen(true)}
        onOpenAutomations={handleOpenAutomations}
        onCreateNewCardOrBoard={(type) => {
          if (type === 'board') {
            setIsBoardSwitcherOpen(true);
          } else {
            setScreenMode('board');
            const firstList = currentBoard?.lists?.[0];
            if (firstList) {
              handleAddCard(firstList.id, 'New Task Item');
            }
          }
        }}
        onOpenWorkspaceModal={() => setIsWorkspaceModalOpen(true)}
        screenMode={screenMode}
        onGoToHome={handleNavigateToHome}
        realtimeStatus={realtimeStatus}
        onForceRefresh={handleForceRefresh}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        onLogout={handleLogout}
        onOpenLeadHunter={handleOpenLeadHunter}
        onOpenDemoStudio={() => handleOpenDemoModal()}
        onOpenDocGenerator={() => handleOpenDocModal()}
        onOpenAutopilot={handleOpenAutopilot}
        onMobileMenuOpenChange={setIsMobileMenuOpen}
        onOpenLanguageModal={() => setIsLanguageModalOpen(true)}
        onOpenWallOfLove={() => setIsWallOfLoveOpen(true)}
        onPromptUpdate={setPendingUpdate}
      />

      {/* 2. Board Header Controls (shown in board mode) */}
      {screenMode === 'board' && currentBoard && (
        <BoardHeader
          board={currentBoard}
          workspace={currentWorkspace}
          members={activeBoardMembers}
          selectedViews={selectedViews}
          onSoloView={handleSoloView}
          onUpdateBoardTitle={handleUpdateBoardTitle}
          onToggleStar={handleToggleStar}
          onUpdateBackground={handleUpdateBoardBackground}
          onUpdateBoardVisibility={handleUpdateBoardVisibility}
          onOpenShareModal={() => setIsShareModalOpen(true)}
          onOpenAutomations={handleOpenAutomations}
          onOpenButler={() => setIsButlerModalOpen(true)}
          onExportJson={handleExportJson}
          onExportCsv={handleExportCsv}
          onExportPdf={handleExportPdf}
          onExportMarkdown={handleExportMarkdown}
          onImportBoard={handleImportBoard}
          onOpenLabelsModal={() => setIsLabelsModalOpen(true)}
          activeFilterLabelId={activeFilterLabelId}
          onSelectFilterLabel={setActiveFilterLabelId}
          activeFilterMemberId={activeFilterMemberId}
          onSelectFilterMember={setActiveFilterMemberId}
          onOpenBoardSwitcher={() => setIsBoardSwitcherOpen(true)}
          onBackToHome={handleNavigateToHome}
          onDeleteBoard={triggerDeleteBoard}
          onDuplicateBoard={handleDuplicateBoard}
          currentUser={currentUser}
        />
      )}

      {/* 3. Main Dynamic Content Area (with safe-area bottom padding when native AdMob banner is active) */}
      <main className={`flex-1 flex flex-col overflow-hidden relative transition-all duration-300 ${
        isNative && isNativeBannerLoaded && !currentWorkspace?.isPro && !adMobService.isDeveloperShieldActive() ? 'pb-16' : ''
      }`}>
        {screenMode === 'home' || !currentBoard ? (
          <OffloHome
            boards={visibleBoards}
            currentWorkspace={currentWorkspace}
            workspaces={visibleWorkspaces}
            onSelectBoard={(b) => {
              if (adGateService.canShowNaturalBreakAd() && !currentWorkspace?.isPro) {
                triggerInterstitialAd();
              }
              setCurrentBoardId(b.id);
              setScreenMode('board');
              handleSoloView('board');
            }}
            onCreateBoard={(title, bg, starterLists, automations) => {
              handleCreateBoard(title, bg, starterLists, automations);
              setScreenMode('board');
              handleSoloView('board');
            }}
            onOpenWorkspaceModal={() => setIsWorkspaceModalOpen(true)}
            onOpenShareModal={() => setIsShareModalOpen(true)}
            onDeleteBoard={triggerDeleteBoard}
            onDuplicateBoard={handleDuplicateBoard}
            onCreateWorkspaceClick={() => setIsWorkspaceModalOpen(true)}
            onDeleteWorkspace={triggerDeleteWorkspace}
            onSelectWorkspace={(ws) => setCurrentWorkspaceId(ws.id)}
          />
        ) : (
          <MultiViewWorkspace
            selectedViews={selectedViews}
            layoutOrientation={layoutOrientation}
            onChangeOrientation={setLayoutOrientation}
            splitRatio={splitRatio}
            onChangeSplitRatio={setSplitRatio}
            onToggleView={handleToggleView}
            onSoloView={handleSoloView}
            board={currentBoard}
            cards={cards}
            labels={currentBoard?.labels || []}
            members={activeWorkspaceMembers}
            currentUser={currentUser}
            searchQuery={searchQuery}
            activeFilterLabelId={activeFilterLabelId}
            activeFilterMemberId={activeFilterMemberId}
            onCardClick={handleOpenCard}
            onUpdateCard={handleUpdateCard}
            onDeleteCard={handleDeleteCard}
            onAddCard={handleAddCard}
            onAddList={handleAddList}
            onDeleteList={handleDeleteList}
            onUpdateListTitle={handleUpdateListTitle}
            onMoveCard={handleMoveCard}
            onMoveList={handleMoveList}
            notifications={notifications}
            onSelectNotification={(notif) => {
              setNotifications((prev) =>
                prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n))
              );
              apiService.markNotificationRead(notif.id);
              setIsEmailModalOpen(true);
            }}
            onOpenEmailModal={() => setIsEmailModalOpen(true)}
            onClearNotifications={() => {
              setNotifications([]);
              localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, '[]');
              if (currentUser?.email) apiService.clearNotifications(currentUser.email);
            }}
            onSendAutomatedEmail={(type, recipient, cardTitle, details) => {
              dispatchAutomatedEmail(type, recipient, cardTitle, undefined, details);
            }}
          />
        )}
      </main>

      {/* Google AdMob Sponsored Banner with Rewarded High-eCPM Trigger */}
      {!currentWorkspace?.isPro && (
        <AdMobBanner
          position="bottom"
          onWatchRewarded={() => setIsAdMobRewardedOpen(true)}
        />
      )}

      {/* 4. Bottom Floating Navigation Dock (shown in board mode when mobile sidebar is closed) */}
      {screenMode === 'board' && !isMobileMenuOpen && (
        <BottomDock
          selectedViews={selectedViews}
          onToggleView={handleToggleView}
          onSoloView={handleSoloView}
          layoutOrientation={layoutOrientation}
          onChangeOrientation={setLayoutOrientation}
          splitRatio={splitRatio}
          onChangeSplitRatio={setSplitRatio}
          onOpenBoardSwitcher={() => setIsBoardSwitcherOpen(true)}
          unreadEmailCount={unreadEmailCount}
          onOpenCorporateSuite={() => setShowLeadHunterModal(true)}
          hasBottomAd={isNative && isNativeBannerLoaded && !currentWorkspace?.isPro && !adMobService.isDeveloperShieldActive()}
        />
      )}

      {/* 4b. Milestone Celebration Toast (Non-Intrusive Rewarded Opt-In) */}
      {milestoneToast?.isOpen && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-[80] bg-stone-900 border border-amber-500/50 text-white px-4 py-2.5 rounded-2xl shadow-2xl flex items-center gap-3 backdrop-blur-md animate-in slide-in-from-bottom-5 duration-300">
          <span className="text-xl">🎉</span>
          <div className="text-xs">
            <p className="font-bold text-amber-300">{milestoneToast.count} Tasks Crushed!</p>
            <p className="text-[11px] text-stone-300">Claim a Free Milestone Reward 🎁</p>
          </div>
          <button
            onClick={() => {
              setMilestoneToast(null);
              setIsAdMobRewardedOpen(true);
            }}
            className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-extrabold text-xs shadow transition cursor-pointer"
          >
            Claim 🎁
          </button>
          <button
            onClick={() => setMilestoneToast(null)}
            className="p-1 text-stone-400 hover:text-white cursor-pointer"
            title="Dismiss"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* 5. Live Automated Email Toast Alert */}
      {toastMessage && (
        <div
          id="toast-automated-email"
          className="fixed top-14 right-4 z-50 bg-[#1e293b] border border-blue-500 text-white p-3.5 rounded-xl shadow-2xl max-w-sm flex items-start gap-3 animate-in fade-in slide-in-from-top-2 duration-200"
        >
          <div className="w-7 h-7 rounded-lg bg-blue-600/20 text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
            <Mail className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-white flex items-center gap-1.5">
              <span>Automated Email Dispatched</span>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            </p>
            <p className="text-xs text-slate-200 line-clamp-1 mt-0.5">{toastMessage.title}</p>
            <p className="text-[11px] text-slate-400 truncate">Sent to: {toastMessage.recipient}</p>
          </div>
          <button
            onClick={() => setToastMessage(null)}
            className="text-slate-400 hover:text-white p-0.5 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Realtime Sync Status Notification */}
      {syncNotification && (
        <div className="fixed bottom-16 right-4 z-50 bg-[#0f172a]/95 border border-emerald-500/50 text-white px-3.5 py-2 rounded-xl shadow-2xl text-xs flex items-center gap-2 backdrop-blur-md">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          <span className="font-medium text-emerald-300">{syncNotification}</span>
        </div>
      )}

      {/* 6. Card Detail Modal */}
      {selectedCard && (
        <CardDetailModal
          card={selectedCard}
          list={currentBoard?.lists?.find((l) => l.id === selectedCard.listId)}
          allLists={currentBoard?.lists || []}
          onMoveCardToList={(targetListId) => {
            if (selectedCard && selectedCard.listId !== targetListId) {
              handleMoveCard(selectedCard.id, selectedCard.listId, targetListId, 0);
              setSelectedCard((prev) => (prev ? { ...prev, listId: targetListId } : null));
            }
          }}
          labels={currentBoard?.labels || []}
          members={activeWorkspaceMembers}
          currentUser={currentUser}
          initialTab={selectedCardTab}
          onClose={() => setSelectedCard(null)}
          onOpenFullScreenEngineering={() => {
            setSelectedCard(null);
            handleSoloView('engineering');
          }}
          onUpdateCard={handleUpdateCard}
          onDeleteCard={handleDeleteCard}
          onOpenLabelsModal={() => setIsLabelsModalOpen(true)}
          onSendAutomatedEmail={(type, recipient, cardTitle, details) => {
            dispatchAutomatedEmail(type, recipient, cardTitle, undefined, details);
          }}
          onOpenDocGenerator={(cid) => handleOpenDocModal(cid)}
          onOpenDemoStudio={(cid) => handleOpenDemoModal(cid)}
        />
      )}

      {/* 6.5. Simple In-App Notification Center (Platform Standard) */}
      <NotificationCenterModal
        isOpen={isNotificationCenterOpen}
        onClose={() => setIsNotificationCenterOpen(false)}
        notifications={notifications}
        currentUser={currentUser}
        onMarkAsRead={(id) => {
          setNotifications((prev) =>
            prev.map((n) => (n.id === id ? { ...n, read: true } : n))
          );
          apiService.markNotificationRead(id);
        }}
        onMarkAllAsRead={() => {
          setNotifications((prev) =>
            prev.map((n) => {
              const myEmail = (currentUser?.email || '').toLowerCase().trim();
              const myName = (currentUser?.name || '').toLowerCase().trim();
              const targetEmail = (n.toEmail || '').toLowerCase().trim();
              const targetName = (n.toName || '').toLowerCase().trim();
              if ((myEmail && targetEmail === myEmail) || (myName && targetName === myName)) {
                return { ...n, read: true };
              }
              return n;
            })
          );
          if (currentUser?.email) {
            apiService.markAllNotificationsRead(currentUser.email);
          }
        }}
        onClearNotifications={() => {
          setNotifications((prev) => {
            const myEmail = (currentUser?.email || '').toLowerCase().trim();
            const myName = (currentUser?.name || '').toLowerCase().trim();
            const remaining = prev.filter((n) => {
              const targetEmail = (n.toEmail || '').toLowerCase().trim();
              const targetName = (n.toName || '').toLowerCase().trim();
              const isMine = (myEmail && targetEmail === myEmail) || (myName && targetName === myName);
              return !isMine;
            });
            localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(remaining));
            return remaining;
          });
          if (currentUser?.email) {
            apiService.clearNotifications(currentUser.email);
          }
        }}
        onDeleteNotification={(id) => {
          setNotifications((prev) => {
            const next = prev.filter((n) => n.id !== id);
            localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(next));
            return next;
          });
          apiService.deleteNotification(id);
        }}
        onSelectNotification={(notif) => {
          if (notif.cardTitle) {
            const foundCard = (Object.values(cards) as Card[]).find(
              (c) => c && c.title && c.title.toLowerCase() === notif.cardTitle?.toLowerCase()
            );
            if (foundCard) {
              setSelectedCard(foundCard);
              setScreenMode('board');
            }
          }
        }}
      />

      {/* 7. Automated Email Modal & Inspector */}
      {isEmailModalOpen && (
        <AutomatedEmailModal
          notifications={notifications}
          settings={automationSettings}
          onUpdateSettings={(newSettings) => {
            setAutomationSettings(newSettings);
            apiService.saveSettings(newSettings);
          }}
          onClose={() => setIsEmailModalOpen(false)}
          onTriggerTestEmail={handleTriggerTestEmail}
          onMarkAllRead={() => {
            setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
          }}
          currentUser={currentUser}
        />
      )}

      {/* 8. Custom Labels Manager Modal */}
      {isLabelsModalOpen && currentBoard && (
        <CustomLabelsModal
          labels={currentBoard.labels || []}
          onSaveLabel={handleSaveLabel}
          onDeleteLabel={handleDeleteLabel}
          onClose={() => setIsLabelsModalOpen(false)}
        />
      )}

      {/* 9. Share & Team Collaboration Modal */}
      {isShareModalOpen && currentBoard && (
        <ShareModal
          board={currentBoard}
          workspace={currentWorkspace}
          members={activeBoardMembers}
          currentUser={currentUser}
          onInviteMember={handleInviteMember}
          onRemoveMember={handleRemoveWorkspaceMember}
          onUpdateRole={handleUpdateWorkspaceMemberRole}
          onTransferOwnership={handleTransferWorkspaceOwnership}
          onFilterByMember={(mId) => {
            setActiveFilterMemberId(mId);
            setIsShareModalOpen(false);
          }}
          onResendInvite={(m) => {
            dispatchAutomatedEmail('member_invited', m, undefined, undefined, m.role);
            setSyncNotification(`✉️ Invitation email dispatched to ${m.email}`);
            setTimeout(() => setSyncNotification(null), 3000);
          }}
          onUpdateBoard={(updatedBoard) => {
            setBoards((prev) =>
              prev.map((b) => (b.id === updatedBoard.id ? updatedBoard : b))
            );
            apiService.saveBoard(updatedBoard);
          }}
          onClose={() => setIsShareModalOpen(false)}
        />
      )}

      {/* 10. Switch Boards Modal */}
      {isBoardSwitcherOpen && (
        <BoardSwitcherModal
          boards={visibleBoards}
          currentBoard={currentBoard}
          workspace={currentWorkspace}
          onSelectBoard={(b) => {
            setCurrentBoardId(b.id);
            setActiveView('board');
          }}
          onCreateBoard={handleCreateBoard}
          onJoinLink={(urlOrCode) => {
            try {
              let cleanUrl = urlOrCode.trim();
              if (!cleanUrl.startsWith('http') && !cleanUrl.startsWith('offlo://')) {
                cleanUrl = `https://offlo.techorbitpvt.com/?${cleanUrl}`;
              }
              let params: URLSearchParams;
              if (cleanUrl.includes('?')) {
                params = new URLSearchParams(cleanUrl.substring(cleanUrl.indexOf('?')));
              } else {
                params = new URL(cleanUrl).searchParams;
              }
              const joinParam = params.get('join');
              const bid = params.get('bid') || params.get('boardId');
              const wsId = params.get('ws') || params.get('workspaceId');
              const role = ((params.get('role') as Role) || 'Member');
              const token = params.get('token') || undefined;

              if (joinParam === 'workspace' && wsId) {
                setPendingInvite({ joinType: 'workspace', workspaceId: wsId, role, token });
              } else if (bid) {
                setPendingInvite({ joinType: 'board', boardId: bid, workspaceId: wsId || undefined, role, token });
              } else {
                alert('Invalid invite link. Please ensure the link contains a board ID.');
              }
            } catch {
              alert('Could not parse invite link format.');
            }
          }}
          onClose={() => setIsBoardSwitcherOpen(false)}
        />
      )}

      {/* 11. Workspace Settings Modal */}
      {isWorkspaceModalOpen && (
        <WorkspaceModal
          workspace={currentWorkspace}
          workspaces={visibleWorkspaces}
          boards={visibleBoards}
          cards={cards}
          allMembers={activeWorkspaceMembers}
          currentUser={currentUser}
          onSelectWorkspace={(ws) => {
            setCurrentWorkspaceId(ws.id);
            const firstBoard = visibleBoards.find((b) => ws.boardIds.includes(b.id)) || boards.find((b) => ws.boardIds.includes(b.id));
            if (firstBoard) setCurrentBoardId(firstBoard.id);
          }}
          onCreateWorkspace={handleCreateWorkspace}
          onUpdateWorkspace={(updated) => {
            setWorkspaces((prev) =>
              prev.map((w) => (w.id === updated.id ? updated : w))
            );
            apiService.saveWorkspace(updated);
          }}
          onDeleteWorkspace={(wsId) => {
            const wsToDelete = workspaces.find((w) => w.id === wsId);
            if (wsToDelete && (wsToDelete.type === 'personal' || wsToDelete.id.startsWith('ws-personal'))) {
              alert('Personal workspaces cannot be deleted.');
              return;
            }
            triggerDeleteWorkspace(wsId);
          }}
          onSelectBoard={(b) => {
            setCurrentBoardId(b.id);
            setScreenMode('board');
            handleSoloView('board');
          }}
          onCreateBoardInWorkspace={(title, bg) => {
            handleCreateBoard(title, bg);
            setScreenMode('board');
            handleSoloView('board');
          }}
          onDeleteBoard={triggerDeleteBoard}
          onDuplicateBoard={handleDuplicateBoard}
          onInviteMemberToWorkspace={handleInviteWorkspaceMember}
          onResetWorkspaceShareToken={handleResetWorkspaceShareToken}
          onClose={() => setIsWorkspaceModalOpen(false)}
        />
      )}

      {/* 12. Real-time Authentication & Active Users Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        isEntranceOnly={false}
        onClose={() => setIsAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
        allMembers={members}
        currentUser={currentUser}
        inviteContext={
          pendingInvite
            ? {
                boardTitle: boards.find((b) => b.id === pendingInvite.boardId)?.title,
                role: pendingInvite.role,
              }
            : undefined
        }
      />

      {/* 13. Destructive Deletion Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={deleteConfirmState.isOpen}
        itemType={deleteConfirmState.itemType}
        itemTitle={deleteConfirmState.itemTitle}
        affectedCountText={deleteConfirmState.affectedCountText}
        onConfirm={async () => {
          if (deleteConfirmState.itemType === 'board') {
            await handleDeleteBoard(deleteConfirmState.itemId);
          } else {
            await handleDeleteWorkspace(deleteConfirmState.itemId);
          }
        }}
        onClose={() =>
          setDeleteConfirmState((prev) => ({ ...prev, isOpen: false }))
        }
      />

      {/* 14-20. Lazy Loaded Feature & Corporate Modals */}
      <React.Suspense fallback={null}>
        {showDocModal && (
          <DocumentGeneratorModal
            isOpen={showDocModal}
            onClose={() => setShowDocModal(false)}
            cards={cards}
            currentWorkspace={currentWorkspace}
            initialCardId={docCardId}
            onDocumentAttached={(_cardId, docTitle) => {
              setSyncNotification(`✓ Attached ${docTitle} to Card!`);
              setTimeout(() => setSyncNotification(null), 3000);
            }}
          />
        )}

        {showDemoModal && (
          <DemoStudioModal
            isOpen={showDemoModal}
            onClose={() => setShowDemoModal(false)}
            cards={cards}
            currentWorkspace={currentWorkspace}
            initialCardId={demoCardId}
            initialLead={demoLead}
            onSendPitch={handleSendPitch}
          />
        )}

        {showLeadHunterModal && (
          <LeadHunterModal
            isOpen={showLeadHunterModal}
            onClose={() => setShowLeadHunterModal(false)}
            currentWorkspace={currentWorkspace}
            currentBoard={currentBoard}
            onLeadConvertedToCard={handleLeadConvertedToCard}
            onLaunchDemoStudio={(lead) => {
              setShowLeadHunterModal(false);
              handleOpenDemoModal(undefined, lead);
            }}
          />
        )}

        {showColdPitchModal && (
          <ColdPitchModal
            isOpen={showColdPitchModal}
            onClose={() => setShowColdPitchModal(false)}
            pitchData={pitchData}
            onSentSuccess={() => {
              setSyncNotification('✓ Pitch successfully transmitted via SMTP!');
              setTimeout(() => setSyncNotification(null), 4000);
              confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
            }}
          />
        )}

        {showAutopilotModal && (
          <AutopilotControlModal
            isOpen={showAutopilotModal}
            onClose={() => setShowAutopilotModal(false)}
            onPreviewPitch={(item) => {
              handleSendPitch({
                toEmail: item.to_email,
                toName: item.to_name,
                subject: item.subject,
                bodyHtml: item.body_html,
              });
            }}
          />
        )}

        {/* 19. Google AdMob Full-Screen Interstitial Ad Modal */}
        <AdMobInterstitialModal
          isOpen={isAdMobInterstitialOpen}
          onClose={() => setIsAdMobInterstitialOpen(false)}
        />

        {/* 20. Google AdMob High-Paying Rewarded Ad Modal ($15-$40+ eCPM) */}
        <AdMobRewardedModal
          isOpen={isAdMobRewardedOpen}
          onClose={() => setIsAdMobRewardedOpen(false)}
          rewardTitle="1 Milestone Reward Badge"
          onRewardClaimed={() => {
            setSyncNotification('🎁 Milestone Reward Badge unlocked!');
            setTimeout(() => setSyncNotification(null), 4000);
          }}
        />

        {/* 20b. Rewarded Ad Unlock Modal for High-Res PDF/CSV Export */}
        {isExportAdUnlockOpen && (
          <AdUnlockModal
            isOpen={isExportAdUnlockOpen}
            onClose={() => {
              setIsExportAdUnlockOpen(false);
              pendingExportActionRef.current = null;
            }}
            featureType="export"
            onUnlocked={() => {
              setIsExportAdUnlockOpen(false);
              if (pendingExportActionRef.current) {
                pendingExportActionRef.current();
                pendingExportActionRef.current = null;
              }
            }}
          />
        )}

        {/* 20. Offlo Butler Automations Modal */}
        {isButlerModalOpen && (
          <ButlerAutomationModal
            isOpen={isButlerModalOpen}
            onClose={() => setIsButlerModalOpen(false)}
            rules={butlerRules}
            onToggleRule={handleToggleButlerRule}
            onTriggerTestRule={handleTriggerTestButlerRule}
            onTriggerDailyRoutines={() => handleTriggerDailyRoutines(true)}
          />
        )}

        {/* 21. Viral In-App 5-Star Review Modal (Triggered on task completion) */}
        <InAppReviewModal
          isOpen={isReviewModalOpen}
          onClose={() => setIsReviewModalOpen(false)}
          completedCount={completedTasksCount}
        />

        {/* 22. In-App Update Prompt Modal (Triggers when new versionCode is published on Play Store) */}
        {pendingUpdate && (
          <UpdatePromptModal
            updateResult={pendingUpdate}
            onClose={() => setPendingUpdate(null)}
          />
        )}

        {/* 22b. Floating In-App Update Downloaded Banner */}
        {isUpdateDownloaded && (
          <InAppUpdateBanner onDismiss={() => setIsUpdateDownloaded(false)} />
        )}

        {/* 24. Global Multilingual Selector Modal (178 Countries Supported) */}
        <LanguageSelectorModal
          isOpen={isLanguageModalOpen}
          onClose={() => setIsLanguageModalOpen(false)}
        />

        {/* 25. Wall of Love & VIP Supporter Review Modal */}
        <WallOfLoveModal
          isOpen={isWallOfLoveOpen}
          onClose={() => setIsWallOfLoveOpen(false)}
          onWriteReview={() => {
            setIsWallOfLoveOpen(false);
            setIsReviewModalOpen(true);
          }}
        />
      </React.Suspense>
    </div>
  );
}
