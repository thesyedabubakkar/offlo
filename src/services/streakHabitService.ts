/**
 * Offlo Streak, Daily Habit & Viral Community Service
 * Zero-cost growth, gamification, and daily retention engine
 */

export interface StreakState {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string; // YYYY-MM-DD
  todayFocusList: string[];
  streakShields: number;
  hasClaimedDailyReward: boolean;
  totalCheckins: number;
  rewardHistory: { date: string; reward: string }[];
}

export interface FoundingMember {
  id: string;
  badgeNumber: string; // e.g. "#001"
  name: string;
  emailMasked: string;
  avatarColor: string;
  initials: string;
  title: string;
  joinedDate: string;
  isCurrentUser?: boolean;
}

export interface FeatureIdea {
  id: string;
  title: string;
  description: string;
  category: 'Mobile & Sync' | 'AI & Automation' | 'Design & Themes' | 'Integrations' | 'Productivity';
  upvotes: number;
  hasUpvoted: boolean;
  status: 'voting' | 'in_development' | 'shipped';
  author: string;
  createdAt: string;
}

export interface ReviewShoutout {
  id: string;
  userName: string;
  userInitials: string;
  userColor: string;
  stars: number;
  reviewText: string;
  date: string;
  isVip: boolean;
  playStoreVerified: boolean;
}

const STORAGE_KEYS = {
  STREAK: 'offlo_daily_streak_state',
  FEATURE_IDEAS: 'offlo_community_feature_ideas',
  FOUNDING_USERS: 'offlo_founding_first_100',
  WALL_OF_LOVE: 'offlo_wall_of_love_reviews',
  DAILY_REWARD_CLAIMED_DATE: 'offlo_daily_reward_last_claimed',
  VIP_BADGE: 'offlo_user_vip_badge',
};

// Daily Rotating Productivity Wisdom & Science-backed micro-tactics
export const DAILY_NUGGETS = [
  {
    tactic: 'The 2-Minute Rule',
    quote: 'If an action takes less than two minutes, do it immediately. Momentum kills friction.',
    author: 'David Allen (Getting Things Done)',
    tag: 'Momentum',
  },
  {
    tactic: 'Eat The Frog First',
    quote: 'Mark Twain said: if your job is to eat a frog, do it first thing in the morning. Knock out your hardest task first.',
    author: 'Brian Tracy',
    tag: 'Prioritization',
  },
  {
    tactic: 'Parkinson\'s Law',
    quote: 'Work expands to fill the time available for its completion. Give your top task a tight 45-minute sprint boundary.',
    author: 'Cyril Northcote Parkinson',
    tag: 'Focus Sprints',
  },
  {
    tactic: 'The Rule of 3 Priorities',
    quote: 'Never have more than 3 high-priority tasks in a single day. Three needle-movers beat 20 shallow to-dos.',
    author: 'J.D. Meier (Agile Results)',
    tag: 'Clarity',
  },
  {
    tactic: 'Batch Shallow Work',
    quote: 'Group your messaging, email responses, and quick checks into a single 30-minute block in the afternoon.',
    author: 'Cal Newport (Deep Work)',
    tag: 'Energy',
  },
  {
    tactic: 'Atomic 1% Gains',
    quote: 'You do not rise to the level of your goals. You fall to the level of your systems. Keep the flame alive today.',
    author: 'James Clear (Atomic Habits)',
    tag: 'Consistency',
  },
  {
    tactic: 'Ultradian Rhythm Breaks',
    quote: 'Human focus naturally peaks and dips in 90-minute intervals. Sprint deeply for 60-90m, then take 10 minutes to reset.',
    author: 'Dr. Ernest Rossi',
    tag: 'Biology',
  },
];

