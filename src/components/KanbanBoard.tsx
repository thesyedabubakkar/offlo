import React, { useState, useRef, useEffect } from 'react';
import {
  Plus,
  MoreHorizontal,
  X,
  Sparkles,
  Calendar,
  Trash2,
  Copy,
  ArrowRightLeft
} from 'lucide-react';
import { Board, Card, List, Label, Member } from '../types';
import { CardItem } from './CardItem';
import { parseNaturalDate } from '../utils/emailService';

interface KanbanBoardProps {
  board: Board;
  cards: Record<string, Card>;
  labels: Label[];
  members: Member[];
  searchQuery: string;
  activeFilterLabelId: string | null;
  onCardClick: (card: Card, initialTab?: 'overview' | 'engineering') => void;
  onUpdateCard?: (updatedCard: Card) => void;
  onAddCard: (listId: string, title: string, dueDate?: string) => void;
  onDeleteCard?: (cardId: string) => void;
  onAddList: (title: string) => void;
  onDeleteList: (listId: string) => void;
  onUpdateListTitle: (listId: string, title: string) => void;
  onMoveCard: (cardId: string, sourceListId: string, destListId: string, newIndex: number) => void;
  onMoveList: (sourceIndex: number, destIndex: number) => void;
  onSendAutomatedEmail?: (
    triggerType: 'card_assigned' | 'due_date_set' | 'comment_added' | 'card_completed',
    recipient?: Member,
    cardTitle?: string,
    details?: string
  ) => void;
}

