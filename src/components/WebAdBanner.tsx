import React, { useEffect, useRef, useState } from 'react';
import { Sparkles, ExternalLink, Zap, ShieldCheck } from 'lucide-react';
import { adMobService } from '../services/admob';

interface WebAdBannerProps {
  position?: 'top' | 'bottom';
  onWatchRewarded?: () => void;
  onUpgradePro?: () => void;
}

export const WebAdBanner: React.FC<WebAdBannerProps> = ({
  position = 'bottom',
  onWatchRewarded,
  onUpgradePro,
}) => {
  const isShieldActive = adMobService.isDeveloperShieldActive();
  const [adSenseFailed, setAdSenseFailed] = useState(false);
  const adRef = useRef<HTMLModElement | null>(null);
  const isPushed = useRef(false);

  useEffect(() => {
    // Suppress Google AdSense completely if Developer Shield is active
    if (isShieldActive) return;

    // Only push once per mount to Google AdSense
    if (!isPushed.current && typeof window !== 'undefined') {
      try {
        const adsbygoogle = (window as any).adsbygoogle || [];
        adsbygoogle.push({});
        isPushed.current = true;
      } catch (e) {
        console.debug('[Google AdSense Web] Ad push note:', e);
        setAdSenseFailed(true);
      }
    }
  }, [isShieldActive]);

  // If Developer Ad Shield is active, 100% block ads on this device
  if (isShieldActive) {
    return null;
  }

  return (
    <div
      className={`w-full z-30 transition-all duration-300 ${
        position === 'top'
          ? 'border-b border-stone-200/80 bg-stone-50/90 dark:bg-stone-900/90 dark:border-stone-800'
          : 'border-t border-stone-200/80 bg-stone-50/90 dark:bg-stone-900/90 dark:border-stone-800'
      } backdrop-blur-md px-3 py-2 text-stone-800 dark:text-stone-200`}
    >
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2.5">
        {/* Left: Sponsored Badge & AdSense Container */}
        <div className="flex items-center gap-2.5 min-w-0 w-full sm:w-auto">
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30 uppercase tracking-widest">
              Ad
            </span>
            <span className="text-[11px] text-stone-600 dark:text-stone-300 font-semibold flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
              Google AdSense Network
            </span>
          </div>

          {/* Real Google AdSense Display Slot */}
          <div className="overflow-hidden min-h-[32px] flex items-center justify-center min-w-[200px] flex-1 sm:flex-initial">
            <ins
              ref={adRef}
              className="adsbygoogle"
              style={{ display: 'block', minWidth: '220px', height: '36px' }}
              data-ad-client="ca-pub-6499613268931436"
              data-ad-slot="6481701686"
              data-ad-format="horizontal"
              data-full-width-responsive="true"
            />
          </div>
        </div>

        {/* Right: Sponsored Promotion / Pro Upgrade CTA */}
        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
          {onWatchRewarded && (
            <button
              type="button"
              onClick={onWatchRewarded}
              className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 dark:hover:bg-blue-900/60 transition flex items-center gap-1 cursor-pointer"
              title="Watch interactive sponsored offer for workspace perks"
            >
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              <span>Sponsored Offer</span>
            </button>
          )}

          {onUpgradePro ? (
            <button
              type="button"
              onClick={onUpgradePro}
              className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white shadow-xs transition flex items-center gap-1 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Remove Ads</span>
            </button>
          ) : (
            <a
              href="https://offlo.techorbitpvt.com"
              target="_blank"
              rel="noreferrer"
              className="text-[11px] text-stone-600 hover:text-stone-900 dark:text-stone-300 dark:hover:text-white transition flex items-center gap-1"
            >
              <span>Advertise with us</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
};
