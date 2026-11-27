import { Board, Card } from '../types';

export interface DailyRoutineConfig {
  id: string;
  title: string;
  description: string;
  timeOfDay: string; // e.g. "08:30"
  enabled: boolean;
  targetListTitle: string; // e.g. "Today's Top 3 Priorities" or "To Do"
  assignToCurrentUser: boolean;
  checklistItems: string[];
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  tag: string;
}

export interface DailyExecutionLog {
  id: string;
  timestamp: string;
  routineName: string;
  tasksCreated: number;
  tasksEscalated: number;
  boardTitle: string;
  status: 'success' | 'warning' | 'skipped';
}

const STORAGE_KEY_LAST_RUN = 'offlo_daily_automation_last_run';
const STORAGE_KEY_CONFIG = 'offlo_daily_routines_config';
const STORAGE_KEY_LOGS = 'offlo_daily_execution_history';

export const DEFAULT_DAILY_ROUTINES: DailyRoutineConfig[] = [
  {
    id: 'routine-morning-triage',
    title: '🌅 Morning Triage & Priority Lock',
    description: 'Generates today\'s primary outcome card with structured morning planning checklist.',
    timeOfDay: '08:30',
    enabled: true,
    targetListTitle: 'Today\'s Top 3 Priorities',
    assignToCurrentUser: true,
    checklistItems: [
      'Lock in top 3 non-negotiable outcomes for today',
      'Unblock team dependencies & clear urgent emails',
      'Execute 90-minute morning deep work block',
    ],
    priority: 'Urgent',
    tag: 'Daily Focus',
  },
  {
    id: 'routine-standup-sync',
    title: '📋 Daily Standup & Blocker Check',
    description: 'Creates today\'s standup card with yesterday, today, and blockers sync items.',
    timeOfDay: '09:30',
    enabled: true,
    targetListTitle: 'To Do',
    assignToCurrentUser: true,
    checklistItems: [
      'Yesterday: Review shipped features & closed PRs',
      'Today: Select primary engineering focus card',
      'Blockers: Raise any external API or design holdups',
    ],
    priority: 'High',
    tag: 'Standup',
  },
  {
    id: 'routine-evening-shutdown',
    title: '✨ End-of-Day Shutdown & Wins',
    description: 'Prompts evening retrospective, archiving completed tasks and preparing tomorrow\'s queue.',
    timeOfDay: '18:00',
    enabled: true,
    targetListTitle: 'Done',
    assignToCurrentUser: true,
    checklistItems: [
      'Move all completed tasks to Done & verify tests pass',
      'Log key win and celebrate team milestones',
      'Draft preliminary top 3 priorities for tomorrow morning',
    ],
    priority: 'Medium',
    tag: 'Retro',
  },
];

