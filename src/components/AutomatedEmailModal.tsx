import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Mail,
  Zap,
  CheckCircle2,
  Clock,
  Send,
  Sliders,
  Sparkles,
  ExternalLink,
  ChevronRight,
  Eye,
  Inbox,
  Shield,
  Check,
  ArrowLeft
} from 'lucide-react';
import { EmailNotification, AutomationSettings, Member } from '../types';
import { apiService } from '../services/apiService';
import { useModalBackNavigation } from '../hooks/useModalBackNavigation';

interface AutomatedEmailModalProps {
  notifications: EmailNotification[];
  settings: AutomationSettings;
  onUpdateSettings: (settings: AutomationSettings) => void;
  onClose: () => void;
  onTriggerTestEmail: () => void;
  onMarkAllRead: () => void;
  currentUser: Member;
}

export const AutomatedEmailModal: React.FC<AutomatedEmailModalProps> = ({
  notifications,
  settings,
  onUpdateSettings,
  onClose,
  onTriggerTestEmail,
  onMarkAllRead,
  currentUser,
}) => {
  const [activeTab, setActiveTab] = useState<'inbox' | 'settings'>('inbox');
  const [selectedEmail, setSelectedEmail] = useState<EmailNotification | null>(
    notifications[0] || null
  );
  const [isTestingSmtp, setIsTestingSmtp] = useState(false);
  const [smtpStatus, setSmtpStatus] = useState<{
    success: boolean;
    message: string;
    smtpId?: string;
  } | null>(null);

  const handleTestRealSmtp = async () => {
    setIsTestingSmtp(true);
    setSmtpStatus(null);
    const target = settings.defaultEmail || currentUser.email || 'thesyedabubakkar@gmail.com';
    const res = await apiService.testSmtp(target);
    setIsTestingSmtp(false);
    if (res.success) {
      setSmtpStatus({
        success: true,
        message: `Real email delivered to ${target}!`,
        smtpId: res.smtpId,
      });
      onTriggerTestEmail();
    } else {
      setSmtpStatus({
        success: false,
        message: res.error || 'SMTP delivery failed.',
      });
    }
  };

  useModalBackNavigation(true, onClose);

  // Swipe-down to dismiss on mobile devices
  const [touchStartY, setTouchStartY] = useState<number | null>(null);
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartY(e.touches[0].clientY);
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartY !== null) {
      const diffY = e.changedTouches[0].clientY - touchStartY;
      if (diffY > 75) {
        onClose();
      }
    }
    setTouchStartY(null);
  };

  const modalContent = (
    <div
      className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 md:p-6 overscroll-contain animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        onTouchEnd={(e) => e.stopPropagation()}
        className="bg-[#FAF8F5] border border-stone-200/90 rounded-t-3xl sm:rounded-2xl w-full max-w-4xl shadow-2xl text-stone-800 overflow-hidden flex flex-col max-h-[94vh] sm:max-h-[88vh] h-full overscroll-contain animate-in slide-in-from-bottom-8 sm:zoom-in-95 pb-safe"
      >
        {/* Mobile Swipe Grab Handle */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="sm:hidden w-full pt-3 pb-1 flex justify-center cursor-grab active:cursor-grabbing bg-[#F5F1EB]"
        >
          <div className="w-12 h-1.5 bg-stone-300 rounded-full" />
        </div>

        {/* Modal Header */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="p-3 sm:p-5 border-b border-stone-200/80 flex items-center justify-between bg-[#F5F1EB]"
        >
          <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
            {/* Dedicated In-App Back Button */}
            <button
              onClick={onClose}
              className="flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-stone-700 bg-white hover:bg-stone-100 active:scale-95 rounded-lg transition-all cursor-pointer border border-stone-200 shadow-xs shrink-0"
              title="Back (Esc / Swipe down)"
            >
              <ArrowLeft className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Back</span>
            </button>

            <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 border border-blue-200 flex items-center justify-center shadow-xs shrink-0">
              <Zap className="w-4 h-4" />
            </div>
            <div className="truncate">
              <h2 className="text-base font-bold text-stone-900 flex items-center gap-2 truncate">
                <span>Automated Email Notifications</span>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-semibold px-2 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1 shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Active & Delivering</span>
                </span>
              </h2>
              <p className="text-xs text-stone-500 truncate">
                Live transactional notification engine & dispatch outbox for Offlo tasks
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={onTriggerTestEmail}
              className="bg-[#0052cc] hover:bg-[#0747a6] text-white text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Dispatch Test Email</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-200/50 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center justify-between px-5 bg-[#F5F1EB] border-b border-stone-200">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setActiveTab('inbox')}
              className={`py-3 text-xs font-bold border-b-2 flex items-center gap-1.5 cursor-pointer transition-colors ${
                activeTab === 'inbox'
                  ? 'border-stone-900 text-stone-900'
                  : 'border-transparent text-stone-500 hover:text-stone-800'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Dispatched Emails Outbox ({notifications.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`py-3 text-xs font-bold border-b-2 flex items-center gap-1.5 cursor-pointer transition-colors ${
                activeTab === 'settings'
                  ? 'border-stone-900 text-stone-900'
                  : 'border-transparent text-stone-500 hover:text-stone-800'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Automation Triggers & Rules</span>
            </button>
          </div>

          {activeTab === 'inbox' && notifications.length > 0 && (
            <button
              onClick={onMarkAllRead}
              className="text-xs text-stone-500 hover:text-stone-900 font-medium cursor-pointer"
            >
              Mark all read
            </button>
          )}
        </div>

        {/* Modal Content */}
        <div className="flex-1 overflow-hidden flex flex-col bg-[#FAF8F5]">
          {activeTab === 'inbox' ? (
            <div className="flex-1 grid grid-cols-1 md:grid-cols-5 h-full overflow-hidden">
              {/* Left Emails List (2 cols) */}
              <div className="md:col-span-2 border-r border-stone-200 overflow-y-auto custom-card-scroll p-3 space-y-2 bg-[#FAF8F5]">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-stone-400 text-xs">
                    <Inbox className="w-8 h-8 mx-auto mb-2 opacity-40 text-stone-400" />
                    <p className="font-medium text-stone-600">No automated emails sent yet.</p>
                    <p className="text-[11px] text-stone-400 mt-1">
                      Assign a member or set due dates to trigger automated notifications.
                    </p>
                  </div>
                ) : (
                  notifications.map((notif) => {
                    const isSelected = selectedEmail?.id === notif.id;
                    return (
                      <div
                        key={notif.id}
                        onClick={() => setSelectedEmail(notif)}
                        className={`p-3 rounded-xl cursor-pointer transition-all border ${
                          isSelected
                            ? 'bg-amber-50/80 border-amber-600 shadow-sm'
                            : 'bg-white border-stone-200 hover:border-stone-400'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider">
                            {notif.triggerType.replace('_', ' ')}
                          </span>
                          <span className="text-[10px] text-stone-400">
                            {new Date(notif.sentAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-stone-900 line-clamp-1 mb-1">
                          {notif.subject}
                        </p>
                        <p className="text-[11px] text-stone-600 line-clamp-2 leading-relaxed">
                          {notif.previewSnippet}
                        </p>
                        <div className="mt-2 text-[10px] text-stone-500 flex items-center justify-between">
                          <span>To: {notif.toEmail}</span>
                          {!notif.read && (
                            <span className="w-2 h-2 rounded-full bg-amber-600 inline-block" />
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Right Email Preview (3 cols) */}
              <div className="md:col-span-3 p-5 overflow-y-auto custom-card-scroll bg-[#F5F1EB]">
                {selectedEmail ? (
                  <div>
                    {/* Header info */}
                    <div className="bg-white p-4 rounded-xl border border-stone-200 mb-4 space-y-1.5 shadow-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-stone-500">Subject:</span>
                        <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          Automated Delivery Confirmed
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-stone-900">{selectedEmail.subject}</h3>
                      <div className="text-xs text-stone-600 pt-1.5 border-t border-stone-100 flex flex-wrap gap-x-4 gap-y-1">
                        <div>
                          <strong>Recipient:</strong> {selectedEmail.toName} ({selectedEmail.toEmail})
                        </div>
                        <div>
                          <strong>Dispatched:</strong> {new Date(selectedEmail.sentAt).toLocaleString()}
                        </div>
                      </div>
                    </div>

                    {/* Email HTML Render Frame */}
                    <div className="border border-stone-200 rounded-xl overflow-hidden shadow-sm bg-white">
                      <div
                        className="text-stone-900"
                        dangerouslySetInnerHTML={{ __html: selectedEmail.htmlContent }}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex items-center justify-center text-stone-400 text-xs">
                    Select an email on the left to preview the delivered notification.
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Settings & Triggers Configuration */
            <div className="p-6 max-w-2xl mx-auto w-full overflow-y-auto custom-card-scroll space-y-6">
              <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-sm flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-stone-900">Enable Automated Email Dispatch</h3>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Automatically trigger transactional HTML emails upon task events
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.enabled}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, enabled: e.target.checked })
                  }
                  className="w-5 h-5 rounded text-amber-700 focus:ring-0 cursor-pointer accent-stone-900"
                />
              </div>

              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                  Notification Trigger Events
                </h4>

                {/* Trigger 1: Member Assignment */}
                <label className="flex items-center justify-between p-3.5 bg-white rounded-xl border border-stone-200 hover:border-stone-400 shadow-sm cursor-pointer transition-colors">
                  <div>
                    <p className="text-xs font-semibold text-stone-900">Card Assigned to Member</p>
                    <p className="text-[11px] text-stone-500">
                      Dispatches email to member when assigned to a task
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.notifyOnAssign}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, notifyOnAssign: e.target.checked })
                    }
                    className="w-4 h-4 rounded text-stone-900 focus:ring-0 cursor-pointer accent-stone-900"
                  />
                </label>

                {/* Trigger 2: Move Card */}
                <label className="flex items-center justify-between p-3.5 bg-white rounded-xl border border-stone-200 hover:border-stone-400 shadow-sm cursor-pointer transition-colors">
                  <div>
                    <p className="text-xs font-semibold text-stone-900">Card Moved to New List</p>
                    <p className="text-[11px] text-stone-500">
                      Alerts collaborators when tasks advance through workflows
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.notifyOnMove}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, notifyOnMove: e.target.checked })
                    }
                    className="w-4 h-4 rounded text-stone-900 focus:ring-0 cursor-pointer accent-stone-900"
                  />
                </label>

                {/* Trigger 3: Due Dates */}
                <label className="flex items-center justify-between p-3.5 bg-white rounded-xl border border-stone-200 hover:border-stone-400 shadow-sm cursor-pointer transition-colors">
                  <div>
                    <p className="text-xs font-semibold text-stone-900">Due Date Scheduled / Deadline Reminder</p>
                    <p className="text-[11px] text-stone-500">
                      Notifies assignees about upcoming deadlines
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.notifyOnDueDate}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, notifyOnDueDate: e.target.checked })
                    }
                    className="w-4 h-4 rounded text-stone-900 focus:ring-0 cursor-pointer accent-stone-900"
                  />
                </label>

                {/* Trigger 4: Comments */}
                <label className="flex items-center justify-between p-3.5 bg-white rounded-xl border border-stone-200 hover:border-stone-400 shadow-sm cursor-pointer transition-colors">
                  <div>
                    <p className="text-xs font-semibold text-stone-900">New Comments & Activity</p>
                    <p className="text-[11px] text-stone-500">
                      Emails discussion updates to all card participants
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.notifyOnComment}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, notifyOnComment: e.target.checked })
                    }
                    className="w-4 h-4 rounded text-stone-900 focus:ring-0 cursor-pointer accent-stone-900"
                  />
                </label>

                {/* Trigger 5: Milestone Complete */}
                <label className="flex items-center justify-between p-3.5 bg-white rounded-xl border border-stone-200 hover:border-stone-400 shadow-sm cursor-pointer transition-colors">
                  <div>
                    <p className="text-xs font-semibold text-stone-900">Checklist & Goal Completion</p>
                    <p className="text-[11px] text-stone-500">
                      Sends celebration notification when task is finished
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.notifyOnComplete}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, notifyOnComplete: e.target.checked })
                    }
                    className="w-4 h-4 rounded text-stone-900 focus:ring-0 cursor-pointer accent-stone-900"
                  />
                </label>
              </div>

              {/* Butler Smart Workflow Automations */}
              <div className="space-y-3 pt-3 border-t border-stone-200">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center">
                    <Zap className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-amber-900">
                      Butler Smart Workflow Rules
                    </h4>
                    <p className="text-[11px] text-stone-500">
                      Automatic task progression and milestone enforcement
                    </p>
                  </div>
                </div>

                {/* Rule 1: Move to Done */}
                <label className="flex items-center justify-between p-3.5 bg-white rounded-xl border border-stone-200 hover:border-stone-400 shadow-sm cursor-pointer transition-colors">
                  <div>
                    <p className="text-xs font-semibold text-stone-900">Auto-complete card when moved to "Done" list</p>
                    <p className="text-[11px] text-stone-500">
                      Automatically marks card status complete when dragged into any Done or Completed list
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.autoCompleteOnMoveToDone ?? true}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, autoCompleteOnMoveToDone: e.target.checked })
                    }
                    className="w-4 h-4 rounded text-amber-700 focus:ring-0 cursor-pointer accent-amber-700"
                  />
                </label>

                {/* Rule 2: Checklist Completion */}
                <label className="flex items-center justify-between p-3.5 bg-white rounded-xl border border-stone-200 hover:border-stone-400 shadow-sm cursor-pointer transition-colors">
                  <div>
                    <p className="text-xs font-semibold text-stone-900">Auto-complete card when all checklist tasks are finished</p>
                    <p className="text-[11px] text-stone-500">
                      Automatically ticks card milestone complete when the last checklist item is marked done
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.autoCompleteOnChecklistDone ?? true}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, autoCompleteOnChecklistDone: e.target.checked })
                    }
                    className="w-4 h-4 rounded text-amber-700 focus:ring-0 cursor-pointer accent-amber-700"
                  />
                </label>
              </div>

              {/* Email Delivery Status */}
              <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-sm space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
                      <Shield className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-stone-900 flex items-center gap-2">
                        <span>Email Delivery Engine</span>
                        <span className="text-[10px] bg-emerald-50 text-emerald-800 font-semibold px-2 py-0.5 rounded border border-emerald-200">
                          Active & Delivering
                        </span>
                      </h4>
                      <p className="text-[11px] text-stone-500">
                        Delivers live transactional notifications to {settings.defaultEmail} and card collaborators
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleTestRealSmtp}
                    disabled={isTestingSmtp}
                    className="bg-stone-900 hover:bg-stone-800 disabled:opacity-60 text-white text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5 shadow transition cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{isTestingSmtp ? 'Transmitting...' : 'Send Test Notification'}</span>
                  </button>
                </div>

                {smtpStatus && (
                  <div className={`p-3 rounded-lg text-xs flex items-center gap-2 ${
                    smtpStatus.success
                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                      : 'bg-rose-50 border border-rose-200 text-rose-800'
                  }`}>
                    {smtpStatus.success ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                    ) : (
                      <X className="w-4 h-4 shrink-0 text-rose-600" />
                    )}
                    <span>{smtpStatus.message}</span>
                  </div>
                )}
              </div>

              {/* Default notification recipient */}
              <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-sm space-y-2">
                <label className="text-xs font-bold text-stone-900">Target Notification Inbox</label>
                <input
                  type="email"
                  value={settings.defaultEmail}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, defaultEmail: e.target.value })
                  }
                  className="w-full bg-[#FAF8F5] text-xs text-stone-900 p-2.5 rounded-lg border border-stone-300 outline-none focus:border-stone-600"
                />
                <p className="text-[11px] text-stone-500">
                  All live card updates (movements, assignments, completions, due dates, comments) will be delivered to this inbox (<strong>{settings.defaultEmail}</strong>).
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
};
