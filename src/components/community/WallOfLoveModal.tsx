import React, { useState } from 'react';
import {
  X,
  Star,
  Heart,
  MessageSquare,
  Sparkles,
  ArrowLeft,
  CheckCircle2,
  Crown,
  Share2
} from 'lucide-react';
import { useModalBackNavigation } from '../../hooks/useModalBackNavigation';
import {
  streakHabitService,
  ReviewShoutout
} from '../../services/streakHabitService';

interface WallOfLoveModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenReviewModal?: () => void;
}

export const WallOfLoveModal: React.FC<WallOfLoveModalProps> = ({
  isOpen,
  onClose,
  onOpenReviewModal,
}) => {
  useModalBackNavigation(isOpen, onClose);

  const reviews = streakHabitService.getReviews();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-[#0c1220] border border-amber-500/30 rounded-t-3xl sm:rounded-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden text-slate-100 shadow-2xl relative">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between bg-[#0e1628] shrink-0">
          <div className="flex items-center gap-2.5">
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-400 flex items-center justify-center text-amber-950 font-bold shadow-lg shadow-amber-500/20">
              <Star className="w-5 h-5 fill-amber-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">Wall of Love ⭐</h3>
                <span className="bg-amber-400/20 text-amber-300 border border-amber-400/30 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Community Shoutouts
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Real feedback from relentless builders who organize their work on Offlo
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto custom-card-scroll space-y-4 flex-1">
          {/* Shoutout Call to Action */}
          <div className="bg-gradient-to-r from-amber-950/40 to-slate-900 border border-amber-500/30 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="space-y-1 text-center sm:text-left">
              <h4 className="text-sm font-bold text-white flex items-center justify-center sm:justify-start gap-1.5">
                <Heart className="w-4 h-4 fill-rose-500 text-rose-500" />
                <span>Want your review featured here?</span>
              </h4>
              <p className="text-xs text-slate-300">
                Leave a 5-star review on Google Play Store and unlock the golden VIP Supporter badge + 5 Free AI Credits!
              </p>
            </div>

            {onOpenReviewModal && (
              <button
                onClick={() => {
                  onClose();
                  onOpenReviewModal();
                }}
                className="shrink-0 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-amber-950 font-bold text-xs transition cursor-pointer shadow-md"
              >
                Post 5-Star Review
              </button>
            )}
          </div>

          {/* Reviews Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-slate-900/70 border border-white/10 rounded-2xl p-4 space-y-2.5 flex flex-col justify-between hover:border-amber-500/30 transition-all"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      {[...Array(rev.stars)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    {rev.isVip && (
                      <span className="text-[10px] font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30 px-2 py-0.2 rounded-full flex items-center gap-1">
                        <Crown className="w-2.5 h-2.5 fill-amber-400" />
                        <span>VIP Supporter</span>
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-200 leading-relaxed italic">
                    "{rev.reviewText}"
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-white/5 text-[11px]">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-6 h-6 rounded-full flex items-center justify-center font-bold text-white text-[10px]"
                      style={{ backgroundColor: rev.userColor }}
                    >
                      {rev.userInitials}
                    </div>
                    <span className="font-bold text-white">{rev.userName}</span>
                  </div>
                  <span className="text-slate-500">{rev.date}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
