import React, { useState, useEffect } from 'react';
import {
  X,
  Flame,
  Sparkles,
  Gift,
  Target,
  CheckCircle2,
  Shield,
  ArrowRight,
  ArrowLeft,
  Quote,
  Check,
  Calendar,
  Zap,
  Award,
  Play
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useModalBackNavigation } from '../../hooks/useModalBackNavigation';
import {
  streakHabitService,
  StreakState
} from '../../services/streakHabitService';
import { adMobService } from '../../services/admob';
import { AdUnlockModal } from '../AdUnlockModal';
import { AdUnlockFeatureType } from '../../services/adGateService';

interface DailyRitualModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser?: any;
}

export const DailyRitualModal: React.FC<DailyRitualModalProps> = ({
  isOpen,
  onClose,
  currentUser,
}) => {
  useModalBackNavigation(isOpen, onClose);

  const [streakState, setStreakState] = useState<StreakState>(() =>
    streakHabitService.getStreakState()
  );
  const [activeTab, setActiveTab] = useState<'focus' | 'streak' | 'scratch'>('focus');
  const [activeAdUnlock, setActiveAdUnlock] = useState<AdUnlockFeatureType | null>(null);

  // Focus 3 priorities
  const [focus1, setFocus1] = useState(streakState.todayFocusList[0] || '');
  const [focus2, setFocus2] = useState(streakState.todayFocusList[1] || '');
  const [focus3, setFocus3] = useState(streakState.todayFocusList[2] || '');
  const [isFocusSaved, setIsFocusSaved] = useState(streakState.todayFocusList.length > 0);

  // Scratch card state
  const [isScratched, setIsScratched] = useState(streakState.hasClaimedDailyReward);
  const [scratchReward, setScratchReward] = useState<{
    rewardName: string;
    icon: string;
    creditBonus: number;
  } | null>(null);

  const nugget = streakHabitService.getTodayNugget();

  // Suspend banner while modal is open
  useEffect(() => {
    if (isOpen) {
      adMobService.suspendBannerForModal();
      return () => {
        adMobService.resumeBannerFromModal();
      };
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      const { state } = streakHabitService.checkAndRecordDailyStreak();
      setStreakState(state);
      setIsScratched(state.hasClaimedDailyReward);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSaveFocus = (e: React.FormEvent) => {
    e.preventDefault();
    const items = [focus1.trim(), focus2.trim(), focus3.trim()].filter(Boolean);
    if (items.length === 0) return;

    const updated = streakHabitService.setTodayFocus(items);
    setStreakState(updated);
    setIsFocusSaved(true);
    confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
  };

  const handleScratchReveal = () => {
    if (isScratched) return;
    const reward = streakHabitService.claimDailyMysteryReward();
    setScratchReward(reward);
    setIsScratched(true);
    setStreakState(streakHabitService.getStreakState());
    confetti({ particleCount: 70, spread: 70, origin: { y: 0.5 } });
  };

  return (
    <>
      <div className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
        <div className="bg-[#0b101c] border border-orange-500/30 rounded-t-3xl sm:rounded-2xl w-full max-w-xl max-h-[92vh] flex flex-col overflow-hidden text-slate-100 shadow-2xl relative">
          {/* Ambient Header Glow */}
          <div className="absolute top-0 right-0 w-64 h-32 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-orange-500 to-amber-500 flex items-center justify-center text-white shadow-lg shadow-orange-500/25">
                <Flame className="w-5 h-5 fill-white" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-white">
                    Daily Habit & Streak Hub
                  </h3>
                  <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-400 border border-orange-500/30 flex items-center gap-1">
                    <Flame className="w-3 h-3 fill-orange-400" />
                    <span>Day {streakState.currentStreak} Streak</span>
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Build unstoppable daily momentum with your Offlo workspace
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-xl hover:bg-white/10 text-slate-400 hover:text-white transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Tab Navigation */}
          <div className="flex border-b border-white/10 px-4 sm:px-6 bg-slate-950/40">
            <button
              onClick={() => setActiveTab('focus')}
              className={`flex-1 py-3 text-xs font-bold border-b-2 flex items-center justify-center gap-1.5 transition cursor-pointer ${
                activeTab === 'focus'
                  ? 'border-orange-500 text-orange-400'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Target className="w-3.5 h-3.5" />
              <span>Today's Top 3</span>
            </button>
            <button
              onClick={() => setActiveTab('scratch')}
              className={`flex-1 py-3 text-xs font-bold border-b-2 flex items-center justify-center gap-1.5 transition cursor-pointer relative ${
                activeTab === 'scratch'
                  ? 'border-orange-500 text-orange-400'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Gift className="w-3.5 h-3.5" />
              <span>Daily Mystery Reward</span>
              {!streakState.hasClaimedDailyReward && (
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse absolute top-2 right-4" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('streak')}
              className={`flex-1 py-3 text-xs font-bold border-b-2 flex items-center justify-center gap-1.5 transition cursor-pointer ${
                activeTab === 'streak'
                  ? 'border-orange-500 text-orange-400'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Streak Milestones</span>
            </button>
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            {/* Daily Tactic / Quote Card */}
            <div className="bg-gradient-to-r from-orange-950/40 via-slate-900 to-slate-900 border border-orange-500/20 rounded-2xl p-4 relative overflow-hidden">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-orange-500/10 border border-orange-500/30 flex items-center justify-center text-orange-400 shrink-0 mt-0.5">
                  <Quote className="w-4 h-4" />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-orange-400">
                    Daily Productivity Tactic
                  </span>
                  <p className="text-xs text-slate-200 leading-relaxed italic">
                    "{nugget.tactic}"
                  </p>
                  <p className="text-[11px] text-slate-400 font-medium">
                    — {nugget.author}
                  </p>
                </div>
              </div>
            </div>

            {/* TAB 1: TOP 3 PRIORITIES */}
            {activeTab === 'focus' && (
              <form onSubmit={handleSaveFocus} className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-white">Morning Focus 3</h4>
                    <p className="text-xs text-slate-400">
                      If you only finish 3 tasks today, make them count.
                    </p>
                  </div>
                  {isFocusSaved && (
                    <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-1">
                      <Check className="w-3 h-3" /> Locked In
                    </span>
                  )}
                </div>

                <div className="space-y-2">
                  {[
                    { val: focus1, setVal: setFocus1, num: '1', placeholder: 'Most critical task to win the day' },
                    { val: focus2, setVal: setFocus2, num: '2', placeholder: 'Secondary high-impact objective' },
                    { val: focus3, setVal: setFocus3, num: '3', placeholder: 'One quick win or follow-up' },
                  ].map((f) => (
                    <div key={f.num} className="relative flex items-center">
                      <span className="absolute left-3 w-5 h-5 rounded-md bg-white/10 text-slate-300 text-xs font-mono font-bold flex items-center justify-center">
                        {f.num}
                      </span>
                      <input
                        type="text"
                        value={f.val}
                        onChange={(e) => {
                          f.setVal(e.target.value);
                          setIsFocusSaved(false);
                        }}
                        placeholder={f.placeholder}
                        className="w-full pl-11 pr-3 py-2.5 bg-slate-900/80 border border-white/10 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-orange-500/50"
                      />
                    </div>
                  ))}
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-amber-950 font-bold text-xs rounded-xl shadow-lg shadow-orange-500/20 transition cursor-pointer flex items-center justify-center gap-1.5 active:scale-98"
                >
                  <Target className="w-3.5 h-3.5" />
                  <span>{isFocusSaved ? 'Update Morning Focus' : 'Lock In Today’s Focus 🎯'}</span>
                </button>
              </form>
            )}

            {/* TAB 2: DAILY MYSTERY REWARD */}
            {activeTab === 'scratch' && (
              <div className="space-y-4 text-center py-2">
                <div>
                  <h4 className="text-sm font-bold text-white flex items-center justify-center gap-1.5">
                    <Gift className="w-4 h-4 text-amber-400" />
                    <span>Daily Free Mystery Reward</span>
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Check in every 24 hours to claim free perks and streak shields!
                  </p>
                </div>

                {!isScratched ? (
                  <div
                    onClick={handleScratchReveal}
                    className="mx-auto max-w-sm h-48 rounded-2xl bg-gradient-to-tr from-amber-600 via-yellow-500 to-amber-700 p-1 flex items-center justify-center cursor-pointer shadow-2xl hover:scale-102 transition-transform select-none relative group"
                  >
                    <div className="w-full h-full rounded-xl bg-slate-950 flex flex-col items-center justify-center p-4 border border-amber-400/40 space-y-2">
                      <Sparkles className="w-8 h-8 text-amber-400 animate-bounce" />
                      <p className="text-sm font-black text-white">TAP TO SCRATCH & REVEAL</p>
                      <p className="text-[11px] text-amber-300">
                        Free daily reward ready for {currentUser?.name || 'you'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="mx-auto max-w-sm p-6 rounded-2xl bg-amber-950/30 border border-amber-500/40 space-y-4 animate-in zoom-in-95">
                    <div className="w-14 h-14 mx-auto rounded-full bg-amber-500/20 border border-amber-400/50 flex items-center justify-center text-3xl">
                      {scratchReward?.icon || '🛡️'}
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-full border border-amber-400/20">
                        Claimed for Today
                      </span>
                      <h5 className="text-base font-black text-white mt-1">
                        {scratchReward?.rewardName || 'Streak Freeze Shield'}
                      </h5>
                      <p className="text-xs text-slate-300 mt-1">
                        Added to your account! Come back tomorrow for another lucky reward.
                      </p>
                    </div>

                    <div className="pt-3 border-t border-amber-500/20">
                      <button
                        onClick={() => setActiveAdUnlock('scratch_reroll')}
                        className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-orange-400 text-stone-950 font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 active:scale-98 transition cursor-pointer"
                      >
                        <Gift size={14} />
                        <span>Scratch Bonus Card 🎁 (Watch 1 Video)</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: STREAK MILESTONES */}
            {activeTab === 'streak' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-white">Streak Hall of Fame</h4>
                    <p className="text-xs text-slate-400">Keep the flame burning to unlock perks</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-orange-400 flex items-center gap-1">
                      <Shield className="w-3.5 h-3.5" />
                      <span>{streakState.streakShields} Shields Left</span>
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { days: 3, label: 'Sparks Flying', reward: 'Custom Badges', hit: streakState.currentStreak >= 3 },
                    { days: 7, label: 'Supercharged', reward: 'Streak Shield', hit: streakState.currentStreak >= 7 },
                    { days: 14, label: 'Productive Master', reward: 'Golden Badge', hit: streakState.currentStreak >= 14 },
                    { days: 30, label: 'Legendary', reward: 'VIP Hall of Fame', hit: streakState.currentStreak >= 30 },
                  ].map((m) => (
                    <div
                      key={m.days}
                      className={`p-3 rounded-xl border text-center space-y-1 transition ${
                        m.hit
                          ? 'bg-orange-950/30 border-orange-500/50 text-white'
                          : 'bg-slate-900/40 border-white/10 text-slate-500'
                      }`}
                    >
                      <div className="text-xs font-mono font-black text-orange-400">
                        Day {m.days}
                      </div>
                      <p className="text-xs font-bold">{m.label}</p>
                      <p className="text-[10px] text-slate-400">{m.reward}</p>
                      {m.hit ? (
                        <span className="text-[10px] font-bold text-emerald-400 block pt-0.5">Unlocked ✓</span>
                      ) : (
                        <span className="text-[10px] text-slate-600 block pt-0.5">Locked</span>
                      )}
                    </div>
                  ))}
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-orange-500/20 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-orange-500/10 border border-orange-500/30 flex items-center justify-center text-orange-400 shrink-0">
                      <Shield className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">Stock Up Emergency Streak Shield</p>
                      <p className="text-[11px] text-slate-400">Protects your daily streak flame if you miss a day</p>
                    </div>
                  </div>

                  <button
                    onClick={() => setActiveAdUnlock('streak_shield')}
                    className="w-full sm:w-auto py-2 px-4 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-stone-950 font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-orange-500/20 active:scale-98 transition cursor-pointer"
                  >
                    <Play size={12} fill="currentColor" />
                    <span>Watch Video (+1 Shield 🛡️)</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Rewarded Ad Unlock Modal for Streak Shields & Bonus Scratch */}
      {activeAdUnlock && (
        <AdUnlockModal
          isOpen={!!activeAdUnlock}
          onClose={() => setActiveAdUnlock(null)}
          featureType={activeAdUnlock}
          onUnlocked={() => {
            if (activeAdUnlock === 'streak_shield') {
              const updated = streakHabitService.addStreakShield(1);
              setStreakState(updated);
            } else if (activeAdUnlock === 'scratch_reroll') {
              const updated = streakHabitService.enableBonusDailyScratch();
              setStreakState(updated);
              setIsScratched(false);
            }
            setActiveAdUnlock(null);
          }}
        />
      )}
    </>
  );
};
