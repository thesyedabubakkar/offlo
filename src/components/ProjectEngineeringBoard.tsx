import React, { useState } from 'react';
import {
  Code2,
  Bug,
  TestTube2,
  Workflow,
  Plus,
  CheckCircle2,
  Circle,
  X,
  Trash2,
  ArrowRightLeft,
  Calendar,
  Check,
  Tag
} from 'lucide-react';
import { triggerSafeConfetti } from '../utils/safeConfetti';
import {
  Board,
  Card,
  Member,
  EngineeringItem,
  EngineeringStream,
  EngineeringStatus,
  EngineeringPriority,
  CardDedicatedBoard
} from '../types';

export interface AnnotatedEngineeringItem extends EngineeringItem {
  parentCard: Card;
}

interface ProjectEngineeringBoardProps {
  board: Board;
  cards: Record<string, Card>;
  members: Member[];
  currentUser: Member;
  onUpdateCard: (updatedCard: Card) => void;
  onCardClick: (card: Card, initialTab?: 'overview' | 'engineering') => void;
  onSwitchToKanban?: () => void;
  onSendAutomatedEmail?: (
    triggerType: 'card_assigned' | 'due_date_set' | 'comment_added' | 'card_completed',
    recipientMember: Member,
    cardTitle: string,
    details?: string
  ) => void;
}

interface StreamColumnDef {
  id: EngineeringStream;
  title: string;
  icon: React.ElementType;
  color: string;
  iconColor: string;
  bgTag: string;
  placeholder: string;
}

const STREAM_COLUMNS: StreamColumnDef[] = [
  {
    id: 'feature',
    title: 'Features',
    icon: Code2,
    color: 'border-cyan-500/30 text-cyan-300',
    iconColor: 'text-cyan-400',
    bgTag: 'bg-cyan-500/15 text-cyan-300',
    placeholder: 'Enter feature title (e.g., OAuth authentication)...',
  },
  {
    id: 'bug',
    title: 'Bugs',
    icon: Bug,
    color: 'border-rose-500/30 text-rose-300',
    iconColor: 'text-rose-400',
    bgTag: 'bg-rose-500/15 text-rose-300',
    placeholder: 'Enter bug description (e.g., Fix mobile layout overflow)...',
  },
  {
    id: 'test',
    title: 'Tests',
    icon: TestTube2,
    color: 'border-emerald-500/30 text-emerald-300',
    iconColor: 'text-emerald-400',
    bgTag: 'bg-emerald-500/15 text-emerald-300',
    placeholder: 'Enter test title (e.g., E2E checkout test)...',
  },
  {
    id: 'process',
    title: 'Process',
    icon: Workflow,
    color: 'border-purple-500/30 text-purple-300',
    iconColor: 'text-purple-400',
    bgTag: 'bg-purple-500/15 text-purple-300',
    placeholder: 'Enter process task (e.g., CI/CD pipeline setup)...',
  },
];

