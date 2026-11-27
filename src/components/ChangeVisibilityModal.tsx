import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Lock, Users, Building2, Globe, Check, X, ArrowLeft } from 'lucide-react';
import { Board, Workspace } from '../types';
import { useModalBackNavigation } from '../hooks/useModalBackNavigation';

interface ChangeVisibilityModalProps {
  isOpen: boolean;
  onClose: () => void;
  board: Board;
  workspace: Workspace;
  onChangeVisibility: (visibility: 'workspace' | 'private' | 'public') => void;
}

export const ChangeVisibilityModal: React.FC<ChangeVisibilityModalProps> = ({
  isOpen,
  onClose,
  board,
  workspace,
  onChangeVisibility,
}) => {
  useModalBackNavigation(isOpen, onClose);

  // Swipe-down to dismiss on mobile devices
  const [touchStartY, setTouchStartY] = useState<number | null>(null);
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartY(e.touches[0].clientY);
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartY !== null) {
      const diffY = e.changedTouches[0].clientY - touchStartY;
      if (diffY > 75) {
        onClose();
      }
    }
    setTouchStartY(null);
  };

  if (!isOpen) return null;

  // Format workspace name to match standard Offlo phrasing
  const rawWsName = workspace?.name || 'Offlo Workspace';
  const wsDisplay = rawWsName.toLowerCase().includes('workspace')
    ? `${rawWsName} Workspace`
    : `${rawWsName} Workspace`;

  const handleSelect = (vis: 'workspace' | 'private' | 'public') => {
    onChangeVisibility(vis);
    onClose();
  };

  const modalContent = (
    <div 
      className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 overscroll-contain animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="bg-[#FAF8F5] border border-stone-200/90 rounded-t-3xl sm:rounded-2xl w-full max-w-sm shadow-2xl text-stone-800 flex flex-col max-h-[94vh] sm:max-h-[90vh] overflow-hidden overscroll-contain animate-in slide-in-from-bottom-8 sm:zoom-in-95 select-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Swipe Grab Handle */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="sm:hidden w-full pt-3 pb-1 flex justify-center cursor-grab active:cursor-grabbing bg-[#F5F1EB]"
        >
          <div className="w-12 h-1.5 bg-stone-300 rounded-full" />
        </div>

        {/* Header */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="p-3 sm:p-4 pb-2 sm:pb-3 border-b border-stone-200/80 flex items-center justify-between bg-[#F5F1EB]"
        >
          <div className="flex items-center gap-2">
            {/* Dedicated In-App Back Button */}
            <button
              onClick={onClose}
              className="flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-stone-700 bg-white hover:bg-stone-100 active:scale-95 rounded-lg transition-all cursor-pointer border border-stone-200 shadow-xs shrink-0"
              title="Back (Esc / Swipe down)"
            >
              <ArrowLeft className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Back</span>
            </button>
            <h3 className="text-sm font-bold text-stone-900">Change visibility</h3>
          </div>
          <button
            id="btn-close-visibility-modal"
            onClick={onClose}
            className="p-1 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-200/50 transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Options List */}
        <div className="p-3 sm:p-4 space-y-2 overflow-y-auto custom-card-scroll">
          {/* 1. Private */}
          <div
            id="visibility-option-private"
            onClick={() => handleSelect('private')}
            className={`flex items-start gap-3.5 p-3 rounded-xl border transition-all cursor-pointer group ${
              board.visibility === 'private'
                ? 'bg-white border-2 border-blue-600 shadow-xs'
                : 'bg-white border-stone-200 hover:bg-stone-50 shadow-2xs'
            }`}
          >
            <div className="pt-0.5 shrink-0">
              <Lock className="w-4 h-4 text-rose-500" />
            </div>
            <div className="flex-1 min-w-0 pr-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-stone-900">Private</span>
                {board.visibility === 'private' && (
                  <Check className="w-4 h-4 text-blue-600 shrink-0" />
                )}
              </div>
              <p className="text-[11px] text-stone-500 leading-relaxed mt-0.5">
                Board members and {wsDisplay} admins can see and edit this board.
              </p>
            </div>
          </div>

          {/* 2. Workspace */}
          <div
            id="visibility-option-workspace"
            onClick={() => handleSelect('workspace')}
            className={`flex items-start gap-3.5 p-3 rounded-xl border transition-all cursor-pointer group ${
              board.visibility === 'workspace'
                ? 'bg-white border-2 border-blue-600 shadow-xs'
                : 'bg-white border-stone-200 hover:bg-stone-50 shadow-2xs'
            }`}
          >
            <div className="pt-0.5 shrink-0">
              <Users className="w-4 h-4 text-stone-600" />
            </div>
            <div className="flex-1 min-w-0 pr-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-stone-900">Workspace</span>
                {board.visibility === 'workspace' && (
                  <Check className="w-4 h-4 text-blue-600 shrink-0" />
                )}
              </div>
              <p className="text-[11px] text-stone-500 leading-relaxed mt-0.5">
                All members of the {wsDisplay} can see and edit this board.
              </p>
            </div>
          </div>

          {/* 3. Organization (Disabled Enterprise Tier) */}
          <div
            id="visibility-option-organization"
            className="flex items-start gap-3.5 p-3 rounded-xl border border-stone-200 bg-stone-100/50 opacity-50 cursor-not-allowed select-none"
            title="The board must be added to an enterprise Workspace to enable Organization visibility"
          >
            <div className="pt-0.5 shrink-0">
              <Building2 className="w-4 h-4 text-stone-400" />
            </div>
            <div className="flex-1 min-w-0 pr-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-stone-600">Organization</span>
              </div>
              <p className="text-[11px] text-stone-400 leading-relaxed mt-0.5">
                All members of the organization can see this board. The board must be added to an enterprise Workspace to enable this.
              </p>
            </div>
          </div>

          {/* 4. Public */}
          <div
            id="visibility-option-public"
            onClick={() => handleSelect('public')}
            className={`flex items-start gap-3.5 p-3 rounded-xl border transition-all cursor-pointer group ${
              board.visibility === 'public'
                ? 'bg-white border-2 border-blue-600 shadow-xs'
                : 'bg-white border-stone-200 hover:bg-stone-50 shadow-2xs'
            }`}
          >
            <div className="pt-0.5 shrink-0">
              <Globe className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="flex-1 min-w-0 pr-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-stone-900">Public</span>
                {board.visibility === 'public' && (
                  <Check className="w-4 h-4 text-blue-600 shrink-0" />
                )}
              </div>
              <p className="text-[11px] text-stone-500 leading-relaxed mt-0.5">
                Anyone on the internet can see this board. Only board members can edit.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
};
