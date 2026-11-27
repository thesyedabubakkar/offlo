import React, { useState, useRef, useMemo } from 'react';
import {
  X,
  Search,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  ListTodo,
  Users,
  Eye,
  Zap,
  CheckCircle2,
  Clock,
  Sliders,
  Wand2,
  Calendar,
  Layers,
  Flame,
  Bot,
  Shield,
  Tag,
  Check,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  OffloTemplate,
  POPULAR_TEMPLATES,
  TEMPLATE_CATEGORIES,
  TemplateAutomation,
  TemplateCardItem,
} from '../data/templates';
import { useModalBackNavigation } from '../hooks/useModalBackNavigation';

interface TemplateGalleryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTemplate: (template: OffloTemplate) => void;
  initialCategory?: string;
}

export const TemplateGalleryModal: React.FC<TemplateGalleryModalProps> = ({
  isOpen,
  onClose,
  onSelectTemplate,
  initialCategory = 'All',
}) => {
  const [activeTab, setActiveTab] = useState<'curated' | 'daily' | 'ai_architect'>('curated');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>(
    initialCategory === 'choose a category' ? 'All' : initialCategory
  );
  const [selectedComplexity, setSelectedComplexity] = useState<string>('All');
  const [previewTemplate, setPreviewTemplate] = useState<OffloTemplate | null>(null);

  // AI Architect State
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [aiGeneratedTemplate, setAiGeneratedTemplate] = useState<OffloTemplate | null>(null);

  const touchStartY = useRef<number | null>(null);

  useModalBackNavigation(isOpen, onClose);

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

  // Filter templates based on tab, category, complexity, and search query
  const filteredTemplates = useMemo(() => {
    return POPULAR_TEMPLATES.filter((tpl) => {
      // Tab specific filtering
      if (activeTab === 'daily' && tpl.category !== 'Daily Routines') {
        return false;
      }
      if (activeTab === 'curated' && selectedCategory !== 'All' && tpl.category.toLowerCase() !== selectedCategory.toLowerCase()) {
        return false;
      }

      // Complexity filter
      if (selectedComplexity !== 'All' && tpl.complexity !== selectedComplexity) {
        return false;
      }

      // Search query
      const query = searchQuery.toLowerCase().trim();
      if (!query) return true;

      return (
        tpl.title.toLowerCase().includes(query) ||
        tpl.description.toLowerCase().includes(query) ||
        tpl.category.toLowerCase().includes(query) ||
        tpl.author.toLowerCase().includes(query) ||
        (tpl.rolePreset && tpl.rolePreset.toLowerCase().includes(query))
      );
    });
  }, [activeTab, selectedCategory, selectedComplexity, searchQuery]);

  // AI Generator Simulator: Builds bespoke board structure from user input
  const handleGenerateAiTemplate = () => {
    if (!aiPrompt.trim()) return;
    setIsGeneratingAi(true);

    setTimeout(() => {
      const promptLower = aiPrompt.toLowerCase();
      let generatedCategory: OffloTemplate['category'] = 'Productivity';
      let themeBg = 'linear-gradient(135deg, #1e1b4b 0%, #312e81 40%, #0f172a 100%)';

      if (promptLower.includes('sales') || promptLower.includes('lead') || promptLower.includes('client')) {
        generatedCategory = 'Operations';
        themeBg = 'linear-gradient(135deg, #064e3b 0%, #065f46 45%, #047857 100%)';
      } else if (promptLower.includes('dev') || promptLower.includes('code') || promptLower.includes('sprint') || promptLower.includes('software')) {
        generatedCategory = 'Engineering';
        themeBg = 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0369a1 100%)';
      } else if (promptLower.includes('content') || promptLower.includes('creator') || promptLower.includes('marketing')) {
        generatedCategory = 'Marketing';
        themeBg = 'linear-gradient(135deg, #701a75 0%, #86198f 50%, #d946ef 100%)';
      }

      const generated: OffloTemplate = {
        id: `ai-template-${Date.now()}`,
        title: aiPrompt.length > 40 ? aiPrompt.slice(0, 37) + '...' : aiPrompt,
        category: generatedCategory,
        description: `Bespoke AI-generated workflow tailored to: "${aiPrompt}". Configured with high-velocity column pipelines and pre-wired daily automations.`,
        author: 'Offlo AI Architect',
        badge: 'AI Synthesized',
        bg: themeBg,
        uses: '1 used just now',
        isPopular: true,
        rolePreset: 'Custom Enterprise & Solo Team',
        setupTime: 'Instant (10s)',
        complexity: 'Intermediate',
        automations: [
          {
            id: `ai-auto-daily-${Date.now()}`,
            name: '🌅 Daily Priority Sync & Standup',
            triggerDescription: 'Every morning at 09:00 AM',
            actionDescription: 'Auto-generate today\'s focus card with target review checklist',
            type: 'daily_routine',
            enabledByDefault: true,
          },
          {
            id: `ai-auto-escalate-${Date.now()}`,
            name: '🔥 Auto-Prioritize Due Items',
            triggerDescription: 'When card due date matches today or overdue',
            actionDescription: 'Escalate card priority to Urgent & flag warning label',
            type: 'overdue_escalation',
            enabledByDefault: true,
          },
          {
            id: `ai-auto-complete-${Date.now()}`,
            name: '✅ Auto-Move to Done on Checklist 100%',
            triggerDescription: 'When all items on card checklist are completed',
            actionDescription: 'Move card to Done list & trigger celebratory confetti',
            type: 'card_movement',
            enabledByDefault: true,
          },
        ],
        lists: [
          {
            title: '🎯 Daily Priorities & Backlog',
            cards: [
              {
                title: 'Review weekly targets & confirm key client outcomes',
                priority: 'Urgent',
                tag: 'Priority',
                checklist: ['Audit pending deliverables', 'Check incoming escalation emails', 'Confirm milestone SLA'],
              },
              {
                title: 'Synthesize feedback from team retro',
                priority: 'Medium',
                tag: 'Planning',
              },
            ],
          },
          {
            title: '⚡ In Progress & Deep Work',
            cards: [
              {
                title: 'Execute core milestone sprint tasks',
                priority: 'High',
                tag: 'Active',
                checklist: ['Draft initial implementation spec', 'Review with lead partner'],
              },
            ],
          },
          {
            title: '🔍 Quality Review & QA',
            cards: [
              {
                title: 'Peer review and cross-check verification',
                priority: 'High',
                tag: 'Review',
              },
            ],
          },
          {
            title: '🏆 Done & Shipped',
            cards: [
              {
                title: 'Initial kickoff architecture verified',
                priority: 'Medium',
                tag: 'Completed',
              },
            ],
          },
        ],
      };

      setAiGeneratedTemplate(generated);
      setIsGeneratingAi(false);
      confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
    }, 1200);
  };

  const handleApplyTemplate = (tpl: OffloTemplate) => {
    confetti({ particleCount: 75, spread: 70, origin: { y: 0.6 } });
    onSelectTemplate(tpl);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-[#0b101b] border border-white/10 rounded-t-3xl sm:rounded-3xl w-full max-w-6xl shadow-2xl text-slate-100 overflow-hidden my-auto max-h-[95vh] flex flex-col overscroll-contain animate-in slide-in-from-bottom duration-300 sm:duration-200"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Mobile Swipe-Down Grab Handle */}
        <div className="w-12 h-1.5 bg-slate-700 rounded-full mx-auto my-2 sm:hidden shrink-0" />

        {/* Studio Top Header */}
        <div className="p-4 sm:p-5 border-b border-white/10 bg-[#0d1424]/90 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3.5">
            <button
              onClick={onClose}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-300 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-all cursor-pointer"
              title="Go Back"
            >
              <ArrowLeft className="w-4 h-4 text-slate-300" />
              <span>Back</span>
            </button>
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-base sm:text-lg font-black text-white tracking-tight flex items-center gap-2">
                  <span>Template & Automation Studio</span>
                </h2>
                <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  v2.0 Pro
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                Ultra-fast workspace blueprints equipped with live daily automations and role presets.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-white/5 transition-colors cursor-pointer"
              title="Close Studio"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation & Search Bar */}
        <div className="p-4 border-b border-white/10 bg-[#0a0f1d] space-y-3 shrink-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {/* Primary Mode Tabs */}
            <div className="flex items-center gap-1.5 bg-slate-900/90 p-1 rounded-2xl border border-white/10 shrink-0">
              <button
                onClick={() => {
                  setActiveTab('curated');
                  setPreviewTemplate(null);
                }}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'curated'
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Featured Workflows</span>
              </button>

              <button
                onClick={() => {
                  setActiveTab('daily');
                  setPreviewTemplate(null);
                }}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'daily'
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Zap className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                <span>Daily Task Hub</span>
                <span className="text-[10px] bg-emerald-400/20 text-emerald-300 px-1.5 py-0.2 rounded-full font-mono">
                  Daily
                </span>
              </button>

              <button
                onClick={() => {
                  setActiveTab('ai_architect');
                  setPreviewTemplate(null);
                }}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'ai_architect'
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-md shadow-purple-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Wand2 className="w-3.5 h-3.5 text-pink-300" />
                <span>AI Architect</span>
              </button>
            </div>

            {/* Search Input */}
            {activeTab !== 'ai_architect' && (
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by role, keyword, or daily workflow..."
                  className="w-full bg-slate-900/90 text-xs text-white pl-9 pr-8 py-2 rounded-xl border border-white/10 outline-none focus:border-indigo-500 transition-colors placeholder:text-slate-500"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs font-bold"
                  >
                    ✕
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Category Filter Pills (Curated tab) */}
          {activeTab === 'curated' && (
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pt-1 pb-0.5">
              {TEMPLATE_CATEGORIES.filter((c) => c !== 'Daily Routines').map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                    selectedCategory.toLowerCase() === cat.toLowerCase()
                      ? 'bg-white text-slate-900 shadow-sm font-extrabold'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white border border-white/5'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 custom-card-scroll bg-[#080d17]">
          {/* Detailed Template Preview Screen */}
          {previewTemplate ? (
            <div className="space-y-6">
              <button
                onClick={() => setPreviewTemplate(null)}
                className="text-xs font-bold text-slate-300 hover:text-white flex items-center gap-2 cursor-pointer transition-colors bg-white/5 hover:bg-white/10 px-3.5 py-2 rounded-xl border border-white/10 shadow-xs w-fit"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Template Studio</span>
              </button>

              {/* Template Banner Hero */}
              <div
                className="rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-2xl border border-white/20"
                style={{ background: previewTemplate.bg }}
              >
                <div className="absolute inset-0 bg-black/40 backdrop-blur-xs pointer-events-none" />
                <div className="relative z-10 space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="bg-white/20 backdrop-blur-md text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                      {previewTemplate.category}
                    </span>
                    {previewTemplate.badge && (
                      <span className="bg-amber-400 text-stone-900 text-xs font-extrabold px-3 py-1 rounded-full shadow-sm flex items-center gap-1.5">
                        <Flame className="w-3.5 h-3.5" />
                        <span>{previewTemplate.badge}</span>
                      </span>
                    )}
                    {previewTemplate.setupTime && (
                      <span className="bg-black/40 backdrop-blur-sm text-slate-300 text-xs px-2.5 py-1 rounded-full flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-emerald-400" />
                        <span>{previewTemplate.setupTime}</span>
                      </span>
                    )}
                    <span className="text-white/80 text-xs ml-auto font-medium">
                      {previewTemplate.uses}
                    </span>
                  </div>

                  <h3 className="text-2xl sm:text-3xl font-black text-white drop-shadow-md">
                    {previewTemplate.title}
                  </h3>

                  <p className="text-sm text-slate-100/90 max-w-3xl leading-relaxed drop-shadow-sm font-medium">
                    {previewTemplate.description}
                  </p>

                  {previewTemplate.rolePreset && (
                    <div className="flex items-center gap-2 text-xs text-white/90">
                      <Users className="w-4 h-4 text-sky-400" />
                      <span>Best for: <strong className="text-white">{previewTemplate.rolePreset}</strong></span>
                    </div>
                  )}

                  <div className="pt-3 flex flex-wrap items-center gap-4">
                    <button
                      onClick={() => handleApplyTemplate(previewTemplate)}
                      className="bg-white hover:bg-slate-100 text-slate-900 font-extrabold text-sm px-6 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 transition-all hover:scale-102 cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4 text-indigo-600" />
                      <span>Use Template & Activate Board</span>
                    </button>
                    <span className="text-xs text-slate-300">
                      Authored by <strong className="text-white">{previewTemplate.author}</strong>
                    </span>
                  </div>
                </div>
              </div>

              {/* Pre-Wired Automations Showcase */}
              {previewTemplate.automations && previewTemplate.automations.length > 0 && (
                <div className="bg-slate-900/80 border border-indigo-500/30 rounded-2xl p-5 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-bold text-indigo-300">
                    <Zap className="w-4 h-4 text-amber-400" />
                    <span>Included Active Daily Automations ({previewTemplate.automations.length})</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {previewTemplate.automations.map((auto) => (
                      <div
                        key={auto.id}
                        className="bg-black/40 border border-white/10 rounded-xl p-3.5 space-y-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-white">{auto.name}</span>
                          <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-1.5 py-0.5 rounded font-mono">
                            Auto
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400">
                          <strong className="text-slate-300">Trigger:</strong> {auto.triggerDescription}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          <strong className="text-slate-300">Action:</strong> {auto.actionDescription}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Board Lists & Starter Cards Preview */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                    <ListTodo className="w-4 h-4 text-indigo-400" />
                    <span>Included Lists & Starter Cards ({previewTemplate.lists.length} lists)</span>
                  </h4>
                  <span className="text-xs text-slate-500 font-mono">Interactive Board Preview</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  {previewTemplate.lists.map((lst, idx) => (
                    <div
                      key={idx}
                      className="bg-slate-900/90 border border-white/10 rounded-2xl p-3.5 flex flex-col gap-2.5 shadow-sm"
                    >
                      <div className="flex items-center justify-between border-b border-white/10 pb-2">
                        <span className="text-xs font-bold text-white truncate">{lst.title}</span>
                        <span className="text-[10px] bg-white/10 text-slate-300 px-1.5 py-0.5 rounded-full font-mono">
                          {lst.cards.length}
                        </span>
                      </div>

                      <div className="space-y-2">
                        {lst.cards.map((card, cIdx) => {
                          const isObj = typeof card === 'object' && card !== null;
                          const title = isObj ? (card as TemplateCardItem).title : (card as string);
                          const priority = isObj ? (card as TemplateCardItem).priority : undefined;
                          const tag = isObj ? (card as TemplateCardItem).tag : undefined;
                          const checklist = isObj ? (card as TemplateCardItem).checklist : undefined;

                          return (
                            <div
                              key={cIdx}
                              className="bg-slate-800/90 border border-white/5 p-2.5 rounded-xl text-xs space-y-1.5 shadow-xs hover:border-indigo-500/40 transition-colors"
                            >
                              <div className="flex items-center justify-between gap-1.5">
                                <span className="font-semibold text-slate-200 leading-snug">{title}</span>
                              </div>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                {priority && (
                                  <span
                                    className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded ${
                                      priority === 'Urgent'
                                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                        : priority === 'High'
                                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                        : 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                                    }`}
                                  >
                                    {priority}
                                  </span>
                                )}
                                {tag && (
                                  <span className="text-[9px] font-bold bg-white/10 text-slate-300 px-1.5 py-0.2 rounded">
                                    #{tag}
                                  </span>
                                )}
                                {checklist && checklist.length > 0 && (
                                  <span className="text-[9px] font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-500/20 px-1.5 py-0.2 rounded flex items-center gap-1">
                                    <Check className="w-2.5 h-2.5" />
                                    <span>{checklist.length} items</span>
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : activeTab === 'ai_architect' ? (
            /* AI Template Architect Tab */
            <div className="max-w-3xl mx-auto py-6 space-y-6">
              <div className="text-center space-y-2">
                <div className="w-14 h-14 rounded-3xl bg-gradient-to-tr from-purple-500 to-pink-500 flex items-center justify-center text-white mx-auto shadow-xl shadow-purple-500/25">
                  <Wand2 className="w-7 h-7" />
                </div>
                <h3 className="text-2xl font-black text-white">AI Custom Board Architect</h3>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  Describe your team, company, or daily workflow. Offlo AI will instantly architect a bespoke board structure with pre-configured daily automation rules.
                </p>
              </div>

              {/* Prompt Input Box */}
              <div className="bg-slate-900/90 border border-white/10 rounded-2xl p-4 shadow-xl space-y-3">
                <textarea
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder="E.g., B2B SaaS Customer Success Pipeline with weekly client reviews, health checks, and auto-escalation for overdue tickets..."
                  rows={3}
                  className="w-full bg-slate-950/80 text-sm text-white p-3.5 rounded-xl border border-white/10 outline-none focus:border-purple-500 transition-colors placeholder:text-slate-500 resize-none"
                />

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
                    <span>Quick presets:</span>
                    <button
                      onClick={() => setAiPrompt('Startup Growth Sprint with daily standup tasks and weekly demo milestones')}
                      className="bg-white/5 hover:bg-white/10 text-slate-300 px-2 py-0.5 rounded-lg border border-white/5 transition cursor-pointer"
                    >
                      🚀 Startup Growth
                    </button>
                    <button
                      onClick={() => setAiPrompt('Daily Solopreneur Deep Work OS with morning triage and habits')}
                      className="bg-white/5 hover:bg-white/10 text-slate-300 px-2 py-0.5 rounded-lg border border-white/5 transition cursor-pointer"
                    >
                      ⚡ Solopreneur OS
                    </button>
                    <button
                      onClick={() => setAiPrompt('Agency Video Production pipeline from scriptwriting to client approvals')}
                      className="bg-white/5 hover:bg-white/10 text-slate-300 px-2 py-0.5 rounded-lg border border-white/5 transition cursor-pointer"
                    >
                      🎬 Video Agency
                    </button>
                  </div>

                  <button
                    onClick={handleGenerateAiTemplate}
                    disabled={isGeneratingAi || !aiPrompt.trim()}
                    className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 disabled:opacity-50 text-white font-extrabold text-xs px-5 py-2.5 rounded-xl shadow-lg shadow-purple-500/20 flex items-center gap-2 transition cursor-pointer ml-auto"
                  >
                    {isGeneratingAi ? (
                      <>
                        <Bot className="w-4 h-4 animate-spin" />
                        <span>Architecting Board...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        <span>Generate Custom Board</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Generated Result Card */}
              {aiGeneratedTemplate && (
                <div className="animate-in fade-in slide-in-from-bottom duration-300 bg-slate-900 border border-purple-500/40 rounded-3xl p-6 shadow-2xl space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-purple-400 flex items-center gap-1.5 uppercase tracking-wider">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>AI Blueprint Ready</span>
                    </span>
                    <span className="text-xs text-slate-400">
                      {aiGeneratedTemplate.lists.length} lists &bull; {aiGeneratedTemplate.automations?.length} automations
                    </span>
                  </div>

                  <h4 className="text-xl font-black text-white">{aiGeneratedTemplate.title}</h4>
                  <p className="text-xs text-slate-300 leading-relaxed">{aiGeneratedTemplate.description}</p>

                  <div className="flex items-center gap-3 pt-2">
                    <button
                      onClick={() => setPreviewTemplate(aiGeneratedTemplate)}
                      className="bg-white/10 hover:bg-white/20 text-white text-xs font-bold py-2 px-4 rounded-xl transition cursor-pointer flex items-center gap-2"
                    >
                      <Eye className="w-4 h-4" />
                      <span>Inspect Blueprint</span>
                    </button>
                    <button
                      onClick={() => handleApplyTemplate(aiGeneratedTemplate)}
                      className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white text-xs font-black py-2 px-5 rounded-xl shadow-lg transition cursor-pointer flex items-center gap-2"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Create Board Now</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Templates Grid: High-End Live Mini-Board Cards */
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredTemplates.map((tpl) => (
                  <div
                    key={tpl.id}
                    className="bg-[#0f172a]/95 border border-white/10 hover:border-indigo-500/50 rounded-3xl overflow-hidden flex flex-col justify-between shadow-xl transition-all duration-200 group hover:-translate-y-1 hover:shadow-indigo-500/10"
                  >
                    {/* Card Header with Realistic Live Mini Kanban Canvas */}
                    <div
                      className="p-4 flex flex-col justify-between relative overflow-hidden min-h-[140px]"
                      style={{ background: tpl.bg }}
                    >
                      <div className="absolute inset-0 bg-black/45 backdrop-blur-xs pointer-events-none" />

                      {/* Header Top Pills */}
                      <div className="relative z-10 flex items-center justify-between">
                        <span className="bg-white/20 backdrop-blur-md text-white text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                          {tpl.category}
                        </span>
                        {tpl.badge && (
                          <span className="bg-amber-400 text-stone-900 text-[10px] font-black px-2 py-0.5 rounded-full shadow-xs flex items-center gap-1">
                            <Flame className="w-3 h-3" />
                            <span>{tpl.badge}</span>
                          </span>
                        )}
                      </div>

                      {/* Mini Board Canvas Visualization */}
                      <div className="relative z-10 my-2 grid grid-cols-3 gap-1.5 opacity-90 group-hover:opacity-100 transition-opacity">
                        {tpl.lists.slice(0, 3).map((lst, lIdx) => (
                          <div
                            key={lIdx}
                            className="bg-black/40 backdrop-blur-md border border-white/10 rounded-lg p-1.5 flex flex-col gap-1"
                          >
                            <span className="text-[9px] font-bold text-slate-300 truncate">
                              {lst.title.split(' ')[0]}
                            </span>
                            <div className="h-4 bg-white/10 rounded flex items-center px-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1 shrink-0" />
                              <div className="w-full h-1 bg-white/20 rounded" />
                            </div>
                            <div className="h-4 bg-white/10 rounded flex items-center px-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mr-1 shrink-0" />
                              <div className="w-full h-1 bg-white/20 rounded" />
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Title & Arrow */}
                      <div className="relative z-10 flex items-end justify-between pt-1">
                        <h4 className="font-black text-base text-white drop-shadow-md truncate pr-2">
                          {tpl.title}
                        </h4>
                        <div className="w-7 h-7 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white shrink-0 group-hover:bg-white group-hover:text-slate-900 transition-colors">
                          <ChevronRight className="w-4 h-4" />
                        </div>
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3.5 bg-[#0d1424]">
                      <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed font-medium">
                        {tpl.description}
                      </p>

                      {/* Automation Strip & Tags */}
                      <div className="space-y-2 pt-1 border-t border-white/10">
                        {tpl.automations && tpl.automations.length > 0 ? (
                          <div className="flex items-center gap-1.5 text-[11px] text-amber-300 font-semibold bg-amber-500/10 border border-amber-500/20 px-2 py-1 rounded-lg">
                            <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                            <span className="truncate">{tpl.automations.length} Active Daily Automations</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                            <Clock className="w-3 h-3 text-emerald-400" />
                            <span>Setup: {tpl.setupTime || 'Instant'}</span>
                          </div>
                        )}

                        <div className="flex items-center justify-between text-[11px] text-slate-400">
                          <span>By {tpl.author}</span>
                          <span className="font-mono text-slate-300 font-bold">{tpl.lists.length} lists</span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          onClick={() => setPreviewTemplate(tpl)}
                          className="flex-1 bg-white/5 hover:bg-white/10 text-slate-200 hover:text-white text-xs font-bold py-2.5 px-3 rounded-xl border border-white/10 transition cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <Eye className="w-3.5 h-3.5 text-slate-300" />
                          <span>Preview</span>
                        </button>

                        <button
                          onClick={() => handleApplyTemplate(tpl)}
                          className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-black py-2.5 px-3 rounded-xl shadow-md shadow-blue-500/20 transition cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Use Template</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
