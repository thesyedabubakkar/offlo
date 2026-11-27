import {
  AdMob,
  BannerAdSize,
  BannerAdPosition,
  BannerAdPluginEvents,
  AdMobRewardItem,
  InterstitialAdPluginEvents,
  RewardAdPluginEvents,
  RewardInterstitialAdPluginEvents,
  AdMobRewardInterstitialItem,
} from '@capacitor-community/admob';
import { Capacitor } from '@capacitor/core';

export const ADMOB_CONFIG = {
  appId: 'ca-app-pub-6499613268931436~3242751098',
  bannerId: 'ca-app-pub-6499613268931436/6481701686',
  interstitialId: 'ca-app-pub-6499613268931436/3414800622',
  rewardedId: 'ca-app-pub-6499613268931436/1420946690',
  rewardedInterstitialId: 'ca-app-pub-6499613268931436/2397353538',
};

const DEVELOPER_SHIELD_STORAGE_KEY = 'offlo_developer_ad_shield';

/**
 * Canonical check to strictly identify developer account (Syed Abubakkar).
 */
export const isDeveloperUser = (user: any): boolean => {
  if (!user) return false;
  const email = (user.email || '').toLowerCase().trim();
  const id = (user.id || '').trim();
  return email === 'thesyedabubakkar@gmail.com' || id === 'user-sa';
};

class AdMobService {
  private initialized = false;
  private isBannerVisible = false;
  private isNativeBannerLoaded = false;
  private isInterstitialReady = false;
  private isRewardedReady = false;
  private isRewardedInterstitialReady = false;
  private modalSuspensionCount = 0;
  private lastBannerPosition: 'top' | 'bottom' = 'bottom';
  private bannerListeners: Set<(loaded: boolean) => void> = new Set();
  private isDeveloperShield = false;
  private shieldListeners: Set<(active: boolean) => void> = new Set();

  constructor() {
    try {
      if (typeof window !== 'undefined') {
        const session = localStorage.getItem('offlo_current_user') || localStorage.getItem('offlo_auth_session');
        const user = session ? JSON.parse(session) : null;
        const isDev = isDeveloperUser(user);
        const saved = localStorage.getItem(DEVELOPER_SHIELD_STORAGE_KEY);

        // Strict Policy: Only developer account defaults to Iron Shield protection.
        if (isDev) {
          this.isDeveloperShield = saved !== 'false';
          localStorage.setItem(DEVELOPER_SHIELD_STORAGE_KEY, this.isDeveloperShield ? 'true' : 'false');
        } else {
          // Regular users or guests NEVER have developer shield active.
          this.isDeveloperShield = false;
          localStorage.removeItem(DEVELOPER_SHIELD_STORAGE_KEY);
        }
      }
    } catch {}
  }

  /**
   * Synchronize shield state according to current user credentials or secret dev unlock.
   */
  public syncUserShield(user: any, isDevUnlocked: boolean = false): void {
    const isDev = isDeveloperUser(user) || isDevUnlocked;
    if (isDev) {
      const saved = typeof window !== 'undefined' ? localStorage.getItem(DEVELOPER_SHIELD_STORAGE_KEY) : null;
      if (saved === null || saved === 'true') {
        this.setDeveloperShield(true);
      }
    } else {
      if (this.isDeveloperShield) {
        this.setDeveloperShield(false);
      }
      try {
        if (typeof window !== 'undefined') {
          localStorage.removeItem(DEVELOPER_SHIELD_STORAGE_KEY);
        }
      } catch {}
    }
  }

  /**
   * Check if Developer Ad Shield is active (100% Ban-Proof mode).
   * When true, NO ad requests are sent to AdMob servers from this device.
   */
  public isDeveloperShieldActive(): boolean {
    return this.isDeveloperShield;
  }

