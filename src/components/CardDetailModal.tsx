import React, { useState, useEffect } from 'react';
import {
  X,
  CreditCard,
  AlignLeft,
  CheckSquare,
  Clock,
  Tag,
  UserPlus,
  MessageSquare,
  Trash2,
  Calendar,
  Send,
  Sparkles,
  Check,
  Plus,
  Palette,
  ChevronDown,
  Edit2,
  Code2,
  Terminal,
  Maximize2,
  ExternalLink,
  Copy,
  FileText,
  Globe,
  ArrowLeft,
  Bell,
  BellRing,
  Volume2
} from 'lucide-react';
import { Card, Label, Member, List } from '../types';
import { DedicatedEngineeringBoard } from './DedicatedEngineeringBoard';
import { playAlarmChime } from '../utils/deadlineAlarmService';
import CardAttachments from './CardAttachments';
import { useModalBackNavigation } from '../hooks/useModalBackNavigation';
import { triggerSafeConfetti } from '../utils/safeConfetti';


interface CardDetailModalProps {
  card: Card;
  list?: List;
  allLists?: List[];
  labels: Label[];
  members: Member[];
  currentUser: Member;
  workspaceId?: string;
  initialTab?: 'overview' | 'engineering';
  onClose: () => void;
  onMoveCardToList?: (targetListId: string) => void;
  onOpenFullScreenEngineering?: (card: Card) => void;
  onUpdateCard: (updatedCard: Card) => void;
  onDeleteCard: (cardId: string) => void;
  onOpenLabelsModal: () => void;
  onSendAutomatedEmail: (
    triggerType: 'card_assigned' | 'due_date_set' | 'comment_added' | 'card_completed',
    recipientMember: Member,
    cardTitle: string,
    details?: string
  ) => void;
  onOpenDocGenerator?: (cardId: string) => void;
  onOpenDemoStudio?: (cardId: string) => void;
}

