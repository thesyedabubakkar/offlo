import React, { useState } from 'react';
import {
  Clock,
  CheckSquare,
  MessageSquare,
  AlignLeft,
  Calendar,
  Check,
  Code2,
  Trash2,
  CheckCircle2,
  Circle,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Copy,
  Bell,
} from 'lucide-react';
import { Card, Label, Member } from '../types';
import { triggerSafeConfetti } from '../utils/safeConfetti';

interface CardItemProps {
  card: Card;
  labels: Label[];
  members: Member[];
  onClick: () => void;
  onOpenEngineering?: () => void;
  onDeleteCard?: (cardId: string) => void;
  onUpdateCard?: (updatedCard: Card) => void;
  onDragStart: (e: React.DragEvent, cardId: string) => void;
  onDragEnd: (e: React.DragEvent) => void;
  isDragging?: boolean;
  onMoveLeft?: () => void;
  onMoveRight?: () => void;
  onSendAutomatedEmail?: (
    triggerType: 'card_assigned' | 'due_date_set' | 'comment_added' | 'card_completed',
    recipient?: Member,
    cardTitle?: string,
    details?: string
  ) => void;
}

const CardItemComponent: React.FC<CardItemProps> = ({
  card,
  labels,
  members,
  onClick,
  onOpenEngineering,
  onDeleteCard,
  onUpdateCard,
  onDragStart,
  onDragEnd,
  isDragging = false,
  onMoveLeft,
  onMoveRight,
  onSendAutomatedEmail,
}) => {
  const [isChecklistExpanded, setIsChecklistExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  // Copy card text to clipboard
  const handleCopyCard = (e: React.MouseEvent) => {
    e.stopPropagation();
    const parts: string[] = [card.title];
    if (card.description) {
      parts.push(card.description);
    }
    if (card.checklists && card.checklists.length > 0) {
      card.checklists.forEach((cl) => {
        if (cl.title) parts.push(`Checklist: ${cl.title}`);
        cl.items.forEach((item) => {
          parts.push(`[${item.completed ? 'x' : ' '}] ${item.text}`);
        });
      });
    }
    navigator.clipboard.writeText(parts.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  // Map card label IDs to actual label objects
  const cardLabels = card.labelIds
    .map((id) => labels.find((l) => l.id === id))
    .filter(Boolean) as Label[];

  // Map card member IDs to actual members
  const cardMembers = card.memberIds
    .map((id) => members.find((m) => m.id === id))
    .filter(Boolean) as Member[];

  // Calculate checklist progress
  const totalChecklistItems = card.checklists.reduce(
    (acc, list) => acc + list.items.length,
    0
  );
  const completedChecklistItems = card.checklists.reduce(
    (acc, list) => acc + list.items.filter((i) => i.completed).length,
    0
  );

  // Dedicated Engineering Board items
  const engItems = card.dedicatedBoard?.items || [];
  const totalEngItems = engItems.length;
  const completedEngItems = engItems.filter((i) => i.status === 'done').length;

  // Format due date badge (e.g. "30 Sept" matching screenshot)
  const formatDueDate = (dateStr?: string) => {
    if (!dateStr) return null;
    try {
      const parts = dateStr.split('-');
      if (parts.length === 3) {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'];
        const month = months[parseInt(parts[1], 10) - 1];
        const day = parseInt(parts[2], 10);
        return `${day} ${month}`;
      }
      return dateStr;
    } catch {
      return dateStr;
    }
  };

  const isDueSoon = () => {
    if (!card.dueDate || card.dueComplete) return false;
    const due = new Date(card.dueDate).getTime();
    const now = new Date().getTime();
    const diffDays = (due - now) / (1000 * 3600 * 24);
    return diffDays >= 0 && diffDays <= 3;
  };

  const isOverdue = () => {
    if (!card.dueDate || card.dueComplete) return false;
    const due = new Date(card.dueDate).getTime();
    const now = new Date().getTime();
    return due < now;
  };

  // Toggle complete / uncomplete for the entire card
  const handleToggleCardComplete = () => {
    if (!onUpdateCard) return;
    const nextStatus = !card.dueComplete;
    if (nextStatus) {
      triggerSafeConfetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
      onSendAutomatedEmail?.(
        'card_completed',
        cardMembers[0],
        card.title,
        'Task milestone completed on Kanban board'
      );
    }
    onUpdateCard({
      ...card,
      dueComplete: nextStatus,
      updatedAt: new Date().toISOString(),
    });
  };

  // Toggle individual checklist item directly on card
  const handleToggleChecklistItem = (checklistId: string, itemId: string) => {
    if (!onUpdateCard) return;
    const updatedChecklists = card.checklists.map((cl) => {
      if (cl.id === checklistId) {
        return {
          ...cl,
          items: cl.items.map((it) =>
            it.id === itemId ? { ...it, completed: !it.completed } : it
          ),
        };
      }
      return cl;
    });

    const newTotal = updatedChecklists.reduce((sum, cl) => sum + cl.items.length, 0);
    const newCompleted = updatedChecklists.reduce(
      (sum, cl) => sum + cl.items.filter((i) => i.completed).length,
      0
    );

    const willBeAllCompleted = newTotal > 0 && newCompleted === newTotal;
    if (willBeAllCompleted) {
      triggerSafeConfetti({ particleCount: 60, spread: 70, origin: { y: 0.7 } });
      onSendAutomatedEmail?.(
        'card_completed',
        cardMembers[0],
        card.title,
        `All ${newTotal} checklist items completed for this task!`
      );
    }

    onUpdateCard({
      ...card,
      dueComplete: willBeAllCompleted ? true : card.dueComplete,
      checklists: updatedChecklists,
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <div
      id={`card-${card.id}`}
      draggable
      onDragStart={(e) => {
        // If user has highlighted or selected text, prioritize text selection over drag
        const selection = window.getSelection();
        if (selection && selection.toString().trim().length > 0) {
          e.preventDefault();
          return;
        }
        onDragStart(e, card.id);
      }}
      onDragEnd={onDragEnd}
      onClick={() => {
        // If user just highlighted text, do not open card modal
        const selection = window.getSelection();
        if (selection && selection.toString().trim().length > 0) {
          return;
        }
        onClick();
      }}
      className={`group relative bg-[#22272b] hover:bg-[#282e33] border rounded-lg p-2.5 shadow-sm hover:shadow cursor-pointer transition-all duration-150 select-text ${
        card.dueComplete
          ? 'border-emerald-500/40 bg-[#192224]/80'
          : 'border-white/5 hover:border-blue-500/50'
      } ${
        isDragging ? 'opacity-40 scale-95 border-dashed border-blue-400' : 'opacity-100'
      }`}
    >
      {/* Optional Card Cover */}
      {(card.coverColor || card.coverImage) && (
        <div
          className="h-9 -mx-2.5 -mt-2.5 mb-2 rounded-t-lg bg-cover bg-center overflow-hidden transition-all"
          style={{
            background: card.coverImage
              ? `url(${card.coverImage}) center/cover no-repeat`
              : card.coverColor,
          }}
        />
      )}

      {/* Custom Labels chips & Priority Badge */}
      <div className="flex flex-wrap items-center gap-1 mb-1.5">
        {card.customFields?.priority && (
          <span
            className={`text-[9px] font-bold px-1.5 py-0.2 rounded uppercase tracking-wider ${
              card.customFields.priority === 'Urgent'
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                : card.customFields.priority === 'High'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : card.customFields.priority === 'Medium'
                ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                : 'bg-slate-700/60 text-slate-300 border border-slate-600'
            }`}
          >
            {card.customFields.priority}
          </span>
        )}

        {cardLabels.map((lbl) => (
          <span
            key={lbl.id}
            className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${lbl.bgClass} ${lbl.textClass} tracking-tight shadow-xs`}
            title={lbl.name}
          >
            {lbl.name}
          </span>
        ))}
      </div>

      {/* Quick Actions: Move Left/Right, Complete/Uncomplete, Copy to Clipboard & Delete Button */}
      <div className="absolute top-2 right-2 flex items-center gap-1 z-10">
        {(onMoveLeft || onMoveRight) && (
          <div className="flex items-center gap-0.5 bg-black/60 border border-white/15 rounded-md p-0.5 shadow-sm">
            {onMoveLeft && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onMoveLeft();
                }}
                className="p-1 hover:bg-white/20 active:bg-blue-600 text-slate-300 hover:text-white rounded transition cursor-pointer"
                title="Move card left (←)"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
            )}
            {onMoveRight && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onMoveRight();
                }}
                className="p-1 hover:bg-white/20 active:bg-blue-600 text-slate-300 hover:text-white rounded transition cursor-pointer"
                title="Move card right (→)"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
        {onUpdateCard && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleToggleCardComplete();
            }}
            className={`p-1 rounded transition-all cursor-pointer ${
              card.dueComplete
                ? 'text-emerald-400 bg-emerald-500/20 hover:bg-emerald-500/30 ring-1 ring-emerald-500/40 opacity-100'
                : 'text-slate-400 hover:text-emerald-300 hover:bg-emerald-500/20 opacity-0 group-hover:opacity-100 sm:opacity-0 max-sm:opacity-80'
            }`}
            title={card.dueComplete ? 'Mark card as incomplete' : 'Mark card as complete'}
          >
            {card.dueComplete ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Circle className="w-3.5 h-3.5" />
            )}
          </button>
        )}

        {/* Quick Copy Card to Clipboard */}
        <button
          type="button"
          onClick={handleCopyCard}
          className={`p-1 rounded transition-all cursor-pointer ${
            copied
              ? 'text-emerald-300 bg-emerald-500/25 ring-1 ring-emerald-500/40 opacity-100'
              : 'text-slate-400 hover:text-blue-300 hover:bg-blue-500/20 opacity-0 group-hover:opacity-100 sm:opacity-0 max-sm:opacity-80'
          }`}
          title={copied ? 'Copied card text to clipboard!' : 'Copy card text to clipboard'}
        >
          {copied ? (
            <Check className="w-3.5 h-3.5 text-emerald-300" />
          ) : (
            <Copy className="w-3.5 h-3.5" />
          )}
        </button>

        {onDeleteCard && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDeleteCard(card.id);
            }}
            className="opacity-0 group-hover:opacity-100 sm:opacity-0 max-sm:opacity-80 transition-all p-1 text-slate-400 hover:text-rose-400 hover:bg-rose-500/20 rounded cursor-pointer shadow-xs"
            title="Delete card"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Card Title - with easy text selection */}
      <p
        className={`text-sm font-medium leading-snug break-words pr-20 transition-all select-text cursor-text ${
          card.dueComplete ? 'line-through text-slate-400' : 'text-slate-100'
        }`}
        onMouseDown={(e) => {
          // Allow natural click & drag text selection without dragging card
          e.stopPropagation();
        }}
      >
        {card.title}
      </p>

      {/* Expandable Checklist Section Directly on Card */}
      {isChecklistExpanded && totalChecklistItems > 0 && (
        <div
          className="mt-2.5 pt-2 border-t border-white/10 space-y-2 cursor-default"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Progress bar */}
          <div className="flex items-center gap-2">
            <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  completedChecklistItems === totalChecklistItems
                    ? 'bg-emerald-400'
                    : 'bg-blue-500'
                }`}
                style={{
                  width: `${(completedChecklistItems / totalChecklistItems) * 100}%`,
                }}
              />
            </div>
            <span className="text-[10px] font-mono font-medium text-slate-400">
              {Math.round((completedChecklistItems / totalChecklistItems) * 100)}%
            </span>
          </div>

          {/* Tasks List with interactive checkboxes */}
          <div className="space-y-1 max-h-48 overflow-y-auto custom-card-scroll pr-1">
            {card.checklists.map((cl) => (
              <div key={cl.id} className="space-y-1">
                {card.checklists.length > 1 && (
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-1 pt-1">
                    {cl.title}
                  </p>
                )}
                {cl.items.map((item) => (
                  <label
                    key={item.id}
                    onClick={(e) => e.stopPropagation()}
                    className="flex items-start gap-2 p-1 rounded hover:bg-white/5 cursor-pointer transition-colors group/item"
                  >
                    <input
                      type="checkbox"
                      checked={item.completed}
                      onChange={(e) => {
                        e.stopPropagation();
                        handleToggleChecklistItem(cl.id, item.id);
                      }}
                      className="mt-0.5 h-3.5 w-3.5 rounded border-slate-600 text-blue-600 focus:ring-0 focus:ring-offset-0 bg-[#161a1d] cursor-pointer"
                    />
                    <span
                      className={`text-xs leading-relaxed flex-1 transition-all select-text cursor-text ${
                        item.completed
                          ? 'line-through text-slate-500 italic'
                          : 'text-slate-200 group-hover/item:text-white'
                      }`}
                      onMouseDown={(e) => e.stopPropagation()}
                    >
                      {item.text}
                    </span>
                  </label>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Badges / Bottom Row: Due date, Checklists, Engineering Board, Comments, Assignees */}
      {(card.dueDate ||
        totalChecklistItems > 0 ||
        totalEngItems > 0 ||
        card.comments.length > 0 ||
        card.description ||
        cardMembers.length > 0) && (
        <div className="flex items-center justify-between gap-2 mt-2 pt-1">
          {/* Metadata indicators */}
          <div className="flex items-center gap-2 flex-wrap text-xs text-slate-400">
            {/* Due date badge */}
            {card.dueDate && (
              <div
                className={`flex items-center gap-1 text-[11px] font-medium px-1.5 py-0.5 rounded transition-colors ${
                  card.dueComplete
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : isOverdue()
                    ? 'bg-rose-500/20 text-rose-300'
                    : isDueSoon()
                    ? 'bg-amber-500/20 text-amber-300'
                    : 'bg-white/10 text-slate-300'
                }`}
                title={`Due: ${card.dueDate} ${card.dueComplete ? '(Completed)' : ''}`}
              >
                {card.dueComplete ? (
                  <Check className="w-3 h-3" />
                ) : card.alarmReminder && card.alarmReminder !== 'none' ? (
                  <Bell className="w-3 h-3 text-amber-400" />
                ) : (
                  <Clock className="w-3 h-3" />
                )}
                <span>
                  {formatDueDate(card.dueDate)}
                  {card.dueTime ? ` ${card.dueTime}` : ''}
                </span>
              </div>
            )}

            {/* Checklist toggle button */}
            {totalChecklistItems > 0 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsChecklistExpanded((prev) => !prev);
                }}
                className={`flex items-center gap-1 text-[11px] font-medium px-1.5 py-0.5 rounded transition-all cursor-pointer hover:bg-white/10 ${
                  completedChecklistItems === totalChecklistItems
                    ? 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30'
                    : isChecklistExpanded
                    ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                    : 'text-slate-400 hover:text-slate-200 bg-white/5'
                }`}
                title={
                  isChecklistExpanded
                    ? 'Click to collapse checklist tasks'
                    : 'Click to expand checklist tasks'
                }
              >
                <CheckSquare className="w-3 h-3" />
                <span>
                  {completedChecklistItems}/{totalChecklistItems}
                </span>
                {isChecklistExpanded ? (
                  <ChevronUp className="w-3 h-3 opacity-70" />
                ) : (
                  <ChevronDown className="w-3 h-3 opacity-70" />
                )}
              </button>
            )}

            {/* Dedicated Engineering Board indicator badge */}
            {totalEngItems > 0 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (onOpenEngineering) {
                    onOpenEngineering();
                  } else {
                    onClick();
                  }
                }}
                className={`flex items-center gap-1 text-[11px] font-medium px-1.5 py-0.5 rounded transition-all cursor-pointer hover:scale-105 active:scale-95 ${
                  completedEngItems === totalEngItems
                    ? 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30'
                    : 'bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30'
                }`}
                title={`Dedicated Engineering Board: ${completedEngItems}/${totalEngItems} complete (Features, Bugs, Tests, Process). Click to open.`}
              >
                <Code2 className="w-3 h-3 text-indigo-400" />
                <span>
                  Dev {completedEngItems}/{totalEngItems}
                </span>
              </button>
            )}

            {/* Description indicator */}
            {card.description && (
              <div title="This card has a description">
                <AlignLeft className="w-3 h-3 text-slate-400" />
              </div>
            )}

            {/* Comments count */}
            {card.comments.length > 0 && (
              <div
                className="flex items-center gap-1 text-[11px] text-slate-400"
                title={`${card.comments.length} comments`}
              >
                <MessageSquare className="w-3 h-3" />
                <span>{card.comments.length}</span>
              </div>
            )}
          </div>

          {/* Member Avatars */}
          {cardMembers.length > 0 && (
            <div className="flex items-center -space-x-1 ml-auto shrink-0">
              {cardMembers.map((m) => (
                <div
                  key={m.id}
                  className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white shadow-xs ring-1 ring-[#22272b]"
                  style={{ backgroundColor: m.color }}
                  title={`${m.name} (${m.email})`}
                >
                  {m.initials}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const CardItem = React.memo(CardItemComponent, (prevProps, nextProps) => {
  return (
    prevProps.card === nextProps.card &&
    prevProps.isDragging === nextProps.isDragging &&
    prevProps.labels === nextProps.labels &&
    prevProps.members === nextProps.members &&
    Boolean(prevProps.onMoveLeft) === Boolean(nextProps.onMoveLeft) &&
    Boolean(prevProps.onMoveRight) === Boolean(nextProps.onMoveRight)
  );
});
