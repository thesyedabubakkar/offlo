import React, { useState } from 'react';
import { X, Layers, Plus, Star, Check, Search, FolderKanban, ArrowLeft, Link2 } from 'lucide-react';
import { Board, Workspace } from '../types';
import { BOARD_BACKGROUND_PRESETS } from '../data/initialData';
import { useModalBackNavigation } from '../hooks/useModalBackNavigation';

interface BoardSwitcherModalProps {
  boards: Board[];
  currentBoard: Board;
  workspace: Workspace;
  onSelectBoard: (board: Board) => void;
  onCreateBoard: (title: string, background: string) => void;
  onJoinLink?: (urlOrCode: string) => void;
  onClose: () => void;
}

export const BoardSwitcherModal: React.FC<BoardSwitcherModalProps> = ({
  boards,
  currentBoard,
  workspace,
  onSelectBoard,
  onCreateBoard,
  onJoinLink,
  onClose,
}) => {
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

  const [isCreating, setIsCreating] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const [joinUrlInput, setJoinUrlInput] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [selectedBg, setSelectedBg] = useState(BOARD_BACKGROUND_PRESETS[0].bg);
  const [search, setSearch] = useState('');

  const filteredBoards = boards.filter((b) =>
    b.title.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onCreateBoard(newTitle.trim(), selectedBg);
    setIsCreating(false);
    setNewTitle('');
  };

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinUrlInput.trim() || !onJoinLink) return;
    onJoinLink(joinUrlInput.trim());
    setIsJoining(false);
    setJoinUrlInput('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 overscroll-contain animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#FAF8F5] border border-stone-200/90 rounded-t-3xl sm:rounded-2xl w-full max-w-lg shadow-2xl text-stone-800 flex flex-col max-h-[94vh] sm:max-h-[90vh] overflow-hidden overscroll-contain animate-in slide-in-from-bottom-8 sm:zoom-in-95"
      >
        {/* Mobile Swipe Grab Handle */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="sm:hidden w-full pt-3 pb-1 flex justify-center cursor-grab active:cursor-grabbing bg-[#F5F1EB]"
        >
          <div className="w-12 h-1.5 bg-stone-300 rounded-full" />
        </div>

        {/* Header */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="p-3 sm:p-4 pb-2 sm:pb-3 border-b border-stone-200/80 flex items-center justify-between bg-[#F5F1EB]"
        >
          <div className="flex items-center gap-2">
            {/* Dedicated In-App Back Button */}
            <button
              onClick={onClose}
              className="flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-stone-700 bg-white hover:bg-stone-100 active:scale-95 rounded-lg transition-all cursor-pointer border border-stone-200 shadow-xs shrink-0"
              title="Back (Esc / Swipe down)"
            >
              <ArrowLeft className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Back</span>
            </button>

            <Layers className="w-5 h-5 text-blue-600" />
            <div>
              <h3 className="text-sm font-bold text-stone-900">Switch Boards</h3>
              <p className="text-xs text-stone-500">{workspace.name}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-stone-400 hover:text-stone-700 p-1 rounded-lg hover:bg-stone-200/50 cursor-pointer transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto custom-card-scroll flex-1">
          {isCreating ? (
            /* Create New Board Form */
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-stone-700 block mb-1">
                  Board Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. Q4 Sprint, Growth Marketing"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  autoFocus
                  required
                  className="w-full bg-white text-sm text-stone-900 px-3 py-2 rounded-lg border border-stone-300 outline-none focus:border-blue-500 shadow-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-stone-700 block mb-1.5">
                  Background Theme
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {BOARD_BACKGROUND_PRESETS.slice(0, 8).map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setSelectedBg(preset.bg)}
                      className={`h-14 rounded-lg cursor-pointer transition-all border flex items-center justify-center ${
                        selectedBg === preset.bg
                          ? 'border-blue-600 ring-2 ring-blue-500 scale-105 shadow-md'
                          : 'border-stone-200 opacity-80 hover:opacity-100 shadow-xs'
                      }`}
                      style={{ background: preset.bg }}
                    >
                      {selectedBg === preset.bg && <Check className="w-4 h-4 text-white drop-shadow" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="px-3 py-1.5 text-xs text-stone-500 hover:text-stone-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newTitle.trim()}
                  className="bg-[#0052cc] hover:bg-[#0747a6] disabled:opacity-50 text-white text-xs font-semibold px-4 py-2 rounded-lg shadow-xs cursor-pointer"
                >
                  Create Board
                </button>
              </div>
            </form>
          ) : isJoining ? (
            /* Join with Invite Link / Code Form */
            <form onSubmit={handleJoin} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-stone-700 block mb-1">
                  Paste Offlo Invite Link or Code
                </label>
                <input
                  type="text"
                  placeholder="https://offlo.techorbitpvt.com/?bid=... or offlo://..."
                  value={joinUrlInput}
                  onChange={(e) => setJoinUrlInput(e.target.value)}
                  autoFocus
                  className="w-full bg-white text-xs text-stone-900 px-3 py-2.5 rounded-lg border border-stone-300 outline-none focus:border-blue-500 shadow-xs"
                />
                <p className="text-[11px] text-stone-500 mt-1.5">
                  Paste the full board link shared with you to join instantly on this device.
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsJoining(false)}
                  className="px-3 py-1.5 text-xs text-stone-500 hover:text-stone-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!joinUrlInput.trim()}
                  className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-semibold px-4 py-2 rounded-lg shadow-xs cursor-pointer flex items-center gap-1.5"
                >
                  <Link2 className="w-3.5 h-3.5" />
                  <span>Join Board</span>
                </button>
              </div>
            </form>
          ) : (
            /* Boards List */
            <div className="space-y-3">
              {/* Search Input */}
              <div className="relative">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Find a board..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-white text-xs text-stone-900 pl-9 pr-3 py-2 rounded-lg border border-stone-300 outline-none focus:border-blue-500 shadow-xs"
                />
              </div>

              {/* List */}
              <div className="space-y-1.5 max-h-64 overflow-y-auto custom-card-scroll pr-1">
                {filteredBoards.map((b) => (
                  <button
                    key={b.id}
                    onClick={() => {
                      onSelectBoard(b);
                      onClose();
                    }}
                    className={`w-full flex items-center justify-between p-2.5 rounded-xl border cursor-pointer transition-all ${
                      b.id === currentBoard.id
                        ? 'bg-white border-2 border-blue-600 shadow-xs'
                        : 'bg-white border-stone-200 hover:bg-stone-50 shadow-2xs'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-8 h-8 rounded-lg shrink-0 shadow-xs border border-stone-200"
                        style={{ background: b.background }}
                      />
                      <div className="text-left truncate">
                        <p className="text-xs font-bold text-stone-900 truncate">{b.title}</p>
                        <p className="text-[11px] text-stone-500">
                          {b.lists.length} lists • {b.lists.reduce((acc, l) => acc + l.cardIds.length, 0)} cards
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {b.starred && <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />}
                      {b.id === currentBoard.id && <Check className="w-4 h-4 text-blue-600" />}
                    </div>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  onClick={() => setIsCreating(true)}
                  className="py-2 px-3 bg-white hover:bg-stone-50 text-stone-800 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-colors border border-stone-200 shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5 text-blue-600" />
                  <span>Create Board</span>
                </button>
                <button
                  onClick={() => setIsJoining(true)}
                  className="py-2 px-3 bg-white hover:bg-stone-50 text-emerald-800 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-colors border border-stone-200 shadow-xs"
                >
                  <Link2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Join with Link</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
