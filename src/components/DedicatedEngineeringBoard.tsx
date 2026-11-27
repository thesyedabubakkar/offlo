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
  Tag
} from 'lucide-react';
import { triggerSafeConfetti } from '../utils/safeConfetti';
import {
  Card,
  Member,
  EngineeringItem,
  EngineeringStream,
  EngineeringStatus,
  CardDedicatedBoard
} from '../types';

interface DedicatedEngineeringBoardProps {
  card: Card;
  members: Member[];
  currentUser: Member;
  onUpdateCard: (updatedCard: Card) => void;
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
  iconColor: string;
  placeholder: string;
}

const STREAM_COLUMNS: StreamColumnDef[] = [
  {
    id: 'feature',
    title: 'Features',
    icon: Code2,
    iconColor: 'text-cyan-400',
    placeholder: 'Add a feature task...',
  },
  {
    id: 'bug',
    title: 'Bugs',
    icon: Bug,
    iconColor: 'text-rose-400',
    placeholder: 'Report a bug or defect...',
  },
  {
    id: 'test',
    title: 'Tests',
    icon: TestTube2,
    iconColor: 'text-emerald-400',
    placeholder: 'Add a test verification...',
  },
  {
    id: 'process',
    title: 'Process',
    icon: Workflow,
    iconColor: 'text-purple-400',
    placeholder: 'Add SDLC / process step...',
  },
];