  /**
   * Toggle Developer Ad Shield for account protection.
   */
  public setDeveloperShield(enabled: boolean): void {
    this.isDeveloperShield = enabled;
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem(DEVELOPER_SHIELD_STORAGE_KEY, enabled ? 'true' : 'false');
      }
    } catch {}

    if (enabled) {
      console.log('[AdMob Iron Shield] Developer Safe Mode ACTIVE. Suppressing all live ads on this device.');
      this.hideBanner();
      this.notifyBannerListeners(false);
    } else {
      console.log('[AdMob Iron Shield] Developer Safe Mode DEACTIVATED.');
      this.resumeBanner();
    }

    this.shieldListeners.forEach((l) => {
      try {
        l(enabled);
      } catch (e) {
        console.warn('[AdMob] Shield listener error:', e);
      }
    });
  }

  public onDeveloperShieldChange(listener: (active: boolean) => void): () => void {
    this.shieldListeners.add(listener);
    listener(this.isDeveloperShield);
    return () => {
      this.shieldListeners.delete(listener);
    };
  }

  public isNative(): boolean {
    return Capacitor.isNativePlatform();
  }

  public getIsNativeBannerLoaded(): boolean {
    return this.isNativeBannerLoaded;
  }

  public onBannerStateChange(listener: (loaded: boolean) => void): () => void {
    this.bannerListeners.add(listener);
    // Immediately inform listener of current status
    listener(this.isNativeBannerLoaded);
    return () => {
      this.bannerListeners.delete(listener);
    };
  }

  private notifyBannerListeners(loaded: boolean): void {
    this.isNativeBannerLoaded = loaded;
    this.bannerListeners.forEach((listener) => {
      try {
        listener(loaded);
      } catch (e) {
        console.warn('[AdMob] Listener error:', e);
      }
    });
  }

  public async initialize(): Promise<void> {
    if (!this.isNative()) {
      return;
    }

    if (this.initialized) return;

    try {
      await AdMob.initialize({
        initializeForTesting: false,
      });
      this.initialized = true;
      console.log('[AdMob] Google Mobile Ads SDK initialized successfully.');

      this.setupListeners();
      // Only pre-load ads if developer shield is not active
      if (!this.isDeveloperShield) {
        this.preloadInterstitial();
        this.preloadRewarded();
        this.preloadRewardedInterstitial();
      }
    } catch (error) {
      console.error('[AdMob] Failed to initialize AdMob SDK:', error);
    }
  }

  private setupListeners(): void {
    if (!this.isNative()) return;

    try {
      AdMob.addListener(BannerAdPluginEvents.Loaded, () => {
        console.log('[AdMob] Real native banner loaded successfully.');
        this.notifyBannerListeners(true);
      });

      AdMob.addListener(BannerAdPluginEvents.SizeChanged, (info) => {
        console.log('[AdMob] Real native banner size changed:', info);
        this.notifyBannerListeners(true);
      });

      AdMob.addListener(BannerAdPluginEvents.FailedToLoad, (err) => {
        console.warn('[AdMob] Banner ad failed to load (warming up or no fill):', err);
        this.notifyBannerListeners(false);
      });

      AdMob.addListener(InterstitialAdPluginEvents.Loaded, () => {
        console.log('[AdMob] Interstitial ad loaded & ready.');
        this.isInterstitialReady = true;
      });

      AdMob.addListener(InterstitialAdPluginEvents.Dismissed, () => {
        console.log('[AdMob] Interstitial ad dismissed. Preloading next...');
        this.isInterstitialReady = false;
        this.preloadInterstitial();
      });

      AdMob.addListener(InterstitialAdPluginEvents.FailedToLoad, (err) => {
        console.warn('[AdMob] Interstitial failed to load:', err);
        this.isInterstitialReady = false;
      });

      AdMob.addListener(RewardAdPluginEvents.Loaded, () => {
        console.log('[AdMob] Rewarded ad loaded & ready.');
        this.isRewardedReady = true;
      });

      AdMob.addListener(RewardAdPluginEvents.Dismissed, () => {
        console.log('[AdMob] Rewarded ad dismissed. Preloading next...');
        this.isRewardedReady = false;
        this.preloadRewarded();
      });

      AdMob.addListener(RewardAdPluginEvents.FailedToLoad, (err) => {
        console.warn('[AdMob] Rewarded ad failed to load:', err);
        this.isRewardedReady = false;
      });

      AdMob.addListener(RewardInterstitialAdPluginEvents.Loaded, () => {
        console.log('[AdMob] Rewarded Interstitial ad loaded & ready.');
        this.isRewardedInterstitialReady = true;
      });

      AdMob.addListener(RewardInterstitialAdPluginEvents.Dismissed, () => {
        console.log('[AdMob] Rewarded Interstitial ad dismissed. Preloading next...');
        this.isRewardedInterstitialReady = false;
        this.preloadRewardedInterstitial();
      });

      AdMob.addListener(RewardInterstitialAdPluginEvents.FailedToLoad, (err) => {
        console.warn('[AdMob] Rewarded Interstitial failed to load:', err);
        this.isRewardedInterstitialReady = false;
      });
    } catch (e) {
      console.warn('[AdMob] Could not attach event listeners:', e);
    }
  }

  public async preloadInterstitial(): Promise<void> {
    if (!this.isNative() || this.isDeveloperShield) return;
    try {
      await AdMob.prepareInterstitial({
        adId: ADMOB_CONFIG.interstitialId,
      });
    } catch (e) {
      console.warn('[AdMob] Preloading interstitial notice:', e);
    }
  }

  public async preloadRewarded(): Promise<void> {
    if (!this.isNative() || this.isDeveloperShield) return;
    try {
      await AdMob.prepareRewardVideoAd({
        adId: ADMOB_CONFIG.rewardedId,
      });
    } catch (e) {
      console.warn('[AdMob] Preloading rewarded notice:', e);
    }
  }

  public async preloadRewardedInterstitial(): Promise<void> {
    if (!this.isNative() || this.isDeveloperShield) return;
    try {
      await AdMob.prepareRewardInterstitialAd({
        adId: ADMOB_CONFIG.rewardedInterstitialId,
      });
    } catch (e) {
      console.warn('[AdMob] Preloading rewarded interstitial notice:', e);
    }
  }

  public async showBanner(pos: 'top' | 'bottom' = 'bottom'): Promise<void> {
    this.lastBannerPosition = pos;
    if (!this.isNative()) {
      return;
    }

    // If Developer Ad Shield is active, 100% suppress banner requests to prevent self-impressions
    if (this.isDeveloperShield) {
      this.notifyBannerListeners(false);
      return;
    }

    // If modal is active, defer showing until modal closes to prevent UI overlap
    if (this.modalSuspensionCount > 0) {
      return;
    }

    try {
      await this.initialize();
      const position = pos === 'top' ? BannerAdPosition.TOP_CENTER : BannerAdPosition.BOTTOM_CENTER;
      await AdMob.showBanner({
        adId: ADMOB_CONFIG.bannerId,
        adSize: BannerAdSize.ADAPTIVE_BANNER,
        position,
        margin: 0,
        isTesting: false,
      });
      this.isBannerVisible = true;
    } catch (error) {
      console.error('[AdMob] Error displaying banner:', error);
      this.notifyBannerListeners(false);
    }
  }

  public async hideBanner(): Promise<void> {
    if (!this.isNative() || !this.isBannerVisible) return;
    try {
      await AdMob.hideBanner();
      this.isBannerVisible = false;
      this.notifyBannerListeners(false);
    } catch (error) {
      console.warn('[AdMob] Error hiding banner:', error);
    }
  }

  public async resumeBanner(): Promise<void> {
    if (!this.isNative() || this.isDeveloperShield) return;
    if (this.modalSuspensionCount > 0) return;

    try {
      await AdMob.resumeBanner();
      this.isBannerVisible = true;
    } catch (error) {
      // If resume fails, attempt fresh show
      await this.showBanner(this.lastBannerPosition);
    }
  }

  /**
   * Temporarily hides native banner when a modal/dialog/editor is opened
   * to avoid covering buttons or triggering accidental clicks.
   */
  public suspendBannerForModal(): void {
    this.modalSuspensionCount++;
    if (this.isBannerVisible) {
      this.hideBanner();
    }
  }

  /**
   * Resumes native banner when all modals have closed.
   */
  public resumeBannerFromModal(): void {
    this.modalSuspensionCount = Math.max(0, this.modalSuspensionCount - 1);
    if (this.modalSuspensionCount === 0) {
      this.resumeBanner();
    }
  }

  public async showInterstitial(): Promise<boolean> {
    if (!this.isNative() || this.isDeveloperShield) {
      return false;
    }

    try {
      await this.initialize();
      if (!this.isInterstitialReady) {
        await AdMob.prepareInterstitial({
          adId: ADMOB_CONFIG.interstitialId,
        });
      }
      await AdMob.showInterstitial();
      return true;
    } catch (error) {
      console.warn('[AdMob] Failed to show native interstitial:', error);
      return false;
    }
  }

  public async showRewarded(): Promise<AdMobRewardItem | null> {
    if (this.isDeveloperShield) {
      console.log('[AdMob Iron Shield] Admin VIP bypass: Reward granted instantly without requesting live ads.');
      return { type: 'admin_vip_pass', amount: 1 };
    }

    if (!this.isNative()) {
      return null;
    }

    try {
      await this.initialize();
      if (!this.isRewardedReady) {
        await AdMob.prepareRewardVideoAd({
          adId: ADMOB_CONFIG.rewardedId,
        });
      }
      const reward = await AdMob.showRewardVideoAd();
      console.log('[AdMob] User earned reward:', reward);
      return reward;
    } catch (error) {
      console.warn('[AdMob] Failed to show native rewarded ad:', error);
      return null;
    }
  }

  public async showRewardedInterstitial(): Promise<AdMobRewardInterstitialItem | null> {
    if (this.isDeveloperShield) {
      console.log('[AdMob Iron Shield] Admin VIP bypass: Reward granted instantly without requesting live ads.');
      return { type: 'admin_vip_pass', amount: 1 };
    }

    if (!this.isNative()) {
      return null;
    }

    try {
      await this.initialize();
      if (!this.isRewardedInterstitialReady) {
        await AdMob.prepareRewardInterstitialAd({
          adId: ADMOB_CONFIG.rewardedInterstitialId,
        });
      }
      const reward = await AdMob.showRewardInterstitialAd();
      console.log('[AdMob] User earned reward via Rewarded Interstitial:', reward);
      return reward;
    } catch (error) {
      console.warn('[AdMob] Failed to show native rewarded interstitial ad:', error);
      return null;
    }
  }

  /**
   * Intelligently serves whichever rewarded format is loaded and ready:
   * 1. Rewarded Interstitial (high eCPM, fast UX)
   * 2. Rewarded Video (fallback)
   */
  public async showAnyRewardedAd(): Promise<{ type: string; amount: number } | null> {
    if (this.isDeveloperShield) {
      console.log('[AdMob Iron Shield] Admin VIP bypass: Reward granted instantly without requesting live ads.');
      return { type: 'admin_vip_pass', amount: 1 };
    }

    if (!this.isNative()) return null;

    if (this.isRewardedInterstitialReady) {
      const reward = await this.showRewardedInterstitial();
      if (reward) return reward;
    }

    if (this.isRewardedReady) {
      const reward = await this.showRewarded();
      if (reward) return reward;
    }

    // If neither was pre-flagged ready, try Rewarded Interstitial first, then Rewarded Video
    const ri = await this.showRewardedInterstitial();
    if (ri) return ri;

    return await this.showRewarded();
  }
}

export const adMobService = new AdMobService();