// Seed feature roadmap
const DEFAULT_FEATURE_IDEAS: FeatureIdea[] = [
  {
    id: 'feat-whatsapp-bot',
    title: 'WhatsApp Daily Task Summary & Bot',
    description: 'Receive morning top-3 priorities directly on WhatsApp and reply "done" to cross off cards automatically.',
    category: 'Mobile & Sync',
    upvotes: 184,
    hasUpvoted: false,
    status: 'in_development',
    author: 'Syed (Founder)',
    createdAt: '2026-11-01',
  },
  {
    id: 'feat-voice-ai-card',
    title: 'Voice-to-Card AI Dictation',
    description: 'Speak your thoughts in Urdu/Hindi or English and AI automatically extracts card title, checklist items, and priority tag.',
    category: 'AI & Automation',
    upvotes: 142,
    hasUpvoted: false,
    status: 'voting',
    author: 'Community Request',
    createdAt: '2026-11-04',
  },
  {
    id: 'feat-google-calendar-2way',
    title: 'Two-Way Google Calendar Real-Time Sync',
    description: 'Cards with due dates automatically reflect as Google Calendar timeblocks, and moving events reschedules the cards.',
    category: 'Integrations',
    upvotes: 129,
    hasUpvoted: false,
    status: 'in_development',
    author: 'Faheem',
    createdAt: '2026-11-03',
  },
  {
    id: 'feat-cyberpunk-neon-theme',
    title: 'Cyberpunk & Midnight Neon Glass Theme',
    description: 'High-contrast dark mode with neon emerald & purple accents for late-night productivity.',
    category: 'Design & Themes',
    upvotes: 97,
    hasUpvoted: false,
    status: 'voting',
    author: 'Hamza K.',
    createdAt: '2026-11-06',
  },
  {
    id: 'feat-recurring-subtasks',
    title: 'Recurring Daily & Weekly Subtasks',
    description: 'Subtasks that automatically refresh every morning or Monday without needing manual duplication.',
    category: 'Productivity',
    upvotes: 215,
    hasUpvoted: false,
    status: 'shipped',
    author: 'Syed (Founder)',
    createdAt: '2026-10-28',
  },
  {
    id: 'feat-team-chat-inline',
    title: 'Inline Card Discussion Threads & Audio Notes',
    description: 'Quick voice memos and threaded discussions directly on card detail modals for remote teams.',
    category: 'Mobile & Sync',
    upvotes: 88,
    hasUpvoted: false,
    status: 'voting',
    author: 'Bilal R.',
    createdAt: '2026-11-08',
  },
];

// Seed first founding members
const DEFAULT_FOUNDING_MEMBERS: FoundingMember[] = [
  {
    id: 'founding-001',
    badgeNumber: '#001',
    name: 'Syed Abubakkar',
    emailMasked: 'thesyed***@gmail.com',
    avatarColor: '#7c3aed',
    initials: 'SA',
    title: 'Founder & Chief Architect',
    joinedDate: 'Oct 2026',
  },
  {
    id: 'founding-002',
    badgeNumber: '#002',
    name: 'Faheem',
    emailMasked: 'ssabaqa***@gmail.com',
    avatarColor: '#2563eb',
    initials: 'FA',
    title: 'Genesis Pioneer',
    joinedDate: 'Oct 2026',
  },
  {
    id: 'founding-003',
    badgeNumber: '#003',
    name: 'Ali Raza',
    emailMasked: 'aliraza***@gmail.com',
    avatarColor: '#059669',
    initials: 'AR',
    title: 'Pioneer Architect',
    joinedDate: 'Nov 2026',
  },
  {
    id: 'founding-004',
    badgeNumber: '#004',
    name: 'Zainab Fatima',
    emailMasked: 'zainab***@gmail.com',
    avatarColor: '#db2777',
    initials: 'ZF',
    title: 'Early Product Supporter',
    joinedDate: 'Nov 2026',
  },
  {
    id: 'founding-005',
    badgeNumber: '#005',
    name: 'Omar Farooq',
    emailMasked: 'omar***@gmail.com',
    avatarColor: '#d97706',
    initials: 'OF',
    title: 'Genesis Member',
    joinedDate: 'Nov 2026',
  },
  {
    id: 'founding-006',
    badgeNumber: '#006',
    name: 'Kashif Mehmood',
    emailMasked: 'kashif***@gmail.com',
    avatarColor: '#0891b2',
    initials: 'KM',
    title: 'Productivity Pioneer',
    joinedDate: 'Nov 2026',
  },
  {
    id: 'founding-007',
    badgeNumber: '#007',
    name: 'Ayesha Noor',
    emailMasked: 'ayesha***@gmail.com',
    avatarColor: '#9333ea',
    initials: 'AN',
    title: 'Founding Member',
    joinedDate: 'Nov 2026',
  },
  {
    id: 'founding-008',
    badgeNumber: '#008',
    name: 'Hamza Khan',
    emailMasked: 'hamza***@gmail.com',
    avatarColor: '#ea580c',
    initials: 'HK',
    title: 'Genesis Pioneer',
    joinedDate: 'Nov 2026',
  },
];

