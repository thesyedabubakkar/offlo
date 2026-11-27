/**
 * AdGateService
 * Handles non-intrusive feature gating (boards, members, PDF/CSV exports, streaks),
 * natural break transition interstitial frequency capping (7 minutes),
 * and milestone rewarded video opportunities.
 * Fully persisted in localStorage for offline & cross-session reliability.
 */

import { adMobService } from './admob';

const STORAGE_KEYS = {
  LAST_INTERSTITIAL_TIME: 'offlo_last_interstitial_time',
  APP_SESSION_START_TIME: 'offlo_app_session_start_time',
  BONUS_BOARD_SLOTS: 'offlo_bonus_board_slots',
  BONUS_MEMBER_SEATS_PREFIX: 'offlo_bonus_member_seats_',
  EXPORT_UNLOCKED_UNTIL: 'offlo_export_unlocked_until',
  TASK_COMPLETIONS_COUNT: 'offlo_task_completions_count',
};

export const AD_GATE_CONFIG = {
  BASE_BOARD_LIMIT: 10, // 10 Free Boards (unlock unlimited via rewarded video ads)
  BASE_MEMBER_LIMIT: 10, // 10 Free Members per workspace (unlock unlimited via rewarded video ads)
  TRANSITION_AD_INTERVAL_MS: 7 * 60 * 1000, // 7 minutes between natural break interstitials
  COLD_START_GRACE_PERIOD_MS: 60 * 1000, // No ads in first 60 seconds
  TASK_MILESTONE_INTERVAL: 5, // Reward ad prompt every 5 completed tasks
  SLOTS_PER_REWARDED_AD: 1, // Number of slots unlocked per watched ad
  EXPORT_UNLOCK_DURATION_MS: 24 * 60 * 60 * 1000, // 24-hour export pass per watched ad
};

export type AdUnlockFeatureType = 
  | 'board' 
  | 'member' 
  | 'export' 
  | 'streak_shield' 
  | 'scratch_reroll';

export interface FeatureLimitInfo {
  baseLimit: number;
  bonusCount: number;
  totalLimit: number;
  currentCount: number;
  isLocked: boolean;
}

class AdGateService {
  private sessionStartTime: number;

  constructor() {
    this.sessionStartTime = Date.now();
  }

  /**
   * Retrieves bonus board slots unlocked via Rewarded Video Ads.
   */
  public getBonusBoardSlots(): number {
    try {
      return parseInt(localStorage.getItem(STORAGE_KEYS.BONUS_BOARD_SLOTS) || '0', 10);
    } catch {
      return 0;
    }
  }

  /**
   * Evaluates if user can create another board or must watch a video ad.
   */
  public getBoardLimitInfo(currentBoardCount: number): FeatureLimitInfo {
    // If Developer Ad Shield is active, developer has zero board lockouts
    if (adMobService.isDeveloperShieldActive()) {
      return {
        baseLimit: 9999,
        bonusCount: 9999,
        totalLimit: 9999,
        currentCount: currentBoardCount,
        isLocked: false,
      };
    }

    const bonus = this.getBonusBoardSlots();
    const totalLimit = AD_GATE_CONFIG.BASE_BOARD_LIMIT + bonus;
    return {
      baseLimit: AD_GATE_CONFIG.BASE_BOARD_LIMIT,
      bonusCount: bonus,
      totalLimit,
      currentCount: currentBoardCount,
      isLocked: currentBoardCount >= totalLimit,
    };
  }

  /**
   * Unlocks additional board slot(s) after completing a rewarded video ad.
   */
  public unlockBoardSlot(count: number = AD_GATE_CONFIG.SLOTS_PER_REWARDED_AD): number {
    const current = this.getBonusBoardSlots();
    const updated = current + count;
    try {
      localStorage.setItem(STORAGE_KEYS.BONUS_BOARD_SLOTS, updated.toString());
    } catch (e) {
      console.warn('[AdGateService] Failed to save bonus board slots:', e);
    }
    return updated;
  }

  /**
   * Retrieves bonus member seats unlocked for a specific workspace.
   */
  public getBonusMemberSeats(workspaceId: string): number {
    try {
      const key = `${STORAGE_KEYS.BONUS_MEMBER_SEATS_PREFIX}${workspaceId}`;
      return parseInt(localStorage.getItem(key) || '0', 10);
    } catch {
      return 0;
    }
  }

  /**
   * Evaluates if workspace can add another member or must watch a video ad.
   */
  public getMemberLimitInfo(workspaceId: string, currentMemberCount: number): FeatureLimitInfo {
    // If Developer Ad Shield is active, developer has zero member lockouts
    if (adMobService.isDeveloperShieldActive()) {
      return {
        baseLimit: 9999,
        bonusCount: 9999,
        totalLimit: 9999,
        currentCount: currentMemberCount,
        isLocked: false,
      };
    }

    const bonus = this.getBonusMemberSeats(workspaceId);
    const totalLimit = AD_GATE_CONFIG.BASE_MEMBER_LIMIT + bonus;
    return {
      baseLimit: AD_GATE_CONFIG.BASE_MEMBER_LIMIT,
      bonusCount: bonus,
      totalLimit,
      currentCount: currentMemberCount,
      isLocked: currentMemberCount >= totalLimit,
    };
  }

