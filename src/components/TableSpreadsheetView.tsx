import React, { useState, useMemo } from 'react';
import {
  Table as TableIcon,
  Search,
  Plus,
  Calendar,
  CheckSquare,
  Tag,
  Users,
  ArrowUpDown,
  Filter,
  CheckCircle2,
  Clock,
  AlertCircle,
  ExternalLink,
  ChevronDown,
} from 'lucide-react';
import { Board, Card, List, Member, Label } from '../types';

interface TableSpreadsheetViewProps {
  board: Board;
  cards: Record<string, Card>;
  labels: Label[];
  members: Member[];
  onCardClick: (card: Card) => void;
  onUpdateCard?: (updatedCard: Card) => void;
  onAddCard: (listId: string, title: string, dueDate?: string | null) => void;
  onMoveCard: (cardId: string, sourceListId: string, targetListId: string, newIndex: number) => void;
}

type SortField = 'title' | 'list' | 'dueDate' | 'priority';
type SortOrder = 'asc' | 'desc';

export const TableSpreadsheetView: React.FC<TableSpreadsheetViewProps> = ({
  board,
  cards,
  labels,
  members,
  onCardClick,
  onUpdateCard,
  onAddCard,
  onMoveCard,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterListId, setFilterListId] = useState<string>('all');
  const [sortField, setSortField] = useState<SortField>('list');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [newCardTitle, setNewCardTitle] = useState('');
  const [newListTarget, setNewListTarget] = useState<string>(board.lists[0]?.id || '');
  const [isAddingRow, setIsAddingRow] = useState(false);

  // Map lists for quick lookup
  const listMap = useMemo(() => {
    const map = new Map<string, List>();
    board.lists.forEach((l) => map.set(l.id, l));
    return map;
  }, [board.lists]);

  // Flatten all cards associated with this board
  const allBoardCards = useMemo(() => {
    const listCards: { card: Card; list: List }[] = [];
    board.lists.forEach((list) => {
      list.cardIds.forEach((cId) => {
        const c = cards[cId];
        if (c) {
          listCards.push({ card: c, list });
        }
      });
    });
    return listCards;
  }, [board.lists, cards]);

  // Filter and sort
  const filteredAndSorted = useMemo(() => {
    return allBoardCards
      .filter(({ card, list }) => {
        if (filterListId !== 'all' && list.id !== filterListId) return false;
        if (searchTerm.trim()) {
          const matchTitle = card.title.toLowerCase().includes(searchTerm.toLowerCase());
          const matchDesc = card.description?.toLowerCase().includes(searchTerm.toLowerCase());
          if (!matchTitle && !matchDesc) return false;
        }
        return true;
      })
      .sort((a, b) => {
        let valA = '';
        let valB = '';
        if (sortField === 'title') {
          valA = a.card.title.toLowerCase();
          valB = b.card.title.toLowerCase();
        } else if (sortField === 'list') {
          valA = a.list.title.toLowerCase();
          valB = b.list.title.toLowerCase();
        } else if (sortField === 'dueDate') {
          valA = a.card.dueDate || '9999-99-99';
          valB = b.card.dueDate || '9999-99-99';
        } else if (sortField === 'priority') {
          valA = a.card.customFields?.priority || 'Normal';
          valB = b.card.customFields?.priority || 'Normal';
        }
        if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
        if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
        return 0;
      });
  }, [allBoardCards, filterListId, searchTerm, sortField, sortOrder]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const handleCreateRow = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCardTitle.trim()) return;
    const target = newListTarget || board.lists[0]?.id;
    if (target) {
      onAddCard(target, newCardTitle.trim());
      setNewCardTitle('');
      setIsAddingRow(false);
    }
  };

  const handleListChange = (card: Card, currentListId: string, newListId: string) => {
    if (currentListId === newListId) return;
    const targetList = board.lists.find((l) => l.id === newListId);
    if (!targetList) return;
    onMoveCard(card.id, currentListId, newListId, targetList.cardIds.length);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#181a1f] text-slate-200 overflow-hidden">
      {/* Controls Bar */}
      <div className="p-3 bg-[#22272b] border-b border-slate-700/80 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-2.5 py-1.5 bg-[#181a1f] rounded-lg border border-slate-700 text-xs">
            <TableIcon className="w-4 h-4 text-sky-400" />
            <span className="font-semibold text-white">Spreadsheet View</span>
            <span className="px-1.5 py-0.2 bg-slate-800 rounded text-[11px] text-slate-400">
              {filteredAndSorted.length} cards
            </span>
          </div>

          {/* Quick List Filter */}
          <div className="flex items-center gap-1.5 text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={filterListId}
              onChange={(e) => setFilterListId(e.target.value)}
              className="bg-[#181a1f] border border-slate-700 text-xs rounded-lg px-2.5 py-1.5 text-slate-300 focus:outline-none focus:border-sky-500 cursor-pointer"
            >
              <option value="all">All Lists</option>
              {board.lists.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.title}
                </option>
              ))}
            </select>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Filter spreadsheet cards..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 pr-3 py-1.5 bg-[#181a1f] border border-slate-700 text-xs rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:border-sky-500 w-48 sm:w-64"
            />
          </div>
        </div>

        <button
          onClick={() => setIsAddingRow(true)}
          className="px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white font-medium text-xs rounded-lg flex items-center gap-1.5 shadow transition cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Card</span>
        </button>
      </div>

      {/* Quick Add Row Drawer */}
      {isAddingRow && (
        <form
          onSubmit={handleCreateRow}
          className="p-3 bg-[#1d2125] border-b border-sky-500/40 flex items-center gap-3 shrink-0"
        >
          <input
            type="text"
            placeholder="Card title..."
            value={newCardTitle}
            onChange={(e) => setNewCardTitle(e.target.value)}
            autoFocus
            className="flex-1 px-3 py-1.5 bg-[#181a1f] border border-slate-700 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
          />
          <select
            value={newListTarget}
            onChange={(e) => setNewListTarget(e.target.value)}
            className="px-2.5 py-1.5 bg-[#181a1f] border border-slate-700 text-xs rounded-lg text-slate-300 focus:outline-none"
          >
            {board.lists.map((l) => (
              <option key={l.id} value={l.id}>
                {l.title}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold cursor-pointer"
          >
            Create
          </button>
          <button
            type="button"
            onClick={() => setIsAddingRow(false)}
            className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs"
          >
            Cancel
          </button>
        </form>
      )}

      {/* Spreadsheet Table Grid */}
      <div className="flex-1 overflow-auto">
        <table className="w-full text-left border-collapse min-w-[850px]">
          <thead className="sticky top-0 z-10 bg-[#22272b] text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-700 shadow-sm">
            <tr>
              <th
                onClick={() => toggleSort('title')}
                className="py-3 px-4 cursor-pointer hover:text-white transition w-[35%]"
              >
                <div className="flex items-center gap-1.5">
                  <span>Card Title</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-500" />
                </div>
              </th>
              <th
                onClick={() => toggleSort('list')}
                className="py-3 px-3 cursor-pointer hover:text-white transition w-[18%]"
              >
                <div className="flex items-center gap-1.5">
                  <span>List / Status</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-500" />
                </div>
              </th>
              <th
                onClick={() => toggleSort('dueDate')}
                className="py-3 px-3 cursor-pointer hover:text-white transition w-[16%]"
              >
                <div className="flex items-center gap-1.5">
                  <span>Due Date</span>
                  <ArrowUpDown className="w-3 h-3 text-slate-500" />
                </div>
              </th>
              <th className="py-3 px-3 w-[15%]">Labels</th>
              <th className="py-3 px-3 w-[10%]">Members</th>
              <th className="py-3 px-3 text-right w-[6%]">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80 text-xs text-slate-200">
            {filteredAndSorted.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-slate-500">
                  No cards found matching current filters.
                </td>
              </tr>
            ) : (
              filteredAndSorted.map(({ card, list }) => {
                const cardLabels = (card.labelIds || [])
                  .map((id) => labels.find((l) => l.id === id))
                  .filter(Boolean) as Label[];

                const cardMembers = (card.memberIds || [])
                  .map((id) => members.find((m) => m.id === id))
                  .filter(Boolean) as Member[];

                let totalChecklist = 0;
                let completedChecklist = 0;
                card.checklists?.forEach((cl) => {
                  cl.items?.forEach((i) => {
                    totalChecklist++;
                    if (i.completed) completedChecklist++;
                  });
                });

                const isOverdue =
                  card.dueDate &&
                  !card.dueComplete &&
                  new Date(card.dueDate).getTime() < Date.now();

                return (
                  <tr
                    key={card.id}
                    className="hover:bg-[#22272b]/60 transition-colors group cursor-pointer"
                  >
                    {/* Card Title & Checklists */}
                    <td
                      onClick={() => onCardClick(card)}
                      className="py-3 px-4 font-medium text-white flex items-center gap-2.5"
                    >
                      {card.coverColor && (
                        <span
                          className="w-2.5 h-6 rounded-sm shrink-0"
                          style={{ background: card.coverColor }}
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="truncate group-hover:text-sky-400 transition">
                          {card.title}
                        </div>
                        {totalChecklist > 0 && (
                          <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-0.5">
                            <CheckSquare className="w-3 h-3 text-slate-500" />
                            <span>
                              {completedChecklist}/{totalChecklist} done
                            </span>
                          </div>
                        )}
                      </div>
                    </td>

                    {/* List Dropdown */}
                    <td className="py-3 px-3">
                      <select
                        value={list.id}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => handleListChange(card, list.id, e.target.value)}
                        className="bg-[#181a1f] border border-slate-700/80 rounded px-2 py-1 text-xs text-slate-300 focus:outline-none focus:border-sky-500 cursor-pointer"
                      >
                        {board.lists.map((l) => (
                          <option key={l.id} value={l.id}>
                            {l.title}
                          </option>
                        ))}
                      </select>
                    </td>

                    {/* Due Date */}
                    <td onClick={() => onCardClick(card)} className="py-3 px-3">
                      {card.dueDate ? (
                        <div
                          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium ${
                            card.dueComplete
                              ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-800/50'
                              : isOverdue
                              ? 'bg-rose-950/60 text-rose-300 border border-rose-800/50'
                              : 'bg-slate-800 text-slate-300 border border-slate-700'
                          }`}
                        >
                          {card.dueComplete ? (
                            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                          ) : isOverdue ? (
                            <AlertCircle className="w-3 h-3 text-rose-400" />
                          ) : (
                            <Clock className="w-3 h-3 text-slate-400" />
                          )}
                          <span>{card.dueDate.split('T')[0]}</span>
                        </div>
                      ) : (
                        <span className="text-slate-600 text-xs">No date</span>
                      )}
                    </td>

                    {/* Labels */}
                    <td onClick={() => onCardClick(card)} className="py-3 px-3">
                      <div className="flex flex-wrap gap-1 max-w-[180px]">
                        {cardLabels.length > 0 ? (
                          cardLabels.map((lbl) => (
                            <span
                              key={lbl.id}
                              className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${lbl.bgClass || 'bg-slate-800'} ${lbl.textClass || 'text-slate-200'}`}
                            >
                              {lbl.name}
                            </span>
                          ))
                        ) : (
                          <span className="text-slate-600 text-xs">-</span>
                        )}
                      </div>
                    </td>

                    {/* Members */}
                    <td onClick={() => onCardClick(card)} className="py-3 px-3">
                      <div className="flex items-center -space-x-1.5 overflow-hidden">
                        {cardMembers.length > 0 ? (
                          cardMembers.map((m) => (
                            <div
                              key={m.id}
                              title={m.name}
                              className="w-6 h-6 rounded-full border border-slate-900 flex items-center justify-center text-[10px] font-bold text-white shrink-0 shadow-sm"
                              style={{ backgroundColor: m.color || '#3b82f6' }}
                            >
                              {m.initials}
                            </div>
                          ))
                        ) : (
                          <span className="text-slate-600 text-xs">-</span>
                        )}
                      </div>
                    </td>

                    {/* Action */}
                    <td className="py-3 px-3 text-right">
                      <button
                        onClick={() => onCardClick(card)}
                        title="Open Card Details"
                        className="p-1 hover:bg-slate-700 text-slate-400 hover:text-white rounded transition cursor-pointer"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
