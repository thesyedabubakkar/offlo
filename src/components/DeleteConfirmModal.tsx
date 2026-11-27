import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, Trash2, X, ArrowLeft } from 'lucide-react';
import { useModalBackNavigation } from '../hooks/useModalBackNavigation';

interface DeleteConfirmModalProps {
  isOpen: boolean;
  itemType: 'board' | 'workspace';
  itemTitle: string;
  affectedCountText?: string;
  onConfirm: () => Promise<void> | void;
  onClose: () => void;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  isOpen,
  itemType,
  itemTitle,
  affectedCountText,
  onConfirm,
  onClose,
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

  const [isDeleting, setIsDeleting] = useState(false);

  if (!isOpen) return null;

  const handleConfirm = async () => {
    setIsDeleting(true);
    try {
      await onConfirm();
    } finally {
      setIsDeleting(false);
      onClose();
    }
  };

  const modalContent = (
    <div
      className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 overscroll-contain animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="bg-[#FAF8F5] border border-stone-200/90 rounded-t-3xl sm:rounded-2xl w-full max-w-md shadow-2xl overflow-hidden text-stone-800 flex flex-col max-h-[94vh] sm:max-h-[90vh] overscroll-contain animate-in slide-in-from-bottom-8 sm:zoom-in-95 pb-safe"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        onTouchEnd={(e) => e.stopPropagation()}
      >
        {/* Mobile Swipe Grab Handle */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="sm:hidden w-full pt-3 pb-1 flex justify-center cursor-grab active:cursor-grabbing bg-[#F5F1EB]"
        >
          <div className="w-12 h-1.5 bg-stone-300 rounded-full" />
        </div>

        {/* Danger Header */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="p-4 sm:p-5 pb-3 sm:pb-4 bg-rose-50 border-b border-rose-200 flex items-center justify-between"
        >
          <div className="flex items-center gap-2.5 sm:gap-3 flex-1 min-w-0">
            {/* Dedicated In-App Back Button */}
            <button
              onClick={onClose}
              className="flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-stone-700 bg-white hover:bg-stone-100 active:scale-95 rounded-lg transition-all cursor-pointer border border-stone-200 shadow-xs shrink-0"
              title="Back (Esc / Swipe down)"
            >
              <ArrowLeft className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Back</span>
            </button>

            <div className="w-9 h-9 rounded-xl bg-rose-100 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0 shadow-xs">
              <AlertTriangle className="w-5 h-5 text-rose-600" />
            </div>
            <div className="truncate">
              <h3 className="text-sm font-bold text-stone-900 tracking-wide truncate">
                Delete {itemType === 'board' ? 'Board' : 'Workspace'}
              </h3>
              <p className="text-xs text-rose-600 truncate">Permanent destructive action</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-200/50 transition cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-5 space-y-4 overflow-y-auto custom-card-scroll flex-1">
          <p className="text-sm text-stone-800 leading-relaxed">
            Are you sure you want to permanently delete{' '}
            <strong className="text-stone-900 font-bold underline decoration-rose-500/50">
              "{itemTitle}"
            </strong>
            ?
          </p>

          {affectedCountText && (
            <div className="p-3 bg-white border border-stone-200 rounded-xl text-xs text-stone-600 flex items-center gap-2 shadow-xs">
              <Trash2 className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{affectedCountText}</span>
            </div>
          )}

          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs leading-relaxed">
            This action cannot be undone. All associated lists, cards, and activity will be permanently wiped from the database.
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isDeleting}
              className="px-4 py-2 text-xs font-semibold text-stone-700 bg-white hover:bg-stone-100 border border-stone-200 rounded-xl transition cursor-pointer disabled:opacity-50 shadow-xs"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={isDeleting}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-xs transition cursor-pointer flex items-center gap-1.5"
            >
              {isDeleting ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  <span>Deleting...</span>
                </>
              ) : (
                <>
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Yes, Delete {itemType === 'board' ? 'Board' : 'Workspace'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
};
