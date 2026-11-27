import React, { useEffect } from 'react';
import { adMobService } from '../services/admob';
import { WebAdBanner } from './WebAdBanner';

interface AdMobBannerProps {
  position?: 'top' | 'bottom';
  onWatchRewarded?: () => void;
  onUpgradePro?: () => void;
}

/**
 * Dual Ad Controller:
 * - Native Android: Controlled via official Google Mobile Ads SDK (AdMob)
 * - Web & Desktop: Renders live Google AdSense banner and partner ads
 */
export const AdMobBanner: React.FC<AdMobBannerProps> = ({
  position = 'bottom',
  onWatchRewarded,
  onUpgradePro,
}: AdMobBannerProps) => {
  const isNative = adMobService.isNative();
  const isShieldActive = adMobService.isDeveloperShieldActive();

  useEffect(() => {
    if (isNative && !isShieldActive) {
      adMobService.showBanner(position as 'top' | 'bottom');
    }

    return () => {
      if (isNative) {
        adMobService.hideBanner();
      }
    };
  }, [isNative, position, isShieldActive]);

  // If Developer Ad Shield is active, 100% block ads on this device
  if (isShieldActive) {
    return null;
  }

  // Headless on Android: native SDK handles actual rendering directly onto the Android window
  if (isNative) {
    return null;
  }

  // Live Google AdSense on Web & Desktop
  return (
    <WebAdBanner
      position={position}
      onWatchRewarded={onWatchRewarded}
      onUpgradePro={onUpgradePro}
    />
  );
};
