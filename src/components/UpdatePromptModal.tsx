import React, { useState } from 'react';
import {
  Rocket,
  Sparkles,
  CheckCircle2,
  ExternalLink,
  X,
  Clock,
  ShieldAlert,
  Download,
  RefreshCw
} from 'lucide-react';
import { UpdateCheckResult, updateService } from '../services/updateService';
import { useModalBackNavigation } from '../hooks/useModalBackNavigation';

interface UpdatePromptModalProps {
  updateResult: UpdateCheckResult | null;
  onClose: () => void;
}

export const UpdatePromptModal: React.FC<UpdatePromptModalProps> = ({
  updateResult,
  onClose,
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const isForceUpdate = updateResult?.isForceUpdate ?? false;
  useModalBackNavigation(Boolean(updateResult) && !isForceUpdate, onClose);

  if (!updateResult) return null;

  const { versionInfo, latestVersionName, latestVersionCode, isPlayStoreNative, isDownloadedReadyToInstall } = updateResult;

  const handleUpdateClick = async () => {
    setIsProcessing(true);
    try {
      if (isDownloadedReadyToInstall) {
        await updateService.completeInAppUpdate();
        return;
      }

      if (isPlayStoreNative) {
        // Launches Google Play's official native in-app bottom sheet inside Offlo
        await updateService.startInAppUpdate(isForceUpdate);
        onClose();
      } else {
        await updateService.openStore(versionInfo.playStoreUrl);
      }
    } catch {
      await updateService.openStore(versionInfo.playStoreUrl);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRemindLater = () => {
    updateService.snoozeUpdate(latestVersionCode);
    onClose();
  };

  const defaultHighlights = [
    'Private notifications strictly isolated to your account',
    'Native Android share drawer for sharing boards and workspaces',
    'Zero-glitch card editing with smooth milestone animations',
    'High-speed real-time syncing and performance improvements',
  ];

  const highlights =
    versionInfo.releaseHighlights && versionInfo.releaseHighlights.length > 0
      ? versionInfo.releaseHighlights
      : defaultHighlights;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in"
    >
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden transform transition-all duration-200 scale-100">
        {/* Header Ribbon / Banner */}
        <div className="relative bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 p-6 text-white text-center overflow-hidden">
          {/* Subtle background glow */}
          <div className="absolute -top-12 -right-12 w-32 h-32 bg-white/10 rounded-full blur-xl pointer-events-none" />
          <div className="absolute -bottom-8 -left-8 w-24 h-24 bg-white/10 rounded-full blur-lg pointer-events-none" />

          {!isForceUpdate && (
            <button
              onClick={handleRemindLater}
              className="absolute top-3 right-3 text-white/80 hover:text-white p-1 rounded-full hover:bg-white/10 transition cursor-pointer"
              title="Close and remind me later"
            >
              <X className="w-5 h-5" />
            </button>
          )}

          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white/15 backdrop-blur-sm border border-white/20 mb-3 shadow-inner">
            {isForceUpdate ? (
              <ShieldAlert className="w-7 h-7 text-amber-300" />
            ) : isDownloadedReadyToInstall ? (
              <RefreshCw className="w-7 h-7 text-emerald-300 animate-spin" />
            ) : (
              <Rocket className="w-7 h-7 text-white" />
            )}
          </div>

          <h3 className="text-xl font-extrabold tracking-tight">
            {isDownloadedReadyToInstall
              ? 'Update Downloaded!'
              : versionInfo.title || 'New Update Available!'}
          </h3>
          <p className="text-xs text-blue-100 font-medium mt-1">
            Offlo {latestVersionName} • {isPlayStoreNative ? 'Google Play In-App Update' : 'Ready to Install'}
          </p>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-4">
          <p className="text-xs text-stone-600 leading-relaxed">
            {isDownloadedReadyToInstall
              ? 'The update has been downloaded in the background. Restart Offlo to apply the latest improvements.'
              : versionInfo.description ||
                'We have released an exciting new update with major speed enhancements, bug fixes, and collaboration upgrades.'}
          </p>

          {/* Release Highlights Card */}
          <div className="bg-stone-50 rounded-xl p-3.5 border border-stone-200 space-y-2">
            <p className="text-[11px] font-bold text-stone-700 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>What's New in this Release</span>
            </p>
            <ul className="space-y-1.5 pt-0.5">
              {highlights.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs text-stone-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Action CTAs */}
          <div className="pt-2 space-y-2">
            <button
              type="button"
              disabled={isProcessing}
              onClick={handleUpdateClick}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm py-3 px-4 rounded-xl shadow-md hover:shadow-lg transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isDownloadedReadyToInstall ? (
                <>
                  <RefreshCw className="w-4 h-4" />
                  <span>Restart App to Apply</span>
                </>
              ) : isPlayStoreNative ? (
                <>
                  <Download className="w-4 h-4" />
                  <span>Update Directly Inside Offlo</span>
                </>
              ) : (
                <>
                  <span>Update on Google Play</span>
                  <ExternalLink className="w-4 h-4" />
                </>
              )}
            </button>

            {!isForceUpdate && (
              <button
                type="button"
                onClick={handleRemindLater}
                className="w-full py-2.5 text-xs text-stone-500 hover:text-stone-800 font-medium transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Remind Me Later</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
