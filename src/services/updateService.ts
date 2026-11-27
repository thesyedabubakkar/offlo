import { Capacitor, PluginListenerHandle } from '@capacitor/core';
import {
  AppUpdate,
  AppUpdateAvailability,
  AppUpdateInfo,
  FlexibleUpdateInstallStatus,
  FlexibleUpdateState,
  AppUpdateResultCode,
} from '@capawesome/capacitor-app-update';
import { CURRENT_APP_VERSION } from '../config/version';
import { getApiBaseUrl } from './apiService';

export interface RemoteVersionInfo {
  success?: boolean;
  latestVersionCode: number;
  latestVersionName: string;
  minSupportedVersionCode: number;
  releaseDate?: string;
  title?: string;
  description?: string;
  releaseHighlights?: string[];
  playStoreUrl?: string;
  webUrl?: string;
  forceUpdate?: boolean;
}

export interface UpdateCheckResult {
  hasUpdate: boolean;
  isForceUpdate: boolean;
  isPlayStoreNative: boolean;
  isDownloadedReadyToInstall?: boolean;
  currentVersionCode: number;
  latestVersionCode: number;
  latestVersionName: string;
  versionInfo: RemoteVersionInfo;
  nativeUpdateInfo?: AppUpdateInfo | null;
}

const SNOOZE_KEY_PREFIX = 'offlo_update_snooze_';
const SNOOZE_DURATION_MS = 24 * 60 * 60 * 1000; // 24 hours

class UpdateService {
  private cachedNativeInfo: AppUpdateInfo | null = null;
  private stateListenerHandle: PluginListenerHandle | null = null;

  /**
   * Check for app updates using official Google Play In-App Updates on Android,
   * with seamless remote fallback to version.php for web, sideloaded builds, or offline.
   */
  async checkForUpdate(ignoreSnooze = false): Promise<UpdateCheckResult | null> {
    const isAndroid = Capacitor.getPlatform() === 'android';

    // 1. On Android native, attempt Google Play In-App Updates first
    if (isAndroid) {
      try {
        const nativeInfo = await AppUpdate.getAppUpdateInfo();
        this.cachedNativeInfo = nativeInfo;

        const currentCode = parseInt(nativeInfo.currentVersionCode, 10) || CURRENT_APP_VERSION.versionCode;
        const availableCode = parseInt(nativeInfo.availableVersionCode || '0', 10);
        const isDownloaded = nativeInfo.installStatus === FlexibleUpdateInstallStatus.DOWNLOADED;

        // If an update is already downloaded and ready to complete
        if (isDownloaded) {
          return {
            hasUpdate: true,
            isForceUpdate: false,
            isPlayStoreNative: true,
            isDownloadedReadyToInstall: true,
            currentVersionCode: currentCode,
            latestVersionCode: availableCode || currentCode,
            latestVersionName: nativeInfo.availableVersionName || CURRENT_APP_VERSION.versionName,
            versionInfo: {
              latestVersionCode: availableCode || currentCode,
              latestVersionName: nativeInfo.availableVersionName || CURRENT_APP_VERSION.versionName,
              minSupportedVersionCode: 1,
              title: 'Offlo Update Downloaded! 🎉',
              description: 'The latest Offlo update is ready. Restart now to apply.',
            },
            nativeUpdateInfo: nativeInfo,
          };
        }

        // If Google Play officially reports an update is available for this device
        if (nativeInfo.updateAvailability === AppUpdateAvailability.UPDATE_AVAILABLE) {
          const isForce = Boolean(nativeInfo.immediateUpdateAllowed && !nativeInfo.flexibleUpdateAllowed);

          if (!ignoreSnooze && !isForce && this.isUpdateSnoozed(availableCode)) {
            return null;
          }

          return {
            hasUpdate: true,
            isForceUpdate: isForce,
            isPlayStoreNative: true,
            isDownloadedReadyToInstall: false,
            currentVersionCode: currentCode,
            latestVersionCode: availableCode,
            latestVersionName: nativeInfo.availableVersionName || CURRENT_APP_VERSION.versionName,
            versionInfo: {
              latestVersionCode: availableCode,
              latestVersionName: nativeInfo.availableVersionName || CURRENT_APP_VERSION.versionName,
              minSupportedVersionCode: 1,
              title: 'New Update Available on Google Play! 🚀',
              description: 'A new version of Offlo is ready. Tap Update to install directly inside the app.',
              forceUpdate: isForce,
            },
            nativeUpdateInfo: nativeInfo,
          };
        }
      } catch (err) {
        // AppUpdate.getAppUpdateInfo will fail or throw on sideloaded APKs or if Play Store is absent
        console.warn('[Offlo Update] Google Play In-App Updates check skipped or not applicable:', err);
      }
    }

    // 2. Fallback to remote version.php (for Web, PWA, or sideloaded Android testing)
    return this.checkRemoteFallback(ignoreSnooze);
  }

