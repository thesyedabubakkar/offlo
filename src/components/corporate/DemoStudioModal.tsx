import React, { useState, useEffect } from 'react';
import {
  Monitor,
  Smartphone,
  Tablet,
  Sparkles,
  Code2,
  Eye,
  ExternalLink,
  Copy,
  Check,
  X,
  Share2,
  Save,
  Send,
  Globe,
  RefreshCw,
  Palette
} from 'lucide-react';
import { Card, Workspace } from '../../types';
import { aiService } from '../../services/aiService';

interface DemoStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  cards: Record<string, Card>;
  currentWorkspace: Workspace;
  initialCardId?: string;
  initialLead?: {
    id?: string;
    companyName?: string;
    industry?: string;
    websiteUrl?: string;
    decisionMakerEmail?: string;
  };
  onSendPitch?: (pitchData: { toEmail: string; toName: string; subject: string; bodyHtml: string }) => void;
}

type ViewportMode = 'desktop' | 'tablet' | 'mobile';

export const DemoStudioModal: React.FC<DemoStudioModalProps> = ({
  isOpen,
  onClose,
  cards,
  currentWorkspace,
  initialCardId,
  initialLead,
  onSendPitch,
}) => {
  const [selectedCardId, setSelectedCardId] = useState<string>(initialCardId || '');

  // Form parameters
  const [clientName, setClientName] = useState(initialLead?.companyName || 'Orbit Logistics');
  const [industry, setIndustry] = useState(initialLead?.industry || 'Supply Chain & Freight Tech');
  const [servicesText, setServicesText] = useState('Autonomous Dispatch, Real-Time GPS Telemetry, Client Tracking Portal, Automated Invoicing');
  const [brandTone, setBrandTone] = useState('Enterprise Tech & Hyper-Modern');
  const [primaryColor, setPrimaryColor] = useState('#2563eb');
  const [selectedArchetype, setSelectedArchetype] = useState<string>('auto');

  // Preview & Code state
  const [htmlContent, setHtmlContent] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState<'preview' | 'code'>('preview');
  const [viewport, setViewport] = useState<ViewportMode>('desktop');
  const [previewToken, setPreviewToken] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Sync initial card or lead data
  useEffect(() => {
    if (initialLead?.companyName) {
      setClientName(initialLead.companyName);
      if (initialLead.industry) setIndustry(initialLead.industry);
    } else if (selectedCardId && cards[selectedCardId]) {
      const card = cards[selectedCardId];
      setClientName(card.title || 'Enterprise Client');
      if (card.checklists && card.checklists.length > 0) {
        const items = card.checklists.flatMap((c) => c.items.map((i) => i.text));
        if (items.length > 0) setServicesText(items.slice(0, 4).join(', '));
      }
    }
  }, [initialLead, selectedCardId, cards]);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    setIsGenerating(true);
    setSavedSuccess(false);
    const services = servicesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      if (initialLead?.id) {
        try {
          const res = await fetch(`./api/leads.php?action=regenerate_demo`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              leadId: initialLead.id,
              archetype: selectedArchetype !== 'auto' ? selectedArchetype : undefined,
            }),
          });
          const data = await res.json();
          if (data.success && data.previewToken) {
            setPreviewToken(data.previewToken);
            const demoRes = await fetch(`./api/demos.php?token=${data.previewToken}`);
            const demoData = await demoRes.json();
            if (demoData.success && demoData.demo?.html_content) {
              setHtmlContent(demoData.demo.html_content);
              setIsGenerating(false);
              return;
            }
          }
        } catch (apiErr) {
          console.warn('[DemoStudio] API regenerate failed, using client generator:', apiErr);
        }
      }

      const html = await aiService.generateDemoWebsite({
        clientName,
        industry,
        primaryServices: services.length > 0 ? services : ['Core Platform', 'Real-Time Sync', 'Analytics Portal'],
        brandTone,
        primaryColor,
      });
      setHtmlContent(html);
    } catch (err) {
      console.error('Demo generation failed:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveDemo = async () => {
    if (!htmlContent) return;
    setIsSaving(true);
    try {
      const res = await fetch('./api/demos.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientName,
          industry,
          title: `${clientName} — Interactive Demo`,
          cardId: selectedCardId || null,
          leadId: initialLead?.id || null,
          themeConfig: { brandTone, primaryColor },
          htmlContent,
        }),
      });
      const data = await res.json();
      if (data.success && data.previewToken) {
        setPreviewToken(data.previewToken);
        setSavedSuccess(true);
        setTimeout(() => setSavedSuccess(false), 3000);
      }
    } catch (err) {
      console.error('Failed to save demo:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const getShareableUrl = () => {
    if (!previewToken) return '';
    const origin = window.location.origin;
    const pathname = window.location.pathname.replace(/\/+$/, '');
    // If running in subfolder like /offlo
    const base = pathname.endsWith('/offlo') ? `${origin}/offlo` : origin;
    return `${base}/demo.php?token=${previewToken}`;
  };

  const handleCopyShareLink = () => {
    const url = getShareableUrl();
    if (!url) return;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleOpenClientView = () => {
    const url = getShareableUrl();
    if (url) window.open(url, '_blank');
  };

  const handlePreparePitch = async () => {
    const url = getShareableUrl() || `${window.location.origin}/demo.php?token=preview`;
    const pitch = await aiService.generateOutreachPitch({
      companyName: clientName,
      domain: initialLead?.websiteUrl || `${clientName.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
      painPoints: [
        'Need for modernized mobile-first client portal',
        'Accelerating customer booking & dispatch turnaround',
        'Automated status notifications for clients'
      ],
      auditScore: 78,
      demoUrl: url,
    });

    if (onSendPitch) {
      onSendPitch({
        toEmail: initialLead?.decisionMakerEmail || 'thesyedabubakkar@gmail.com',
        toName: clientName,
        subject: pitch.subject,
        bodyHtml: pitch.bodyHtml,
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-[#1e293b] border border-white/15 rounded-2xl w-full max-w-7xl h-[94vh] flex flex-col shadow-2xl overflow-hidden text-slate-200">
        
        {/* Top Header */}
        <div className="px-6 py-3.5 border-b border-white/10 flex items-center justify-between bg-slate-900/80 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  Autonomous Demo Website Studio
                </h2>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  Live Interactive Sandbox
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Generate high-converting, tailored interactive prototype websites for prospective corporate clients
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Viewport switcher */}
            <div className="hidden md:flex items-center bg-slate-950/80 rounded-lg p-1 border border-white/10 text-xs">
              <button
                onClick={() => setViewport('desktop')}
                className={`px-2.5 py-1 rounded flex items-center gap-1.5 transition-all cursor-pointer ${
                  viewport === 'desktop' ? 'bg-blue-600 text-white font-medium shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
                title="Desktop View (100%)"
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>Desktop</span>
              </button>
              <button
                onClick={() => setViewport('tablet')}
                className={`px-2.5 py-1 rounded flex items-center gap-1.5 transition-all cursor-pointer ${
                  viewport === 'tablet' ? 'bg-blue-600 text-white font-medium shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
                title="Tablet View (768px)"
              >
                <Tablet className="w-3.5 h-3.5" />
                <span>Tablet</span>
              </button>
              <button
                onClick={() => setViewport('mobile')}
                className={`px-2.5 py-1 rounded flex items-center gap-1.5 transition-all cursor-pointer ${
                  viewport === 'mobile' ? 'bg-blue-600 text-white font-medium shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
                title="Mobile View (390px)"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Mobile</span>
              </button>
            </div>

            {/* Mode: Preview vs Code */}
            <div className="flex items-center bg-slate-950/80 rounded-lg p-1 border border-white/10 text-xs">
              <button
                onClick={() => setActiveTab('preview')}
                className={`px-2.5 py-1 rounded flex items-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'preview' ? 'bg-white/15 text-white font-medium' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Preview</span>
              </button>
              <button
                onClick={() => setActiveTab('code')}
                className={`px-2.5 py-1 rounded flex items-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'code' ? 'bg-white/15 text-white font-medium' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>HTML Code</span>
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Studio Body: Left Configuration + Right Live Canvas */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0 overflow-hidden">
          
          {/* Left Form Column */}
          <div className="lg:col-span-4 p-5 border-r border-white/10 overflow-y-auto bg-slate-900/40 space-y-4">
            
            {/* Target Card Linking */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                Target Offlo Card / Lead
              </label>
              <select
                value={selectedCardId}
                onChange={(e) => setSelectedCardId(e.target.value)}
                className="w-full bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 cursor-pointer"
              >
                <option value="">-- Custom Corporate Client --</option>
                {(Object.values(cards) as Card[]).map((c) => (
                  <option key={c.id} value={c.id}>
                    Card: {c.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Inputs */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Target Client / Brand Name</label>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="e.g. Saudi Aramco Logistics, TechOrbit Studio"
                className="w-full bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Industry Vertical</label>
              <input
                type="text"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                placeholder="e.g. Healthcare, Fintech, Oil & Gas, Real Estate"
                className="w-full bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-400" />
                <span>Interactive Design Archetype</span>
              </label>
              <select
                value={selectedArchetype}
                onChange={(e) => setSelectedArchetype(e.target.value)}
                className="w-full bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 cursor-pointer"
              >
                <option value="auto">🤖 Auto-Detect (Industry AI Intelligence)</option>
                <option value="logistics">📦 Logistics & Freight GCC (Live Waybill Simulator + Quote Calc)</option>
                <option value="healthcare">🏥 Healthcare & Telehealth (Doctor Selection & Slot Booking)</option>
                <option value="automotive">🏎️ Luxury Automotive & VIP Rentals (Fleet Switcher & Calculator)</option>
                <option value="industrial">🏗️ Industrial, MEP & Construction (BoQ & Timeline Estimator)</option>
                <option value="retail">🍔 Omnichannel Retail & F&B (Menu Catalog & Cart Tray)</option>
                <option value="fintech">💳 FinTech & Enterprise SaaS (API Sandbox & SLA Calculator)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Key Services / Modules to Showcase (comma separated)
              </label>
              <textarea
                rows={3}
                value={servicesText}
                onChange={(e) => setServicesText(e.target.value)}
                placeholder="Module 1, Module 2, Module 3..."
                className="w-full bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Brand Aesthetic</label>
                <input
                  type="text"
                  value={brandTone}
                  onChange={(e) => setBrandTone(e.target.value)}
                  placeholder="Enterprise Tech"
                  className="w-full bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Brand Color (Hex)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="w-8 h-8 rounded bg-transparent border-0 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="w-full bg-slate-950 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-semibold text-xs sm:text-sm shadow-xl shadow-blue-500/25 flex items-center justify-center gap-2 transition-all transform active:scale-98 disabled:opacity-50 cursor-pointer"
            >
              <Sparkles className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
              {isGenerating ? 'Synthesizing Interactive Demo...' : 'Generate Bespoke Demo Website'}
            </button>

            {/* Share & Pitch Group (active once generated) */}
            {htmlContent && (
              <div className="p-4 rounded-xl bg-slate-950 border border-white/10 space-y-3 mt-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <Share2 className="w-3.5 h-3.5 text-blue-400" />
                    Client Presentation Link
                  </span>
                  {previewToken && (
                    <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                      Live Token Active
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleSaveDemo}
                    disabled={isSaving}
                    className="flex-1 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{savedSuccess ? 'Link Generated!' : isSaving ? 'Saving...' : 'Generate Client Link'}</span>
                  </button>

                  {previewToken && (
                    <button
                      onClick={handleOpenClientView}
                      className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs transition-colors cursor-pointer"
                      title="Open standalone client view in new tab"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {previewToken && (
                  <div>
                    <div className="flex items-center gap-1 bg-slate-900 border border-white/10 rounded px-2.5 py-1.5 text-[11px] text-slate-300">
                      <span className="truncate flex-1 font-mono text-blue-400">
                        {getShareableUrl()}
                      </span>
                      <button
                        onClick={handleCopyShareLink}
                        className="text-slate-400 hover:text-white p-1 cursor-pointer"
                        title="Copy Link"
                      >
                        {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>

                    <button
                      onClick={handlePreparePitch}
                      className="w-full mt-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Send Tailored Pitch via SMTP Mailer</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Preview Canvas */}
          <div className="lg:col-span-8 flex flex-col h-full bg-slate-950 min-h-0 relative">
            {htmlContent ? (
              activeTab === 'preview' ? (
                <div className="flex-1 flex items-center justify-center p-2 sm:p-4 overflow-hidden bg-slate-900/50">
                  <div
                    className="h-full transition-all duration-300 rounded-xl overflow-hidden shadow-2xl border border-white/15 bg-white"
                    style={{
                      width: viewport === 'desktop' ? '100%' : viewport === 'tablet' ? '768px' : '390px',
                      maxWidth: '100%',
                    }}
                  >
                    <iframe
                      srcDoc={htmlContent}
                      title="Demo Canvas"
                      sandbox="allow-scripts allow-forms allow-same-origin allow-modals"
                      className="w-full h-full border-0"
                    />
                  </div>
                </div>
              ) : (
                <div className="flex-1 p-4 overflow-hidden flex flex-col">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10 text-xs text-slate-400">
                    <span>Editable HTML5 / Tailwind Source ({htmlContent.length} chars)</span>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(htmlContent);
                        setCopiedLink(true);
                        setTimeout(() => setCopiedLink(false), 2000);
                      }}
                      className="flex items-center gap-1 hover:text-white"
                    >
                      {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>Copy HTML</span>
                    </button>
                  </div>
                  <textarea
                    value={htmlContent}
                    onChange={(e) => setHtmlContent(e.target.value)}
                    className="flex-1 w-full bg-slate-900 text-slate-200 font-mono text-xs p-4 rounded-xl border border-white/10 focus:outline-none focus:border-blue-500 resize-none leading-relaxed"
                  />
                </div>
              )
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 text-slate-500">
                <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 mb-4">
                  <Globe className="w-8 h-8 opacity-60" />
                </div>
                <h3 className="text-base font-semibold text-slate-300 mb-1">
                  Ready to Build Corporate Demo
                </h3>
                <p className="text-xs text-slate-400 max-w-md">
                  Specify the target client and services on the left, then click "Generate Bespoke Demo Website" to create a live, interactive prototype you can share with decision-makers.
                </p>
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};