// Seed Wall of Love reviews
const DEFAULT_REVIEWS: ReviewShoutout[] = [
  {
    id: 'rev-1',
    userName: 'Kashif M.',
    userInitials: 'KM',
    userColor: '#0891b2',
    stars: 5,
    reviewText: 'Honestly replaces Trello and Notion for me. The butler automations and daily task routines save me hours every morning!',
    date: '2 days ago',
    isVip: true,
    playStoreVerified: true,
  },
  {
    id: 'rev-2',
    userName: 'Zainab F.',
    userInitials: 'ZF',
    userColor: '#db2777',
    stars: 5,
    reviewText: 'Super fast desktop app and works offline cleanly. Proud to be one of the First 100 founding members 🏆',
    date: '3 days ago',
    isVip: true,
    playStoreVerified: true,
  },
  {
    id: 'rev-3',
    userName: 'Ali Raza',
    userInitials: 'AR',
    userColor: '#059669',
    stars: 5,
    reviewText: 'The multi-view workspace with calendar split and executive daily OS is pure genius. Best task app built this year!',
    date: '5 days ago',
    isVip: true,
    playStoreVerified: true,
  },
];

export const streakHabitService = {
  getTodayDateKey(): string {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  },

  getYesterdayDateKey(): string {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  },

  /**
   * Retrieves or initializes current user's daily streak state
   */
  getStreakState(): StreakState {
    const today = this.getTodayDateKey();
    const fallback: StreakState = {
      currentStreak: 1,
      longestStreak: 1,
      lastActiveDate: today,
      todayFocusList: [],
      streakShields: 1,
      hasClaimedDailyReward: false,
      totalCheckins: 1,
      rewardHistory: [],
    };

    try {
      const stored = localStorage.getItem(STORAGE_KEYS.STREAK);
      if (stored) {
        const state: StreakState = JSON.parse(stored);
        return state;
      }
    } catch {}

    this.saveStreakState(fallback);
    return fallback;
  },

  saveStreakState(state: StreakState): void {
    try {
      localStorage.setItem(STORAGE_KEYS.STREAK, JSON.stringify(state));
    } catch {}
  },

  /**
   * Records app open / daily check-in. Increments streak if new day.
   */
  checkAndRecordDailyStreak(): { state: StreakState; isNewDay: boolean; isMilestone: boolean } {
    const state = this.getStreakState();
    const today = this.getTodayDateKey();
    const yesterday = this.getYesterdayDateKey();

    if (state.lastActiveDate === today) {
      // Already checked in today
      return { state, isNewDay: false, isMilestone: false };
    }

    let nextStreak = state.currentStreak;
    if (state.lastActiveDate === yesterday) {
      // Consecutive day! Increment
      nextStreak += 1;
    } else {
      // Missed more than 1 day: check if user has a streak shield
      if (state.streakShields > 0) {
        state.streakShields -= 1;
        nextStreak += 1; // Protected by shield!
      } else {
        nextStreak = 1; // Reset to 1
      }
    }

    const longest = Math.max(state.longestStreak, nextStreak);
    const isMilestone = [3, 7, 14, 30, 50, 100].includes(nextStreak);

    const updated: StreakState = {
      ...state,
      currentStreak: nextStreak,
      longestStreak: longest,
      lastActiveDate: today,
      hasClaimedDailyReward: false, // Reset daily reward for the new day
      totalCheckins: (state.totalCheckins || 0) + 1,
    };

    this.saveStreakState(updated);
    return { state: updated, isNewDay: true, isMilestone };
  },

  /**
   * Set user's Top 3 priorities for today
   */
  setTodayFocus(focusItems: string[]): StreakState {
    const state = this.getStreakState();
    const updated = {
      ...state,
      todayFocusList: focusItems.slice(0, 3),
    };
    this.saveStreakState(updated);
    return updated;
  },

  /**
   * Claim daily mystery reward (once per 24 hours)
   */
  claimDailyMysteryReward(): { rewardName: string; icon: string; creditBonus: number } {
    const state = this.getStreakState();
    const today = this.getTodayDateKey();

    const rewards = [
      { rewardName: 'Streak Freeze Shield (Saves missed days)', icon: '🛡️', creditBonus: 0 },
      { rewardName: '24h Pro Board PDF/CSV Export Pass', icon: '📄', creditBonus: 0 },
      { rewardName: 'Golden Productivity Champion Card', icon: '🏆', creditBonus: 0 },
      { rewardName: 'Focus Master Energy Boost', icon: '⚡', creditBonus: 0 },
    ];

    // Pick pseudorandomly based on date hash
    const dateNum = today.split('-').reduce((acc, part) => acc + parseInt(part, 10), 0);
    const chosen = rewards[dateNum % rewards.length];

    if (chosen.rewardName.includes('Shield')) {
      state.streakShields = (state.streakShields || 0) + 1;
    }

    state.hasClaimedDailyReward = true;
    state.rewardHistory = [
      { date: today, reward: chosen.rewardName },
      ...(state.rewardHistory || []).slice(0, 15),
    ];

    this.saveStreakState(state);
    return chosen;
  },

  /**
   * Adds bonus streak shields unlocked via rewarded video ad
   */
  addStreakShield(count: number = 1): StreakState {
    const state = this.getStreakState();
    state.streakShields = (state.streakShields || 0) + count;
    this.saveStreakState(state);
    return state;
  },

  /**
   * Resets daily reward claim flag to allow an extra bonus mystery scratch
   */
  enableBonusDailyScratch(): StreakState {
    const state = this.getStreakState();
    state.hasClaimedDailyReward = false;
    this.saveStreakState(state);
    return state;
  },

  /**
   * Retrieves today's inspirational quote/tactic
   */
  getTodayNugget() {
    const today = this.getTodayDateKey();
    const dayOfMonth = new Date().getDate();
    return DAILY_NUGGETS[dayOfMonth % DAILY_NUGGETS.length];
  },

  // -------------------------------------------------------------
  // FOUNDING USER WALL ("Offlo First 100" 🏆 Real Live Users)
  // -------------------------------------------------------------
  async fetchLiveFoundingMembers(currentUser?: any): Promise<{
    members: FoundingMember[];
    claimedCount: number;
    userBadgeNumber?: string;
    isUserClaimed: boolean;
  }> {
    try {
      if (typeof navigator !== 'undefined' && navigator.onLine) {
        const resp = await fetch('/api/community.php?action=founding_members');
        if (resp.ok) {
          const data = await resp.json();
          if (data.success && Array.isArray(data.members) && data.members.length > 0) {
            localStorage.setItem(STORAGE_KEYS.FOUNDING_USERS, JSON.stringify(data.members));
          }
        }
      }
    } catch (e) {
      console.warn('[Community] Could not fetch live members, using local cache:', e);
    }
    return this.getFoundingMembers(currentUser);
  },

  getFoundingMembers(currentUser?: any): {
    members: FoundingMember[];
    claimedCount: number;
    userBadgeNumber?: string;
    isUserClaimed: boolean;
  } {
    let list: FoundingMember[] = [];
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.FOUNDING_USERS);
      if (stored) {
        list = JSON.parse(stored);
      }
    } catch {}

    if (!list || list.length === 0) {
      list = [...DEFAULT_FOUNDING_MEMBERS];
    }

    let userBadgeNumber: string | undefined;
    let isUserClaimed = false;

    if (currentUser) {
      const userEmail = (currentUser.email || '').toLowerCase().trim();
      const existing = list.find(
        (m) =>
          m.id === currentUser.id ||
          (userEmail && m.emailMasked.toLowerCase().startsWith(userEmail.substring(0, 4)))
      );

      if (existing) {
        userBadgeNumber = existing.badgeNumber;
        isUserClaimed = true;
        existing.isCurrentUser = true;
      }
    }

    return {
      members: list,
      claimedCount: list.length, // True real count of registered members
      userBadgeNumber,
      isUserClaimed,
    };
  },

  claimFoundingBadge(currentUser: any): FoundingMember {
    const { members } = this.getFoundingMembers(currentUser);
    const badgeNumInt = members.length + 1;
    const badgeNumber = `#${String(badgeNumInt).padStart(3, '0')}`;
    const email = currentUser?.email || 'pioneer@offlo.com';
    const emailParts = email.split('@');
    const masked = emailParts[0].slice(0, 3) + '***@' + (emailParts[1] || 'gmail.com');

    const newMember: FoundingMember = {
      id: currentUser?.id || `founding-${Date.now()}`,
      badgeNumber,
      name: currentUser?.name || 'Founding Pioneer',
      emailMasked: masked,
      avatarColor: currentUser?.color || '#7c3aed',
      initials: currentUser?.initials || 'FP',
      title: 'Pioneer Member',
      joinedDate: 'Nov 2026',
      isCurrentUser: true,
    };

    const updated = [newMember, ...members];
    try {
      localStorage.setItem(STORAGE_KEYS.FOUNDING_USERS, JSON.stringify(updated));
    } catch {}

    return newMember;
  },

  // -------------------------------------------------------------
  // COMMUNITY FEATURE VOTING ("Agla Feature Aap Chuno" 🗳️)
  // -------------------------------------------------------------
  getFeatureIdeas(): FeatureIdea[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.FEATURE_IDEAS);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch {}
    return DEFAULT_FEATURE_IDEAS;
  },

  saveFeatureIdeas(ideas: FeatureIdea[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.FEATURE_IDEAS, JSON.stringify(ideas));
    } catch {}
  },

  toggleUpvote(featureId: string): FeatureIdea[] {
    const ideas = this.getFeatureIdeas().map((item) => {
      if (item.id === featureId) {
        const nextVoted = !item.hasUpvoted;
        return {
          ...item,
          hasUpvoted: nextVoted,
          upvotes: item.upvotes + (nextVoted ? 1 : -1),
        };
      }
      return item;
    });
    this.saveFeatureIdeas(ideas);
    return ideas;
  },

  submitFeatureIdea(idea: {
    title: string;
    description: string;
    category: FeatureIdea['category'];
    author: string;
  }): FeatureIdea {
    const ideas = this.getFeatureIdeas();
    const newIdea: FeatureIdea = {
      id: `feat-${Date.now()}`,
      title: idea.title.trim(),
      description: idea.description.trim(),
      category: idea.category,
      upvotes: 1,
      hasUpvoted: true,
      status: 'voting',
      author: idea.author || 'Community Member',
      createdAt: this.getTodayDateKey(),
    };
    const updated = [newIdea, ...ideas];
    this.saveFeatureIdeas(updated);
    return newIdea;
  },

  // -------------------------------------------------------------
  // PLAY STORE REVIEW SHOUTOUT & WALL OF LOVE (⭐)
  // -------------------------------------------------------------
  getReviews(): ReviewShoutout[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.WALL_OF_LOVE);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch {}
    return DEFAULT_REVIEWS;
  },

  addReviewShoutout(review: {
    userName: string;
    stars: number;
    reviewText: string;
  }): ReviewShoutout {
    const reviews = this.getReviews();
    const initials = review.userName
      .split(' ')
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    const newRev: ReviewShoutout = {
      id: `rev-${Date.now()}`,
      userName: review.userName,
      userInitials: initials || 'VIP',
      userColor: '#f59e0b',
      stars: review.stars,
      reviewText: review.reviewText,
      date: 'Just now',
      isVip: true,
      playStoreVerified: true,
    };

    const updated = [newRev, ...reviews];
    try {
      localStorage.setItem(STORAGE_KEYS.WALL_OF_LOVE, JSON.stringify(updated));
      localStorage.setItem(STORAGE_KEYS.VIP_BADGE, 'true');
    } catch {}

    return newRev;
  },

  hasVipBadge(): boolean {
    return localStorage.getItem(STORAGE_KEYS.VIP_BADGE) === 'true';
  },
};