  /**
   * Fallback remote version check from Offlo API
   */
  private async checkRemoteFallback(ignoreSnooze = false): Promise<UpdateCheckResult | null> {
    try {
      const baseUrl = getApiBaseUrl();
      const endpoint = `${baseUrl}/version.php?t=${Date.now()}`;

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);

      const res = await fetch(endpoint, {
        signal: controller.signal,
        headers: { 'Cache-Control': 'no-cache' },
      });
      clearTimeout(timeoutId);

      if (!res.ok) return null;
      const data: RemoteVersionInfo = await res.json();

      if (!data || typeof data.latestVersionCode !== 'number') return null;

      const currentCode = CURRENT_APP_VERSION.versionCode;
      const latestCode = data.latestVersionCode;
      const minRequired = data.minSupportedVersionCode || 1;

      const hasUpdate = latestCode > currentCode;
      const isForceUpdate = Boolean(data.forceUpdate) || currentCode < minRequired;

      if (!hasUpdate && !isForceUpdate) {
        return null;
      }

      if (!ignoreSnooze && !isForceUpdate && this.isUpdateSnoozed(latestCode)) {
        return null;
      }

      return {
        hasUpdate,
        isForceUpdate,
        isPlayStoreNative: false,
        isDownloadedReadyToInstall: false,
        currentVersionCode: currentCode,
        latestVersionCode: latestCode,
        latestVersionName: data.latestVersionName || CURRENT_APP_VERSION.versionName,
        versionInfo: data,
        nativeUpdateInfo: this.cachedNativeInfo,
      };
    } catch (err) {
      console.warn('[Offlo Update] Remote version check skipped (offline or unreachable):', err);
      return null;
    }
  }

  /**
   * Start the official Google Play In-App Update flow directly inside Offlo.
   * If Flexible is supported, Google Play presents its native in-app bottom sheet.
   * If Immediate is requested, Google Play shows full-screen update dialog.
   */
  async startInAppUpdate(isImmediate = false): Promise<{ success: boolean; redirectedToStore?: boolean; error?: string }> {
    const isAndroid = Capacitor.getPlatform() === 'android';

    if (isAndroid) {
      try {
        // Ensure we have the latest AppUpdateInfo
        const info = this.cachedNativeInfo || (await AppUpdate.getAppUpdateInfo());
        this.cachedNativeInfo = info;

        if (info.updateAvailability === AppUpdateAvailability.UPDATE_AVAILABLE) {
          if (isImmediate && info.immediateUpdateAllowed) {
            const res = await AppUpdate.performImmediateUpdate();
            return { success: res.code === AppUpdateResultCode.OK };
          }

          if (info.flexibleUpdateAllowed) {
            const res = await AppUpdate.startFlexibleUpdate();
            return { success: res.code === AppUpdateResultCode.OK };
          }
        }

        // If in-app flow is not allowed for this build/account, fall back to opening Play Store
        await this.openStore();
        return { success: true, redirectedToStore: true };
      } catch (err: any) {
        console.warn('[Offlo Update] Native in-app update launch failed, redirecting to Play Store:', err);
        await this.openStore();
        return { success: false, redirectedToStore: true, error: err?.message };
      }
    }

    // On Web / desktop, open the store/download link
    this.openStore();
    return { success: true, redirectedToStore: true };
  }

  /**
   * Complete a downloaded flexible update by restarting the app with the update applied.
   */
  async completeInAppUpdate(): Promise<void> {
    if (Capacitor.getPlatform() === 'android') {
      try {
        await AppUpdate.completeFlexibleUpdate();
      } catch (err) {
        console.error('[Offlo Update] Failed to complete flexible update:', err);
        await this.openStore();
      }
    }
  }

  /**
   * Setup a listener for Google Play Flexible in-app update state changes (download progress & completion).
   */
  async setupFlexibleUpdateListener(
    onStateChange: (state: FlexibleUpdateState) => void
  ): Promise<() => void> {
    if (Capacitor.getPlatform() !== 'android') {
      return () => {};
    }

    try {
      if (this.stateListenerHandle) {
        await this.stateListenerHandle.remove();
        this.stateListenerHandle = null;
      }

      this.stateListenerHandle = await AppUpdate.addListener('onFlexibleUpdateStateChange', (state) => {
        onStateChange(state);
      });

      return () => {
        if (this.stateListenerHandle) {
          this.stateListenerHandle.remove().catch(() => {});
          this.stateListenerHandle = null;
        }
      };
    } catch (err) {
      console.warn('[Offlo Update] Could not register flexible update listener:', err);
      return () => {};
    }
  }

  /**
   * Open the official Google Play Store page for Offlo
   */
  async openStore(customUrl?: string): Promise<void> {
    const playStoreWebUrl = customUrl || 'https://play.google.com/store/apps/details?id=com.techorbit.offlo';

    if (Capacitor.getPlatform() === 'android') {
      try {
        await AppUpdate.openAppStore({
          androidPackageName: 'com.techorbit.offlo',
          androidStorePackageName: 'com.android.vending',
        });
        return;
      } catch {
        // Fallback to market protocol or browser
        try {
          window.location.href = 'market://details?id=com.techorbit.offlo';
          setTimeout(() => {
            window.open(playStoreWebUrl, '_system');
          }, 500);
          return;
        } catch {
          window.open(playStoreWebUrl, '_system');
          return;
        }
      }
    }

    // Web / Desktop browser
    window.open(playStoreWebUrl, '_blank', 'noopener,noreferrer');
  }

  isUpdateSnoozed(versionCode: number): boolean {
    try {
      const stored = localStorage.getItem(`${SNOOZE_KEY_PREFIX}${versionCode}`);
      if (!stored) return false;
      const timestamp = parseInt(stored, 10);
      return Date.now() - timestamp < SNOOZE_DURATION_MS;
    } catch {
      return false;
    }
  }

  snoozeUpdate(versionCode: number): void {
    try {
      localStorage.setItem(`${SNOOZE_KEY_PREFIX}${versionCode}`, Date.now().toString());
    } catch {}
  }
}

export const updateService = new UpdateService();
export { FlexibleUpdateInstallStatus };