export const dailyTaskAutomationService = {
  /**
   * Retrieves active routines configuration
   */
  getRoutines(): DailyRoutineConfig[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_CONFIG);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch {}
    return DEFAULT_DAILY_ROUTINES;
  },

  /**
   * Saves routines configuration
   */
  saveRoutines(routines: DailyRoutineConfig[]): void {
    try {
      localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify(routines));
    } catch {}
  },

  /**
   * Toggle a specific routine
   */
  toggleRoutine(routineId: string): DailyRoutineConfig[] {
    const routines = this.getRoutines().map((r) =>
      r.id === routineId ? { ...r, enabled: !r.enabled } : r
    );
    this.saveRoutines(routines);
    return routines;
  },

  /**
   * Retrieves execution history
   */
  getExecutionLogs(): DailyExecutionLog[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_LOGS);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch {}
    return [];
  },

  /**
   * Log execution result
   */
  addExecutionLog(log: Omit<DailyExecutionLog, 'id' | 'timestamp'>): void {
    const logs = this.getExecutionLogs();
    const newLog: DailyExecutionLog = {
      id: 'log-' + Date.now(),
      timestamp: new Date().toISOString(),
      ...log,
    };
    const updated = [newLog, ...logs].slice(0, 50); // Keep last 50 runs
    try {
      localStorage.setItem(STORAGE_KEY_LOGS, JSON.stringify(updated));
    } catch {}
  },

  /**
   * Formats today's date for display (e.g. "Monday, Nov 9")
   */
  getTodayFormatted(): string {
    const now = new Date();
    return now.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  },

  /**
   * Get the YYYY-MM-DD string for comparison
   */
  getTodayDateKey(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  },

  /**
   * Checks if daily automation has already run today
   */
  hasRunToday(): boolean {
    const lastRun = localStorage.getItem(STORAGE_KEY_LAST_RUN);
    return lastRun === this.getTodayDateKey();
  },

  /**
   * Executes the daily routines on the active board
   */
  executeDailyAutomations(params: {
    board: Board;
    cards: Record<string, Card>;
    currentUser?: any;
    force?: boolean;
  }): {
    success: boolean;
    updatedBoard: Board;
    updatedCards: Record<string, Card>;
    tasksCreated: number;
    tasksEscalated: number;
    summary: string;
  } {
    const { board, cards, currentUser, force = false } = params;
    const todayKey = this.getTodayDateKey();

    if (!force && this.hasRunToday()) {
      return {
        success: true,
        updatedBoard: board,
        updatedCards: cards,
        tasksCreated: 0,
        tasksEscalated: 0,
        summary: 'Daily automations already completed for today.',
      };
    }

    const routines = this.getRoutines().filter((r) => r.enabled);
    let tasksCreatedCount = 0;
    let tasksEscalatedCount = 0;

    const newCards = { ...cards };
    const newBoard = {
      ...board,
      lists: board.lists.map((l) => ({ ...l, cardIds: [...l.cardIds] })),
    };

    const todayDisplay = this.getTodayFormatted();

    // 1. Execute each enabled routine to generate today's daily cards
    routines.forEach((routine) => {
      // Find matching target list or fallback to the first list
      let targetList = newBoard.lists.find(
        (l) =>
          l.title.toLowerCase().includes(routine.targetListTitle.toLowerCase()) ||
          routine.targetListTitle.toLowerCase().includes(l.title.toLowerCase())
      );

      if (!targetList && newBoard.lists.length > 0) {
        targetList = newBoard.lists[0];
      }

      if (targetList) {
        const cardTitle = `${routine.title.split(' ')[0]} ${routine.title.replace(/^[^\w\s]+/, '').trim()} (${todayDisplay})`;
        
        // Prevent duplicate creation of the same routine for today
        const alreadyExists = targetList.cardIds.some(
          (cid) => newCards[cid] && newCards[cid].title.includes(todayDisplay) && newCards[cid].title.includes(routine.tag)
        );

        if (!alreadyExists) {
          const cardId = `card-daily-${Date.now()}-${tasksCreatedCount}`;
          const newCard: Card = {
            id: cardId,
            listId: targetList.id,
            title: cardTitle,
            description: `${routine.description}\n\nAutomated daily task generated for ${currentUser?.name || 'team'}.`,
            labelIds: [],
            memberIds: currentUser?.id ? [currentUser.id] : [],
            checklists: [
              {
                id: 'chk-daily-' + Date.now(),
                title: 'Daily Checklist Items',
                items: routine.checklistItems.map((item, idx) => ({
                  id: `chk-item-${Date.now()}-${idx}`,
                  text: item,
                  completed: false,
                })),
              },
            ],
            comments: [
              {
                id: 'comment-' + Date.now(),
                memberId: 'system',
                memberName: 'Offlo Butler AI',
                memberInitials: 'OB',
                memberColor: 'bg-indigo-600',
                text: `🌅 Scheduled daily task generated automatically at ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`,
                createdAt: new Date().toISOString(),
              },
            ],
            customFields: {
              priority: routine.priority,
              client: 'Daily Workflow',
            },
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };

          newCards[cardId] = newCard;
          targetList.cardIds.unshift(cardId);
          tasksCreatedCount++;
        }
      }
    });

    // 2. Overdue & Due-Today Escalator
    // Check all cards on this board: if due date is today or in the past, auto-flag priority to Urgent
    const nowTimestamp = Date.now();
    const boardListIds = new Set(newBoard.lists.map((l) => l.id));
    Object.keys(newCards).forEach((cid) => {
      const card = newCards[cid];
      if (boardListIds.has(card.listId) && card.dueDate && !card.dueComplete) {
        const dueTime = new Date(card.dueDate).getTime();
        if (dueTime <= nowTimestamp + 86400000) { // Due within 24 hours or overdue
          if (card.customFields?.priority !== 'Urgent') {
            newCards[cid] = {
              ...card,
              customFields: {
                ...card.customFields,
                priority: 'Urgent',
              },
              updatedAt: new Date().toISOString(),
            };
            tasksEscalatedCount++;
          }
        }
      }
    });

    // Save run date stamp
    try {
      localStorage.setItem(STORAGE_KEY_LAST_RUN, todayKey);
    } catch {}

    // Record execution log
    this.addExecutionLog({
      routineName: 'Daily Morning Suite',
      tasksCreated: tasksCreatedCount,
      tasksEscalated: tasksEscalatedCount,
      boardTitle: board.title,
      status: 'success',
    });

    const summary = `Generated ${tasksCreatedCount} daily task(s) and escalated ${tasksEscalatedCount} urgent/overdue item(s).`;

    return {
      success: true,
      updatedBoard: newBoard,
      updatedCards: newCards,
      tasksCreated: tasksCreatedCount,
      tasksEscalated: tasksEscalatedCount,
      summary,
    };
  },
};
