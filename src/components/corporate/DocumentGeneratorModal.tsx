import React, { useState, useEffect } from 'react';
import {
  FileText,
  Sparkles,
  Copy,
  Download,
  Printer,
  Check,
  X,
  Layers,
  Key,
  Paperclip,
  Cpu,
  ChevronRight,
  ShieldCheck,
  Clock,
  BookOpen
} from 'lucide-react';
import { Card, Workspace } from '../../types';
import { aiService, getGeminiApiKey, setGeminiApiKey } from '../../services/aiService';

interface DocumentGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  cards: Record<string, Card>;
  currentWorkspace: Workspace;
  initialCardId?: string;
  onDocumentAttached?: (cardId: string, docTitle: string) => void;
}

type DocType = 'srs' | 'prd' | 'sow' | 'architecture';

export const DocumentGeneratorModal: React.FC<DocumentGeneratorModalProps> = ({
  isOpen,
  onClose,
  cards,
  currentWorkspace,
  initialCardId,
  onDocumentAttached,
}) => {
  const [docType, setDocType] = useState<DocType>('srs');
  const [selectedCardId, setSelectedCardId] = useState<string>(initialCardId || '');

  // Form Fields
  const [companyName, setCompanyName] = useState('TechOrbit Enterprise');
  const [industry, setIndustry] = useState('Fintech & Logistics');
  const [projectScope, setProjectScope] = useState('Autonomous B2B Workflow & Engineering Portal');
  const [featuresText, setFeaturesText] = useState('Real-Time Task Sync, SMTP Mailer Pipeline, Multi-Tenant Workspaces, Audit Logging');
  const [timelineWeeks, setTimelineWeeks] = useState(6);
  const [budgetEstimate, setBudgetEstimate] = useState('$18,500 USD');

  // Generation state
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedMarkdown, setGeneratedMarkdown] = useState('');
  const [copied, setCopied] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Gemini API Key config
  const [showKeyConfig, setShowKeyConfig] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [hasKey, setHasKey] = useState(false);

  useEffect(() => {
    const key = getGeminiApiKey();
    setHasKey(!!key);
    if (key) setApiKeyInput(key);
  }, [isOpen]);

  // When initialCardId or selectedCardId changes, pre-fill form fields
  useEffect(() => {
    if (selectedCardId && cards[selectedCardId]) {
      const card = cards[selectedCardId];
      setCompanyName(card.title || 'Client Organization');
      setProjectScope(card.description || 'Enterprise platform implementation');
      if (card.checklists && card.checklists.length > 0) {
        const items = card.checklists.flatMap((c) => c.items.map((i) => i.text));
        if (items.length > 0) setFeaturesText(items.slice(0, 5).join(', '));
      }
    }
  }, [selectedCardId, cards]);

  if (!isOpen) return null;

  const handleSaveKey = () => {
    setGeminiApiKey(apiKeyInput);
    setHasKey(!!apiKeyInput.trim());
    setShowKeyConfig(false);
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setSavedSuccess(false);

    const featureList = featuresText
      .split(',')
      .map((f) => f.trim())
      .filter(Boolean);

    try {
      let result = '';
      if (docType === 'srs') {
        result = await aiService.generateSrs({
          companyName,
          industry,
          projectScope,
          features: featureList.length > 0 ? featureList : ['Core Dashboard', 'Secure API', 'Automated Notifications'],
          securityCompliance: 'SOC2 Type II, TLS 1.3, GDPR',
        });
      } else if (docType === 'prd') {
        result = await aiService.generatePrd({
          title: `${companyName} Platform PRD`,
          clientName: companyName,
          targetAudience: 'Enterprise Operators & Clients',
          problemStatement: projectScope,
          coreGoals: featureList.length > 0 ? featureList : ['Accelerate Operational Throughput', 'Automate Reporting'],
        });
      } else if (docType === 'sow') {
        result = await aiService.generateSow({
          clientName: companyName,
          projectTitle: `${companyName} Digital Modernization`,
          timelineWeeks,
          budgetEstimate,
          deliverables: featureList.length > 0 ? featureList : ['System Architecture', 'Production API', 'Client Web Portal'],
        });
      } else {
        // Architecture
        result = await aiService.generateSrs({
          companyName,
          industry,
          projectScope: `Architecture Design Specification for ${companyName}`,
          features: ['Cloud Gateway', 'Real-time WebSocket/Sync', 'Relational Database Ledger', 'SMTP Notifications'],
        });
      }
      setGeneratedMarkdown(result);
    } catch (err) {
      console.error('Doc generation failed:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedMarkdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([generatedMarkdown], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${companyName.replace(/[^a-z0-9]/gi, '_')}_${docType.toUpperCase()}_v1.0.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    printWindow.document.write(`
      <html>
        <head>
          <title>${companyName} — ${docType.toUpperCase()}</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; padding: 40px; color: #1e293b; max-width: 800px; margin: 0 auto; }
            h1, h2, h3 { color: #0f172a; margin-top: 24px; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th, td { border: 1px solid #cbd5e1; padding: 8px 12px; text-align: left; }
            th { background-color: #f1f5f9; }
            pre { background: #f8fafc; border: 1px solid #e2e8f0; padding: 12px; border-radius: 6px; overflow-x: auto; }
          </style>
        </head>
        <body>
          <pre style="white-space: pre-wrap; font-family: inherit;">${generatedMarkdown}</pre>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => printWindow.print(), 250);
  };

  const handleSaveToDatabase = async () => {
    if (!generatedMarkdown) return;
    try {
      const res = await fetch('./api/docs.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workspaceId: currentWorkspace.id,
          cardId: selectedCardId || null,
          title: `${companyName} — ${docType.toUpperCase()} Specification`,
          docType,
          clientName: companyName,
          version: '1.0.0',
          contentMarkdown: generatedMarkdown,
          metadata: {
            industry,
            features: featuresText,
            timelineWeeks,
            budgetEstimate,
          },
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSavedSuccess(true);
        if (selectedCardId && onDocumentAttached) {
          onDocumentAttached(selectedCardId, `${docType.toUpperCase()} Specification`);
        }
        setTimeout(() => setSavedSuccess(false), 3000);
      }
    } catch (err) {
      console.error('Failed to save document:', err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-sm animate-fadeIn">
      <div className="bg-[#1e293b] border border-white/15 rounded-2xl w-full max-w-6xl h-[90vh] flex flex-col shadow-2xl overflow-hidden text-slate-200">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-slate-900/70 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-blue-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  Enterprise Documentation & SRS Studio
                </h2>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30">
                  IEEE 830 Standard
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Automated Software Requirements Specifications, PRDs, SOWs, and Architecture Design Documents
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowKeyConfig(!showKeyConfig)}
              className={`p-2 rounded-lg text-xs font-medium border flex items-center gap-1.5 transition-all cursor-pointer ${
                hasKey
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                  : 'bg-amber-500/10 text-amber-400 border-amber-500/20 hover:bg-amber-500/20'
              }`}
              title="Configure Gemini API Key"
            >
              <Key className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{hasKey ? 'Gemini AI Active' : 'Configure AI Key'}</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Optional API Key In-App Config Panel */}
        {showKeyConfig && (
          <div className="px-6 py-3 bg-slate-900 border-b border-amber-500/20 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className="text-slate-300 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                Enter your <strong>Gemini API Key</strong> for real-time generative capabilities. (Leave blank to use the built-in corporate template engine).
              </span>
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <input
                type="password"
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder="AIzaSy..."
                className="bg-slate-950 border border-white/15 rounded px-3 py-1.5 text-white text-xs w-full sm:w-64 focus:outline-none focus:border-blue-500"
              />
              <button
                onClick={handleSaveKey}
                className="px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white font-medium shrink-0 cursor-pointer"
              >
                Save
              </button>
            </div>
          </div>
        )}

        {/* Body Grid: Inputs on Left, Output on Right */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0 overflow-hidden">
          
          {/* Left Configuration Column */}
          <div className="lg:col-span-5 p-5 border-r border-white/10 overflow-y-auto bg-slate-900/40 space-y-4">
            
            {/* Document Type Selector Tabs */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Document Template
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setDocType('srs')}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold border flex items-center gap-2 transition-all cursor-pointer ${
                    docType === 'srs'
                      ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-500/20'
                      : 'bg-slate-800/80 text-slate-300 border-white/5 hover:bg-slate-800'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5 text-blue-300" />
                  IEEE 830 SRS
                </button>
                <button
                  onClick={() => setDocType('prd')}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold border flex items-center gap-2 transition-all cursor-pointer ${
                    docType === 'prd'
                      ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-500/20'
                      : 'bg-slate-800/80 text-slate-300 border-white/5 hover:bg-slate-800'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5 text-indigo-300" />
                  Product PRD
                </button>
                <button
                  onClick={() => setDocType('sow')}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold border flex items-center gap-2 transition-all cursor-pointer ${
                    docType === 'sow'
                      ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-500/20'
                      : 'bg-slate-800/80 text-slate-300 border-white/5 hover:bg-slate-800'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5 text-emerald-300" />
                  SOW & Commercials
                </button>
                <button
                  onClick={() => setDocType('architecture')}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold border flex items-center gap-2 transition-all cursor-pointer ${
                    docType === 'architecture'
                      ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-500/20'
                      : 'bg-slate-800/80 text-slate-300 border-white/5 hover:bg-slate-800'
                  }`}
                >
                  <Cpu className="w-3.5 h-3.5 text-purple-300" />
                  System Architecture
                </button>
              </div>
            </div>

            {/* Link to Existing Card (Optional) */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Target Offlo Card / Client Scope
              </label>
              <select
                value={selectedCardId}
                onChange={(e) => setSelectedCardId(e.target.value)}
                className="w-full bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 cursor-pointer"
              >
                <option value="">-- Manual Enterprise Client Specification --</option>
                {(Object.values(cards) as Card[]).map((card) => (
                  <option key={card.id} value={card.id}>
                    Card: {card.title} ({card.checklists?.length || 0} checklists)
                  </option>
                ))}
              </select>
            </div>

            {/* Inputs */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Company / Client</label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Orbit Logistics"
                  className="w-full bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Industry Vertical</label>
                <input
                  type="text"
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  placeholder="e.g. Healthcare, Fintech, B2B"
                  className="w-full bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Project Scope & Problem Statement</label>
              <textarea
                rows={2}
                value={projectScope}
                onChange={(e) => setProjectScope(e.target.value)}
                placeholder="Core objectives and technical constraints..."
                className="w-full bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Core Features / Functional Modules (comma separated)
              </label>
              <textarea
                rows={3}
                value={featuresText}
                onChange={(e) => setFeaturesText(e.target.value)}
                placeholder="Feature 1, Feature 2, Feature 3..."
                className="w-full bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 resize-none"
              />
            </div>

            {docType === 'sow' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Timeline (Weeks)</label>
                  <input
                    type="number"
                    min={1}
                    max={52}
                    value={timelineWeeks}
                    onChange={(e) => setTimelineWeeks(parseInt(e.target.value) || 6)}
                    className="w-full bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Commercial Quote</label>
                  <input
                    type="text"
                    value={budgetEstimate}
                    onChange={(e) => setBudgetEstimate(e.target.value)}
                    placeholder="$18,500 USD"
                    className="w-full bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            )}

            {/* Action Button */}
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-semibold text-xs sm:text-sm shadow-xl shadow-blue-500/25 flex items-center justify-center gap-2 transition-all transform active:scale-98 disabled:opacity-50 cursor-pointer"
            >
              <Sparkles className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
              {isGenerating ? 'Compiling Enterprise Specification...' : `Generate ${docType.toUpperCase()} Document`}
            </button>
          </div>

          {/* Right Preview Column */}
          <div className="lg:col-span-7 flex flex-col h-full bg-slate-950 min-h-0">
            {/* Toolbar */}
            <div className="px-5 py-3 border-b border-white/10 flex items-center justify-between bg-slate-900/60 shrink-0">
              <span className="text-xs font-semibold text-slate-400">
                {generatedMarkdown ? `Live Markdown Document (${generatedMarkdown.length} chars)` : 'Document Preview'}
              </span>

              {generatedMarkdown && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopy}
                    className="px-2.5 py-1 rounded bg-white/5 hover:bg-white/10 text-xs text-slate-300 hover:text-white flex items-center gap-1 transition-all cursor-pointer"
                    title="Copy Markdown"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied!' : 'Copy'}</span>
                  </button>

                  <button
                    onClick={handleDownload}
                    className="px-2.5 py-1 rounded bg-white/5 hover:bg-white/10 text-xs text-slate-300 hover:text-white flex items-center gap-1 transition-all cursor-pointer"
                    title="Download .md file"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>

                  <button
                    onClick={handlePrint}
                    className="px-2.5 py-1 rounded bg-white/5 hover:bg-white/10 text-xs text-slate-300 hover:text-white flex items-center gap-1 transition-all cursor-pointer"
                    title="Print / Save as PDF"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print / PDF</span>
                  </button>

                  <button
                    onClick={handleSaveToDatabase}
                    className="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-xs font-medium text-white flex items-center gap-1 shadow-sm transition-all cursor-pointer"
                    title="Save to Offlo Database"
                  >
                    <Paperclip className="w-3.5 h-3.5" />
                    <span>{savedSuccess ? 'Saved to DB!' : 'Save & Attach'}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Document Content View */}
            <div className="flex-1 p-6 overflow-y-auto">
              {generatedMarkdown ? (
                <div className="prose prose-invert max-w-none text-slate-200 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap font-mono bg-slate-900/50 p-6 rounded-xl border border-white/5 shadow-inner">
                  {generatedMarkdown}
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-8 text-slate-500">
                  <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 mb-4">
                    <FileText className="w-8 h-8 opacity-60" />
                  </div>
                  <h3 className="text-base font-semibold text-slate-300 mb-1">
                    No Document Generated Yet
                  </h3>
                  <p className="text-xs text-slate-400 max-w-md">
                    Select a document template on the left, customize your client scope, and click "Generate" to compile an IEEE 830 compliant specification.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
