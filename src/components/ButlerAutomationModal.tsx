import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Zap,
  CheckCircle2,
  Clock,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Play,
  RotateCcw,
  Sliders,
  ShieldAlert,
  Plus,
  Calendar,
  Flame,
  Check,
  Bell,
  RefreshCw,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { ButlerRule } from '../types';
import { useModalBackNavigation } from '../hooks/useModalBackNavigation';
import {
  dailyTaskAutomationService,
  DailyRoutineConfig,
  DailyExecutionLog,
} from '../services/dailyTaskAutomationService';

interface ButlerAutomationModalProps {
  isOpen: boolean;
  onClose: () => void;
  rules: ButlerRule[];
  onToggleRule: (ruleId: string) => void;
  onTriggerTestRule: (ruleId: string) => void;
  onCreateRule?: (newRule: Omit<ButlerRule, 'id' | 'executionsCount'>) => void;
  onTriggerDailyRoutines?: () => void;
}

export const ButlerAutomationModal: React.FC<ButlerAutomationModalProps> = ({
  isOpen,
  onClose,
  rules,
  onToggleRule,
  onTriggerTestRule,
  onCreateRule,
  onTriggerDailyRoutines,
}) => {
  const [activeTab, setActiveTab] = useState<'rules' | 'daily' | 'activity'>('rules');
  const [testedId, setTestedId] = useState<string | null>(null);
  const [dailyRoutines, setDailyRoutines] = useState<DailyRoutineConfig[]>([]);
  const [dailyLogs, setDailyLogs] = useState<DailyExecutionLog[]>([]);
  const [isRunningDaily, setIsRunningDaily] = useState(false);
  const touchStartY = useRef<number | null>(null);

  useModalBackNavigation(isOpen, onClose);

  useEffect(() => {
    if (isOpen) {
      setDailyRoutines(dailyTaskAutomationService.getRoutines());
      setDailyLogs(dailyTaskAutomationService.getExecutionLogs());
    }
  }, [isOpen]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartY.current === null) return;
    const deltaY = e.changedTouches[0].clientY - touchStartY.current;
    if (deltaY > 100) {
      onClose();
    }
    touchStartY.current = null;
  };

  if (!isOpen) return null;

  const handleTest = (ruleId: string) => {
    setTestedId(ruleId);
    onTriggerTestRule(ruleId);
    setTimeout(() => setTestedId(null), 1500);
  };

  const handleToggleDailyRoutine = (routineId: string) => {
    const updated = dailyTaskAutomationService.toggleRoutine(routineId);
    setDailyRoutines(updated);
  };

  const handleRunDailyNow = () => {
    setIsRunningDaily(true);
    if (onTriggerDailyRoutines) {
      onTriggerDailyRoutines();
    }
    setTimeout(() => {
      setIsRunningDaily(false);
      setDailyLogs(dailyTaskAutomationService.getExecutionLogs());
      confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
    }, 800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl bg-[#0f172a] text-slate-100 rounded-t-3xl sm:rounded-3xl border border-white/10 shadow-2xl overflow-hidden flex flex-col max-h-[94vh] sm:max-h-[88vh] animate-in slide-in-from-bottom duration-300 sm:duration-200 overscroll-contain"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Mobile Swipe-Down Grab Handle */}
        <div className="w-12 h-1.5 bg-slate-700 rounded-full mx-auto my-2 sm:hidden shrink-0" />

        {/* Header */}
        <div className="px-5 py-4 bg-[#1e293b]/90 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <button
              onClick={onClose}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-slate-300 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-colors cursor-pointer"
              title="Go Back"
            >
              <ArrowLeft className="w-4 h-4 text-slate-300" />
              <span>Back</span>
            </button>
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white shadow-md shadow-amber-500/20">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-extrabold text-white">Offlo Butler & Daily Automations</h2>
                <span className="px-2 py-0.5 text-[10px] font-black rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Autonomous
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Auto-generate daily team tasks, escalate due cards, and execute custom trigger rules.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-white/5 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="px-5 py-2.5 bg-[#0b101b] border-b border-white/10 flex items-center justify-between gap-2 overflow-x-auto">
          <div className="flex items-center gap-2 text-xs">
            <button
              onClick={() => setActiveTab('daily')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl font-bold transition cursor-pointer ${
                activeTab === 'daily'
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Calendar className="w-3.5 h-3.5 text-emerald-300" />
              <span>Daily User Routines ({dailyRoutines.filter((r) => r.enabled).length}/{dailyRoutines.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('rules')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl font-bold transition cursor-pointer ${
                activeTab === 'rules'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Zap className="w-3.5 h-3.5 text-amber-300" />
              <span>Trigger Rules ({rules.filter((r) => r.enabled).length}/{rules.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('activity')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl font-bold transition cursor-pointer ${
                activeTab === 'activity'
                  ? 'bg-white text-slate-900 shadow-sm font-extrabold'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Execution Logs</span>
            </button>
          </div>
        </div>

        {/* Body Content */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1 bg-[#090d16] custom-card-scroll">
          {activeTab === 'daily' ? (
            /* Daily Routines Tab */
            <div className="space-y-4">
              {/* Top Banner Action */}
              <div className="bg-gradient-to-r from-emerald-950/60 to-slate-900 border border-emerald-500/30 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-white">Daily Task Autopilot</span>
                    <span className="text-[10px] bg-emerald-400/20 text-emerald-300 border border-emerald-400/30 px-2 py-0.2 rounded-full font-mono">
                      Active Everyday
                    </span>
                  </div>
                  <p className="text-xs text-slate-300">
                    Automatically checks morning priorities, populates today's checklist, and escalates overdue cards.
                  </p>
                </div>

                <button
                  onClick={handleRunDailyNow}
                  disabled={isRunningDaily}
                  className="bg-emerald-500 hover:bg-emerald-400 active:scale-98 text-slate-950 font-black text-xs px-4 py-2.5 rounded-xl shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 transition cursor-pointer shrink-0"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isRunningDaily ? 'animate-spin' : ''}`} />
                  <span>{isRunningDaily ? 'Running...' : 'Run Daily Tasks Now'}</span>
                </button>
              </div>

              {/* Routines List */}
              <div className="space-y-3">
                {dailyRoutines.map((routine) => (
                  <div
                    key={routine.id}
                    className={`p-4 rounded-2xl border transition-all ${
                      routine.enabled
                        ? 'bg-slate-900/90 border-emerald-500/40 shadow-sm'
                        : 'bg-slate-950/60 border-white/5 opacity-60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <span className="text-sm font-extrabold text-white">{routine.title}</span>
                          <span className="text-[10px] bg-white/10 text-slate-300 px-2 py-0.5 rounded font-mono">
                            Target: {routine.targetListTitle}
                          </span>
                          <span
                            className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded ${
                              routine.priority === 'Urgent'
                                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            }`}
                          >
                            {routine.priority}
                          </span>
                        </div>

                        <p className="text-xs text-slate-400 leading-relaxed">{routine.description}</p>

                        {/* Checklist preview */}
                        <div className="space-y-1 bg-black/40 p-2.5 rounded-xl border border-white/5">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                            Generated Checklist Items ({routine.checklistItems.length}):
                          </span>
                          <ul className="text-xs text-slate-300 space-y-1 pl-2">
                            {routine.checklistItems.map((chk, idx) => (
                              <li key={idx} className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                                <span>{chk}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="shrink-0 pt-1">
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={routine.enabled}
                            onChange={() => handleToggleDailyRoutine(routine.id)}
                            className="sr-only peer"
                          />
                          <div className="w-10 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                        </label>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : activeTab === 'rules' ? (
            /* Traditional Trigger Rules Tab */
            <div className="space-y-3">
              {rules.map((rule) => (
                <div
                  key={rule.id}
                  className={`p-4 rounded-2xl border transition-all ${
                    rule.enabled
                      ? 'bg-slate-900/90 border-indigo-500/30 shadow-sm'
                      : 'bg-slate-950/60 border-white/5 opacity-60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white">{rule.title}</span>
                        {rule.enabled && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            Active
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed">{rule.description}</p>

                      <div className="flex items-center gap-3 pt-1 text-[11px] text-slate-500">
                        <span className="flex items-center gap-1 font-mono">
                          <Clock className="w-3 h-3 text-slate-400" />
                          Triggered {rule.executionsCount} times
                        </span>
                        {rule.lastExecutedAt && (
                          <span>Last run: {new Date(rule.lastExecutedAt).toLocaleTimeString()}</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleTest(rule.id)}
                        disabled={testedId === rule.id}
                        className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 flex items-center gap-1.5 transition cursor-pointer"
                        title="Simulate rule execution"
                      >
                        <Play className="w-3 h-3 text-amber-400" />
                        <span>{testedId === rule.id ? 'Executed!' : 'Test'}</span>
                      </button>

                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={rule.enabled}
                          onChange={() => onToggleRule(rule.id)}
                          className="sr-only peer"
                        />
                        <div className="w-10 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* Execution Logs Tab */
            <div className="space-y-3">
              <div className="text-xs font-semibold text-slate-400 mb-1">
                Recent automated Butler & Daily Routine triggers:
              </div>
              {dailyLogs.length === 0 ? (
                <div className="text-center py-12 text-slate-500 space-y-2">
                  <Clock className="w-8 h-8 mx-auto opacity-50" />
                  <p className="text-xs">No execution history yet. Run daily tasks or trigger a test rule!</p>
                </div>
              ) : (
                dailyLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-3.5 bg-slate-900/90 rounded-2xl border border-white/10 flex items-center justify-between text-xs shadow-xs"
                  >
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <div>
                        <div className="text-white font-bold">{log.routineName}</div>
                        <div className="text-[11px] text-slate-400">
                          {log.tasksCreated} tasks created &bull; {log.tasksEscalated} overdue tasks escalated
                        </div>
                      </div>
                    </div>
                    <div className="text-right text-[11px] text-slate-500 font-mono">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-[#0b101b] border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-2 text-amber-300 font-medium text-xs">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Daily automations run automatically every morning on app open</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-white text-slate-900 rounded-xl text-xs font-bold transition hover:bg-slate-200 cursor-pointer shadow-sm"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
