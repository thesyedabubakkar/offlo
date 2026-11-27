import React from 'react';
import { Download, Smartphone, Check } from 'lucide-react';
import { useAppInstall } from '../hooks/useAppInstall';

interface InstallAppButtonProps {
  variant?: 'nav' | 'menu-item' | 'pill';
  onInstalled?: () => void;
}

export const InstallAppButton: React.FC<InstallAppButtonProps> = ({
  variant = 'nav',
  onInstalled,
}) => {
  const { isInstallable, isInstalled, isIOS, installApp } = useAppInstall();

  // If already running as an installed standalone app, hide the button
  if (isInstalled) {
    if (variant === 'menu-item') {
      return (
        <div className="flex items-center gap-2.5 px-3 py-2 text-xs text-emerald-400 bg-emerald-950/20 rounded">
          <Check className="w-3.5 h-3.5 text-emerald-400" />
          <span>Offlo App Installed</span>
        </div>
      );
    }
    return null;
  }

  // If not installable and not iOS, don't show unless testing
  if (!isInstallable && !isIOS) {
    return null;
  }

  const handleInstall = async () => {
    const success = await installApp();
    if (success && onInstalled) {
      onInstalled();
    }
  };

  if (variant === 'menu-item') {
    return (
      <button
        onClick={handleInstall}
        className="w-full flex items-center justify-between px-3 py-2 text-xs font-medium text-sky-400 hover:text-sky-300 hover:bg-sky-950/30 rounded-lg transition-colors cursor-pointer"
        title="Install Offlo to your device"
      >
        <div className="flex items-center gap-2.5">
          <Download className="w-3.5 h-3.5 text-sky-400" />
          <span>Install Offlo App</span>
        </div>
        <span className="text-[10px] bg-sky-500/20 text-sky-300 px-1.5 py-0.5 rounded font-mono">
          PWA
        </span>
      </button>
    );
  }

  if (variant === 'pill') {
    return (
      <button
        onClick={handleInstall}
        className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 transition-all cursor-pointer"
      >
        <Download className="w-3.5 h-3.5" />
        <span>Install App</span>
      </button>
    );
  }

  // Default navbar icon button
  return (
    <button
      onClick={handleInstall}
      className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-sky-300 bg-sky-900/30 hover:bg-sky-800/40 border border-sky-500/30 rounded-md transition-colors cursor-pointer"
      title="Install Offlo on your device (Desktop / Mobile)"
    >
      <Download className="w-3.5 h-3.5 text-sky-400 animate-pulse" />
      <span className="hidden sm:inline">Install App</span>
    </button>
  );
};
