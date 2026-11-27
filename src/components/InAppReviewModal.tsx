import React, { useState } from 'react';
import { Star, Sparkles, X, Heart, MessageSquare, Send, Crown, CheckCircle2 } from 'lucide-react';
import { triggerSafeConfetti } from '../utils/safeConfetti';
import { streakHabitService } from '../services/streakHabitService';

interface InAppReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  completedCount?: number;
}

export const InAppReviewModal: React.FC<InAppReviewModalProps> = ({
  isOpen,
  onClose,
  completedCount = 3,
}) => {
  const [selectedRating, setSelectedRating] = useState<number | null>(null);
  const [hoveredRating, setHoveredRating] = useState<number | null>(null);
  const [feedbackText, setFeedbackText] = useState('');
  const [reviewerName, setReviewerName] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [claimedVip, setClaimedVip] = useState(false);

  if (!isOpen) return null;

  const handleStarClick = (rating: number) => {
    setSelectedRating(rating);
    if (rating === 5) {
      triggerSafeConfetti({ particleCount: 70, spread: 75, origin: { y: 0.6 } });
    }
  };

  const handleDirectToPlayStore = () => {
    try {
      localStorage.setItem('offlo_review_prompted', 'true');
      localStorage.setItem('offlo_review_rating', '5');
    } catch {}

    // Deep-link to Google Play Store app listing
    const playStoreUrl = 'https://play.google.com/store/apps/details?id=com.techorbit.offlo';
    const marketUrl = 'market://details?id=com.techorbit.offlo';

    if (typeof window !== 'undefined') {
      try {
        window.location.href = marketUrl;
        setTimeout(() => {
          window.open(playStoreUrl, '_blank');
        }, 500);
      } catch {
        window.open(playStoreUrl, '_blank');
      }
    }
  };

  const handleClaimShoutout = (e: React.FormEvent) => {
    e.preventDefault();
    streakHabitService.addReviewShoutout({
      userName: reviewerName.trim() || 'VIP Supporter',
      stars: selectedRating || 5,
      reviewText: feedbackText.trim() || 'Awesome app, highly recommended 5/5 stars!',
    });
    setClaimedVip(true);
    triggerSafeConfetti({ particleCount: 90, spread: 90, origin: { y: 0.5 } });
    setTimeout(() => {
      onClose();
    }, 2500);
  };

  const handleSendFeedback = () => {
    try {
      localStorage.setItem('offlo_review_prompted', 'true');
      localStorage.setItem('offlo_private_feedback', feedbackText);
    } catch {}
    setIsSubmitted(true);
    setTimeout(() => {
      onClose();
    }, 2000);
  };

  const handleDismiss = () => {
    try {
      // Remind later after another 10 completions
      localStorage.setItem('offlo_review_postponed', Date.now().toString());
    } catch {}
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-sm bg-gradient-to-b from-[#131b2e] to-[#0a0f1d] border border-blue-500/30 rounded-3xl p-6 shadow-2xl relative overflow-hidden select-none text-center">
        {/* Ambient Top Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-20 bg-blue-500/20 rounded-full blur-2xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={handleDismiss}
          className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          title="Maybe later"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Celebration Icon */}
        <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/30 border border-blue-400/40">
          <Sparkles className="w-7 h-7 text-white animate-pulse" />
        </div>

        {/* Header */}
        <h3 className="text-lg font-black text-white tracking-tight">
          You're Crushing Your Goals! 🎉
        </h3>
        <p className="text-xs text-slate-300 mt-1 mb-4 leading-relaxed">
          You have completed <span className="font-bold text-blue-400">{completedCount}+ tasks</span> on Offlo. How has your experience been so far?
        </p>

        {/* 5-Star Interactive Selector */}
        {!isSubmitted && (
          <>
            <div className="flex items-center justify-center gap-2 mb-5">
              {[1, 2, 3, 4, 5].map((star) => {
                const isLit = (hoveredRating !== null ? hoveredRating : selectedRating || 0) >= star;
                return (
                  <button
                    key={star}
                    type="button"
                    onClick={() => handleStarClick(star)}
                    onMouseEnter={() => setHoveredRating(star)}
                    onMouseLeave={() => setHoveredRating(null)}
                    className="p-1 transition-transform hover:scale-125 active:scale-95 cursor-pointer focus:outline-none"
                    title={`${star} Star${star > 1 ? 's' : ''}`}
                  >
                    <Star
                      className={`w-7 h-7 transition-colors drop-shadow ${
                        isLit
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-slate-600 hover:text-slate-400'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Happy Path: 4 or 5 Stars -> Send to Google Play Store & Claim Shoutout */}
            {(selectedRating === 4 || selectedRating === 5) && !claimedVip && (
              <div className="space-y-3 animate-in fade-in duration-200">
                <p className="text-xs text-emerald-300 font-semibold flex items-center justify-center gap-1">
                  <Heart className="w-3.5 h-3.5 fill-emerald-400 text-emerald-400" />
                  Thank you! That means the world to our team.
                </p>
                <button
                  type="button"
                  onClick={handleDirectToPlayStore}
                  className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-500/25 transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-98"
                >
                  <Star className="w-4 h-4 fill-white" />
                  <span>1. Rate 5 Stars on Google Play</span>
                </button>

                {/* Step 2: Claim In-App Shoutout */}
                <form onSubmit={handleClaimShoutout} className="bg-slate-900/80 p-3 rounded-2xl border border-amber-500/30 text-left space-y-2 pt-2.5">
                  <div className="flex items-center gap-1.5 text-amber-400 text-xs font-bold">
                    <Crown className="w-3.5 h-3.5 fill-amber-400" />
                    <span>2. Claim Your VIP Wall of Love Shoutout</span>
                  </div>
                  <input
                    type="text"
                    placeholder="Your name or Play Store username..."
                    value={reviewerName}
                    onChange={(e) => setReviewerName(e.target.value)}
                    required
                    className="w-full bg-slate-950 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 outline-none focus:border-amber-400"
                  />
                  <input
                    type="text"
                    placeholder="Short review note (e.g. Best workspace app!)..."
                    value={feedbackText}
                    onChange={(e) => setFeedbackText(e.target.value)}
                    className="w-full bg-slate-950 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 outline-none focus:border-amber-400"
                  />
                  <button
                    type="submit"
                    className="w-full py-2 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-amber-950 font-black text-xs rounded-lg transition cursor-pointer shadow-md"
                  >
                    Claim VIP Supporter Badge + Wall of Love
                  </button>
                </form>
              </div>
            )}

            {claimedVip && (
              <div className="p-4 bg-amber-500/20 border border-amber-400/40 rounded-2xl space-y-2 text-center animate-in zoom-in-95">
                <Crown className="w-8 h-8 text-amber-400 mx-auto fill-amber-400 animate-bounce" />
                <h4 className="text-sm font-black text-white">VIP Supporter Badge Unlocked! 🏆</h4>
                <p className="text-xs text-slate-300">
                  You are now featured on the Offlo Wall of Love with a permanent VIP crown!
                </p>
              </div>
            )}

            {/* Constructive Path: 1-3 Stars -> Private Feedback Box */}
            {selectedRating !== null && selectedRating < 4 && (
              <div className="space-y-3 text-left animate-in fade-in duration-200">
                <label className="text-[11px] font-bold text-slate-300 block">
                  How can we make Offlo better for you?
                </label>
                <textarea
                  rows={3}
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  placeholder="Tell us what feature or improvement you'd love to see..."
                  className="w-full bg-slate-900/90 border border-slate-700 focus:border-blue-400 rounded-xl p-2.5 text-xs text-white placeholder-slate-500 outline-none resize-none"
                />
                <button
                  onClick={handleSendFeedback}
                  className="w-full py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 border border-slate-600"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Direct to Founders</span>
                </button>
              </div>
            )}

            {/* Default State before selection */}
            {selectedRating === null && (
              <button
                onClick={handleDismiss}
                className="text-[11px] text-slate-400 hover:text-slate-200 transition-colors cursor-pointer mt-1 font-medium"
              >
                Remind me later
              </button>
            )}
          </>
        )}

        {/* Feedback Submitted Confirmation */}
        {isSubmitted && (
          <div className="py-4 space-y-2 animate-in fade-in duration-200">
            <p className="text-sm font-bold text-white">Thank you for your feedback! 🙌</p>
            <p className="text-xs text-slate-400">Our engineering team reviews every note to build a better Offlo for you.</p>
          </div>
        )}
      </div>
    </div>
  );
};
