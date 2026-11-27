import React, { useState, useEffect, useCallback } from 'react';
import {
  ShieldCheck,
  Zap,
  Power,
  AlertTriangle,
  Clock,
  Send,
  RefreshCw,
  Sliders,
  X,
  CheckCircle2,
  AlertOctagon,
  Ban,
  Search,
  Eye,
  MailCheck,
  FileCheck2,
  Trash2,
  Activity,
  Layers,
  ArrowRight,
  Sparkles,
  ExternalLink,
  Mail,
  MessageCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { apiService } from '../../services/apiService';

interface OutboxItem {
  id: string;
  lead_id?: string;
  to_email: string;
  to_name: string;
  subject: string;
  body_html: string;
  demo_token?: string;
  scheduled_at: string;
  sent_at?: string;
  status: 'queued' | 'sent' | 'blocked' | 'quarantined' | 'failed' | 'cancelled';
  spam_score: number;
  verdict: string;
  error_log?: string;
  created_at: string;
  opportunity_type?: string;
  whatsapp_number?: string;
  direct_email?: string;
}

interface AutopilotConfig {
  id: string;
  is_enabled: boolean;
  mode: string;
  daily_quota: number;
  sent_today: number;
  min_interval_minutes: number;
  max_interval_minutes: number;
  circuit_breaker_tripped: boolean;
  circuit_breaker_reason?: string | null;
  target_niches: string[];
  last_run_at?: string | null;
}

interface AutopilotStats {
  total: number;
  sentCount: number;
  queuedCount: number;
  blockedCount: number;
  failedCount: number;
  healthScore: number;
  reputationStatus: 'PRISTINE' | 'GUARDED' | 'CRITICAL';
}

interface AutopilotControlModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPreviewPitch?: (item: OutboxItem) => void;
}