export const CardDetailModal: React.FC<CardDetailModalProps> = ({
  card,
  list,
  allLists,
  labels,
  members,
  currentUser,
  initialTab,
  onClose,
  onMoveCardToList,
  onOpenFullScreenEngineering,
  onUpdateCard,
  onDeleteCard,
  onOpenLabelsModal,
  onSendAutomatedEmail,
  onOpenDocGenerator,
  onOpenDemoStudio,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'engineering'>(initialTab || 'overview');
  useModalBackNavigation(true, onClose);

  // Mobile Touch Swipe-Down to dismiss
  const [touchStartY, setTouchStartY] = useState<number | null>(null);
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartY(e.touches[0].clientY);
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartY === null) return;
    const diffY = e.changedTouches[0].clientY - touchStartY;
    if (diffY > 80) {
      onClose();
    }
    setTouchStartY(null);
  };
  const [title, setTitle] = useState(card.title);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [description, setDescription] = useState(card.description || '');
  const [isEditingDesc, setIsEditingDesc] = useState(false);

  // New checklist state
  const [isAddingChecklist, setIsAddingChecklist] = useState(false);
  const [newChecklistTitle, setNewChecklistTitle] = useState('');
  const [newChecklistItemTexts, setNewChecklistItemTexts] = useState<Record<string, string>>({});

  // Comment state
  const [newCommentText, setNewCommentText] = useState('');
  const [showMembersDropdown, setShowMembersDropdown] = useState(false);
  const [showLabelsDropdown, setShowLabelsDropdown] = useState(false);
  const [showDatesPicker, setShowDatesPicker] = useState(false);
  const [selectedDueDate, setSelectedDueDate] = useState(card.dueDate || '');
  const [selectedDueTime, setSelectedDueTime] = useState(card.dueTime || '');
  const [selectedAlarmReminder, setSelectedAlarmReminder] = useState<Card['alarmReminder']>(card.alarmReminder || 'at_due_time');
  const [storyPoints, setStoryPoints] = useState(
    card.customFields?.storyPoints !== undefined ? String(card.customFields.storyPoints) : ''
  );
  const [copiedCard, setCopiedCard] = useState(false);

  const handleCopyCard = () => {
    let text = `${card.title}\n`;
    if (card.description) {
      text += `\nDescription:\n${card.description}\n`;
    }
    if (card.checklists && card.checklists.length > 0) {
      text += `\nChecklists:\n`;
      card.checklists.forEach((cl) => {
        if (cl.title) text += `${cl.title}:\n`;
        cl.items.forEach((item) => {
          text += `[${item.completed ? 'x' : ' '}] ${item.text}\n`;
        });
      });
    }
    navigator.clipboard.writeText(text.trim());
    setCopiedCard(true);
    setTimeout(() => setCopiedCard(false), 2000);
  };

  // Keep state in sync if card changes
  useEffect(() => {
    setTitle(card.title);
    setDescription(card.description || '');
    setSelectedDueDate(card.dueDate || '');
    setSelectedDueTime(card.dueTime || '');
    setSelectedAlarmReminder(card.alarmReminder || 'at_due_time');
    setStoryPoints(card.customFields?.storyPoints !== undefined ? String(card.customFields.storyPoints) : '');
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [card.id, card.dueDate, card.dueTime, card.alarmReminder, initialTab]);

  // Calculate checklist progress
  const totalItems = card.checklists.reduce((sum, cl) => sum + cl.items.length, 0);
  const completedItems = card.checklists.reduce(
    (sum, cl) => sum + cl.items.filter((i) => i.completed).length,
    0
  );
  const progressPercent = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  // Save title
  const handleTitleBlur = () => {
    if (title.trim() && title !== card.title) {
      onUpdateCard({ ...card, title: title.trim(), updatedAt: new Date().toISOString() });
    }
    setIsEditingTitle(false);
  };

  // Save description
  const handleSaveDescription = () => {
    onUpdateCard({ ...card, description, updatedAt: new Date().toISOString() });
    setIsEditingDesc(false);
  };

  // Toggle member assignment
  const handleToggleMember = (memberId: string) => {
    const isAssigned = card.memberIds.includes(memberId);
    let newMemberIds: string[];
    if (isAssigned) {
      newMemberIds = card.memberIds.filter((id) => id !== memberId);
    } else {
      newMemberIds = [...card.memberIds, memberId];
      // Trigger automated email notification for assignment
      const assignedMember = members.find((m) => m.id === memberId);
      if (assignedMember) {
        onSendAutomatedEmail('card_assigned', assignedMember, card.title);
      }
    }
    onUpdateCard({ ...card, memberIds: newMemberIds, updatedAt: new Date().toISOString() });
  };

  // Toggle label
  const handleToggleLabel = (labelId: string) => {
    const isAttached = card.labelIds.includes(labelId);
    const newLabelIds = isAttached
      ? card.labelIds.filter((id) => id !== labelId)
      : [...card.labelIds, labelId];
    onUpdateCard({ ...card, labelIds: newLabelIds, updatedAt: new Date().toISOString() });
  };

  // Due date toggle complete
  const handleToggleDueComplete = () => {
    const nextStatus = !card.dueComplete;
    onUpdateCard({
      ...card,
      dueComplete: nextStatus,
      updatedAt: new Date().toISOString(),
    });

    if (nextStatus) {
      triggerSafeConfetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
      // Send completion email notification to assignees or board default
      const membersToNotify = card.memberIds
        .map((mId) => members.find((mem) => mem.id === mId))
        .filter(Boolean) as Member[];
      if (membersToNotify.length > 0) {
        membersToNotify.forEach((m) => {
          onSendAutomatedEmail('card_completed', m, card.title);
        });
      } else {
        onSendAutomatedEmail('card_completed', currentUser, card.title);
      }
    }
  };

  // Quick date helper
  const getPresetDate = (type: 'today' | 'tomorrow' | 'friday' | 'next_week' | 'end_month') => {
    const d = new Date();
    if (type === 'today') {
      return d.toISOString().split('T')[0];
    } else if (type === 'tomorrow') {
      d.setDate(d.getDate() + 1);
      return d.toISOString().split('T')[0];
    } else if (type === 'friday') {
      const day = d.getDay();
      const diff = (5 + 7 - day) % 7 || 7;
      d.setDate(d.getDate() + diff);
      return d.toISOString().split('T')[0];
    } else if (type === 'next_week') {
      d.setDate(d.getDate() + 7);
      return d.toISOString().split('T')[0];
    } else if (type === 'end_month') {
      const end = new Date(d.getFullYear(), d.getMonth() + 1, 0);
      return end.toISOString().split('T')[0];
    }
    return '';
  };

  // Save due date & alarm settings
  const handleSaveDueDate = (dateToSave?: string) => {
    const finalDate = dateToSave !== undefined ? dateToSave : selectedDueDate;
    onUpdateCard({
      ...card,
      dueDate: finalDate || undefined,
      dueTime: finalDate ? (selectedDueTime || undefined) : undefined,
      alarmReminder: finalDate ? selectedAlarmReminder : 'none',
      updatedAt: new Date().toISOString(),
    });
    setShowDatesPicker(false);

    if (finalDate) {
      const timeStr = selectedDueTime ? ` at ${selectedDueTime}` : '';
      const membersToNotify = card.memberIds
        .map((mId) => members.find((mem) => mem.id === mId))
        .filter(Boolean) as Member[];
      if (membersToNotify.length > 0) {
        membersToNotify.forEach((m) => {
          onSendAutomatedEmail('due_date_set', m, card.title, `Due on ${finalDate}${timeStr}`);
        });
      }
    }
  };

  // Remove due date
  const handleRemoveDueDate = () => {
    setSelectedDueDate('');
    setSelectedDueTime('');
    setSelectedAlarmReminder('none');
    onUpdateCard({
      ...card,
      dueDate: undefined,
      dueTime: undefined,
      alarmReminder: 'none',
      dueComplete: false,
      updatedAt: new Date().toISOString(),
    });
    setShowDatesPicker(false);
  };

  // Add checklist
  const handleCreateChecklist = () => {
    if (!newChecklistTitle.trim()) return;
    const newChecklist = {
      id: `chk-${Date.now()}`,
      title: newChecklistTitle.trim(),
      items: [],
    };
    onUpdateCard({
      ...card,
      checklists: [...card.checklists, newChecklist],
      updatedAt: new Date().toISOString(),
    });
    setNewChecklistTitle('');
    setIsAddingChecklist(false);
  };

  // Add item to checklist
  const handleAddChecklistItem = (checklistId: string) => {
    const text = newChecklistItemTexts[checklistId];
    if (!text || !text.trim()) return;

    const updatedChecklists = card.checklists.map((cl) => {
      if (cl.id === checklistId) {
        return {
          ...cl,
          items: [
            ...cl.items,
            { id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`, text: text.trim(), completed: false },
          ],
        };
      }
      return cl;
    });

    onUpdateCard({ ...card, checklists: updatedChecklists, updatedAt: new Date().toISOString() });
    setNewChecklistItemTexts({ ...newChecklistItemTexts, [checklistId]: '' });
  };

  // Toggle checklist item
  const handleToggleChecklistItem = (checklistId: string, itemId: string) => {
    const updatedChecklists = card.checklists.map((cl) => {
      if (cl.id === checklistId) {
        return {
          ...cl,
          items: cl.items.map((it) => (it.id === itemId ? { ...it, completed: !it.completed } : it)),
        };
      }
      return cl;
    });

    // Check if newly 100% complete
    const newTotal = updatedChecklists.reduce((sum, cl) => sum + cl.items.length, 0);
    const newCompleted = updatedChecklists.reduce(
      (sum, cl) => sum + cl.items.filter((i) => i.completed).length,
      0
    );

    if (newTotal > 0 && newCompleted === newTotal) {
      triggerSafeConfetti({ particleCount: 70, spread: 75, origin: { y: 0.6 } });
    }

    onUpdateCard({ ...card, checklists: updatedChecklists, updatedAt: new Date().toISOString() });
  };

  // Add comment
  const handleAddComment = () => {
    if (!newCommentText.trim()) return;
    const comment = {
      id: `com-${Date.now()}`,
      memberId: currentUser.id,
      memberName: currentUser.name,
      memberInitials: currentUser.initials,
      memberColor: currentUser.color,
      text: newCommentText.trim(),
      createdAt: new Date().toISOString(),
    };

    onUpdateCard({
      ...card,
      comments: [comment, ...card.comments],
      updatedAt: new Date().toISOString(),
    });

    // Trigger automated email notification to other assignees, or currentUser / defaultEmail
    const otherMembers = card.memberIds
      .filter((mId) => mId !== currentUser.id)
      .map((mId) => members.find((mem) => mem.id === mId))
      .filter(Boolean) as Member[];

    if (otherMembers.length > 0) {
      otherMembers.forEach((m) => {
        onSendAutomatedEmail('comment_added', m, card.title, newCommentText.trim());
      });
    } else {
      onSendAutomatedEmail('comment_added', currentUser, card.title, newCommentText.trim());
    }

    setNewCommentText('');
  };

  const cardLabels = card.labelIds
    .map((id) => labels.find((l) => l.id === id))
    .filter(Boolean) as Label[];

  const cardMembers = card.memberIds
    .map((id) => members.find((m) => m.id === id))
    .filter(Boolean) as Member[];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 md:p-6 overflow-y-auto overscroll-contain animate-in fade-in duration-150"
      onClick={onClose}
      onWheel={(e) => e.stopPropagation()}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`bg-[#FAF8F5] border border-stone-200/90 rounded-t-3xl sm:rounded-2xl w-full ${
          activeTab === 'engineering' ? 'max-w-5xl lg:max-w-6xl' : 'max-w-3xl'
        } shadow-2xl text-stone-800 overflow-hidden max-h-[94vh] sm:max-h-[92vh] flex flex-col transition-all duration-200 overscroll-contain animate-in slide-in-from-bottom-8 sm:zoom-in-95`}
      >
        {/* Mobile Swipe Grab Handle */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="sm:hidden w-full pt-3 pb-1 flex justify-center cursor-grab active:cursor-grabbing bg-[#F5F1EB]"
        >
          <div className="w-12 h-1.5 bg-stone-300 rounded-full" />
        </div>

        {/* Cover Strip if active */}
        {(card.coverColor || card.coverImage) && (
          <div
            className="h-20 w-full relative bg-cover bg-center transition-all shadow-inner"
            style={{
              background: card.coverImage
                ? `url(${card.coverImage}) center/cover no-repeat`
                : card.coverColor,
            }}
          >
            <button
              onClick={() =>
                onUpdateCard({ ...card, coverColor: undefined, coverImage: undefined })
              }
              className="absolute top-2 right-2 bg-black/60 hover:bg-black/80 text-white p-1 rounded-full text-xs cursor-pointer shadow"
              title="Remove cover"
            >
              ✕
            </button>
          </div>
        )}

        {/* Modal Header */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="p-3 sm:p-5 pb-2 sm:pb-3 flex items-start justify-between gap-3 sm:gap-4 border-b border-stone-200/80 bg-[#F5F1EB]"
        >
          <div className="flex items-start gap-2 sm:gap-3 flex-1 min-w-0">
            {/* Dedicated In-App Back Button */}
            <button
              onClick={onClose}
              className="flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-stone-700 bg-white hover:bg-stone-100 active:scale-95 rounded-lg transition-all cursor-pointer border border-stone-200 shadow-xs shrink-0 mt-0.5"
              title="Back (Esc / Swipe down)"
            >
              <ArrowLeft className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Back</span>
            </button>

            <CreditCard className="w-5 h-5 text-blue-600 mt-1 shrink-0" />
            <div className="flex-1 min-w-0">
              {isEditingTitle ? (
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  onBlur={handleTitleBlur}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleTitleBlur();
                    if (e.key === 'Escape') {
                      setTitle(card.title);
                      setIsEditingTitle(false);
                    }
                  }}
                  autoFocus
                  className="w-full text-base sm:text-lg font-bold bg-white px-2 py-1 rounded text-stone-900 border border-stone-400 outline-none shadow-xs"
                />
              ) : (
                <h2
                  onClick={() => {
                    if (window.getSelection()?.toString().trim().length) return;
                    setIsEditingTitle(true);
                  }}
                  className="text-base sm:text-lg font-bold text-stone-900 cursor-text select-text hover:bg-white/60 px-1 py-0.5 rounded leading-tight truncate transition-colors"
                  title="Click to edit title"
                >
                  {card.title}
                </h2>
              )}
              <div className="flex items-center gap-1.5 text-xs text-stone-500 mt-1">
                <span>in list</span>
                {allLists && allLists.length > 1 && onMoveCardToList ? (
                  <select
                    value={card.listId}
                    onChange={(e) => onMoveCardToList(e.target.value)}
                    className="bg-white border border-stone-300 rounded-md px-2 py-0.5 text-xs font-semibold text-stone-800 outline-none focus:border-blue-500 shadow-2xs cursor-pointer"
                    title="Change list"
                  >
                    {allLists.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.title}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className="underline font-semibold text-stone-700">{list?.title || 'Unknown List'}</span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={handleCopyCard}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer border ${
                copiedCard
                  ? 'bg-emerald-100 text-emerald-800 border-emerald-300 shadow-xs'
                  : 'bg-white text-stone-700 hover:text-stone-900 hover:bg-stone-50 border-stone-200 shadow-xs'
              }`}
              title="Copy card title, description & checklists to clipboard"
            >
              {copiedCard ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-stone-500" />
                  <span>Copy</span>
                </>
              )}
            </button>

            <button
              onClick={onClose}
              className="text-stone-400 hover:text-stone-700 p-1.5 rounded-lg hover:bg-stone-200/50 transition-colors cursor-pointer shrink-0"
              title="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs: Card Overview vs Dedicated Engineering Board */}
        <div className="flex items-center justify-between px-3 sm:px-6 border-b border-stone-200/80 bg-[#F5F1EB] overflow-x-auto scrollbar-none">
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`flex items-center gap-1.5 sm:gap-2 py-2 sm:py-2.5 px-2.5 sm:px-3 border-b-2 text-xs font-bold cursor-pointer transition-colors whitespace-nowrap ${
                activeTab === 'overview'
                  ? 'border-blue-600 text-stone-900'
                  : 'border-transparent text-stone-500 hover:text-stone-800 hover:border-stone-300'
              }`}
            >
              <CreditCard className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span>Card Overview</span>
            </button>

            <button
              type="button"
              id="tab-dedicated-engineering-board"
              onClick={() => setActiveTab('engineering')}
              className={`flex items-center gap-1.5 sm:gap-2 py-2 sm:py-2.5 px-2.5 sm:px-3 border-b-2 text-xs font-bold cursor-pointer transition-colors whitespace-nowrap ${
                activeTab === 'engineering'
                  ? 'border-indigo-600 text-stone-900'
                  : 'border-transparent text-stone-500 hover:text-stone-800 hover:border-stone-300'
              }`}
            >
              <Code2 className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
              <span>Dev<span className="hidden sm:inline"> Engineering</span> Board</span>
              <span
                className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full border ${
                  (card.dedicatedBoard?.items?.length || 0) > 0
                    ? 'bg-indigo-100 text-indigo-800 border-indigo-200'
                    : 'bg-stone-200/60 text-stone-500 border-stone-300'
                }`}
              >
                {card.dedicatedBoard?.items?.length || 0}
              </span>
            </button>
          </div>

          {onOpenFullScreenEngineering && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenFullScreenEngineering(card);
              }}
              className="flex items-center gap-1.5 text-xs text-indigo-700 hover:text-indigo-900 hover:bg-indigo-50 px-2.5 py-1 rounded transition cursor-pointer font-semibold"
              title="Open full-screen Dedicated Engineering Workspace"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Open Full Workspace</span>
            </button>
          )}
        </div>

        {/* Modal Body: Overview vs Engineering Board */}
        {activeTab === 'overview' ? (
          <div className="p-4 sm:p-6 overflow-y-auto custom-card-scroll grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Main Left Section (2 cols) */}
          <div className="md:col-span-2 space-y-6">
            {/* Meta Tags / Badges Row: Members, Labels, Due Date */}
            <div className="flex flex-wrap items-start gap-4">
              {/* Assigned Members */}
              {cardMembers.length > 0 && (
                <div>
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1.5">
                    Members
                  </h4>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {cardMembers.map((m) => (
                      <div
                        key={m.id}
                        className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white shadow-xs"
                        style={{ backgroundColor: m.color }}
                        title={`${m.name} (${m.email})`}
                      >
                        {m.initials}
                      </div>
                    ))}
                    <button
                      onClick={() => setShowMembersDropdown(true)}
                      className="w-7 h-7 rounded-full bg-stone-200 hover:bg-stone-300 text-stone-700 flex items-center justify-center text-xs cursor-pointer transition-colors"
                      title="Add more members"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Attached Custom Labels */}
              {cardLabels.length > 0 && (
                <div>
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1.5">
                    Labels
                  </h4>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {cardLabels.map((lbl) => (
                      <span
                        key={lbl.id}
                        className={`text-xs font-semibold px-2.5 py-1 rounded-md ${lbl.bgClass} ${lbl.textClass} shadow-xs`}
                      >
                        {lbl.name}
                      </span>
                    ))}
                    <button
                      onClick={() => setShowLabelsDropdown(true)}
                      className="h-7 px-2 bg-stone-200 hover:bg-stone-300 text-stone-700 rounded-md flex items-center text-xs cursor-pointer transition-colors"
                      title="Edit labels"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Due Date Section */}
              <div>
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1.5">
                  Due Date
                </h4>
                {card.dueDate ? (
                  <div className="flex items-center gap-2 flex-wrap">
                    <div
                      id="btn-due-date-pill"
                      onClick={() => {
                        setSelectedDueDate(card.dueDate || '');
                        setShowDatesPicker(true);
                      }}
                      className="flex items-center gap-2 bg-white hover:bg-stone-50 border border-stone-200 hover:border-stone-300 px-3 py-1.5 rounded-lg text-xs transition-colors cursor-pointer group shadow-xs"
                      title="Click to edit due date"
                    >
                      <input
                        type="checkbox"
                        checked={!!card.dueComplete}
                        onClick={(e) => e.stopPropagation()}
                        onChange={handleToggleDueComplete}
                        className="rounded text-emerald-600 focus:ring-0 cursor-pointer w-4 h-4"
                        title={card.dueComplete ? 'Mark incomplete' : 'Mark complete'}
                      />
                      <Calendar className="w-3.5 h-3.5 text-amber-500 group-hover:scale-105 transition-transform" />
                      <span className={`font-semibold ${card.dueComplete ? 'line-through text-stone-400' : 'text-stone-800'}`}>
                        {card.dueDate}{card.dueTime ? ` • ${card.dueTime}` : ''}
                      </span>
                      {card.alarmReminder && card.alarmReminder !== 'none' && (
                        <Bell className="w-3 h-3 text-amber-500 shrink-0" title="Alarm Active" />
                      )}
                      {card.dueComplete ? (
                        <span className="bg-emerald-100 text-emerald-800 text-[10px] font-semibold px-1.5 py-0.5 rounded border border-emerald-200">
                          Complete
                        </span>
                      ) : (
                        <span className="bg-blue-100 text-blue-800 text-[10px] font-semibold px-1.5 py-0.5 rounded border border-blue-200">
                          Active
                        </span>
                      )}
                      <ChevronDown className="w-3.5 h-3.5 text-stone-400 group-hover:text-stone-700 transition-colors ml-0.5" />
                    </div>

                    <button
                      id="btn-edit-due-date"
                      type="button"
                      onClick={() => {
                        setSelectedDueDate(card.dueDate || '');
                        setShowDatesPicker(true);
                      }}
                      className="h-8 px-2.5 bg-white hover:bg-stone-100 text-stone-700 rounded-lg flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer border border-stone-200 shadow-xs"
                      title="Edit due date"
                    >
                      <Edit2 className="w-3.5 h-3.5 text-stone-500" />
                      <span>Edit</span>
                    </button>
                  </div>
                ) : (
                  <button
                    id="btn-add-due-date-top"
                    type="button"
                    onClick={() => {
                      const todayIso = new Date().toISOString().split('T')[0];
                      setSelectedDueDate(todayIso);
                      setShowDatesPicker(true);
                    }}
                    className="h-8 px-2.5 bg-white hover:bg-stone-100 text-stone-700 rounded-lg flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer border border-dashed border-stone-300 shadow-xs"
                    title="Add due date"
                  >
                    <Calendar className="w-3.5 h-3.5 text-amber-500" />
                    <span>+ Add Due Date</span>
                  </button>
                )}
              </div>
            </div>

            {/* Description Section */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <AlignLeft className="w-4 h-4 text-stone-600" />
                  <h3 className="text-sm font-bold text-stone-800">Description</h3>
                </div>
                {!isEditingDesc && (
                  <button
                    onClick={() => setIsEditingDesc(true)}
                    className="text-xs bg-white hover:bg-stone-100 text-stone-700 px-2.5 py-1 rounded cursor-pointer font-medium border border-stone-200 shadow-xs"
                  >
                    {description ? 'Edit' : 'Add details'}
                  </button>
                )}
              </div>

              {isEditingDesc ? (
                <div className="space-y-2">
                  <textarea
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Add a more detailed description for your team..."
                    className="w-full bg-white text-sm text-stone-900 p-3 rounded-lg border border-blue-500 outline-none resize-y shadow-xs"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleSaveDescription}
                      className="bg-[#0052cc] hover:bg-[#0747a6] text-white text-xs font-semibold px-3 py-1.5 rounded cursor-pointer shadow-xs"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => {
                        setDescription(card.description || '');
                        setIsEditingDesc(false);
                      }}
                      className="text-xs text-stone-500 hover:text-stone-800 px-2 py-1 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  onClick={() => setIsEditingDesc(true)}
                  className="bg-white hover:bg-stone-50/80 p-3 rounded-lg text-sm text-stone-800 cursor-pointer min-h-[60px] whitespace-pre-wrap leading-relaxed border border-stone-200 shadow-xs transition-colors"
                >
                  {description || (
                    <span className="text-stone-400 italic">Add a more detailed description...</span>
                  )}
                </div>
              )}
            </div>

            {/* Checklists Section */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <CheckSquare className="w-4 h-4 text-emerald-600" />
                  <h3 className="text-sm font-bold text-stone-800">Checklists & Deliverables</h3>
                </div>
                {!isAddingChecklist && (
                  <button
                    onClick={() => setIsAddingChecklist(true)}
                    className="text-xs bg-white hover:bg-stone-100 text-stone-700 px-2.5 py-1 rounded cursor-pointer font-medium border border-stone-200 shadow-xs"
                  >
                    + Add Checklist
                  </button>
                )}
              </div>

              {/* Overall Progress Bar if checklists exist */}
              {totalItems > 0 && (
                <div className="mb-4 space-y-1">
                  <div className="flex items-center justify-between text-xs text-stone-500">
                    <span>{progressPercent}% completed</span>
                    <span>
                      {completedItems} of {totalItems} items
                    </span>
                  </div>
                  <div className="w-full bg-stone-200 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        progressPercent === 100 ? 'bg-emerald-500' : 'bg-blue-600'
                      }`}
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Add checklist inline box */}
              {isAddingChecklist && (
                <div className="bg-[#FBF9F6] p-3 rounded-lg border border-blue-400/60 mb-3 space-y-2 shadow-xs">
                  <input
                    type="text"
                    placeholder="Checklist title (e.g. Q3 Milestones)"
                    value={newChecklistTitle}
                    onChange={(e) => setNewChecklistTitle(e.target.value)}
                    className="w-full bg-white text-sm text-stone-900 px-2.5 py-1.5 rounded border border-stone-300 outline-none focus:border-blue-500 shadow-xs"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleCreateChecklist}
                      className="bg-[#0052cc] hover:bg-[#0747a6] text-white text-xs font-semibold px-3 py-1.5 rounded cursor-pointer shadow-xs"
                    >
                      Add Checklist
                    </button>
                    <button
                      onClick={() => setIsAddingChecklist(false)}
                      className="text-xs text-stone-500 hover:text-stone-800 px-2 py-1 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Checklist list */}
              <div className="space-y-4">
                {card.checklists.map((cl) => (
                  <div key={cl.id} className="bg-white p-3.5 rounded-xl border border-stone-200 shadow-xs">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold text-stone-900">{cl.title}</span>
                      <button
                        onClick={() => {
                          const filtered = card.checklists.filter((c) => c.id !== cl.id);
                          onUpdateCard({ ...card, checklists: filtered });
                        }}
                        className="text-xs text-stone-400 hover:text-rose-600 cursor-pointer"
                        title="Delete checklist"
                      >
                        Delete
                      </button>
                    </div>

                    {/* Items */}
                    <div className="space-y-1.5 mb-2">
                      {cl.items.map((item) => (
                        <label
                          key={item.id}
                          className="flex items-center gap-2 text-xs text-stone-700 hover:bg-stone-50 p-1.5 rounded cursor-pointer group transition-colors"
                        >
                          <input
                            type="checkbox"
                            checked={item.completed}
                            onChange={() => handleToggleChecklistItem(cl.id, item.id)}
                            className="rounded text-emerald-600 focus:ring-0 w-3.5 h-3.5 cursor-pointer"
                          />
                          <span className={`flex-1 ${item.completed ? 'line-through text-stone-400' : ''}`}>
                            {item.text}
                          </span>
                        </label>
                      ))}
                    </div>

                    {/* Add Item form */}
                    <div className="flex items-center gap-2 mt-2">
                      <input
                        type="text"
                        placeholder="Add an item..."
                        value={newChecklistItemTexts[cl.id] || ''}
                        onChange={(e) =>
                          setNewChecklistItemTexts({
                            ...newChecklistItemTexts,
                            [cl.id]: e.target.value,
                          })
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleAddChecklistItem(cl.id);
                        }}
                        className="flex-1 bg-stone-50 text-xs text-stone-900 px-2.5 py-1.5 rounded border border-stone-200 outline-none focus:border-blue-500 shadow-2xs"
                      />
                      <button
                        onClick={() => handleAddChecklistItem(cl.id)}
                        className="bg-white hover:bg-stone-100 text-stone-800 text-xs font-semibold px-2.5 py-1.5 rounded cursor-pointer border border-stone-200 shadow-xs"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Comments & Activity Section */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <MessageSquare className="w-4 h-4 text-purple-600" />
                <h3 className="text-sm font-bold text-stone-800">Activity & Email Notifications</h3>
              </div>

              {/* Comment Input */}
              <div className="flex items-start gap-2.5 mb-4">
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 mt-0.5 shadow-xs"
                  style={{ backgroundColor: currentUser.color }}
                >
                  {currentUser.initials}
                </div>
                <div className="flex-1 space-y-2">
                  <textarea
                    rows={2}
                    value={newCommentText}
                    onChange={(e) => setNewCommentText(e.target.value)}
                    placeholder="Write a comment... (Automated email will be sent to card assignees)"
                    className="w-full bg-white text-xs text-stone-900 p-2.5 rounded-lg border border-stone-300 focus:border-blue-500 outline-none resize-none shadow-xs"
                  />
                  <div className="flex items-center justify-between">
                    <div className="text-[11px] text-stone-500 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-amber-500" />
                      <span>Triggers automated team notification</span>
                    </div>
                    <button
                      onClick={handleAddComment}
                      disabled={!newCommentText.trim()}
                      className="bg-[#0052cc] hover:bg-[#0747a6] disabled:opacity-50 text-white text-xs font-semibold px-3 py-1.5 rounded flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <Send className="w-3 h-3" />
                      <span>Save & Notify</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Comment Feed */}
              <div className="space-y-3">
                {card.comments.map((comment) => (
                  <div key={comment.id} className="flex items-start gap-2.5 text-xs">
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 shadow-xs"
                      style={{ backgroundColor: comment.memberColor }}
                    >
                      {comment.memberInitials}
                    </div>
                    <div className="flex-1 bg-white p-2.5 rounded-lg border border-stone-200 shadow-xs">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-semibold text-stone-900">{comment.memberName}</span>
                        <span className="text-[10px] text-stone-400">
                          {new Date(comment.createdAt).toLocaleDateString()} at{' '}
                          {new Date(comment.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-stone-700 leading-relaxed break-words">{comment.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Sidebar Actions (1 col) */}
          <div className="space-y-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-2">
                Add to Card
              </p>
              <div className="space-y-1.5">
                {/* Members Button & Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setShowMembersDropdown(!showMembersDropdown)}
                    className="w-full text-left px-3 py-2 bg-white hover:bg-stone-50 rounded-lg text-xs font-medium text-stone-700 flex items-center gap-2 cursor-pointer border border-stone-200 shadow-xs transition-colors"
                  >
                    <UserPlus className="w-3.5 h-3.5 text-blue-600" />
                    <span>Members</span>
                  </button>

                  {showMembersDropdown && (
                    <div className="absolute left-0 top-full mt-1 w-64 bg-white border border-stone-200 rounded-xl shadow-2xl p-3 z-30 text-stone-800">
                      <p className="text-xs font-bold text-stone-900 mb-2">Assign Team Members</p>
                      <p className="text-[11px] text-stone-500 mb-2">
                        Assigned members receive automated email updates.
                      </p>
                      <div className="space-y-1 max-h-48 overflow-y-auto custom-card-scroll">
                        {members.map((m) => {
                          const isAssigned = card.memberIds.includes(m.id);
                          return (
                            <button
                              key={m.id}
                              onClick={() => handleToggleMember(m.id)}
                              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded text-xs cursor-pointer transition-colors ${
                                isAssigned ? 'bg-blue-50 text-blue-900 font-semibold border border-blue-200' : 'hover:bg-stone-100 text-stone-700'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <span
                                  className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] text-white font-bold shadow-xs"
                                  style={{ backgroundColor: m.color }}
                                >
                                  {m.initials}
                                </span>
                                <span>{m.name}</span>
                              </div>
                              {isAssigned && <Check className="w-3.5 h-3.5 text-blue-600" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Labels Button & Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setShowLabelsDropdown(!showLabelsDropdown)}
                    className="w-full text-left px-3 py-2 bg-white hover:bg-stone-50 rounded-lg text-xs font-medium text-stone-700 flex items-center gap-2 cursor-pointer border border-stone-200 shadow-xs transition-colors"
                  >
                    <Tag className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Labels</span>
                  </button>

                  {showLabelsDropdown && (
                    <div className="absolute left-0 top-full mt-1 w-64 bg-white border border-stone-200 rounded-xl shadow-2xl p-3 z-30 text-stone-800">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-stone-900">Custom Labels</span>
                        <button
                          onClick={() => {
                            setShowLabelsDropdown(false);
                            onOpenLabelsModal();
                          }}
                          className="text-[11px] text-blue-600 hover:underline cursor-pointer font-semibold"
                        >
                          Manage Labels
                        </button>
                      </div>
                      <div className="space-y-1.5 max-h-48 overflow-y-auto custom-card-scroll">
                        {labels.map((lbl) => {
                          const isAttached = card.labelIds.includes(lbl.id);
                          return (
                            <button
                              key={lbl.id}
                              onClick={() => handleToggleLabel(lbl.id)}
                              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded text-xs cursor-pointer ${
                                isAttached ? 'ring-2 ring-blue-500' : ''
                              } ${lbl.bgClass} ${lbl.textClass}`}
                            >
                              <span className="font-semibold">{lbl.name}</span>
                              {isAttached && <Check className="w-3.5 h-3.5" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Due Dates Button */}
                <div>
                  <button
                    id="btn-sidebar-dates"
                    type="button"
                    onClick={() => {
                      setSelectedDueDate(card.dueDate || new Date().toISOString().split('T')[0]);
                      setShowDatesPicker(true);
                    }}
                    className="w-full text-left px-3 py-2 bg-white hover:bg-stone-50 rounded-lg text-xs font-medium text-stone-700 flex items-center justify-between cursor-pointer group transition-colors border border-stone-200 shadow-xs"
                    title="Edit due date"
                  >
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-amber-500" />
                      <span>Dates</span>
                    </div>
                    {card.dueDate ? (
                      <span className="text-[10px] text-blue-600 font-mono font-semibold truncate max-w-[80px]">
                        {card.dueDate}
                      </span>
                    ) : (
                      <span className="text-[10px] text-stone-400">None</span>
                    )}
                  </button>
                </div>

                {/* Dedicated Engineering Board Quick Launch */}
                <div>
                  <button
                    id="btn-sidebar-engineering-board"
                    type="button"
                    onClick={() => setActiveTab('engineering')}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium flex items-center justify-between cursor-pointer group transition-all border ${
                      activeTab === 'engineering'
                        ? 'bg-indigo-600 text-white font-semibold shadow-xs border-indigo-600'
                        : 'bg-white hover:bg-stone-50 text-indigo-800 border-indigo-200 shadow-xs'
                    }`}
                    title="Open Dedicated Engineering Board"
                  >
                    <div className="flex items-center gap-2">
                      <Code2 className="w-3.5 h-3.5 text-indigo-600 group-hover:scale-110 transition-transform" />
                      <span>Dev Board</span>
                    </div>
                    <span className="text-[10px] bg-indigo-100 text-indigo-800 px-1.5 py-0.5 rounded font-mono font-semibold">
                      {card.dedicatedBoard?.items?.length || 0}
                    </span>
                  </button>
                </div>

                {/* Card Cover & Gradients */}
                <div className="pt-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1.5">
                    Cover Theme
                  </p>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {[
                      '#16a34a',
                      '#2563eb',
                      '#9333ea',
                      '#dc2626',
                      '#ea580c',
                      '#0891b2',
                      'linear-gradient(135deg, #0b5c82 0%, #0d5475 100%)',
                      'linear-gradient(135deg, #7c3aed 0%, #db2777 100%)',
                      'linear-gradient(135deg, #059669 0%, #10b981 100%)',
                      'linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)',
                    ].map((color, idx) => (
                      <button
                        key={idx}
                        onClick={() =>
                          onUpdateCard({
                            ...card,
                            coverColor: card.coverColor === color ? undefined : color,
                            coverImage: undefined,
                          })
                        }
                        className="w-5 h-5 rounded-full border border-stone-300 cursor-pointer transition-transform hover:scale-125 shadow-xs"
                        style={{ background: color }}
                        title={`Apply theme ${idx + 1}`}
                      />
                    ))}
                  </div>
                </div>

                {/* Custom Fields (Trello Competitive) */}
                <div className="pt-3 border-t border-stone-200 space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                    Custom Fields
                  </p>
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-stone-500 block">Priority Level</label>
                    <select
                      value={card.customFields?.priority || 'Normal'}
                      onChange={(e) =>
                        onUpdateCard({
                          ...card,
                          customFields: {
                            ...card.customFields,
                            priority: e.target.value as any,
                          },
                        })
                      }
                      className="w-full bg-white border border-stone-300 rounded-lg px-2.5 py-1.5 text-xs text-stone-800 focus:outline-none focus:border-blue-500 cursor-pointer shadow-xs"
                    >
                      <option value="Low">Low Priority</option>
                      <option value="Normal">Normal Priority</option>
                      <option value="Medium">Medium Priority</option>
                      <option value="High">High Priority</option>
                      <option value="Urgent">Urgent Priority</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-stone-500 block">Story Points / Estimate</label>
                    <input
                      type="number"
                      placeholder="e.g. 3, 5, 8"
                      value={storyPoints}
                      onChange={(e) => setStoryPoints(e.target.value)}
                      onBlur={() => {
                        const parsed = storyPoints.trim() ? parseInt(storyPoints.trim(), 10) : undefined;
                        if (parsed !== card.customFields?.storyPoints) {
                          onUpdateCard({
                            ...card,
                            customFields: {
                              ...card.customFields,
                              storyPoints: parsed,
                            },
                          });
                        }
                      }}
                      className="w-full bg-white border border-stone-300 rounded-lg px-2.5 py-1.5 text-xs text-stone-800 focus:outline-none focus:border-blue-500 shadow-xs"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Corporate B2B Toolkit */}
            <div className="pt-4 border-t border-stone-200 space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-2">
                Corporate Toolkit
              </p>
              <button
                type="button"
                onClick={() => onOpenDocGenerator?.(card.id)}
                className="w-full text-left px-3 py-2 bg-white hover:bg-stone-50 text-indigo-900 border border-indigo-200 rounded-lg text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors shadow-xs"
                title="Generate IEEE 830 SRS, PRD, or SOW"
              >
                <FileText className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span>Generate SRS / PRD</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenDemoStudio?.(card.id)}
                className="w-full text-left px-3 py-2 bg-white hover:bg-stone-50 text-blue-900 border border-blue-200 rounded-lg text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors shadow-xs"
                title="Build interactive prototype demo website"
              >
                <Globe className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span>Build Client Demo</span>
              </button>
            </div>

            {/* Actions Sidebar: Delete */}
            <div className="pt-4 border-t border-stone-200">
              <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-2">
                Actions
              </p>
              <button
                type="button"
                onClick={() => {
                  onDeleteCard(card.id);
                  onClose();
                }}
                className="w-full text-left px-3 py-2 bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 rounded-lg text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors shadow-xs"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                <span>Delete Card</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-4 sm:p-6 overflow-y-auto custom-card-scroll flex-1">
          <DedicatedEngineeringBoard
            card={card}
            members={members}
            currentUser={currentUser}
            onUpdateCard={onUpdateCard}
            onSendAutomatedEmail={onSendAutomatedEmail}
          />
        </div>
      )}
    </div>

      {/* Dedicated Due Date Editor Modal / Popover */}
      {showDatesPicker && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={() => setShowDatesPicker(false)}
        >
          <div
            id="modal-due-date-picker"
            className="bg-[#FAF8F5] border border-stone-200/90 rounded-2xl shadow-2xl p-5 w-full max-w-sm text-stone-800 space-y-4 animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-amber-500" />
                <h3 className="text-sm font-bold text-stone-900">Edit Due Date</h3>
              </div>
              <button
                id="btn-close-date-picker"
                type="button"
                onClick={() => setShowDatesPicker(false)}
                className="text-stone-400 hover:text-stone-700 p-1 rounded-md hover:bg-stone-200/50 transition-colors cursor-pointer"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Date & Time Input */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block">
                  Due Date
                </label>
                <input
                  id="input-card-due-date"
                  type="date"
                  value={selectedDueDate}
                  onChange={(e) => setSelectedDueDate(e.target.value)}
                  className="w-full bg-white text-xs text-stone-900 px-3 py-2 rounded-lg border border-stone-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none shadow-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block">
                  Due Time
                </label>
                <input
                  id="input-card-due-time"
                  type="time"
                  value={selectedDueTime}
                  onChange={(e) => setSelectedDueTime(e.target.value)}
                  className="w-full bg-white text-xs text-stone-900 px-3 py-2 rounded-lg border border-stone-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none shadow-xs"
                />
              </div>
            </div>

            {/* Alarm & Reminder Selector */}
            <div className="space-y-1.5 bg-stone-50 p-2.5 rounded-xl border border-stone-200">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
                  <BellRing className="w-3.5 h-3.5 text-amber-600" />
                  <span>Deadline Alarm</span>
                </label>
                <button
                  type="button"
                  onClick={() => playAlarmChime()}
                  className="text-[10px] text-blue-600 hover:text-blue-800 font-bold flex items-center gap-1 cursor-pointer"
                  title="Test chime sound"
                >
                  <Volume2 className="w-3 h-3" />
                  <span>Test Chime</span>
                </button>
              </div>

              <select
                value={selectedAlarmReminder}
                onChange={(e) => setSelectedAlarmReminder(e.target.value as any)}
                className="w-full bg-white text-xs text-stone-900 px-2.5 py-1.5 rounded-lg border border-stone-300 outline-none focus:border-blue-500 shadow-xs cursor-pointer"
              >
                <option value="at_due_time">🔔 Ring at exact deadline</option>
                <option value="15m_before">⏰ 15 minutes before deadline</option>
                <option value="1h_before">⏰ 1 hour before deadline</option>
                <option value="1d_before">📅 1 day before deadline</option>
                <option value="none">🔕 No Alarm</option>
              </select>
            </div>

            {/* Quick Presets */}
            <div className="space-y-1.5">
              <span className="text-[10px] uppercase font-bold text-stone-500 tracking-wider">Quick Presets</span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedDueDate(getPresetDate('today'))}
                  className={`px-2.5 py-1.5 text-xs rounded-md text-left transition-colors cursor-pointer border ${
                    selectedDueDate === getPresetDate('today')
                      ? 'bg-[#0052cc] text-white font-semibold border-blue-600'
                      : 'bg-white hover:bg-stone-100 text-stone-700 border-stone-200'
                  }`}
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedDueDate(getPresetDate('tomorrow'))}
                  className={`px-2.5 py-1.5 text-xs rounded-md text-left transition-colors cursor-pointer border ${
                    selectedDueDate === getPresetDate('tomorrow')
                      ? 'bg-[#0052cc] text-white font-semibold border-blue-600'
                      : 'bg-white hover:bg-stone-100 text-stone-700 border-stone-200'
                  }`}
                >
                  Tomorrow
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedDueDate(getPresetDate('friday'))}
                  className={`px-2.5 py-1.5 text-xs rounded-md text-left transition-colors cursor-pointer border ${
                    selectedDueDate === getPresetDate('friday')
                      ? 'bg-[#0052cc] text-white font-semibold border-blue-600'
                      : 'bg-white hover:bg-stone-100 text-stone-700 border-stone-200'
                  }`}
                >
                  This Friday
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedDueDate(getPresetDate('next_week'))}
                  className={`px-2.5 py-1.5 text-xs rounded-md text-left transition-colors cursor-pointer border ${
                    selectedDueDate === getPresetDate('next_week')
                      ? 'bg-[#0052cc] text-white font-semibold border-blue-600'
                      : 'bg-white hover:bg-stone-100 text-stone-700 border-stone-200'
                  }`}
                >
                  Next Week (+7d)
                </button>
              </div>
            </div>

            {/* Complete checkbox */}
            {selectedDueDate && (
              <label className="flex items-center gap-2 text-xs text-stone-700 cursor-pointer pt-2 border-t border-stone-200">
                <input
                  type="checkbox"
                  checked={!!card.dueComplete}
                  onChange={handleToggleDueComplete}
                  className="rounded text-emerald-600 focus:ring-0 cursor-pointer w-4 h-4"
                />
                <span>Mark as completed</span>
              </label>
            )}

            {/* Action Buttons */}
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-200">
              <button
                id="btn-save-due-date"
                type="button"
                onClick={() => handleSaveDueDate()}
                className="flex-1 bg-[#0052cc] hover:bg-[#0747a6] text-white text-xs font-semibold py-2 px-3 rounded-lg shadow-xs transition-colors cursor-pointer text-center"
              >
                Save Date
              </button>
              {card.dueDate && (
                <button
                  id="btn-remove-due-date"
                  type="button"
                  onClick={handleRemoveDueDate}
                  className="bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 text-xs font-medium py-2 px-3 rounded-lg transition-colors cursor-pointer shadow-xs"
                >
                  Remove
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowDatesPicker(false)}
                className="bg-white hover:bg-stone-100 text-stone-700 border border-stone-200 text-xs font-medium py-2 px-3 rounded-lg transition-colors cursor-pointer shadow-xs"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
