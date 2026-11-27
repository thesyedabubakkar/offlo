import React, { useState, useEffect } from 'react';
import { X, ExternalLink, Sparkles } from 'lucide-react';
import { useModalBackNavigation } from '../hooks/useModalBackNavigation';
import { adMobService, ADMOB_CONFIG } from '../services/admob';

interface AdMobInterstitialModalProps {
  isOpen: boolean;
  onClose: () => void;
  adUnitId?: string;
}

export const AdMobInterstitialModal: React.FC<AdMobInterstitialModalProps> = ({
  isOpen,
  onClose,
  adUnitId = ADMOB_CONFIG.interstitialId,
}) => {
  const [secondsRemaining, setSecondsRemaining] = useState(5);
  const [canSkip, setCanSkip] = useState(false);
  const isNative = adMobService.isNative();

  useModalBackNavigation(isOpen && canSkip, onClose);

  useEffect(() => {
    if (!isOpen) {
      setSecondsRemaining(5);
      setCanSkip(false);
      return;
    }

    // If Developer Ad Shield is active, automatically close without showing ads
    if (adMobService.isDeveloperShieldActive()) {
      onClose();
      return;
    }

    // On native Android, display real Google AdMob Interstitial
    if (isNative) {
      adMobService.showInterstitial().then(() => {
        onClose();
      });
      return;
    }

    const timer = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setCanSkip(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen, isNative, onClose]);

  if (!isOpen || isNative) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-lg bg-[#12161a] border border-white/20 rounded-2xl shadow-2xl overflow-hidden flex flex-col text-slate-100">
        {/* Top AdMob Header Bar */}
        <div className="px-4 py-2.5 bg-black/40 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 uppercase tracking-widest">
              Ad
            </span>
            <span className="text-xs text-slate-400">AdMob by Google</span>
          </div>

          <div>
            {canSkip ? (
              <button
                onClick={onClose}
                className="flex items-center gap-1 px-3 py-1 bg-white hover:bg-slate-200 text-slate-950 font-bold text-xs rounded-full shadow transition cursor-pointer"
              >
                <span>Close</span>
                <X className="w-3.5 h-3.5" />
              </button>
            ) : (
              <div className="text-xs text-slate-400 font-mono px-2.5 py-1 rounded-full bg-white/10">
                Reward in {secondsRemaining}s...
              </div>
            )}
          </div>
        </div>

        {/* Ad Body Content */}
        <div className="p-6 flex flex-col items-center text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/25">
            <Sparkles className="w-8 h-8 text-white" />
          </div>

          <div className="space-y-1">
            <span className="text-xs font-semibold text-sky-400">Sponsored Showcase</span>
            <h3 className="text-xl font-bold text-white">Google Cloud & Workspace</h3>
            <p className="text-xs text-slate-300 max-w-sm leading-relaxed">
              Accelerate your engineering and productivity workflows with Google enterprise-grade AI infrastructure.
            </p>
          </div>

          <div className="w-full py-8 px-4 bg-gradient-to-r from-blue-950/40 via-indigo-950/40 to-slate-900 rounded-xl border border-white/10 flex flex-col items-center justify-center space-y-2">
            <div className="text-sm font-semibold text-slate-200">
              Get Started with $300 in Free Cloud Credits
            </div>
            <div className="text-[11px] text-slate-400">
              Deploy serverless apps, database clusters, and Gemini AI models.
            </div>
          </div>

          <a
            href="https://cloud.google.com/free"
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <span>Learn More & Install</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>

        {/* Footer */}
        <div className="px-4 py-2 bg-black/40 border-t border-white/10 flex items-center justify-between text-[10px] text-slate-500 font-mono">
          <span>Ad Unit: {adUnitId.split('/')[1] || 'interstitial'}</span>
          <span>Google AdMob Network</span>
        </div>
      </div>
    </div>
  );
};
