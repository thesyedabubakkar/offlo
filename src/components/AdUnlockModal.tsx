import React, { useState, useEffect } from 'react';
import {
  X,
  Play,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  Loader2,
  Layers,
  Users,
  Download,
  Flame,
  Zap,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useModalBackNavigation } from '../hooks/useModalBackNavigation';
import { adMobService } from '../services/admob';
import { adGateService, AdUnlockFeatureType } from '../services/adGateService';

export interface AdUnlockModalProps {
  isOpen: boolean;
  onClose: () => void;
  featureType: AdUnlockFeatureType;
  workspaceId?: string;
  onUnlocked: () => void;
}

const FEATURE_METADATA: Record<
  AdUnlockFeatureType,
  {
    title: string;
    description: string;
    badge: string;
    icon: React.ReactNode;
    benefit: string;
  }
> = {
  board: {
    title: 'Unlock Extra Board Slot 🔓',
    description: 'You have reached your 10 free boards limit. Watch a short sponsor video to permanently unlock another board slot for free!',
    badge: 'Board Limit (10/10)',
    icon: <Layers className="w-8 h-8 text-blue-400" />,
    benefit: '+1 Permanent Board Slot',
  },
  member: {
    title: 'Unlock Extra Member Seat 👥',
    description: 'This workspace has reached its 10 collaborator limit. Watch a short sponsor video to invite an additional team member!',
    badge: 'Workspace Limit (10/10)',
    icon: <Users className="w-8 h-8 text-amber-400" />,
    benefit: '+1 Collaborator Seat',
  },
  export: {
    title: 'Unlock High-Res Export 📄',
    description: 'Watch a short sponsor video to download formatted Executive PDF reports and Full Team CSV spreadsheets for free!',
    badge: 'Full Board Export',
    icon: <Download className="w-8 h-8 text-emerald-400" />,
    benefit: '24-Hour PDF & CSV Export Pass',
  },
  streak_shield: {
    title: 'Activate Streak Shield 🛡️',
    description: 'Protect your daily habit flame! Watch a short sponsor video to activate an emergency Streak Shield that prevents your streak from breaking.',
    badge: 'Streak Shield',
    icon: <Flame className="w-8 h-8 text-orange-400 fill-orange-400" />,
    benefit: '1 Emergency Streak Shield',
  },
  scratch_reroll: {
    title: 'Bonus Mystery Scratch 🎁',
    description: 'Want another daily surprise? Watch a short video to scratch a bonus mystery reward card and win extra perks!',
    badge: 'Daily Bonus',
    icon: <Zap className="w-8 h-8 text-yellow-400" />,
    benefit: '1 Bonus Mystery Scratch Card',
  },
};