const KanbanBoardComponent: React.FC<KanbanBoardProps> = ({
  board,
  cards,
  labels,
  members,
  searchQuery,
  activeFilterLabelId,
  activeFilterMemberId,
  onCardClick,
  onUpdateCard,
  onAddCard,
  onDeleteCard,
  onAddList,
  onDeleteList,
  onUpdateListTitle,
  onMoveCard,
  onMoveList,
  onSendAutomatedEmail,
}) => {
  // State for inline card creation per list
  const [activeNewCardListId, setActiveNewCardListId] = useState<string | null>(
    // Start with list-4 (Google alternatives) open as seen in user's screenshot!
    board.lists.find((l) => l.title === 'Google alternatives')?.id || null
  );
  const [newCardTitle, setNewCardTitle] = useState('');
  const [manualDueDate, setManualDueDate] = useState<string | null>(null);
  const [showTipBox, setShowTipBox] = useState(true);
  const composerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll the composer into view when opened or activated on mobile
  useEffect(() => {
    if (activeNewCardListId && composerRef.current) {
      const timer = setTimeout(() => {
        composerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 120);
      return () => clearTimeout(timer);
    }
  }, [activeNewCardListId]);

  // State for inline new list creation
  const [isAddingList, setIsAddingList] = useState(false);
  const [newListTitle, setNewListTitle] = useState('');

  // Editing list title
  const [editingListId, setEditingListId] = useState<string | null>(null);
  const [editingListTitle, setEditingListTitle] = useState('');

  // Drag states
  const [draggedCardId, setDraggedCardId] = useState<string | null>(null);
  const [dragOverListId, setDragOverListId] = useState<string | null>(null);
  const [draggedListIndex, setDraggedListIndex] = useState<number | null>(null);
  const [activeListMenuId, setActiveListMenuId] = useState<string | null>(null);
  const [copiedListId, setCopiedListId] = useState<string | null>(null);

  const handleCopyList = (list: List) => {
    const listCards = list.cardIds
      .map((id) => cards[id])
      .filter(Boolean);

    let text = `📋 ${list.title} (${listCards.length} cards):\n\n`;
    listCards.forEach((c, idx) => {
      text += `${idx + 1}. ${c.title}\n`;
      if (c.description) {
        text += `   Description: ${c.description}\n`;
      }
      if (c.checklists && c.checklists.length > 0) {
        c.checklists.forEach((cl) => {
          cl.items.forEach((item) => {
            text += `   [${item.completed ? 'x' : ' '}] ${item.text}\n`;
          });
        });
      }
      text += '\n';
    });

    navigator.clipboard.writeText(text.trim());
    setCopiedListId(list.id);
    setTimeout(() => setCopiedListId(null), 2000);
    setActiveListMenuId(null);
  };

  // Filter cards based on search query, active label filter, and active member filter
  const filterCard = (card: Card): boolean => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchesTitle = card.title.toLowerCase().includes(q);
      const matchesDesc = card.description?.toLowerCase().includes(q);
      const matchesLabel = card.labelIds.some((lblId) => {
        const lbl = labels.find((l) => l.id === lblId);
        return lbl?.name.toLowerCase().includes(q);
      });
      if (!matchesTitle && !matchesDesc && !matchesLabel) return false;
    }

    if (activeFilterLabelId && !card.labelIds.includes(activeFilterLabelId)) {
      return false;
    }

    if (activeFilterMemberId && !card.memberIds.includes(activeFilterMemberId)) {
      return false;
    }

    return true;
  };

  const handleCardSubmit = (listId: string) => {
    if (!newCardTitle.trim()) return;
    const { title, detectedDate } = parseNaturalDate(newCardTitle.trim());
    const finalDueDate = manualDueDate || detectedDate;
    onAddCard(listId, title, finalDueDate);
    setNewCardTitle('');
    setManualDueDate(null);
    // keep input active for rapid entry
  };

  const handleListSubmit = () => {
    if (!newListTitle.trim()) return;
    onAddList(newListTitle.trim());
    setNewListTitle('');
    setIsAddingList(false);
  };

  // Drag Card Handlers
  const handleCardDragStart = (e: React.DragEvent, cardId: string) => {
    e.stopPropagation();
    setDraggedCardId(cardId);
    e.dataTransfer.setData('text/plain', cardId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleCardDragEnd = () => {
    setDraggedCardId(null);
    setDragOverListId(null);
  };

  const handleListDragOver = (e: React.DragEvent, listId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverListId !== listId) {
      setDragOverListId(listId);
    }
  };

  const handleListDrop = (e: React.DragEvent, targetListId: string) => {
    e.preventDefault();
    const cardId = e.dataTransfer.getData('text/plain') || draggedCardId;
    if (cardId && cards[cardId]) {
      const sourceListId = cards[cardId].listId;
      const targetList = board.lists.find((l) => l.id === targetListId);
      const targetIndex = targetList ? targetList.cardIds.length : 0;
      onMoveCard(cardId, sourceListId, targetListId, targetIndex);
    }
    setDraggedCardId(null);
    setDragOverListId(null);
  };

  // Drag List Reordering Handlers
  const handleListHeaderDragStart = (e: React.DragEvent, index: number) => {
    setDraggedListIndex(index);
    e.dataTransfer.setData('application/list-index', index.toString());
  };

  const handleListHeaderDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    if (draggedListIndex !== null && draggedListIndex !== targetIndex) {
      onMoveList(draggedListIndex, targetIndex);
    }
    setDraggedListIndex(null);
  };

  return (
    <div className="flex-1 overflow-x-auto overflow-y-hidden p-2.5 sm:p-4 pb-20 select-text scroll-smooth">
      <div className="flex items-start gap-3 h-full min-h-[calc(100vh-140px)] snap-x snap-mandatory sm:snap-none">
        {board.lists.map((list, listIndex) => {
          const listCards = list.cardIds
            .map((id) => cards[id])
            .filter(Boolean)
            .filter(filterCard);

          const isCardInputOpen = activeNewCardListId === list.id;
          const isDragOver = dragOverListId === list.id;

          return (
            <div
              key={list.id}
              id={`list-${list.id}`}
              onDragOver={(e) => handleListDragOver(e, list.id)}
              onDrop={(e) => handleListDrop(e, list.id)}
              className={`w-[82vw] xs:w-[78vw] sm:w-72 max-w-[300px] shrink-0 snap-center bg-[#101214] border border-white/10 rounded-xl shadow-lg flex flex-col max-h-[calc(100vh-160px)] transition-all duration-150 ${
                isDragOver ? 'ring-2 ring-blue-500 bg-[#161a1d]' : ''
              }`}
            >
              {/* List Header */}
              <div
                draggable
                onDragStart={(e) => handleListHeaderDragStart(e, listIndex)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => handleListHeaderDrop(e, listIndex)}
                className="p-3 pb-2 flex items-center justify-between cursor-grab active:cursor-grabbing text-slate-200 border-b border-white/5"
              >
                {/* Title and card count badge */}
                <div className="flex items-center gap-2 flex-1 min-w-0 mr-2">
                  {editingListId === list.id ? (
                    <input
                      type="text"
                      value={editingListTitle}
                      onChange={(e) => setEditingListTitle(e.target.value)}
                      onBlur={() => {
                        if (editingListTitle.trim()) {
                          onUpdateListTitle(list.id, editingListTitle.trim());
                        }
                        setEditingListId(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          if (editingListTitle.trim()) {
                            onUpdateListTitle(list.id, editingListTitle.trim());
                          }
                          setEditingListId(null);
                        }
                        if (e.key === 'Escape') setEditingListId(null);
                      }}
                      autoFocus
                      className="text-sm font-semibold bg-white/10 px-2 py-0.5 rounded text-white outline-none w-full border border-blue-400"
                    />
                  ) : (
                    <h3
                      onClick={() => {
                        if (window.getSelection()?.toString().trim().length) return;
                        setEditingListId(list.id);
                        setEditingListTitle(list.title);
                      }}
                      onMouseDown={(e) => e.stopPropagation()}
                      className="text-sm font-semibold text-slate-100 truncate cursor-text select-text hover:bg-white/10 px-1 py-0.5 rounded transition-colors"
                      title="Click to rename list (or highlight to copy)"
                    >
                      {list.title}
                    </h3>
                  )}

                  {/* Card counter pill matching screenshot */}
                  <span className="text-xs font-semibold text-slate-400 px-1.5 py-0.5 bg-white/5 rounded-full shrink-0 select-none">
                    {listCards.length}
                  </span>
                </div>

                {/* List Action Dots Menu */}
                <div className="relative">
                  <button
                    onClick={() =>
                      setActiveListMenuId(
                        activeListMenuId === list.id ? null : list.id
                      )
                    }
                    className="p-1 rounded text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                    title="List actions"
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </button>

                  {activeListMenuId === list.id && (
                    <div className="absolute right-0 top-full mt-1 w-48 bg-[#1e293b] border border-white/10 rounded-lg shadow-xl py-1 z-30 text-slate-200">
                      <button
                        onClick={() => handleCopyList(list)}
                        className="w-full text-left px-3 py-1.5 text-xs hover:bg-white/10 flex items-center gap-2 cursor-pointer text-emerald-400 font-medium"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>{copiedListId === list.id ? 'Copied to clipboard!' : 'Copy all cards in list'}</span>
                      </button>
                      <button
                        onClick={() => {
                          setActiveNewCardListId(list.id);
                          setActiveListMenuId(null);
                        }}
                        className="w-full text-left px-3 py-1.5 text-xs hover:bg-white/10 flex items-center gap-2 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5 text-blue-400" />
                        <span>Add card...</span>
                      </button>
                      <button
                        onClick={() => {
                          setEditingListId(list.id);
                          setEditingListTitle(list.title);
                          setActiveListMenuId(null);
                        }}
                        className="w-full text-left px-3 py-1.5 text-xs hover:bg-white/10 flex items-center gap-2 cursor-pointer"
                      >
                        <ArrowRightLeft className="w-3.5 h-3.5 text-amber-400" />
                        <span>Rename list</span>
                      </button>
                      <button
                        onClick={() => {
                          onDeleteList(list.id);
                          setActiveListMenuId(null);
                        }}
                        className="w-full text-left px-3 py-1.5 text-xs hover:bg-white/10 flex items-center gap-2 text-rose-400 cursor-pointer border-t border-white/5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete list</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Cards Container with smooth scrolling & mobile dock clearance */}
              <div className="p-2 pb-36 sm:pb-16 space-y-2 overflow-y-auto flex-1 custom-card-scroll">
                {listCards.map((card) => (
                  <CardItem
                    key={card.id}
                    card={card}
                    labels={labels}
                    members={members}
                    onClick={() => onCardClick(card)}
                    onOpenEngineering={() => onCardClick(card, 'engineering')}
                    onDeleteCard={onDeleteCard}
                    onUpdateCard={onUpdateCard}
                    onDragStart={handleCardDragStart}
                    onDragEnd={handleCardDragEnd}
                    isDragging={draggedCardId === card.id}
                    onSendAutomatedEmail={onSendAutomatedEmail}
                    onMoveLeft={
                      listIndex > 0
                        ? () => onMoveCard(card.id, list.id, board.lists[listIndex - 1].id, 0)
                        : undefined
                    }
                    onMoveRight={
                      listIndex < board.lists.length - 1
                        ? () => onMoveCard(card.id, list.id, board.lists[listIndex + 1].id, 0)
                        : undefined
                    }
                  />
                ))}

                {/* Inline Card Creator (Optimized for Mobile Keyboards & Touch Clearance) */}
                {isCardInputOpen && (() => {
                  const parsedDate = parseNaturalDate(newCardTitle);
                  const effectiveDueDate = manualDueDate || parsedDate.detectedDate;
                  const effectiveDateLabel = manualDueDate
                    ? (manualDueDate === `${new Date().getFullYear()}-09-30` ? '30 Sept' : manualDueDate)
                    : parsedDate.dateLabel;

                  return (
                    <div ref={composerRef} className="bg-[#22272b] p-2.5 rounded-lg border border-blue-500/60 shadow-lg space-y-2 transition-all">
                      <textarea
                        placeholder="Enter card title (e.g. 'Fix bug tomorrow')"
                        value={newCardTitle}
                        onChange={(e) => setNewCardTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleCardSubmit(list.id);
                          }
                          if (e.key === 'Escape') {
                            setActiveNewCardListId(null);
                            setManualDueDate(null);
                          }
                        }}
                        autoFocus
                        rows={2}
                        enterKeyHint="done"
                        className="w-full bg-[#1b1f23] text-sm text-slate-100 placeholder-slate-400 p-2 rounded outline-none border border-transparent focus:border-blue-400 resize-none min-h-[52px]"
                      />

                      {/* Primary Actions Row (Directly below textarea so it's NEVER hidden by keyboard or dock) */}
                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleCardSubmit(list.id)}
                            className="bg-[#0052cc] hover:bg-[#0747a6] active:scale-95 text-white text-xs font-semibold px-3 py-1.5 rounded transition shadow cursor-pointer flex items-center gap-1.5"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add card</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveNewCardListId(null);
                              setNewCardTitle('');
                              setManualDueDate(null);
                            }}
                            className="text-slate-400 hover:text-white p-1.5 rounded hover:bg-white/10 transition cursor-pointer"
                            title="Cancel"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Calendar Quick Picker */}
                        <label
                          className="relative inline-flex items-center gap-1 px-2.5 py-1 text-[11px] bg-blue-600/25 hover:bg-blue-600/40 border border-blue-500/40 text-blue-200 hover:text-white rounded transition cursor-pointer font-medium"
                          title="Pick due date from calendar"
                        >
                          <Calendar className="w-3.5 h-3.5 text-blue-400" />
                          <span>Date ▾</span>
                          <input
                            type="date"
                            value={effectiveDueDate || ''}
                            onChange={(e) => setManualDueDate(e.target.value)}
                            className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                          />
                        </label>
                      </div>

                      {/* Live Due Date Indicator Pill */}
                      {effectiveDueDate && (
                        <div className="flex items-center gap-1.5 bg-blue-500/20 border border-blue-400/40 text-blue-200 text-xs px-2.5 py-1 rounded-md">
                          <Calendar className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                          <span className="font-semibold">
                            Due: {effectiveDateLabel || effectiveDueDate}
                          </span>
                          <span className="text-[10px] text-blue-300">({effectiveDueDate})</span>
                          <button
                            type="button"
                            onClick={() => {
                              setManualDueDate(null);
                              if (parsedDate.detectedDate) {
                                setNewCardTitle(parsedDate.title);
                              }
                            }}
                            className="ml-auto text-blue-300 hover:text-white p-0.5 rounded cursor-pointer"
                            title="Remove due date"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}

                      {/* Quick Due Date Presets - Compact Single Row */}
                      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-0.5 text-[11px]">
                        <span className="text-slate-400 shrink-0 text-[10px] uppercase tracking-wider font-medium">Quick:</span>
                        <button
                          type="button"
                          onClick={() => {
                            const tomorrow = new Date();
                            tomorrow.setDate(tomorrow.getDate() + 1);
                            setManualDueDate(tomorrow.toISOString().split('T')[0]);
                          }}
                          className="px-2 py-0.5 whitespace-nowrap bg-white/10 hover:bg-white/20 text-slate-200 hover:text-white rounded transition cursor-pointer"
                        >
                          Tomorrow
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const currentYear = new Date().getFullYear();
                            setManualDueDate(`${currentYear}-09-30`);
                          }}
                          className="px-2 py-0.5 whitespace-nowrap bg-white/10 hover:bg-white/20 text-slate-200 hover:text-white rounded transition cursor-pointer"
                        >
                          30 Sept
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const d = new Date();
                            const day = d.getDay();
                            const diff = (5 + 7 - day) % 7 || 7;
                            d.setDate(d.getDate() + diff);
                            setManualDueDate(d.toISOString().split('T')[0]);
                          }}
                          className="px-2 py-0.5 whitespace-nowrap bg-white/10 hover:bg-white/20 text-slate-200 hover:text-white rounded transition cursor-pointer"
                        >
                          Next Friday
                        </button>
                      </div>

                      {/* Helpful Date Assistant Tooltip Banner (Hidden on mobile to save critical screen real estate) */}
                      {showTipBox && (
                        <div className="hidden sm:block bg-[#1b1f23] border border-white/10 p-2.5 rounded-md text-xs text-slate-300 relative group mt-1">
                          <button
                            onClick={() => setShowTipBox(false)}
                            className="absolute top-1.5 right-1.5 text-slate-500 hover:text-white p-0.5 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                          <p className="font-semibold text-white flex items-center gap-1.5 mb-1">
                            <Calendar className="w-3.5 h-3.5 text-blue-400" />
                            <span>Add due dates as you write or pick calendar</span>
                          </p>
                          <p className="text-slate-400 text-[11px] leading-relaxed">
                            Type <span className="text-blue-300 font-semibold">"tomorrow"</span> or <span className="text-blue-300 font-semibold">"30 Sept"</span> right in the title to auto-set due date!
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>

              {/* List Footer: Add a card button when input not active */}
              {!isCardInputOpen && (
                <div className="p-2 pt-0">
                  <button
                    onClick={() => {
                      setActiveNewCardListId(list.id);
                      setNewCardTitle('');
                    }}
                    className="w-full text-left px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 rounded-lg flex items-center justify-between transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-1.5">
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add a card</span>
                    </div>
                  </button>
                </div>
              )}
            </div>
          );
        })}

        {/* Add Another List Column */}
        <div className="w-72 shrink-0">
          {isAddingList ? (
            <div className="bg-[#101214] border border-white/15 p-3 rounded-xl shadow-lg space-y-2">
              <input
                type="text"
                placeholder="Enter list title..."
                value={newListTitle}
                onChange={(e) => setNewListTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleListSubmit();
                  if (e.key === 'Escape') setIsAddingList(false);
                }}
                autoFocus
                className="w-full bg-[#1b1f23] text-sm text-slate-100 placeholder-slate-400 px-3 py-1.5 rounded outline-none border border-blue-400"
              />
              <div className="flex items-center gap-2">
                <button
                  onClick={handleListSubmit}
                  className="bg-[#0052cc] hover:bg-[#0747a6] text-white text-xs font-semibold px-3 py-1.5 rounded transition-colors shadow cursor-pointer"
                >
                  Add list
                </button>
                <button
                  onClick={() => {
                    setIsAddingList(false);
                    setNewListTitle('');
                  }}
                  className="text-slate-400 hover:text-white p-1 rounded cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <button
              id="btn-add-another-list"
              onClick={() => setIsAddingList(true)}
              className="w-full bg-white/15 hover:bg-white/20 text-white text-sm font-semibold px-4 py-2.5 rounded-xl backdrop-blur-xs flex items-center gap-2 transition-all shadow cursor-pointer border border-white/10"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Add another list</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export const KanbanBoard = React.memo(KanbanBoardComponent);
