import React, { useState, useEffect } from 'react';
import { X, Play, Award, Sparkles, CheckCircle2, ShieldCheck, Loader2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useModalBackNavigation } from '../hooks/useModalBackNavigation';
import { adMobService, ADMOB_CONFIG } from '../services/admob';

interface AdMobRewardedModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRewardClaimed?: () => void;
  adUnitId?: string;
  rewardTitle?: string;
}

export const AdMobRewardedModal: React.FC<AdMobRewardedModalProps> = ({
  isOpen,
  onClose,
  onRewardClaimed,
  adUnitId = ADMOB_CONFIG.rewardedId,
  rewardTitle = '1 Free AI Supercharge Credit',
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(10);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isLoadingNative, setIsLoadingNative] = useState(false);
  const isNative = adMobService.isNative();

  useModalBackNavigation(isOpen && (isCompleted || !isPlaying), onClose);

  useEffect(() => {
    if (!isOpen) {
      setIsPlaying(false);
      setSecondsRemaining(10);
      setIsCompleted(false);
      setIsLoadingNative(false);
      return;
    }
  }, [isOpen]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (!isNative && isPlaying && secondsRemaining > 0) {
      timer = setInterval(() => {
        setSecondsRemaining((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            setIsCompleted(true);
            try {
              confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
            } catch {
              // ignore
            }
            if (onRewardClaimed) onRewardClaimed();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isNative, isPlaying, secondsRemaining, onRewardClaimed]);

  const handleWatchAd = async () => {
    // If Developer Ad Shield is active, instantly award without requesting live ads
    if (adMobService.isDeveloperShieldActive()) {
      setIsCompleted(true);
      try {
        confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
      } catch {}
      if (onRewardClaimed) onRewardClaimed();
      return;
    }

    if (isNative) {
      try {
        setIsLoadingNative(true);
        const reward = await adMobService.showAnyRewardedAd();
        setIsLoadingNative(false);
        if (reward) {
          setIsCompleted(true);
          try {
            confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
          } catch {
            // ignore
          }
          if (onRewardClaimed) onRewardClaimed();
        }
      } catch (err) {
        setIsLoadingNative(false);
        console.warn('Native rewarded error:', err);
      }
    } else {
      setIsPlaying(true);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col text-slate-100">
        {/* Header Bar */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-slate-800 bg-slate-950/70">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[10px] font-bold tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 uppercase">
              AdMob Rewarded
            </span>
            <span className="text-xs text-slate-400 font-mono hidden sm:inline">
              Unit: {adUnitId.slice(0, 20)}...
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Ad Video / Content Area */}
        <div className="relative aspect-video w-full bg-gradient-to-br from-indigo-950 via-slate-900 to-purple-950 flex flex-col items-center justify-center p-6 text-center overflow-hidden">
          {/* Background decorative glow */}
          <div className="absolute -top-16 -right-16 w-48 h-48 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />

          {!isPlaying && !isCompleted ? (
            <div className="flex flex-col items-center max-w-xs space-y-3 z-10">
              <div className="w-16 h-16 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center shadow-lg shadow-amber-500/10 text-amber-400">
                <Award size={32} />
              </div>
              <h3 className="text-lg font-bold text-white">Watch to Earn Reward</h3>
              <p className="text-xs text-slate-300">
                Watch a short sponsor video to immediately claim:
              </p>
              <div className="px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 font-semibold text-xs flex items-center gap-1.5">
                <Sparkles size={14} />
                <span>{rewardTitle}</span>
              </div>
              <button
                onClick={handleWatchAd}
                disabled={isLoadingNative}
                className="mt-2 w-full flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-semibold text-sm shadow-lg shadow-emerald-500/20 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
              >
                {isLoadingNative ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>Loading Video Ad...</span>
                  </>
                ) : (
                  <>
                    <Play size={16} fill="currentColor" />
                    <span>Watch Sponsor Ad</span>
                  </>
                )}
              </button>
            </div>
          ) : isPlaying && !isCompleted ? (
            <div className="flex flex-col items-center justify-center space-y-4 z-10 w-full">
              <div className="relative w-20 h-20 rounded-full border-4 border-slate-700 flex items-center justify-center">
                <div
                  className="absolute inset-0 rounded-full border-4 border-emerald-400 border-t-transparent animate-spin"
                  style={{ animationDuration: '1s' }}
                />
                <span className="text-2xl font-black text-white">{secondsRemaining}s</span>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-emerald-300">Sponsor Presentation Playing...</p>
                <p className="text-xs text-slate-400">Please do not close this window to claim your reward</p>
              </div>
              <div className="w-48 bg-slate-800 rounded-full h-2 overflow-hidden border border-slate-700">
                <div
                  className="bg-emerald-500 h-full transition-all duration-1000 ease-linear"
                  style={{ width: `${((10 - secondsRemaining) / 10) * 100}%` }}
                />
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center max-w-xs space-y-3 z-10 animate-in zoom-in-95 duration-300">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-xl shadow-emerald-500/20">
                <CheckCircle2 size={36} />
              </div>
              <h3 className="text-lg font-bold text-white">Reward Unlocked!</h3>
              <p className="text-xs text-slate-300">
                You have received <span className="text-amber-300 font-semibold">{rewardTitle}</span>.
              </p>
              <button
                onClick={onClose}
                className="mt-2 px-6 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs border border-slate-600 transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="px-5 py-2.5 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
          <div className="flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-emerald-400" />
            <span>Google AdMob Verified Partner</span>
          </div>
          <span>Rewarded Video Format</span>
        </div>
      </div>
    </div>
  );
};