  /**
   * Unlocks additional member seat(s) for a specific workspace.
   */
  public unlockMemberSeat(workspaceId: string, count: number = AD_GATE_CONFIG.SLOTS_PER_REWARDED_AD): number {
    const current = this.getBonusMemberSeats(workspaceId);
    const updated = current + count;
    try {
      const key = `${STORAGE_KEYS.BONUS_MEMBER_SEATS_PREFIX}${workspaceId}`;
      localStorage.setItem(key, updated.toString());
    } catch (e) {
      console.warn('[AdGateService] Failed to save bonus member seats:', e);
    }
    return updated;
  }

  /**
   * Checks if PDF/CSV export is currently unlocked for the user.
   */
  public isExportUnlocked(): boolean {
    if (adMobService.isDeveloperShieldActive()) {
      return true;
    }

    try {
      const untilStr = localStorage.getItem(STORAGE_KEYS.EXPORT_UNLOCKED_UNTIL);
      if (!untilStr) return false;
      const until = parseInt(untilStr, 10);
      return Date.now() < until;
    } catch {
      return false;
    }
  }

  /**
   * Unlocks PDF/CSV export for 24 hours after watching a rewarded sponsor video.
   */
  public unlockExport(): void {
    try {
      const expiry = Date.now() + AD_GATE_CONFIG.EXPORT_UNLOCK_DURATION_MS;
      localStorage.setItem(STORAGE_KEYS.EXPORT_UNLOCKED_UNTIL, expiry.toString());
    } catch (e) {
      console.warn('[AdGateService] Failed to save export unlock:', e);
    }
  }

  /**
   * Checks whether a natural break transition interstitial can be shown.
   * Requires:
   * 1. At least 60 seconds have elapsed since cold app start
   * 2. At least 7 minutes have elapsed since the last interstitial
   */
  public canShowNaturalBreakAd(): boolean {
    // If Developer Ad Shield is active, 100% block transition ads on this device
    if (adMobService.isDeveloperShieldActive()) {
      return false;
    }

    const now = Date.now();

    // Respect cold-start grace period
    if (now - this.sessionStartTime < AD_GATE_CONFIG.COLD_START_GRACE_PERIOD_MS) {
      return false;
    }

    try {
      const lastTimeStr = localStorage.getItem(STORAGE_KEYS.LAST_INTERSTITIAL_TIME);
      if (!lastTimeStr) {
        // First session: initialize timestamp to now so ad doesn't fire immediately
        this.recordInterstitialShown();
        return false;
      }
      const lastTime = parseInt(lastTimeStr, 10);
      return now - lastTime >= AD_GATE_CONFIG.TRANSITION_AD_INTERVAL_MS;
    } catch {
      return false;
    }
  }

  /**
   * Backward-compatible alias for shouldShowPeriodicAd
   */
  public shouldShowPeriodicAd(): boolean {
    return this.canShowNaturalBreakAd();
  }

  /**
   * Records the timestamp when an interstitial video ad was shown.
   */
  public recordInterstitialShown(): void {
    try {
      localStorage.setItem(STORAGE_KEYS.LAST_INTERSTITIAL_TIME, Date.now().toString());
    } catch {}
  }

  /**
   * Backward-compatible alias
   */
  public recordPeriodicAdShown(): void {
    this.recordInterstitialShown();
  }

  /**
   * Records a task completion and checks if a 5-task milestone should be offered.
   */
  public recordTaskCompleted(): { totalCompleted: number; isMilestone: boolean } {
    try {
      const current = parseInt(localStorage.getItem(STORAGE_KEYS.TASK_COMPLETIONS_COUNT) || '0', 10);
      const updated = current + 1;
      localStorage.setItem(STORAGE_KEYS.TASK_COMPLETIONS_COUNT, updated.toString());
      const isMilestone = updated % AD_GATE_CONFIG.TASK_MILESTONE_INTERVAL === 0;
      return { totalCompleted: updated, isMilestone };
    } catch {
      return { totalCompleted: 1, isMilestone: false };
    }
  }

  /**
   * Retrieves current completed task count.
   */
  public getCompletedTaskCount(): number {
    try {
      return parseInt(localStorage.getItem(STORAGE_KEYS.TASK_COMPLETIONS_COUNT) || '0', 10);
    } catch {
      return 0;
    }
  }

  /**
   * Force trigger for testing.
   */
  public forceAdDue(): void {
    try {
      localStorage.setItem(
        STORAGE_KEYS.LAST_INTERSTITIAL_TIME,
        (Date.now() - AD_GATE_CONFIG.TRANSITION_AD_INTERVAL_MS - 1000).toString()
      );
    } catch {}
  }
}

export const adGateService = new AdGateService();
