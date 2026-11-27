import React, { useState, useEffect } from 'react';
import {
  Target,
  Search,
  Plus,
  ArrowRight,
  Sparkles,
  ExternalLink,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Kanban,
  Globe,
  Mail,
  Zap,
  Trash2,
  X,
  Play,
  FileCode,
  Building2,
  Activity,
  Phone,
  MessageCircle
} from 'lucide-react';
import { Board, Workspace } from '../../types';

export interface CorporateLead {
  id: string;
  workspaceId: string;
  companyName: string;
  websiteUrl: string;
  industry: string;
  opportunityType?: 'no_website' | 'needs_saas' | string;
  whatsappNumber?: string;
  directEmail?: string;
  decisionMakerName?: string;
  decisionMakerEmail?: string;
  decisionMakerRole?: string;
  auditScore: number;
  painPoints: string[];
  recommendedServices: string[];
  status: 'discovered' | 'demo_ready' | 'pitched' | 'negotiating' | 'won' | 'dropped';
  cardId?: string;
  notes?: string;
  createdAt: string;
}

interface LeadHunterModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentWorkspace: Workspace;
  currentBoard: Board;
  onLeadConvertedToCard: (cardId: string, listId: string) => void;
  onLaunchDemoStudio: (lead: CorporateLead) => void;
}

