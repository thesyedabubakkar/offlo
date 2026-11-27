import React from 'react';
import { Sparkles, RefreshCw, X, ArrowRight } from 'lucide-react';
import { updateService } from '../services/updateService';

interface InAppUpdateBannerProps {
  onDismiss: () => void;
}

export const InAppUpdateBanner: React.FC<InAppUpdateBannerProps> = ({ onDismiss }) => {
  const [isRestarting, setIsRestarting] = React.useState(false);

  const handleRestart = async () => {
    setIsRestarting(true);
    try {
      await updateService.completeInAppUpdate();
    } catch {
      setIsRestarting(false);
    }
  };

  return (
    <div
      role="alert"
      className="fixed bottom-20 left-4 right-4 md:left-auto md:right-6 md:w-96 z-[99998] animate-in slide-in-from-bottom-5 duration-300 pointer-events-auto"
    >
      <div className="bg-slate-900/95 backdrop-blur-md text-white p-4 rounded-2xl shadow-2xl border border-indigo-500/30 flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center shrink-0 shadow-inner">
              <Sparkles className="w-5 h-5 text-white animate-pulse" />
            </div>
            <div>
              <h4 className="text-sm font-bold tracking-tight text-white flex items-center gap-1.5">
                Update Ready to Install!
              </h4>
              <p className="text-xs text-slate-300 mt-0.5">
                The latest Offlo update has finished downloading in the background.
              </p>
            </div>
          </div>
          <button
            onClick={onDismiss}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition cursor-pointer"
            title="Dismiss"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            disabled={isRestarting}
            onClick={handleRestart}
            className="flex-1 bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white font-semibold text-xs py-2.5 px-3 rounded-xl shadow-md flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRestarting ? 'animate-spin' : ''}`} />
            <span>{isRestarting ? 'Restarting...' : 'Restart to Apply Update'}</span>
          </button>
          <button
            type="button"
            onClick={onDismiss}
            className="px-3 py-2.5 text-xs text-slate-400 hover:text-white font-medium rounded-xl hover:bg-slate-800 transition cursor-pointer"
          >
            Later
          </button>
        </div>
      </div>
    </div>
  );
};