export const DedicatedEngineeringBoard: React.FC<DedicatedEngineeringBoardProps> = ({
  card,
  currentUser,
  onUpdateCard,
}) => {
  const boardData: CardDedicatedBoard = card.dedicatedBoard || {
    enabled: true,
    title: 'Dedicated Engineering Board',
    items: [],
  };

  const items = boardData.items || [];

  // Active inline input per column
  const [activeNewStream, setActiveNewStream] = useState<EngineeringStream | null>(null);
  const [newCardTitle, setNewCardTitle] = useState('');

  // Drag and drop states
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);
  const [dragOverStream, setDragOverStream] = useState<EngineeringStream | null>(null);

  const updateBoardItems = (newItems: EngineeringItem[]) => {
    onUpdateCard({
      ...card,
      dedicatedBoard: {
        ...boardData,
        enabled: true,
        items: newItems,
      },
      updatedAt: new Date().toISOString(),
    });
  };

  // Toggle item done
  const handleToggleDone = (itemId: string) => {
    let isNowDone = false;
    const newItems = items.map((item) => {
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

    updateBoardItems(newItems);
  };

  // Delete item
  const handleDeleteItem = (itemId: string) => {
    updateBoardItems(items.filter((i) => i.id !== itemId));
  };

  // Add new card into a stream
  const handleAddCardSubmit = (stream: EngineeringStream) => {
    if (!newCardTitle.trim()) return;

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

    updateBoardItems([...items, newItem]);
    setNewCardTitle('');
  };

  // Drag and drop
  const handleDragStart = (e: React.DragEvent, itemId: string) => {
    e.stopPropagation();
    setDraggedItemId(itemId);
    e.dataTransfer.setData('text/plain', itemId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleColumnDrop = (e: React.DragEvent, targetStream: EngineeringStream) => {
    e.preventDefault();
    const itemId = e.dataTransfer.getData('text/plain') || draggedItemId;
    if (!itemId) return;

    const newItems = items.map((it) => {
      if (it.id === itemId) {
        return {
          ...it,
          stream: targetStream,
        };
      }
      return it;
    });

    updateBoardItems(newItems);
    setDraggedItemId(null);
    setDragOverStream(null);
  };

  return (
    <div className="space-y-4">
      {/* Header Info */}
      <div className="flex items-center justify-between border-b border-stone-200 pb-3">
        <div className="flex items-center gap-2">
          <Code2 className="w-5 h-5 text-indigo-600" />
          <h3 className="text-sm font-bold text-stone-900">Dedicated Engineering Board</h3>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-stone-200/70 text-stone-700">
            {items.length} tasks
          </span>
        </div>
      </div>

      {/* 4 Clean Kanban Columns in a responsive grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {STREAM_COLUMNS.map((col) => {
          const colItems = items.filter((it) => it.stream === col.id);
          const isDragOver = dragOverStream === col.id;
          const isInputOpen = activeNewStream === col.id;
          const Icon = col.icon;

          return (
            <div
              key={col.id}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverStream(col.id);
              }}
              onDrop={(e) => handleColumnDrop(e, col.id)}
              className={`bg-stone-100/70 border border-stone-200/90 rounded-xl p-2.5 flex flex-col min-h-[160px] transition-all ${
                isDragOver ? 'ring-2 ring-indigo-500 bg-stone-200/50' : ''
              }`}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-stone-200">
                <div className="flex items-center gap-1.5">
                  <Icon className={`w-3.5 h-3.5 ${col.iconColor}`} />
                  <span className="text-xs font-bold text-stone-800">{col.title}</span>
                  <span className="text-[10px] font-semibold text-stone-600 bg-stone-200 px-1.5 py-0.2 rounded-full">
                    {colItems.length}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setActiveNewStream(isInputOpen ? null : col.id);
                    setNewCardTitle('');
                  }}
                  className="p-0.5 text-stone-500 hover:text-stone-800 hover:bg-stone-200/60 rounded cursor-pointer transition-colors"
                  title={`Add ${col.title}`}
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Cards List */}
              <div className="space-y-1.5 flex-1 overflow-y-auto max-h-[300px] custom-card-scroll">
                {colItems.map((item) => {
                  const isDone = item.status === 'done';
                  const isDraggingThis = draggedItemId === item.id;

                  return (
                    <div
                      key={item.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, item.id)}
                      className={`group bg-white hover:bg-stone-50 border border-stone-200/90 rounded-lg p-2 text-stone-800 transition-all cursor-grab shadow-2xs ${
                        isDraggingThis ? 'opacity-40' : ''
                      } ${isDone ? 'bg-stone-50/80' : ''}`}
                    >
                      <div className="flex items-start gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleDone(item.id)}
                          className="mt-0.5 text-stone-400 hover:text-emerald-600 shrink-0 cursor-pointer"
                        >
                          {isDone ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Circle className="w-3.5 h-3.5 text-stone-400 hover:text-stone-600" />
                          )}
                        </button>

                        <span
                          className={`text-xs flex-1 break-words leading-tight ${
                            isDone ? 'line-through text-stone-400' : 'text-stone-800 font-medium'
                          }`}
                        >
                          {item.title}
                        </span>

                        <button
                          type="button"
                          onClick={() => handleDeleteItem(item.id)}
                          className="opacity-0 group-hover:opacity-100 text-stone-400 hover:text-rose-600 transition-opacity p-0.5 rounded cursor-pointer"
                          title="Delete task"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}

                {colItems.length === 0 && !isInputOpen && (
                  <div className="py-4 text-center text-stone-400 text-[11px] border border-dashed border-stone-300 rounded">
                    No {col.title.toLowerCase()}
                  </div>
                )}

                {/* Inline Card Input */}
                {isInputOpen && (
                  <div className="bg-white p-2 rounded-lg border border-blue-400 shadow-xs space-y-1.5">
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
                      className="w-full bg-stone-50 text-xs text-stone-900 placeholder-stone-400 p-1.5 rounded outline-none border border-stone-200 focus:border-blue-500 resize-none"
                    />
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleAddCardSubmit(col.id)}
                        className="bg-[#0052cc] hover:bg-[#0747a6] text-white text-[11px] font-semibold px-2.5 py-1 rounded cursor-pointer shadow-xs"
                      >
                        Add card
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveNewStream(null);
                          setNewCardTitle('');
                        }}
                        className="text-stone-400 hover:text-stone-700 p-1 rounded cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Add a card footer button */}
              {!isInputOpen && (
                <div className="pt-2 mt-auto">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveNewStream(col.id);
                      setNewCardTitle('');
                    }}
                    className="w-full text-left px-2 py-1 text-[11px] font-medium text-stone-500 hover:text-stone-800 hover:bg-stone-200/60 rounded flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Plus className="w-3 h-3" />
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