export const AutopilotControlModal: React.FC<AutopilotControlModalProps> = ({
  isOpen,
  onClose,
  onPreviewPitch
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'outbox' | 'diagnostics' | 'settings'>('overview');
  const [config, setConfig] = useState<AutopilotConfig>({
    id: 'default',
    is_enabled: false,
    mode: 'safe_b',
    daily_quota: 25,
    sent_today: 0,
    min_interval_minutes: 10,
    max_interval_minutes: 18,
    circuit_breaker_tripped: false,
    circuit_breaker_reason: null,
    target_niches: ['Freight & Logistics GCC', 'Healthcare & Telehealth', 'Enterprise SaaS & B2B'],
    last_run_at: null
  });

  const [stats, setStats] = useState<AutopilotStats>({
    total: 0,
    sentCount: 0,
    queuedCount: 0,
    blockedCount: 0,
    failedCount: 0,
    healthScore: 100,
    reputationStatus: 'PRISTINE'
  });

  const [queue, setQueue] = useState<OutboxItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  // Diagnostics State
  const [diagnosticEmail, setDiagnosticEmail] = useState('contact@apple.com');
  const [verifyResult, setVerifyResult] = useState<any>(null);
  const [diagnosticSubject, setDiagnosticSubject] = useState('Modernizing Digital Platform | Interactive Concept');
  const [diagnosticBody, setDiagnosticBody] = useState('<p>Hi Team, we reviewed your architecture and built a preview.</p>');
  const [auditResult, setAuditResult] = useState<any>(null);

  // Settings inputs
  const [dailyQuotaInput, setDailyQuotaInput] = useState(25);
  const [minIntervalInput, setMinIntervalInput] = useState(10);
  const [maxIntervalInput, setMaxIntervalInput] = useState(18);
  const [nichesInput, setNichesInput] = useState('Freight & Logistics GCC, Healthcare & Telehealth, Enterprise SaaS & B2B');

  // Previewing specific outbox message
  const [selectedPreviewItem, setSelectedPreviewItem] = useState<OutboxItem | null>(null);

  const fetchStatus = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await apiService.getAutopilotStatus();
      if (data && data.success) {
        setConfig(data.config);
        setStats(data.stats);
        setQueue(data.queue || []);
        setDailyQuotaInput(data.config.daily_quota);
        setMinIntervalInput(data.config.min_interval_minutes);
        setMaxIntervalInput(data.config.max_interval_minutes);
        if (data.config.target_niches && Array.isArray(data.config.target_niches)) {
          setNichesInput(data.config.target_niches.join(', '));
        }
      }
    } catch (err) {
      console.error('Failed to load autopilot status', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      fetchStatus();
    }
  }, [isOpen, fetchStatus]);

  if (!isOpen) return null;

  const handleToggleAutopilot = async (newVal: boolean, resetCircuit = false) => {
    setIsActionLoading(true);
    setFeedback(null);
    try {
      const data = await apiService.toggleAutopilot(newVal, resetCircuit);
      if (data && data.success) {
        setConfig(data.config);
        setStats(data.stats);
        setFeedback({
          type: 'success',
          text: newVal ? 'Safe Autonomous Mode B Armed & Active (Continuous 24/7 Prospecting).' : 'Autopilot outreach successfully paused.'
        });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', text: 'Failed to toggle autopilot status.' });
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleRunHeartbeat = async () => {
    setIsActionLoading(true);
    setFeedback(null);
    try {
      const data = await apiService.runAutopilotCycle();
      setFeedback({
        type: data.status === 'completed' ? 'success' : (data.status === 'halted' ? 'error' : 'info'),
        text: `Cycle status [${data.status}]: ${data.message} ${data.actions?.length ? `(${data.actions.join(', ')})` : ''}`
      });
      fetchStatus();
    } catch (err: any) {
      setFeedback({ type: 'error', text: 'Error triggering autopilot heartbeat cycle.' });
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleAutoDiscover = async (count: number = 3) => {
    setIsActionLoading(true);
    setFeedback(null);
    try {
      const niches = nichesInput.split(',').map(s => s.trim()).filter(Boolean);
      const data = await apiService.autoDiscoverLeads(count, niches);
      if (data && data.success) {
        if (data.config) setConfig(data.config);
        if (data.stats) setStats(data.stats);
        if (data.queue) setQueue(data.queue);
        setFeedback({
          type: 'success',
          text: `✦ Successfully hunted and staged ${data.created?.length || count} corporate client leads with prototypes & IEEE SRS!`
        });
        confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
        fetchStatus();
      } else {
        setFeedback({ type: 'error', text: data?.error || 'Failed to auto-discover leads.' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', text: 'Error during autonomous client discovery.' });
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleSendTestPitch = async (outboxId?: string) => {
    setIsActionLoading(true);
    setFeedback(null);
    try {
      const data = await apiService.sendTestPitch('thesyedabubakkar@gmail.com', outboxId);
      if (data && data.success) {
        setFeedback({
          type: 'success',
          text: `✓ Sample concept pitch delivered to thesyedabubakkar@gmail.com via SMTP! Check your inbox.`
        });
        confetti({ particleCount: 45, spread: 60, origin: { y: 0.5 } });
      } else {
        setFeedback({ type: 'error', text: data?.error || 'Failed to dispatch test pitch.' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', text: 'Network error dispatching test pitch.' });
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleCancelItem = async (id: string) => {
    try {
      const data = await apiService.cancelQueueItem(id);
      if (data && data.success) {
        setQueue(prev => prev.map(item => item.id === id ? { ...item, status: 'cancelled' } : item));
        setFeedback({ type: 'info', text: 'Outbox dispatch cancelled.' });
      }
    } catch (err) {
      setFeedback({ type: 'error', text: 'Failed to cancel outbox item.' });
    }
  };

  const handleSendNow = async (id: string) => {
    setIsActionLoading(true);
    try {
      const data = await apiService.sendQueueItemNow(id);
      if (data && data.success) {
        setFeedback({ type: 'success', text: data.message || `Dispatched successfully to recipient!` });
        confetti({ particleCount: 40, spread: 50, origin: { y: 0.6 } });
      } else {
        setFeedback({ type: 'error', text: `Dispatch rejected or blocked: ${data?.reason || data?.error}` });
      }
      fetchStatus();
    } catch (err) {
      setFeedback({ type: 'error', text: 'Failed to dispatch outbox item immediately.' });
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleSaveSettings = async () => {
    setIsActionLoading(true);
    try {
      const niches = nichesInput.split(',').map(s => s.trim()).filter(Boolean);
      const data = await apiService.updateAutopilotConfig({
        daily_quota: dailyQuotaInput,
        min_interval_minutes: minIntervalInput,
        max_interval_minutes: maxIntervalInput,
        target_niches: niches
      });
      if (data && data.success) {
        setConfig(data.config);
        setFeedback({ type: 'success', text: 'Autopilot safety thresholds updated successfully.' });
      }
    } catch (err) {
      setFeedback({ type: 'error', text: 'Failed to save settings.' });
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleRunVerifyEmail = async () => {
    try {
      const data = await apiService.testVerifyEmail(diagnosticEmail);
      if (data && data.result) {
        setVerifyResult(data.result);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRunAuditPitch = async () => {
    try {
      const data = await apiService.testAuditPitch(diagnosticSubject, diagnosticBody);
      if (data && data.result) {
        setAuditResult(data.result);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-5xl h-[92vh] max-h-[850px] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Top Header Bar */}
        <div className="px-6 py-4 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 via-teal-500 to-cyan-500 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white tracking-tight">Safe Autonomous Mode B</h2>
                <span className="px-2 py-0.5 text-[11px] font-bold uppercase rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  Domain Armor Armed
                </span>
                {config.circuit_breaker_tripped && (
                  <span className="px-2 py-0.5 text-[11px] font-bold uppercase rounded-full bg-red-500/20 text-red-400 border border-red-500/40 animate-pulse">
                    Circuit Breaker Tripped
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">Zero-Touch Autonomous Client Hunting & Drip Outreach for techorbitpvt.com</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Auto-Hunt Leads Quick Action */}
            <button
              onClick={() => handleAutoDiscover(3)}
              disabled={isActionLoading}
              title="Autonomously hunt & audit target companies, generate prototypes, and stage outreach"
              className="px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-md transition cursor-pointer disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Auto-Hunt Leads</span>
            </button>

            {/* Test Pitch Quick Action */}
            <button
              onClick={() => handleSendTestPitch()}
              disabled={isActionLoading}
              title="Dispatch a live sample concept pitch directly to your inbox (thesyedabubakkar@gmail.com) via SMTP"
              className="px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 transition cursor-pointer disabled:opacity-50"
            >
              <Mail className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden md:inline">Test My Inbox</span>
            </button>

            {/* Master Switch Button */}
            <button
              onClick={() => handleToggleAutopilot(!config.is_enabled)}
              disabled={isActionLoading || config.circuit_breaker_tripped}
              className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition shadow-md cursor-pointer ${
                config.is_enabled
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/20'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
              } disabled:opacity-50`}
            >
              <Power className="w-4 h-4" />
              {config.is_enabled ? 'Autopilot: ACTIVE' : 'Autopilot: PAUSED'}
            </button>

            {/* Run Cycle Button */}
            <button
              onClick={handleRunHeartbeat}
              disabled={isActionLoading}
              title="Execute immediate heartbeat cycle"
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading || isActionLoading ? 'animate-spin' : ''}`} />
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Circuit Breaker Emergency Banner */}
        {config.circuit_breaker_tripped && (
          <div className="px-6 py-3 bg-red-950/70 border-b border-red-800/80 flex items-center justify-between text-xs text-red-200">
            <div className="flex items-center gap-3">
              <AlertOctagon className="w-5 h-5 text-red-400 shrink-0" />
              <div>
                <span className="font-bold">DOMAIN ARMOR CIRCUIT BREAKER TRIPPED:</span> Outbound sending was halted immediately to prevent spam blacklisting.
                <div className="text-[11px] text-red-300/80 mt-0.5 font-mono">{config.circuit_breaker_reason}</div>
              </div>
            </div>
            <button
              onClick={() => handleToggleAutopilot(true, true)}
              className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white font-medium rounded-lg text-xs shadow transition shrink-0 ml-4"
            >
              Reset Breaker & Resume
            </button>
          </div>
        )}

        {/* Global Feedback Banner */}
        {feedback && (
          <div className={`px-6 py-2.5 text-xs flex items-center justify-between border-b ${
            feedback.type === 'success' ? 'bg-emerald-950/60 border-emerald-800/50 text-emerald-300' :
            feedback.type === 'error' ? 'bg-rose-950/60 border-rose-800/50 text-rose-300' :
            'bg-blue-950/60 border-blue-800/50 text-blue-300'
          }`}>
            <span>{feedback.text}</span>
            <button onClick={() => setFeedback(null)} className="text-slate-400 hover:text-white">✕</button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 px-6 pt-3 border-b border-slate-800 bg-slate-950/40 text-xs">
          <button
            onClick={() => setActiveTab('overview')}
            className={`pb-2.5 px-3 font-semibold border-b-2 transition flex items-center gap-2 ${
              activeTab === 'overview'
                ? 'border-emerald-500 text-white'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Activity className="w-4 h-4" />
            Autopilot Overview
          </button>

          <button
            onClick={() => setActiveTab('outbox')}
            className={`pb-2.5 px-3 font-semibold border-b-2 transition flex items-center gap-2 relative ${
              activeTab === 'outbox'
                ? 'border-emerald-500 text-white'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Clock className="w-4 h-4" />
            Outbox Drip Queue
            {stats.queuedCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30 text-[10px]">
                {stats.queuedCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('diagnostics')}
            className={`pb-2.5 px-3 font-semibold border-b-2 transition flex items-center gap-2 ${
              activeTab === 'diagnostics'
                ? 'border-emerald-500 text-white'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            Domain Armor Inspector
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`pb-2.5 px-3 font-semibold border-b-2 transition flex items-center gap-2 ${
              activeTab === 'settings'
                ? 'border-emerald-500 text-white'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sliders className="w-4 h-4" />
            Cadence & Quota Settings
          </button>
        </div>

        {/* Main Body Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">

          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              
              {/* Metric Cards Bento */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                
                {/* Health & Sender Score */}
                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                    <span>Sender Reputation</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      {stats.reputationStatus}
                    </span>
                  </div>
                  <div className="text-3xl font-extrabold text-white flex items-baseline gap-1">
                    {stats.healthScore}<span className="text-sm font-medium text-slate-400">/100</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-2">Zero spam flags or delivery penalties recorded.</p>
                </div>

                {/* Daily Safe Limit */}
                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                    <span>Daily Quota Progress</span>
                    <span className="text-[11px] font-mono text-emerald-400">{config.sent_today} / {config.daily_quota}</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-2.5 my-2 overflow-hidden">
                    <div
                      className="bg-emerald-500 h-2.5 rounded-full transition-all"
                      style={{ width: `${Math.min(100, (config.sent_today / config.daily_quota) * 100)}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-400">Cap of {config.daily_quota} emails/day enforces human-like volume.</p>
                </div>

                {/* Drip Jitter Cadence */}
                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                    <span>Human Jitter Interval</span>
                    <Clock className="w-3.5 h-3.5 text-blue-400" />
                  </div>
                  <div className="text-2xl font-bold text-blue-400">
                    {config.min_interval_minutes}m – {config.max_interval_minutes}m
                  </div>
                  <p className="text-[11px] text-slate-400 mt-2">Randomized timing breaks machine bot footprints.</p>
                </div>

                {/* Domain Armor Traps Blocked */}
                <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                    <span>Traps Prevented</span>
                    <Ban className="w-3.5 h-3.5 text-amber-400" />
                  </div>
                  <div className="text-2xl font-bold text-amber-400">
                    {stats.blockedCount} Blocked
                  </div>
                  <p className="text-[11px] text-slate-400 mt-2">Disposable domains & dead MX records filtered.</p>
                </div>

              </div>

              {/* Quick Action Pipeline Banner */}
              <div className="p-5 rounded-2xl bg-gradient-to-r from-blue-950/60 via-indigo-950/40 to-slate-950/70 border border-blue-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-blue-400" />
                    <span className="text-sm font-bold text-white">Live Web Crawler & Domain Armor Pipeline</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      100% Real-World Businesses
                    </span>
                  </div>
                  <p className="text-xs text-slate-300">
                    Autonomously crawls real websites, measures live millisecond load latency, audits DNS MX mail servers, generates interactive prototypes, and queues tailored pitches.
                  </p>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    onClick={() => handleAutoDiscover(3)}
                    disabled={isActionLoading}
                    className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-blue-600/30 transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Auto-Hunt 3 Real Companies</span>
                  </button>
                  <button
                    onClick={() => handleSendTestPitch()}
                    disabled={isActionLoading}
                    className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Test My Inbox</span>
                  </button>
                </div>
              </div>

              {/* 5-Layer Armor Defense Architecture Card */}
              <div className="p-6 rounded-2xl bg-slate-950/50 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-emerald-400" />
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">Active Domain Armor Firewalls</h3>
                  </div>
                  <span className="text-xs text-slate-400">Protecting: <strong className="text-slate-200">techorbitpvt.com</strong></span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 flex gap-3">
                    <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
                      1
                    </div>
                    <div>
                      <div className="font-semibold text-white">DNS MX Host Verification</div>
                      <div className="text-slate-400 text-[11px] mt-0.5">Direct DNS lookup confirms active mail-exchange servers exist before any SMTP connect.</div>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 flex gap-3">
                    <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
                      2
                    </div>
                    <div>
                      <div className="font-semibold text-white">Disposable Trap Blacklist</div>
                      <div className="text-slate-400 text-[11px] mt-0.5">Filters Mailinator, TempMail, and 12 known throwaway domains that cause immediate hard bounces.</div>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 flex gap-3">
                    <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
                      3
                    </div>
                    <div>
                      <div className="font-semibold text-white">Spam Phrase & HTML Audit</div>
                      <div className="text-slate-400 text-[11px] mt-0.5">Evaluates pitch text-to-code ratio, bans all-caps shouting, and enforces explicit opt-out transparency.</div>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 flex gap-3">
                    <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
                      4
                    </div>
                    <div>
                      <div className="font-semibold text-white">Role-Account Suppression</div>
                      <div className="text-slate-400 text-[11px] mt-0.5">Blocks abuse@, postmaster@, spam@ and administrative honeypots automatically.</div>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 flex gap-3">
                    <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
                      5
                    </div>
                    <div>
                      <div className="font-semibold text-white">Fail-Safe Circuit Breaker</div>
                      <div className="text-slate-400 text-[11px] mt-0.5">Instantly kills the autopilot daemon if any SMTP failure occurs, preventing runaway cascades.</div>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 flex gap-3">
                    <div className="w-7 h-7 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center shrink-0">
                      ✦
                    </div>
                    <div>
                      <div className="font-semibold text-white">Live Prototype Preview Link</div>
                      <div className="text-slate-400 text-[11px] mt-0.5">Every pitch embeds a custom interactive demo URL + IEEE 830 SRS instead of plain cold sales copy.</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Target Niches Display */}
              <div className="p-5 rounded-2xl bg-slate-950/50 border border-slate-800 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Active Autopilot Hunting Niches</h4>
                  <div className="flex flex-wrap gap-2">
                    {config.target_niches && config.target_niches.map((n, i) => (
                      <span key={i} className="px-3 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs font-medium text-slate-200 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        {n}
                      </span>
                    ))}
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab('settings')}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition"
                >
                  Edit Niches &rarr;
                </button>
              </div>

            </div>
          )}

          {/* TAB 2: OUTBOX QUEUE */}
          {activeTab === 'outbox' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white">Outbox Drip Queue</h3>
                  <p className="text-xs text-slate-400">Scheduled client outreach with jitter delays. You can cancel or preview any pitch before it sends.</p>
                </div>
                <span className="text-xs font-mono text-slate-400">{queue.length} Total Records</span>
              </div>

              {queue.length === 0 ? (
                <div className="p-10 text-center rounded-2xl border border-dashed border-slate-800 bg-slate-950/40">
                  <Clock className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                  <div className="text-sm font-semibold text-white">Outbox Drip Queue is Empty</div>
                  <p className="text-xs text-slate-400 max-w-md mx-auto mt-1">
                    Offlo's Autonomous Hunter scans corporate sectors, identifies architectural bottlenecks, builds bespoke prototypes, and queues tailored pitches.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3 mt-5">
                    <button
                      onClick={() => handleAutoDiscover(3)}
                      disabled={isActionLoading}
                      className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-blue-600/30 transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Auto-Hunt Target Companies Now (3 Prospects)</span>
                    </button>
                    <button
                      onClick={() => handleSendTestPitch()}
                      disabled={isActionLoading}
                      className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      <Mail className="w-4 h-4 text-amber-400" />
                      <span>Send Sample Pitch to My Inbox</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between px-1">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleAutoDiscover(2)}
                        disabled={isActionLoading}
                        className="px-3 py-1.5 bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/30 text-blue-300 rounded-lg text-xs font-medium transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>+ Hunt More Leads</span>
                      </button>
                      <button
                        onClick={() => handleSendTestPitch()}
                        disabled={isActionLoading}
                        className="px-3 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 rounded-lg text-xs font-medium transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>Send Test to thesyedabubakkar@gmail.com</span>
                      </button>
                    </div>
                  </div>

                  <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950/60">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-900/80 text-slate-400 border-b border-slate-800">
                        <tr>
                          <th className="p-3">Recipient / Lead</th>
                          <th className="p-3">Subject / Prototype</th>
                          <th className="p-3">Scheduled At</th>
                          <th className="p-3">Spam Score</th>
                          <th className="p-3">Status</th>
                          <th className="p-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 text-slate-300">
                        {queue.map(item => (
                          <tr key={item.id} className="hover:bg-slate-900/40 transition">
                            <td className="p-3">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-semibold text-white">{item.to_name}</span>
                                {item.opportunity_type === 'no_website' ? (
                                  <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                                    🚨 No Website
                                  </span>
                                ) : item.opportunity_type === 'needs_saas' ? (
                                  <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                                    ⚡ Needs SaaS
                                  </span>
                                ) : null}
                              </div>
                              <div className="text-slate-400 text-[11px] font-mono flex items-center gap-2 mt-0.5 flex-wrap">
                                <span>{item.to_email}</span>
                                {item.direct_email && item.direct_email !== item.to_email && (
                                  <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-1.5 py-0.2 rounded border border-emerald-500/20" title={`Direct decision maker email: ${item.direct_email}`}>
                                    Direct: {item.direct_email}
                                  </span>
                                )}
                              </div>
                              {item.whatsapp_number && (
                                <div className="mt-1">
                                  <a
                                    href={`https://wa.me/${item.whatsapp_number.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hi ${item.to_name}, I'm reaching out from Offlo regarding our bespoke platform architecture proposal.`)}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-[10px] font-semibold transition shadow-sm"
                                    title="Open WhatsApp chat with decision maker"
                                  >
                                    <MessageCircle className="w-2.5 h-2.5 text-emerald-400" />
                                    <span>WhatsApp: {item.whatsapp_number}</span>
                                  </a>
                                </div>
                              )}
                            </td>
                            <td className="p-3 max-w-xs">
                              <div className="truncate font-medium text-slate-200">{item.subject}</div>
                              {item.demo_token && (
                                <a
                                  href={`./demo.php?token=${item.demo_token}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-[10px] text-blue-400 hover:text-blue-300 font-mono mt-0.5"
                                  title="Open Interactive Demo Prototype in New Tab"
                                >
                                  <span>Demo: {item.demo_token}</span>
                                  <ExternalLink className="w-2.5 h-2.5" />
                                </a>
                              )}
                            </td>
                            <td className="p-3 whitespace-nowrap">
                              <div className="font-mono text-slate-300">{item.scheduled_at}</div>
                              {item.status === 'queued' && (
                                <div className="text-[10px] text-emerald-400 font-medium">Pending Drip Timer</div>
                              )}
                            </td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                item.spam_score === 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
                              }`}>
                                {item.spam_score}/100 Safe
                              </span>
                            </td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                item.status === 'sent' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                                item.status === 'queued' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30 animate-pulse' :
                                item.status === 'blocked' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                                item.status === 'cancelled' ? 'bg-slate-800 text-slate-400' :
                                'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                              }`}>
                                {item.status}
                              </span>
                            </td>
                            <td className="p-3 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  onClick={() => setSelectedPreviewItem(item)}
                                  title="Inspect Email Body & Demo Link"
                                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition cursor-pointer"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>

                                <button
                                  onClick={() => handleSendTestPitch(item.id)}
                                  title="Send test copy of this pitch to thesyedabubakkar@gmail.com"
                                  className="p-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 transition cursor-pointer"
                                >
                                  <Mail className="w-3.5 h-3.5" />
                                </button>

                                {item.status === 'queued' && (
                                  <>
                                    <button
                                      onClick={() => handleSendNow(item.id)}
                                      title="Send Immediately (Bypass Timer)"
                                      className="p-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white transition cursor-pointer"
                                    >
                                      <Send className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      onClick={() => handleCancelItem(item.id)}
                                      title="Cancel Dispatch"
                                      className="p-1.5 rounded-lg bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white transition cursor-pointer"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: DIAGNOSTICS */}
          {activeTab === 'diagnostics' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-bold text-white">Domain Armor Pre-Flight Diagnostics Sandbox</h3>
                <p className="text-xs text-slate-400">Test any corporate recipient or draft pitch against MX resolvers and spam filter rules without sending anything.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Email Deliverability & MX Resolver */}
                <div className="p-5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-4">
                  <div className="flex items-center gap-2">
                    <MailCheck className="w-4 h-4 text-emerald-400" />
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider">Live MX & Trap Resolver</h4>
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Target Recipient Email</label>
                    <div className="flex gap-2">
                      <input
                        type="email"
                        value={diagnosticEmail}
                        onChange={e => setDiagnosticEmail(e.target.value)}
                        className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-emerald-500"
                        placeholder="prospect@company.com"
                      />
                      <button
                        onClick={handleRunVerifyEmail}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs rounded-xl transition"
                      >
                        Verify MX
                      </button>
                    </div>
                  </div>

                  {verifyResult && (
                    <div className={`p-4 rounded-xl text-xs space-y-2 border ${
                      verifyResult.isValid ? 'bg-emerald-950/40 border-emerald-800 text-emerald-200' : 'bg-rose-950/40 border-rose-800 text-rose-200'
                    }`}>
                      <div className="flex items-center justify-between font-bold">
                        <span>Status: {verifyResult.status}</span>
                        <span>Score: {verifyResult.score}/100</span>
                      </div>
                      <p className="text-[11px] opacity-90">{verifyResult.reason}</p>
                    </div>
                  )}
                </div>

                {/* Pitch Spam Audit */}
                <div className="p-5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-4">
                  <div className="flex items-center gap-2">
                    <FileCheck2 className="w-4 h-4 text-blue-400" />
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider">Content Spam Risk Scanner</h4>
                  </div>

                  <div className="space-y-2">
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Email Subject Line</label>
                      <input
                        type="text"
                        value={diagnosticSubject}
                        onChange={e => setDiagnosticSubject(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Body Snippet</label>
                      <textarea
                        value={diagnosticBody}
                        onChange={e => setDiagnosticBody(e.target.value)}
                        rows={2}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white font-mono focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <button
                      onClick={handleRunAuditPitch}
                      className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs rounded-xl transition"
                    >
                      Audit Pitch Safety
                    </button>
                  </div>

                  {auditResult && (
                    <div className={`p-4 rounded-xl text-xs space-y-2 border ${
                      auditResult.isSafe ? 'bg-emerald-950/40 border-emerald-800 text-emerald-200' : 'bg-rose-950/40 border-rose-800 text-rose-200'
                    }`}>
                      <div className="flex items-center justify-between font-bold">
                        <span>Verdict: {auditResult.verdict}</span>
                        <span>Spam Penalty: {auditResult.spamScore}</span>
                      </div>
                      {auditResult.violations?.length > 0 && (
                        <ul className="list-disc pl-4 text-[11px] space-y-0.5">
                          {auditResult.violations.map((v: string, i: number) => (
                            <li key={i}>{v}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>

              </div>
            </div>
          )}

          {/* TAB 4: SETTINGS */}
          {activeTab === 'settings' && (
            <div className="p-6 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-6 max-w-2xl">
              <div>
                <h3 className="text-sm font-bold text-white">Autonomous Sending Quotas & Timing</h3>
                <p className="text-xs text-slate-400">Configure daily volumes and randomized drip intervals to safeguard domain authority.</p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    Daily Outreach Quota (Max Emails / Day)
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={100}
                    value={dailyQuotaInput}
                    onChange={e => setDailyQuotaInput(parseInt(e.target.value) || 25)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">Recommended: 20-30 for new corporate domains.</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-300 block mb-1">Min Interval (Minutes)</label>
                    <input
                      type="number"
                      min={3}
                      max={60}
                      value={minIntervalInput}
                      onChange={e => setMinIntervalInput(parseInt(e.target.value) || 10)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-300 block mb-1">Max Interval (Minutes)</label>
                    <input
                      type="number"
                      min={5}
                      max={120}
                      value={maxIntervalInput}
                      onChange={e => setMaxIntervalInput(parseInt(e.target.value) || 18)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    Target Niches (Comma-separated)
                  </label>
                  <textarea
                    rows={3}
                    value={nichesInput}
                    onChange={e => setNichesInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">Defines corporate sectors for automated website audits and demo prototypes.</p>
                </div>

                <div className="pt-2">
                  <button
                    onClick={handleSaveSettings}
                    disabled={isActionLoading}
                    className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-emerald-600/20 transition"
                  >
                    Save Safety Thresholds
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Modal Pitch Preview Overlay */}
        {selectedPreviewItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
            <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl overflow-hidden">
              <div className="px-5 py-3 border-b border-slate-800 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-white">Email Outbox Inspection</h4>
                    {selectedPreviewItem.opportunity_type === 'no_website' ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        🚨 No Website Needed
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                        ⚡ Needs Custom SaaS
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-400 mt-1 flex-wrap">
                    <span>To: <strong className="text-slate-200">{selectedPreviewItem.to_name}</strong> ({selectedPreviewItem.to_email})</span>
                    {selectedPreviewItem.direct_email && selectedPreviewItem.direct_email !== selectedPreviewItem.to_email && (
                      <span className="text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20 text-[10px]">
                        Direct: {selectedPreviewItem.direct_email}
                      </span>
                    )}
                    {selectedPreviewItem.whatsapp_number && (
                      <a
                        href={`https://wa.me/${selectedPreviewItem.whatsapp_number.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hi ${selectedPreviewItem.to_name}, I'm reaching out from Offlo regarding our bespoke platform architecture proposal.`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/25 text-[10px] font-semibold"
                      >
                        <MessageCircle className="w-2.5 h-2.5" />
                        Chat on WhatsApp ({selectedPreviewItem.whatsapp_number})
                      </a>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => setSelectedPreviewItem(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-5 overflow-y-auto flex-1 bg-white text-slate-900 rounded-b-2xl">
                <div className="text-xs font-bold text-slate-500 mb-1">SUBJECT: {selectedPreviewItem.subject}</div>
                <div dangerouslySetInnerHTML={{ __html: selectedPreviewItem.body_html }} />
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