export const ProjectEngineeringBoard: React.FC<ProjectEngineeringBoardProps> = ({
  board,
  cards,
  members,
  currentUser,
  onUpdateCard,
  onCardClick,
  onSwitchToKanban,
  onSendAutomatedEmail,
}) => {
  // Filter by parent card (default: all cards)
  const [selectedCardId, setSelectedCardId] = useState<string>('all');

  // Inline card creation per column
  const [activeNewStream, setActiveNewStream] = useState<EngineeringStream | null>(null);
  const [newCardTitle, setNewCardTitle] = useState('');
  const [targetParentCardId, setTargetParentCardId] = useState<string>('');

  // Drag and drop states
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);
  const [dragOverStream, setDragOverStream] = useState<EngineeringStream | null>(null);

  // Collect board cards in list order
  const boardCardList: Card[] = [];
  board.lists.forEach((list) => {
    list.cardIds.forEach((cId) => {
      if (cards[cId]) {
        boardCardList.push(cards[cId]);
      }
    });
  });

  // Collect all engineering items annotated with parent card
  const allItems: AnnotatedEngineeringItem[] = [];
  boardCardList.forEach((c) => {
    if (c.dedicatedBoard?.items && c.dedicatedBoard.items.length > 0) {
      c.dedicatedBoard.items.forEach((item) => {
        allItems.push({
          ...item,
          parentCard: c,
        });
      });
    }
  });

  // Filter items if a specific parent card is selected
  const displayItems = selectedCardId === 'all'
    ? allItems
    : allItems.filter((it) => it.parentCard.id === selectedCardId);

  // Toggle item done
  const handleToggleDone = (cardId: string, itemId: string) => {
    const parent = cards[cardId];
    if (!parent) return;

    const existingItems = parent.dedicatedBoard?.items || [];
    let isNowDone = false;

    const newItems = existingItems.map((item) => {
      if (item.id === itemId) {
        const nextStatus: EngineeringStatus = item.status === 'done' ? 'in_progress' : 'done';
        isNowDone = nextStatus === 'done';
        return {
          ...item,
          status: nextStatus,
          completedAt: isNowDone ? new Date().toISOString() : undefined,
          meta: {
            ...item.meta,
            testResult:
              item.stream === 'test'
                ? isNowDone
                  ? 'passed'
                  : 'pending'
                : item.meta?.testResult,
          },
        };
      }
      return item;
    });

    if (isNowDone) {
      triggerSafeConfetti({ particleCount: 30, spread: 55, origin: { y: 0.6 } });
    }

    onUpdateCard({
      ...parent,
      dedicatedBoard: {
        ...(parent.dedicatedBoard || { enabled: true, title: 'Dedicated Engineering Board' }),
        enabled: true,
        items: newItems,
      },
      updatedAt: new Date().toISOString(),
    });
  };

  // Delete item
  const handleDeleteItem = (cardId: string, itemId: string) => {
    const parent = cards[cardId];
    if (!parent) return;

    const existingItems = parent.dedicatedBoard?.items || [];
    const newItems = existingItems.filter((i) => i.id !== itemId);

    onUpdateCard({
      ...parent,
      dedicatedBoard: {
        ...(parent.dedicatedBoard || { enabled: true, title: 'Dedicated Engineering Board' }),
        items: newItems,
      },
      updatedAt: new Date().toISOString(),
    });
  };

  // Add new card into a stream
  const handleAddCardSubmit = (stream: EngineeringStream) => {
    if (!newCardTitle.trim()) return;

    // Pick parent card: targeted card, or selected filter card, or first card on board
    const parentId =
      targetParentCardId ||
      (selectedCardId !== 'all' ? selectedCardId : boardCardList[0]?.id);

    if (!parentId || !cards[parentId]) {
      alert('Please create or select a card on the board first.');
      return;
    }

    const parent = cards[parentId];
    const existingItems = parent.dedicatedBoard?.items || [];

    const newItem: EngineeringItem = {
      id: `eng-${stream}-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      stream,
      title: newCardTitle.trim(),
      status: 'in_progress',
      priority: 'medium',
      assigneeName: currentUser.name,
      assigneeInitials: currentUser.initials,
      assigneeColor: currentUser.color,
      createdAt: new Date().toISOString(),
    };

    onUpdateCard({
      ...parent,
      dedicatedBoard: {
        ...(parent.dedicatedBoard || { enabled: true, title: 'Dedicated Engineering Board' }),
        enabled: true,
        items: [...existingItems, newItem],
      },
      updatedAt: new Date().toISOString(),
    });

    setNewCardTitle('');
    // Keep active for rapid card entry, just like Kanban
  };

  // Drag and Drop handlers
  const handleDragStart = (e: React.DragEvent, itemId: string) => {
    e.stopPropagation();
    setDraggedItemId(itemId);
    e.dataTransfer.setData('text/plain', itemId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragEnd = () => {
    setDraggedItemId(null);
    setDragOverStream(null);
  };

  const handleColumnDragOver = (e: React.DragEvent, stream: EngineeringStream) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverStream !== stream) {
      setDragOverStream(stream);
    }
  };

  const handleColumnDrop = (e: React.DragEvent, targetStream: EngineeringStream) => {
    e.preventDefault();
    const itemId = e.dataTransfer.getData('text/plain') || draggedItemId;
    if (!itemId) return;

    const itemToMove = allItems.find((i) => i.id === itemId);
    if (!itemToMove) return;

    // If stream changed, update parent card
    if (itemToMove.stream !== targetStream) {
      const parent = cards[itemToMove.parentCard.id];
      if (!parent) return;

      const existingItems = parent.dedicatedBoard?.items || [];
      const newItems = existingItems.map((it) => {
        if (it.id === itemId) {
          return {
            ...it,
            stream: targetStream,
          };
        }
        return it;
      });

      onUpdateCard({
        ...parent,
        dedicatedBoard: {
          ...(parent.dedicatedBoard || { enabled: true, title: 'Dedicated Engineering Board' }),
          items: newItems,
        },
        updatedAt: new Date().toISOString(),
      });
    }

    setDraggedItemId(null);
    setDragOverStream(null);
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden">
      {/* Simple, clean top bar matching Kanban Header style */}
      <div className="bg-[#101214]/80 backdrop-blur-md px-4 py-2.5 border-b border-white/10 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Code2 className="w-5 h-5 text-indigo-400" />
            <h2 className="text-sm sm:text-base font-bold text-white tracking-wide">
              Engineering Board
            </h2>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              {displayItems.length} tasks
            </span>
          </div>

          {/* Simple Card Filter Dropdown */}
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-300 bg-white/5 border border-white/10 rounded-lg px-2.5 py-1">
            <span className="text-slate-400">Card:</span>
            <select
              value={selectedCardId}
              onChange={(e) => {
                setSelectedCardId(e.target.value);
                setTargetParentCardId(e.target.value !== 'all' ? e.target.value : '');
              }}
              className="bg-transparent text-white font-medium outline-none cursor-pointer text-xs"
            >
              <option value="all" className="bg-[#1e293b] text-white">
                All Cards ({boardCardList.length})
              </option>
              {boardCardList.map((c) => (
                <option key={c.id} value={c.id} className="bg-[#1e293b] text-white">
                  {c.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Right action: 1-click switch back to Kanban Board */}
        {onSwitchToKanban && (
          <button
            type="button"
            onClick={onSwitchToKanban}
            className="flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold px-3 py-1.5 rounded-lg border border-white/10 transition-colors cursor-pointer"
            title="Switch back to Kanban Board"
          >
            <ArrowRightLeft className="w-3.5 h-3.5 text-blue-400" />
            <span>Kanban Board</span>
          </button>
        )}
      </div>

      {/* Kanban-style Lists Row (Features, Bugs, Tests, Process) */}
      <div className="flex-1 flex items-start gap-3 p-4 overflow-x-auto min-h-full scrollbar-thin">
        {STREAM_COLUMNS.map((col) => {
          const colItems = displayItems.filter((it) => it.stream === col.id);
          const isDragOver = dragOverStream === col.id;
          const isInputOpen = activeNewStream === col.id;
          const Icon = col.icon;

          return (
            <div
              key={col.id}
              id={`engineering-list-${col.id}`}
              onDragOver={(e) => handleColumnDragOver(e, col.id)}
              onDrop={(e) => handleColumnDrop(e, col.id)}
              className={`w-72 sm:w-80 shrink-0 bg-[#101214] border border-white/10 rounded-xl shadow-lg flex flex-col max-h-[calc(100vh-140px)] transition-all duration-150 ${
                isDragOver ? 'ring-2 ring-indigo-500 bg-[#161a1d]' : ''
              }`}
            >
              {/* List Header */}
              <div className="p-3 pb-2 flex items-center justify-between text-slate-200 border-b border-white/5">
                <div className="flex items-center gap-2 min-w-0">
                  <Icon className={`w-4 h-4 ${col.iconColor}`} />
                  <h3 className="text-sm font-semibold text-slate-100 truncate">
                    {col.title}
                  </h3>
                  <span className="text-xs font-semibold text-slate-400 px-1.5 py-0.5 bg-white/5 rounded-full shrink-0">
                    {colItems.length}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setActiveNewStream(isInputOpen ? null : col.id);
                    setNewCardTitle('');
                  }}
                  className="p-1 rounded text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  title={`Add a card in ${col.title}`}
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Cards Container */}
              <div className="p-2 pt-2 space-y-2 overflow-y-auto custom-card-scroll flex-1 min-h-[60px]">
                {colItems.map((item) => {
                  const isDone = item.status === 'done';
                  const isDraggingThis = draggedItemId === item.id;

                  return (
                    <div
                      key={item.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, item.id)}
                      onDragEnd={handleDragEnd}
                      className={`group bg-[#22272b] hover:bg-[#282e33] border border-white/5 hover:border-white/15 rounded-lg p-2.5 shadow-sm text-slate-100 transition-all cursor-grab active:cursor-grabbing ${
                        isDraggingThis ? 'opacity-40 scale-95' : ''
                      } ${isDone ? 'bg-[#181c1f]/80' : ''}`}
                    >
                      {/* Card Main Row: Checkbox + Title + Delete */}
                      <div className="flex items-start gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleDone(item.parentCard.id, item.id)}
                          className="mt-0.5 text-slate-400 hover:text-emerald-400 shrink-0 cursor-pointer transition-colors"
                          title={isDone ? 'Mark as incomplete' : 'Mark as complete'}
                        >
                          {isDone ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <Circle className="w-4 h-4 text-slate-500 hover:text-slate-300" />
                          )}
                        </button>

                        <div className="flex-1 min-w-0">
                          <p
                            className={`text-sm leading-snug break-words ${
                              isDone ? 'line-through text-slate-400 font-normal' : 'text-slate-100 font-medium'
                            }`}
                          >
                            {item.title}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDeleteItem(item.parentCard.id, item.id)}
                          className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-rose-400 transition-opacity p-0.5 rounded cursor-pointer"
                          title="Delete card"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Card Footer Row: Parent card tag + Priority/Assignee */}
                      <div className="mt-2 flex items-center justify-between gap-1.5 text-[11px] pt-1.5 border-t border-white/5">
                        {/* Parent Card Tag (Clickable to open card overview) */}
                        <button
                          type="button"
                          onClick={() => onCardClick(item.parentCard)}
                          className="flex items-center gap-1 text-slate-400 hover:text-blue-300 bg-white/5 hover:bg-white/10 px-1.5 py-0.5 rounded truncate max-w-[170px] cursor-pointer transition-colors"
                          title={`Part of card: ${item.parentCard.title}. Click to view card.`}
                        >
                          <Tag className="w-3 h-3 shrink-0 text-blue-400" />
                          <span className="truncate">{item.parentCard.title}</span>
                        </button>

                        {/* Priority / Status pill */}
                        <div className="flex items-center gap-1 shrink-0">
                          {item.priority === 'critical' && (
                            <span className="bg-rose-500/20 text-rose-300 text-[10px] font-semibold px-1.5 py-0.2 rounded">
                              Critical
                            </span>
                          )}
                          {item.priority === 'high' && (
                            <span className="bg-amber-500/20 text-amber-300 text-[10px] font-semibold px-1.5 py-0.2 rounded">
                              High
                            </span>
                          )}

                          {/* Member Avatar */}
                          {item.assigneeInitials && (
                            <span
                              className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0"
                              style={{ backgroundColor: item.assigneeColor || '#0052cc' }}
                              title={item.assigneeName}
                            >
                              {item.assigneeInitials}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* Empty State Drop Target */}
                {colItems.length === 0 && !isInputOpen && (
                  <div className="py-8 px-3 text-center border border-dashed border-white/10 rounded-lg text-slate-500 text-xs">
                    No items in {col.title}
                  </div>
                )}

                {/* Inline Card Creator (Matches Kanban Board) */}
                {isInputOpen && (
                  <div className="bg-[#22272b] p-2.5 rounded-lg border border-blue-500/50 shadow-md space-y-2">
                    <textarea
                      placeholder={col.placeholder}
                      value={newCardTitle}
                      onChange={(e) => setNewCardTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleAddCardSubmit(col.id);
                        }
                        if (e.key === 'Escape') {
                          setActiveNewStream(null);
                          setNewCardTitle('');
                        }
                      }}
                      autoFocus
                      rows={2}
                      className="w-full bg-[#1b1f23] text-sm text-slate-100 placeholder-slate-400 p-2 rounded outline-none border border-transparent focus:border-blue-400 resize-none"
                    />

                    {/* Choose which Card this engineering item belongs to */}
                    {boardCardList.length > 1 && selectedCardId === 'all' && (
                      <div className="flex items-center gap-1.5 text-xs text-slate-400">
                        <span>For Card:</span>
                        <select
                          value={targetParentCardId || boardCardList[0]?.id}
                          onChange={(e) => setTargetParentCardId(e.target.value)}
                          className="bg-[#1b1f23] text-slate-200 border border-white/10 rounded px-1.5 py-0.5 text-xs outline-none max-w-[170px] truncate"
                        >
                          {boardCardList.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.title}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {/* Submit & Cancel Buttons */}
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleAddCardSubmit(col.id)}
                        className="bg-[#0052cc] hover:bg-[#0747a6] text-white text-xs font-semibold px-3 py-1.5 rounded transition-colors shadow cursor-pointer"
                      >
                        Add card
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveNewStream(null);
                          setNewCardTitle('');
                        }}
                        className="text-slate-400 hover:text-white p-1 rounded cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* List Footer: Add a card button when input is not active */}
              {!isInputOpen && (
                <div className="p-2 pt-0">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveNewStream(col.id);
                      setNewCardTitle('');
                    }}
                    className="w-full text-left px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add a card</span>
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
