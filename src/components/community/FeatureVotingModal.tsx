import React, { useState } from 'react';
import {
  X,
  Vote,
  ThumbsUp,
  Plus,
  Sparkles,
  Flame,
  CheckCircle2,
  Clock,
  ArrowLeft,
  MessageSquarePlus,
  Filter,
  Check
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useModalBackNavigation } from '../../hooks/useModalBackNavigation';
import {
  streakHabitService,
  FeatureIdea
} from '../../services/streakHabitService';

interface FeatureVotingModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser?: any;
}

export const FeatureVotingModal: React.FC<FeatureVotingModalProps> = ({
  isOpen,
  onClose,
  currentUser,
}) => {
  useModalBackNavigation(isOpen, onClose);

  const [activeTab, setActiveTab] = useState<'voting' | 'in_development' | 'shipped'>('voting');
  const [ideas, setIdeas] = useState<FeatureIdea[]>(() => streakHabitService.getFeatureIdeas());
  const [showSubmitForm, setShowSubmitForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCategory, setNewCategory] = useState<FeatureIdea['category']>('AI & Automation');
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  if (!isOpen) return null;

  const showToast = (msg: string) => {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(null), 3000);
  };

  const handleVote = (id: string) => {
    const updated = streakHabitService.toggleUpvote(id);
    setIdeas(updated);
    const target = updated.find((i) => i.id === id);
    if (target?.hasUpvoted) {
      confetti({ particleCount: 35, spread: 50, origin: { y: 0.7 } });
      showToast(`Vote recorded for "${target.title.slice(0, 24)}..."!`);
    }
  };

  const handleSubmitIdea = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const created = streakHabitService.submitFeatureIdea({
      title: newTitle,
      description: newDesc,
      category: newCategory,
      author: currentUser?.name || 'Community Member',
    });

    setIdeas(streakHabitService.getFeatureIdeas());
    setNewTitle('');
    setNewDesc('');
    setShowSubmitForm(false);
    confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
    showToast('Your feature suggestion has been published for voting! 🚀');
  };

  const filteredIdeas = ideas.filter((item) => item.status === activeTab);

  return (
    <div className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-[#0c1222] border border-blue-500/30 rounded-t-3xl sm:rounded-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden text-slate-100 shadow-2xl relative">
        {/* Top Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-28 bg-blue-500/15 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between bg-[#0e162a] shrink-0">
          <div className="flex items-center gap-2.5">
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-lg shadow-blue-500/25">
              <Vote className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">Agla Feature Aap Chuno 🗳️</h3>
                <span className="bg-blue-500/20 text-blue-300 border border-blue-500/30 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Community Roadmap
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Vote on upcoming features or suggest what you want Founder Syed & team to build next!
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

        {/* Action toast */}
        {actionNotice && (
          <div className="bg-emerald-500/20 border-b border-emerald-500/30 px-4 py-2 text-xs text-emerald-300 flex items-center gap-2 animate-in fade-in">
            <Check className="w-3.5 h-3.5 shrink-0" />
            <span>{actionNotice}</span>
          </div>
        )}

        {/* Sub-header Controls & Tabs */}
        <div className="px-4 sm:px-6 pt-4 pb-2 flex items-center justify-between flex-wrap gap-2 shrink-0">
          <div className="flex items-center gap-1.5 bg-slate-900/90 p-1 rounded-xl border border-white/10">
            <button
              onClick={() => setActiveTab('voting')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'voting'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>Vote Now ({ideas.filter((i) => i.status === 'voting').length})</span>
            </button>

            <button
              onClick={() => setActiveTab('in_development')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'in_development'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Building Now ({ideas.filter((i) => i.status === 'in_development').length})</span>
            </button>

            <button
              onClick={() => setActiveTab('shipped')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'shipped'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Shipped ({ideas.filter((i) => i.status === 'shipped').length})</span>
            </button>
          </div>

          <button
            onClick={() => setShowSubmitForm(!showSubmitForm)}
            className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 transition shadow-lg shadow-blue-500/20 cursor-pointer"
          >
            {showSubmitForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            <span>{showSubmitForm ? 'Cancel' : 'Suggest a Feature'}</span>
          </button>
        </div>

        {/* Body content */}
        <div className="p-4 sm:p-6 overflow-y-auto custom-card-scroll space-y-4 flex-1">
          {/* Submit Feature Form (Slide-in) */}
          {showSubmitForm && (
            <form
              onSubmit={handleSubmitIdea}
              className="bg-slate-900/90 border border-blue-500/30 rounded-2xl p-4 space-y-3 animate-in fade-in slide-in-from-top-3"
            >
              <div className="flex items-center gap-2 text-white font-bold text-xs">
                <MessageSquarePlus className="w-4 h-4 text-blue-400" />
                <span>Submit Your Feature Idea for Community Voting</span>
              </div>

              <div>
                <input
                  type="text"
                  placeholder="What feature would make Offlo 10x better for you?"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  required
                  className="w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <textarea
                  rows={2}
                  placeholder="Explain why you need this and how it should work..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-400">Category:</span>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as any)}
                    className="bg-slate-950 border border-white/10 rounded-lg px-2.5 py-1 text-xs text-slate-200 outline-none cursor-pointer"
                  >
                    <option value="AI & Automation">AI & Automation</option>
                    <option value="Mobile & Sync">Mobile & Sync</option>
                    <option value="Productivity">Productivity</option>
                    <option value="Design & Themes">Design & Themes</option>
                    <option value="Integrations">Integrations</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl transition cursor-pointer shadow-md shadow-blue-500/25"
                >
                  Publish for Voting
                </button>
              </div>
            </form>
          )}

          {/* Ideas List */}
          <div className="space-y-3">
            {filteredIdeas.map((idea) => (
              <div
                key={idea.id}
                className="bg-slate-900/60 border border-white/10 hover:border-white/20 rounded-2xl p-4 flex items-start justify-between gap-4 transition-all"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
                      {idea.category}
                    </span>
                    {idea.status === 'in_development' && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center gap-1">
                        <Clock className="w-2.5 h-2.5" />
                        <span>In Development</span>
                      </span>
                    )}
                    {idea.status === 'shipped' && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                        <CheckCircle2 className="w-2.5 h-2.5" />
                        <span>Shipped & Live 🚀</span>
                      </span>
                    )}
                  </div>

                  <h4 className="text-sm font-bold text-white">{idea.title}</h4>
                  <p className="text-xs text-slate-300 leading-relaxed">{idea.description}</p>

                  <p className="text-[10px] text-slate-500 pt-1">
                    Suggested by <strong className="text-slate-400">{idea.author}</strong> • {idea.createdAt}
                  </p>
                </div>

                {/* Upvote Button with animation */}
                <div className="shrink-0 flex flex-col items-center">
                  <button
                    onClick={() => handleVote(idea.id)}
                    className={`w-14 py-2.5 rounded-xl border flex flex-col items-center justify-center transition-all cursor-pointer active:scale-95 ${
                      idea.hasUpvoted
                        ? 'bg-blue-600 text-white border-blue-400 shadow-lg shadow-blue-500/30'
                        : 'bg-slate-800 hover:bg-slate-700/80 text-slate-200 border-white/15'
                    }`}
                    title={idea.hasUpvoted ? 'Remove upvote' : 'Upvote this feature'}
                  >
                    <ThumbsUp
                      className={`w-4 h-4 mb-0.5 ${
                        idea.hasUpvoted ? 'fill-white stroke-white' : 'stroke-slate-300'
                      }`}
                    />
                    <span className="text-xs font-mono font-black">{idea.upvotes}</span>
                  </button>
                  <span className="text-[9px] text-slate-400 mt-1 uppercase font-semibold">
                    {idea.hasUpvoted ? 'Voted' : 'Vote'}
                  </span>
                </div>
              </div>
            ))}

            {filteredIdeas.length === 0 && (
              <div className="text-center py-12 text-slate-500 space-y-2">
                <p className="text-sm">No features in this tab yet.</p>
                <button
                  onClick={() => setShowSubmitForm(true)}
                  className="text-xs text-blue-400 font-bold hover:underline cursor-pointer"
                >
                  Be the first to suggest one!
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
