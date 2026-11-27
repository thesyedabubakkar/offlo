import React, { useState } from 'react';
import {
  Mail,
  Send,
  Sparkles,
  CheckCircle2,
  X,
  AlertCircle,
  Eye,
  Edit3,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';

interface ColdPitchModalProps {
  isOpen: boolean;
  onClose: () => void;
  pitchData: {
    toEmail: string;
    toName: string;
    subject: string;
    bodyHtml: string;
  };
  onSentSuccess?: () => void;
}

export const ColdPitchModal: React.FC<ColdPitchModalProps> = ({
  isOpen,
  onClose,
  pitchData,
  onSentSuccess,
}) => {
  const [toEmail, setToEmail] = useState(pitchData.toEmail || 'thesyedabubakkar@gmail.com');
  const [toName, setToName] = useState(pitchData.toName || 'Executive Lead');
  const [subject, setSubject] = useState(pitchData.subject || 'Interactive Concept');
  const [htmlBody, setHtmlBody] = useState(pitchData.bodyHtml || '');

  const [activeTab, setActiveTab] = useState<'preview' | 'edit'>('preview');
  const [isSending, setIsSending] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  if (!isOpen) return null;

  const handleSend = async () => {
    if (!toEmail.trim() || !htmlBody.trim()) {
      setStatusMessage({ type: 'error', text: 'Recipient email and message body cannot be empty.' });
      return;
    }

    setIsSending(true);
    setStatusMessage(null);

    try {
      const res = await fetch('./api/mail.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: toEmail,
          toName,
          subject,
          html: htmlBody,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setStatusMessage({
          type: 'success',
          text: `Pitch successfully delivered via SMTP to ${toEmail}!`,
        });
        if (onSentSuccess) onSentSuccess();
        setTimeout(() => {
          onClose();
        }, 2500);
      } else {
        setStatusMessage({
          type: 'error',
          text: data.error || 'SMTP delivery failed. Check mailer server settings.',
        });
      }
    } catch (err: any) {
      setStatusMessage({
        type: 'error',
        text: err?.message || 'Network error connecting to SMTP mailer.',
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-[#1e293b] border border-white/15 rounded-2xl w-full max-w-3xl h-[86vh] flex flex-col shadow-2xl overflow-hidden text-slate-200">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-slate-900/80 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white tracking-tight">
                  Automated Cold Pitch Dispatcher
                </h3>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30">
                  SMTP Port 465 (SSL)
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Deliver tailored value propositions directly to decision makers with your interactive demo link
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4">
          
          {/* Status Message */}
          {statusMessage && (
            <div
              className={`p-3.5 rounded-xl border flex items-center gap-2.5 text-xs font-medium animate-fadeIn ${
                statusMessage.type === 'success'
                  ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                  : 'bg-rose-500/10 text-rose-300 border-rose-500/30'
              }`}
            >
              {statusMessage.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              )}
              <span>{statusMessage.text}</span>
            </div>
          )}

          {/* Form Header Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">To Email</label>
              <input
                type="email"
                value={toEmail}
                onChange={(e) => setToEmail(e.target.value)}
                placeholder="executive@company.com"
                className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Recipient Name</label>
              <input
                type="text"
                value={toName}
                onChange={(e) => setToName(e.target.value)}
                placeholder="Decision Maker Name"
                className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Subject Line</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Interactive concept..."
              className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Tab controls */}
          <div className="flex items-center justify-between pt-2 border-t border-white/10">
            <span className="text-xs font-semibold text-slate-400">Message Content</span>
            <div className="flex items-center bg-slate-950 rounded-lg p-1 border border-white/10 text-xs">
              <button
                onClick={() => setActiveTab('preview')}
                className={`px-2.5 py-1 rounded flex items-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'preview' ? 'bg-white/15 text-white font-medium' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Rendered View</span>
              </button>
              <button
                onClick={() => setActiveTab('edit')}
                className={`px-2.5 py-1 rounded flex items-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'edit' ? 'bg-white/15 text-white font-medium' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>HTML Code</span>
              </button>
            </div>
          </div>

          {/* Body Preview or Edit */}
          {activeTab === 'preview' ? (
            <div className="p-5 rounded-xl bg-white text-slate-900 min-h-[240px] max-h-[300px] overflow-y-auto shadow-inner border border-slate-300 text-xs sm:text-sm">
              <div dangerouslySetInnerHTML={{ __html: htmlBody }} />
            </div>
          ) : (
            <textarea
              rows={8}
              value={htmlBody}
              onChange={(e) => setHtmlBody(e.target.value)}
              className="w-full bg-slate-950 border border-white/10 rounded-xl p-3 text-xs text-slate-200 font-mono focus:outline-none focus:border-blue-500 resize-none leading-relaxed"
            />
          )}

          {/* Security & Authentication Footer Note */}
          <div className="flex items-center gap-2 text-[11px] text-slate-400 bg-slate-900/50 p-2.5 rounded-lg border border-white/5">
            <ShieldCheck className="w-4 h-4 text-blue-400 shrink-0" />
            <span>
              Sent securely via authenticated SMTP (<code>team@offlo.techorbitpvt.com</code>) with automatic TLS handshake.
            </span>
          </div>
        </div>

        {/* Footer CTAs */}
        <div className="px-6 py-4 border-t border-white/10 bg-slate-900/80 flex items-center justify-between shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <button
            onClick={handleSend}
            disabled={isSending}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs sm:text-sm font-semibold shadow-lg shadow-blue-500/25 flex items-center gap-2 transition-all transform active:scale-98 disabled:opacity-50 cursor-pointer"
          >
            <Send className={`w-4 h-4 ${isSending ? 'animate-spin' : ''}`} />
            <span>{isSending ? 'Transmitting via SMTP...' : 'Dispatch Live Pitch'}</span>
          </button>
        </div>

      </div>
    </div>
  );
};