export const AdUnlockModal: React.FC<AdUnlockModalProps> = ({
  isOpen,
  onClose,
  featureType,
  workspaceId,
  onUnlocked,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(10);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isLoadingNative, setIsLoadingNative] = useState(false);
  const isNative = adMobService.isNative();

  useModalBackNavigation(isOpen && (isCompleted || !isPlaying), onClose);

  // Suspend bottom banner while modal is open so it never covers buttons
  useEffect(() => {
    if (isOpen) {
      adMobService.suspendBannerForModal();
      return () => {
        adMobService.resumeBannerFromModal();
      };
    }
  }, [isOpen]);

  const meta = FEATURE_METADATA[featureType] || FEATURE_METADATA.board;

  useEffect(() => {
    if (!isOpen) {
      setIsPlaying(false);
      setSecondsRemaining(10);
      setIsCompleted(false);
      setIsLoadingNative(false);
      return;
    }
  }, [isOpen]);

  // Web / Desktop interactive video playback countdown
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (!isNative && isPlaying && secondsRemaining > 0) {
      timer = setInterval(() => {
        setSecondsRemaining((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            handleGrantReward();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isNative, isPlaying, secondsRemaining]);

  const handleGrantReward = () => {
    if (featureType === 'board') {
      adGateService.unlockBoardSlot(1);
    } else if (featureType === 'member' && workspaceId) {
      adGateService.unlockMemberSeat(workspaceId, 1);
    } else if (featureType === 'export') {
      adGateService.unlockExport();
    }

    setIsCompleted(true);
    try {
      confetti({ particleCount: 70, spread: 80, origin: { y: 0.6 } });
    } catch {}

    // Trigger onUnlocked callback
    setTimeout(() => {
      onUnlocked();
    }, 1200);
  };

  const handleWatchAd = async () => {
    // If Developer Ad Shield is active, instantly unlock without requesting live ads
    if (adMobService.isDeveloperShieldActive()) {
      handleGrantReward();
      return;
    }

    if (isNative) {
      try {
        setIsLoadingNative(true);
        // Show highest paying ready rewarded format (Rewarded Interstitial or Rewarded Video)
        const reward = await adMobService.showAnyRewardedAd();
        setIsLoadingNative(false);
        if (reward) {
          handleGrantReward();
        }
      } catch (err) {
        setIsLoadingNative(false);
        console.warn('Native rewarded ad error:', err);
      }
    } else {
      setIsPlaying(true);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-stone-900 border border-stone-700/80 rounded-3xl shadow-2xl overflow-hidden flex flex-col text-stone-100">
        {/* Header Bar */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-stone-800 bg-stone-950/80">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/35 uppercase">
              {meta.badge}
            </span>
            <span className="text-xs text-stone-400 font-medium hidden sm:inline">100% Free Unlock</span>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded-lg text-stone-400 hover:text-white hover:bg-stone-800 transition-colors cursor-pointer"
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Ad Body Content */}
        <div className="relative aspect-video w-full bg-gradient-to-br from-stone-950 via-stone-900 to-stone-950 flex flex-col items-center justify-center p-6 text-center overflow-hidden">
          {/* Ambient Glow */}
          <div className="absolute -top-12 -right-12 w-44 h-44 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-12 -left-12 w-44 h-44 bg-blue-500/15 rounded-full blur-3xl pointer-events-none" />

          {!isPlaying && !isCompleted ? (
            <div className="flex flex-col items-center max-w-xs space-y-3 z-10">
              <div className="w-16 h-16 rounded-2xl bg-stone-800/90 border border-stone-700 flex items-center justify-center shadow-lg shadow-black/40">
                {meta.icon}
              </div>
              <h3 className="text-lg font-bold text-white">{meta.title}</h3>
              <p className="text-xs text-stone-300 leading-relaxed">
                {meta.description}
              </p>

              <div className="px-3.5 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 font-bold text-xs flex items-center gap-1.5">
                <Sparkles size={14} />
                <span>{meta.benefit}</span>
              </div>

              <button
                onClick={handleWatchAd}
                disabled={isLoadingNative}
                className="mt-2 w-full flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-orange-400 text-stone-950 font-extrabold text-sm shadow-lg shadow-amber-500/25 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
              >
                {isLoadingNative ? (
                  <>
                    <Loader2 size={16} className="animate-spin text-stone-950" />
                    <span>Loading Sponsor Video...</span>
                  </>
                ) : (
                  <>
                    <Play size={16} fill="currentColor" />
                    <span>Watch Video to Unlock</span>
                  </>
                )}
              </button>
            </div>
          ) : isPlaying && !isCompleted ? (
            <div className="flex flex-col items-center justify-center space-y-4 z-10 w-full">
              <div className="relative w-20 h-20 rounded-full border-4 border-stone-800 flex items-center justify-center">
                <div
                  className="absolute inset-0 rounded-full border-4 border-amber-400 border-t-transparent animate-spin"
                  style={{ animationDuration: '1s' }}
                />
                <span className="text-2xl font-black text-white">{secondsRemaining}s</span>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold text-amber-300">Sponsor Presentation Playing...</p>
                <p className="text-xs text-stone-400">Do not close this window to claim your unlock</p>
              </div>
              <div className="w-48 bg-stone-800 rounded-full h-2 overflow-hidden border border-stone-700">
                <div
                  className="bg-amber-400 h-full transition-all duration-1000 ease-linear"
                  style={{ width: `${((10 - secondsRemaining) / 10) * 100}%` }}
                />
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center max-w-xs space-y-3 z-10 animate-in zoom-in-95 duration-300">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-xl shadow-emerald-500/20">
                <CheckCircle2 size={36} />
              </div>
              <h3 className="text-lg font-bold text-white">Feature Unlocked!</h3>
              <p className="text-xs text-stone-300">
                Successfully unlocked <span className="text-amber-300 font-bold">{meta.benefit}</span>.
              </p>
              <button
                onClick={onClose}
                className="mt-2 px-6 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-white font-semibold text-xs border border-stone-600 transition-colors cursor-pointer"
              >
                Continue
              </button>
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="px-5 py-3 bg-stone-950 border-t border-stone-800 flex items-center justify-between text-[11px] text-stone-400">
          <div className="flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-emerald-400" />
            <span>Google AdMob Rewarded Video</span>
          </div>
          <span>Free Forever With Ads</span>
        </div>
      </div>
    </div>
  );
};