export const LeadHunterModal: React.FC<LeadHunterModalProps> = ({
  isOpen,
  onClose,
  currentWorkspace,
  currentBoard,
  onLeadConvertedToCard,
  onLaunchDemoStudio,
}) => {
  const [leads, setLeads] = useState<CorporateLead[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [opportunityFilter, setOpportunityFilter] = useState<'all' | 'no_website' | 'needs_saas'>('all');

  // New Lead Form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [companyName, setCompanyName] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [opportunityType, setOpportunityType] = useState<'needs_saas' | 'no_website'>('needs_saas');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [directEmail, setDirectEmail] = useState('');
  const [industry, setIndustry] = useState('Fintech / Enterprise');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactRole, setContactRole] = useState('Managing Director / CTO');

  // Audit state
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditResult, setAuditResult] = useState<{
    auditScore: number;
    responseTime: string;
    painPoints: string[];
    recommendedServices: string[];
    pageTitle: string;
  } | null>(null);

  const [convertingLeadId, setConvertingLeadId] = useState<string | null>(null);

  // Fetch leads on mount / open
  const fetchLeads = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`./api/leads.php?workspaceId=${encodeURIComponent(currentWorkspace.id)}`);
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.leads)) {
          setLeads(data.leads);
        }
      }
    } catch (err) {
      console.warn('Could not fetch leads from API, using cached state:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchLeads();
    }
  }, [isOpen, currentWorkspace.id]);

  if (!isOpen) return null;

  // Run live automated audit on entered URL
  const handleRunAudit = async () => {
    if (!websiteUrl.trim()) return;
    setIsAuditing(true);
    try {
      const res = await fetch('./api/leads.php?action=audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: websiteUrl }),
      });
      const data = await res.json();
      if (data.success) {
        setAuditResult({
          auditScore: data.auditScore,
          responseTime: data.responseTime,
          painPoints: data.painPoints || [],
          recommendedServices: data.recommendedServices || [],
          pageTitle: data.pageTitle || '',
        });
        if (!companyName && data.pageTitle) {
          const guessed = data.pageTitle.split(/[-|–]/)[0].trim();
          if (guessed) setCompanyName(guessed);
        }
      }
    } catch (err) {
      console.error('Audit failed:', err);
    } finally {
      setIsAuditing(false);
    }
  };

  // Save lead
  const handleSaveLead = async () => {
    if (!companyName.trim()) return;
    try {
      const defaultScore = opportunityType === 'no_website' ? 24 : 75;
      const defaultPainPoints = opportunityType === 'no_website'
        ? [
            'Zero digital web presence: Losing high-ticket clients to local competitors',
            'Manual phone/WhatsApp inquiry bottleneck without automated intake',
            'Missing Google Business and Local Search authority'
          ]
        : [
            'High load time impacting mobile acquisition',
            'Lack of modern client self-service portal & automated quotation engine',
          ];
      const defaultServices = opportunityType === 'no_website'
        ? [
            'Turnkey Mobile-First Corporate Web Platform (Next.js / Vite)',
            'WhatsApp One-Click Direct Booking & Quote Calculator',
            'Google Local SEO & Authority Indexing'
          ]
        : [
            'Enterprise Client Self-Service Dashboard (React + Vite)',
            'Automated Quoting & Workflow SaaS Engine',
          ];

      const payload = {
        workspaceId: currentWorkspace.id,
        companyName,
        websiteUrl: opportunityType === 'no_website' ? '' : websiteUrl,
        opportunityType,
        whatsappNumber,
        directEmail: directEmail || contactEmail,
        industry,
        decisionMakerName: contactName,
        decisionMakerEmail: contactEmail,
        decisionMakerRole: contactRole,
        auditScore: auditResult?.auditScore || defaultScore,
        painPoints: auditResult?.painPoints || defaultPainPoints,
        recommendedServices: auditResult?.recommendedServices || defaultServices,
        status: 'discovered',
      };

      const res = await fetch('./api/leads.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        await fetchLeads();
        setShowAddForm(false);
        // Reset
        setCompanyName('');
        setWebsiteUrl('');
        setWhatsappNumber('');
        setDirectEmail('');
        setOpportunityType('needs_saas');
        setContactName('');
        setContactEmail('');
        setAuditResult(null);
      }
    } catch (err) {
      console.error('Failed to save lead:', err);
    }
  };

  // Convert Lead to Kanban Card
  const handleConvertToCard = async (lead: CorporateLead) => {
    setConvertingLeadId(lead.id);
    const targetListId = currentBoard.lists[0]?.id || 'list-1';

    try {
      const res = await fetch('./api/leads.php?action=convert_to_card', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leadId: lead.id,
          boardId: currentBoard.id,
          listId: targetListId,
          workspaceId: currentWorkspace.id,
        }),
      });

      const data = await res.json();
      if (data.success && data.cardId) {
        onLeadConvertedToCard(data.cardId, targetListId);
        await fetchLeads();
      }
    } catch (err) {
      console.error('Failed to convert lead to card:', err);
    } finally {
      setConvertingLeadId(null);
    }
  };

  // Delete lead
  const handleDeleteLead = async (id: string) => {
    try {
      await fetch(`./api/leads.php?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
      setLeads((prev) => prev.filter((l) => l.id !== id));
    } catch (err) {
      console.error('Failed to delete lead:', err);
    }
  };

  const filteredLeads = leads.filter((l) => {
    const term = searchQuery.toLowerCase();
    const matchesSearch =
      l.companyName.toLowerCase().includes(term) ||
      (l.industry && l.industry.toLowerCase().includes(term)) ||
      (l.websiteUrl && l.websiteUrl.toLowerCase().includes(term)) ||
      (l.whatsappNumber && l.whatsappNumber.includes(term)) ||
      (l.directEmail && l.directEmail.toLowerCase().includes(term)) ||
      (l.decisionMakerName && l.decisionMakerName.toLowerCase().includes(term));

    const opp = l.opportunityType || (l.websiteUrl ? 'needs_saas' : 'no_website');
    if (opportunityFilter === 'no_website') {
      return matchesSearch && opp === 'no_website';
    }
    if (opportunityFilter === 'needs_saas') {
      return matchesSearch && opp === 'needs_saas';
    }
    return matchesSearch;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-[#1e293b] border border-white/15 rounded-2xl w-full max-w-6xl h-[92vh] flex flex-col shadow-2xl overflow-hidden text-slate-200">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-slate-900/80 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center text-white shadow-lg shadow-orange-500/20">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  Automated Corporate Client Hunter
                </h2>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-400 border border-orange-500/30">
                  Lead Intelligence & Audit
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Audit target enterprise websites, isolate critical technical gaps, and push qualified deals straight to your Kanban board
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>{showAddForm ? 'View Pipeline' : 'Audit New Prospect'}</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-hidden flex flex-col min-h-0 bg-slate-950/40">
          
          {showAddForm ? (
            /* Add & Audit New Prospect View */
            <div className="flex-1 p-6 overflow-y-auto max-w-4xl mx-auto w-full space-y-6">
              <div className="bg-slate-900/90 rounded-2xl border border-white/10 p-6 shadow-xl space-y-5">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      Target Company Digital Health Audit
                    </h3>
                    <p className="text-xs text-slate-400">
                      Enter the target corporate website to analyze performance latency, mobile readiness, and security gaps.
                    </p>
                  </div>
                </div>

                {/* Opportunity Category Selection */}
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Opportunity Type</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setOpportunityType('needs_saas')}
                      className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                        opportunityType === 'needs_saas'
                          ? 'bg-blue-600/20 border-blue-500/60 text-white'
                          : 'bg-slate-950 border-white/10 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <div className="text-xs font-bold flex items-center gap-1.5 text-blue-400">
                        <Sparkles className="w-3.5 h-3.5" />
                        Needs Custom SaaS / Client Portal
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        Has website; lacks self-service portal, automated quotes, or dashboard
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setOpportunityType('no_website')}
                      className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                        opportunityType === 'no_website'
                          ? 'bg-rose-600/20 border-rose-500/60 text-white'
                          : 'bg-slate-950 border-white/10 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <div className="text-xs font-bold flex items-center gap-1.5 text-rose-400">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        No Website (Urgent Web Platform)
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        Operating business with zero website; losing inbound clients to competitors
                      </div>
                    </button>
                  </div>
                </div>

                {/* URL + Audit Button (Visible for needs_saas, optional for no_website) */}
                {opportunityType === 'needs_saas' && (
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-slate-300">
                      Target Website URL
                    </label>
                    <div className="flex items-center gap-2">
                      <div className="relative flex-1">
                        <Globe className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="url"
                          value={websiteUrl}
                          onChange={(e) => setWebsiteUrl(e.target.value)}
                          placeholder="https://company.com"
                          className="w-full bg-slate-950 border border-white/15 rounded-xl pl-9 pr-3 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-blue-500"
                        />
                      </div>
                      <button
                        onClick={handleRunAudit}
                        disabled={isAuditing || !websiteUrl.trim()}
                        className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white text-xs sm:text-sm font-semibold shadow-lg shadow-orange-500/20 flex items-center gap-2 transition-all disabled:opacity-50 cursor-pointer shrink-0"
                      >
                        <Zap className={`w-4 h-4 ${isAuditing ? 'animate-spin' : ''}`} />
                        <span>{isAuditing ? 'Analyzing Infrastructure...' : 'Run Live Audit'}</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Audit Results Card */}
                {auditResult && (
                  <div className="p-4 rounded-xl bg-slate-950 border border-amber-500/30 space-y-3 animate-fadeIn">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Activity className="w-3.5 h-3.5" />
                        Audit Intelligence Summary
                      </span>
                      <div className="flex items-center gap-3 text-xs">
                        <span className="text-slate-400">
                          Latency: <strong className="text-white">{auditResult.responseTime}</strong>
                        </span>
                        <div className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold border border-amber-500/40">
                          Health Score: {auditResult.auditScore}/100
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                      <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20">
                        <h4 className="text-xs font-semibold text-rose-300 mb-1.5 flex items-center gap-1.5">
                          <ShieldAlert className="w-3.5 h-3.5" />
                          Key Vulnerabilities & Friction:
                        </h4>
                        <ul className="text-xs text-slate-300 space-y-1">
                          {auditResult.painPoints.map((p, i) => (
                            <li key={i} className="flex items-start gap-1.5">
                              <span className="text-rose-400 shrink-0">•</span>
                              <span>{p}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                        <h4 className="text-xs font-semibold text-emerald-300 mb-1.5 flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Recommended Solution Upgrades:
                        </h4>
                        <ul className="text-xs text-slate-300 space-y-1">
                          {auditResult.recommendedServices.map((s, i) => (
                            <li key={i} className="flex items-start gap-1.5">
                              <span className="text-emerald-400 shrink-0">✓</span>
                              <span>{s}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                {/* Company & Executive Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Company Name</label>
                    <input
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="e.g. Apex Freight Systems"
                      className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Industry Vertical</label>
                    <input
                      type="text"
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                      placeholder="e.g. Healthcare, Supply Chain, Fintech"
                      className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Executive / Decision Maker</label>
                    <input
                      type="text"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="e.g. John Doe"
                      className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Executive Role</label>
                    <input
                      type="text"
                      value={contactRole}
                      onChange={(e) => setContactRole(e.target.value)}
                      placeholder="e.g. Managing Director / Owner"
                      className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1 flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Direct WhatsApp / Mobile Number</span>
                    </label>
                    <input
                      type="tel"
                      value={whatsappNumber}
                      onChange={(e) => setWhatsappNumber(e.target.value)}
                      placeholder="e.g. +971 50 123 4567"
                      className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-500 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1 flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5 text-indigo-400" />
                      <span>Personal / Direct Email</span>
                    </label>
                    <input
                      type="email"
                      value={directEmail}
                      onChange={(e) => setDirectEmail(e.target.value)}
                      placeholder="director@company.com"
                      className="w-full bg-slate-950 border border-white/15 rounded-xl px-3 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                {/* Save Lead CTA */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                  <button
                    onClick={() => setShowAddForm(false)}
                    className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveLead}
                    disabled={!companyName.trim()}
                    className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-semibold shadow-lg shadow-blue-500/25 transition-all disabled:opacity-50 cursor-pointer"
                  >
                    Save Prospect to Pipeline
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Lead Pipeline Table View */
            <div className="flex-1 p-6 flex flex-col min-h-0">
              
              {/* Search, Filter Pills & Quick Metrics */}
              <div className="flex flex-col gap-3 mb-4 shrink-0">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="relative w-full sm:w-80">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search company, niche, phone, email..."
                      className="w-full bg-slate-900 border border-white/10 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span>Total: <strong className="text-white">{leads.length}</strong></span>
                    <span>•</span>
                    <span>Board Target: <strong className="text-blue-400">{currentBoard.title}</strong></span>
                  </div>
                </div>

                {/* Opportunity Category Filter Pills */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => setOpportunityFilter('all')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      opportunityFilter === 'all'
                        ? 'bg-white/15 text-white border border-white/20'
                        : 'bg-slate-900/80 text-slate-400 hover:text-white border border-white/5'
                    }`}
                  >
                    All Prospects ({leads.length})
                  </button>

                  <button
                    onClick={() => setOpportunityFilter('no_website')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ${
                      opportunityFilter === 'no_website'
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-sm'
                        : 'bg-slate-900/80 text-slate-400 hover:text-rose-300 border border-white/5'
                    }`}
                  >
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                    <span>🚨 No Website Needed ({leads.filter(l => (l.opportunityType || (l.websiteUrl ? 'needs_saas' : 'no_website')) === 'no_website').length})</span>
                  </button>

                  <button
                    onClick={() => setOpportunityFilter('needs_saas')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ${
                      opportunityFilter === 'needs_saas'
                        ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40 shadow-sm'
                        : 'bg-slate-900/80 text-slate-400 hover:text-blue-300 border border-white/5'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                    <span>⚡ Needs Custom SaaS ({leads.filter(l => (l.opportunityType || (l.websiteUrl ? 'needs_saas' : 'no_website')) === 'needs_saas').length})</span>
                  </button>
                </div>
              </div>

              {/* Leads List / Table */}
              <div className="flex-1 overflow-y-auto bg-slate-900/60 rounded-2xl border border-white/10 shadow-xl min-h-0">
                {filteredLeads.length > 0 ? (
                  <div className="divide-y divide-white/5">
                    {filteredLeads.map((lead) => {
                      const opp = lead.opportunityType || (lead.websiteUrl ? 'needs_saas' : 'no_website');
                      const waClean = lead.whatsappNumber ? lead.whatsappNumber.replace(/[^0-9]/g, '') : '';
                      const directEm = lead.directEmail || lead.decisionMakerEmail;

                      return (
                        <div
                          key={lead.id}
                          className="p-4 sm:p-5 hover:bg-white/5 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
                        >
                          <div className="flex items-start gap-3.5">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-slate-800 to-slate-700 border border-white/10 flex items-center justify-center font-bold text-white text-sm shrink-0">
                              {lead.companyName.substring(0, 2).toUpperCase()}
                            </div>
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <h4 className="text-sm font-bold text-white">{lead.companyName}</h4>
                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-white/10 font-medium">
                                  {lead.industry || 'Corporate'}
                                </span>
                                {opp === 'no_website' ? (
                                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 font-semibold flex items-center gap-1">
                                    <AlertTriangle className="w-3 h-3 text-rose-400" />
                                    No Website (Urgent)
                                  </span>
                                ) : (
                                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 font-semibold flex items-center gap-1">
                                    <Sparkles className="w-3 h-3 text-blue-400" />
                                    Needs Custom SaaS
                                  </span>
                                )}
                                {lead.cardId && (
                                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-medium flex items-center gap-1">
                                    <Kanban className="w-3 h-3" />
                                    On Board
                                  </span>
                                )}
                              </div>

                              {/* Website, Decision Maker & Direct Contacts */}
                              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mt-1.5">
                                {lead.websiteUrl ? (
                                  <a
                                    href={lead.websiteUrl.startsWith('http') ? lead.websiteUrl : `https://${lead.websiteUrl}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-1 text-blue-400 hover:underline"
                                  >
                                    <span>{lead.websiteUrl.replace(/^https?:\/\//i, '')}</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                ) : (
                                  <span className="text-rose-400/90 text-xs font-medium">⚠️ Zero Web Presence</span>
                                )}

                                {lead.decisionMakerName && (
                                  <span>Contact: <strong className="text-slate-200">{lead.decisionMakerName}</strong></span>
                                )}

                                {directEm && (
                                  <a
                                    href={`mailto:${directEm}?subject=${encodeURIComponent(`${lead.companyName} Architecture Review`)}`}
                                    className="flex items-center gap-1 text-slate-300 hover:text-white transition"
                                  >
                                    <Mail className="w-3 h-3 text-indigo-400" />
                                    <span>{directEm}</span>
                                    {lead.directEmail && (
                                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-semibold">
                                        Direct
                                      </span>
                                    )}
                                  </a>
                                )}

                                {lead.whatsappNumber && (
                                  <a
                                    href={`https://wa.me/${waClean}?text=${encodeURIComponent(`Hi ${lead.decisionMakerName || 'Team'}, following up regarding ${lead.companyName}'s digital solutions.`)}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-medium transition"
                                    title={`Open WhatsApp chat with ${lead.whatsappNumber}`}
                                  >
                                    <Phone className="w-3 h-3 text-emerald-400" />
                                    <span>{lead.whatsappNumber}</span>
                                  </a>
                                )}
                              </div>

                              {/* Pain Points Snippet */}
                              {lead.painPoints && lead.painPoints.length > 0 && (
                                <div className="mt-2 text-xs text-amber-300/80 flex items-center gap-1.5">
                                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                                  <span className="truncate max-w-lg">{lead.painPoints[0]}</span>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                            {/* Health / Opportunity Index Badge */}
                            <div className="px-2.5 py-1 rounded-lg bg-slate-950 border border-white/10 text-center mr-2">
                              <div className="text-xs font-bold text-amber-400">{lead.auditScore}/100</div>
                              <div className="text-[9px] text-slate-500 uppercase tracking-wider">Health</div>
                            </div>

                            {/* Direct WhatsApp Chat Action */}
                            {waClean && (
                              <a
                                href={`https://wa.me/${waClean}?text=${encodeURIComponent(`Hi ${lead.decisionMakerName || 'Team'}, following up regarding ${lead.companyName}'s digital solutions.`)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-2 rounded-lg bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white transition flex items-center justify-center cursor-pointer shadow-sm"
                                title={`Chat with ${lead.companyName} on WhatsApp (${lead.whatsappNumber})`}
                              >
                                <MessageCircle className="w-4 h-4" />
                              </a>
                            )}

                            {/* Launch Demo Builder Button */}
                            <button
                              onClick={() => onLaunchDemoStudio(lead)}
                              className="px-3 py-1.5 rounded-lg bg-indigo-600/80 hover:bg-indigo-600 text-white text-xs font-medium flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                              title="Generate Interactive Demo for this prospect"
                            >
                              <FileCode className="w-3.5 h-3.5" />
                              <span>Build Demo</span>
                            </button>

                            {/* Push to Board / Workspace Button */}
                            {lead.cardId && (
                              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                                🚀 Workspace Active
                              </span>
                            )}
                            <button
                              onClick={() => handleConvertToCard(lead)}
                              disabled={convertingLeadId === lead.id}
                              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                                lead.cardId
                                  ? 'bg-indigo-600/30 hover:bg-indigo-600/40 text-indigo-300 border border-indigo-500/40'
                                  : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm'
                              }`}
                              title={lead.cardId ? "Re-sync dedicated client workspace, board, and task cards" : "Auto-generate dedicated client workspace, Kanban board, lists, and 4 actionable task cards"}
                            >
                              <Kanban className="w-3.5 h-3.5" />
                              <span>{lead.cardId ? 'Re-Sync Project' : convertingLeadId === lead.id ? 'Provisioning...' : 'Generate Project & Tasks'}</span>
                            </button>

                            {/* Delete */}
                            <button
                              onClick={() => handleDeleteLead(lead.id)}
                              className="p-1.5 rounded-lg hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
                              title="Delete lead"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="h-64 flex flex-col items-center justify-center text-center p-8 text-slate-500">
                    <Target className="w-12 h-12 opacity-50 mb-3" />
                    <h3 className="text-sm font-semibold text-slate-300 mb-1">No Corporate Prospects Found</h3>
                    <p className="text-xs text-slate-400 max-w-sm mb-4">
                      Start by auditing a target company website to discover digital gaps and opportunities.
                    </p>
                    <button
                      onClick={() => setShowAddForm(true)}
                      className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md cursor-pointer"
                    >
                      Audit First Prospect
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
