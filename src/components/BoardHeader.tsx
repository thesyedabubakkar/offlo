import React, { useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  Star,
  Lock,
  Globe,
  Users,
  Share2,
  MoreHorizontal,
  Filter,
  Zap,
  Check,
  ChevronDown,
  LayoutGrid,
  Palette,
  Tag,
  Download,
  Trash2,
  X,
  Columns3,
  Code2,
  Copy,
  Sparkles,
  Upload,
  FileSpreadsheet,
  FileJson,
  FileText,
  FileCode,
  Home,
  ArrowLeft
} from 'lucide-react';
import { Board, Member, Label, Workspace, ActiveView } from '../types';
import { BOARD_BACKGROUND_PRESETS } from '../data/initialData';
import { ChangeVisibilityModal } from './ChangeVisibilityModal';
import { useModalBackNavigation } from '../hooks/useModalBackNavigation';

interface BoardHeaderProps {
  board: Board;
  workspace: Workspace;
  members: Member[];
  selectedViews?: ActiveView[];
  onSelectAllViews?: () => void;
  onSoloView?: (view: ActiveView) => void;
  onUpdateBoardTitle: (newTitle: string) => void;
  onToggleStar: () => void;
  onUpdateBackground: (bg: string) => void;
  onUpdateBoardVisibility?: (visibility: 'workspace' | 'private' | 'public') => void;
  onOpenShareModal: () => void;
  onOpenAutomations: () => void;
  onOpenButler?: () => void;
  onExportJson?: () => void;
  onExportCsv?: () => void;
  onExportPdf?: () => void;
  onExportMarkdown?: () => void;
  onImportBoard?: (file: File) => void;
  onOpenLabelsModal: () => void;
  activeFilterLabelId: string | null;
  onSelectFilterLabel: (labelId: string | null) => void;
  activeFilterMemberId: string | null;
  onSelectFilterMember: (memberId: string | null) => void;
  onOpenBoardSwitcher: () => void;
  onBackToHome?: () => void;
  onDeleteBoard?: (boardId: string) => void;
  onDuplicateBoard?: (boardId: string) => void;
  currentUser?: Member;
}

export const BoardHeader: React.FC<BoardHeaderProps> = ({
  board,
  workspace,
  members,
  selectedViews,
  onSelectAllViews,
  onSoloView,
  onUpdateBoardTitle,
  onToggleStar,
  onUpdateBackground,
  onUpdateBoardVisibility,
  onOpenShareModal,
  onOpenAutomations,
  onOpenButler,
  onExportJson,
  onExportCsv,
  onExportPdf,
  onExportMarkdown,
  onImportBoard,
  onOpenLabelsModal,
  activeFilterLabelId,
  onSelectFilterLabel,
  activeFilterMemberId,
  onSelectFilterMember,
  onOpenBoardSwitcher,
  onBackToHome,
  onDeleteBoard,
  onDuplicateBoard,
  currentUser,
}) => {
  const isAdmin = currentUser?.role === 'Admin';
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState(board.title);
  const [menuOpen, setMenuOpen] = useState(false);
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const [bgMenuOpen, setBgMenuOpen] = useState(false);
  const [isVisibilityModalOpen, setIsVisibilityModalOpen] = useState(false);
  const importInputRef = useRef<HTMLInputElement>(null);
  const menuTouchStartY = useRef<number | null>(null);
  const bgTouchStartY = useRef<number | null>(null);

  useModalBackNavigation(menuOpen, () => setMenuOpen(false));
  useModalBackNavigation(bgMenuOpen, () => setBgMenuOpen(false));
  useModalBackNavigation(filterMenuOpen, () => setFilterMenuOpen(false));

  const handleMenuTouchStart = (e: React.TouchEvent) => {
    menuTouchStartY.current = e.touches[0].clientY;
  };

  const handleMenuTouchEnd = (e: React.TouchEvent) => {
    if (menuTouchStartY.current === null) return;
    const deltaY = e.changedTouches[0].clientY - menuTouchStartY.current;
    if (deltaY > 80) {
      setMenuOpen(false);
    }
    menuTouchStartY.current = null;
  };

  const handleBgTouchStart = (e: React.TouchEvent) => {
    bgTouchStartY.current = e.touches[0].clientY;
  };

  const handleBgTouchEnd = (e: React.TouchEvent) => {
    if (bgTouchStartY.current === null) return;
    const deltaY = e.changedTouches[0].clientY - bgTouchStartY.current;
    if (deltaY > 80) {
      setBgMenuOpen(false);
    }
    bgTouchStartY.current = null;
  };

  const handleTitleSubmit = () => {
    if (titleInput.trim()) {
      onUpdateBoardTitle(titleInput.trim());
    } else {
      setTitleInput(board.title);
    }
    setIsEditingTitle(false);
  };

  const isFilterActive = !!activeFilterLabelId || !!activeFilterMemberId;
  const isPersonalWs =
    workspace?.type === 'personal' ||
    workspace?.id?.startsWith('ws-personal') ||
    (workspace?.members?.length || 0) <= 1;
  const isBoardPrivate =
    board.visibility === 'private' ||
    (!board.visibility && isPersonalWs) ||
    (board.visibility === 'workspace' && isPersonalWs);

  return (
    <div className="w-full flex flex-col z-20 select-none">
      {/* 1. Main Action Bar */}
      <div className="min-h-[46px] py-1 px-2 sm:px-4 flex items-center justify-between backdrop-blur-md bg-black/20 border-b border-white/10 text-white gap-1 sm:gap-2">
      {/* Left side: Board Title, View icon, Star, Workspace pill */}
      <div className="flex items-center gap-1 sm:gap-2 min-w-0 flex-1">
        {onBackToHome && (
          <button
            onClick={onBackToHome}
            className="flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2.5 py-1 text-xs font-bold bg-white/20 hover:bg-white/30 active:scale-95 text-white rounded-lg transition-all cursor-pointer shadow-sm border border-white/20 shrink-0"
            title="Return to Offlo Main Entrance (Boards & Workspaces)"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0 stroke-[2.5]" />
            <Home className="w-3.5 h-3.5 shrink-0 hidden xs:inline" />
            <span className="font-semibold text-xs tracking-tight hidden sm:inline">Home</span>
          </button>
        )}

        {/* Board Title (editable inline or switch boards) */}
        <div className="flex items-center min-w-0">
          {isEditingTitle ? (
            <input
              type="text"
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              onBlur={handleTitleSubmit}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleTitleSubmit();
                if (e.key === 'Escape') {
                  setTitleInput(board.title);
                  setIsEditingTitle(false);
                }
              }}
              autoFocus
              className="font-bold text-base sm:text-lg px-2 py-0.5 bg-white/20 text-white rounded outline-none border border-blue-400 max-w-[120px] xs:max-w-[140px] sm:max-w-xs"
            />
          ) : (
            <div className="flex items-center gap-0.5 group min-w-0">
              <button
                id="btn-board-title"
                onClick={() => setIsEditingTitle(true)}
                className="font-bold text-sm xs:text-base sm:text-lg tracking-tight px-1 sm:px-2 py-1 rounded hover:bg-white/15 transition-colors cursor-pointer text-white truncate max-w-[130px] xs:max-w-[190px] sm:max-w-xs md:max-w-none text-left"
                title="Click to rename board"
              >
                {board.title}
              </button>
              <button
                onClick={onOpenBoardSwitcher}
                className="p-1 text-white/70 hover:text-white hover:bg-white/15 rounded transition-colors cursor-pointer shrink-0"
                title="Switch Board"
              >
                <ChevronDown className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Interactive View Pill or Multi-view indicator */}
        {selectedViews && selectedViews.length > 1 ? (
          <div
            className="hidden md:flex items-center gap-1.5 bg-blue-600/30 border border-blue-400/40 px-2.5 py-1 rounded text-xs font-semibold text-blue-200 shrink-0"
            title={`Active layout: ${selectedViews.join(' + ')}`}
          >
            <Columns3 className="w-3.5 h-3.5 text-blue-300" />
            <span>{selectedViews.map((v) => v.charAt(0).toUpperCase() + v.slice(1)).join(' + ')}</span>
          </div>
        ) : onSoloView ? (
          <div className="hidden md:flex items-center bg-black/25 p-0.5 rounded-lg border border-white/10 text-xs font-semibold shrink-0">
            <button
              type="button"
              onClick={() => onSoloView('board')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded transition cursor-pointer ${
                !selectedViews || selectedViews.includes('board')
                  ? 'bg-white/20 text-white shadow-sm'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
              title="Switch to Kanban Board"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Board</span>
            </button>
            <button
              type="button"
              onClick={() => onSoloView('engineering')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded transition cursor-pointer ${
                selectedViews?.includes('engineering')
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
              title="Switch to Dedicated Engineering Board"
            >
              <Code2 className="w-3.5 h-3.5 text-indigo-300" />
              <span>Dev Board</span>
            </button>
          </div>
        ) : (
          <div
            className="hidden sm:flex items-center gap-1 bg-white/10 px-2 py-1 rounded text-xs font-semibold text-white/90 shrink-0"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Board</span>
          </div>
        )}

        {/* Star Button */}
        <button
          id="btn-star-board"
          onClick={onToggleStar}
          className={`p-1 sm:p-1.5 rounded hover:bg-white/15 transition-colors cursor-pointer shrink-0 ${
            board.starred ? 'text-amber-300' : 'text-white/70 hover:text-white'
          }`}
          title={board.starred ? 'Unstar board' : 'Star board'}
        >
          <Star className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${board.starred ? 'fill-amber-300' : ''}`} />
        </button>

        {/* Board Visibility Badge (Private / Public / Workspace - desktop shortcut) */}
        <button
          id="btn-board-visibility"
          onClick={() => setIsVisibilityModalOpen(true)}
          className={`hidden md:flex items-center gap-1 sm:gap-1.5 text-xs font-semibold px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full transition-all cursor-pointer shadow-xs shrink-0 border ${
            board.visibility === 'private'
              ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 hover:bg-rose-500/30'
              : board.visibility === 'public'
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30'
              : 'bg-sky-500/20 text-sky-300 border-sky-500/40 hover:bg-sky-500/30'
          }`}
          title={`Board visibility: ${board.visibility || 'workspace'}. Click to change visibility.`}
        >
          {board.visibility === 'private' && <Lock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-rose-300 shrink-0" />}
          {board.visibility === 'public' && <Globe className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-300 shrink-0" />}
          {(!board.visibility || board.visibility === 'workspace') && <Users className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-sky-300 shrink-0" />}
          <span className="capitalize text-[11px] sm:text-xs tracking-tight">{board.visibility || 'Workspace'}</span>
        </button>
      </div>

      {/* Right side: Teammate avatars, Butler automation, Filter, Share, Menu */}
      <div className="flex items-center gap-1 sm:gap-2 shrink-0">
        {/* Teammate Avatars Stack */}
        <div className="hidden sm:flex items-center -space-x-1.5 mr-0.5 sm:mr-1">
          {members.slice(0, 3).map((member) => (
            <div
              key={member.id}
              className="w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center text-[10px] sm:text-xs font-bold text-white shadow-sm ring-2 ring-black/40 relative cursor-pointer group"
              style={{ backgroundColor: member.color }}
              title={`${member.name} (${member.role})`}
              onClick={() => {
                if (activeFilterMemberId === member.id) {
                  onSelectFilterMember(null);
                } else {
                  onSelectFilterMember(member.id);
                }
              }}
            >
              {member.initials}
              {activeFilterMemberId === member.id && (
                <span className="absolute -bottom-1 -right-1 w-2.5 h-2.5 bg-emerald-400 border border-black rounded-full" />
              )}
            </div>
          ))}
          {members.length > 3 && (
            <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-white/20 flex items-center justify-center text-[10px] sm:text-xs font-semibold text-white ring-2 ring-black/40">
              +{members.length - 3}
            </div>
          )}
        </div>

        {/* Automated Email / Automation Rules Icon (Admin Only - also in More Menu) */}
        {isAdmin && (
          <button
            id="btn-board-automations"
            onClick={onOpenAutomations}
            className="hidden sm:flex p-1.5 rounded bg-white/10 hover:bg-white/20 text-white transition-colors items-center gap-1.5 text-xs font-medium cursor-pointer"
            title="Automated Email Notifications (Admin)"
          >
            <Zap className="w-3.5 h-3.5 text-amber-300" />
            <span className="hidden lg:inline">Automation</span>
          </button>
        )}

        {/* Filter Button */}
        <div className="relative">
          <button
            id="btn-board-filter"
            onClick={() => setFilterMenuOpen(!filterMenuOpen)}
            className={`p-1.5 rounded transition-colors flex items-center gap-1.5 text-xs font-medium cursor-pointer ${
              isFilterActive
                ? 'bg-blue-600 text-white font-semibold'
                : 'bg-white/10 hover:bg-white/20 text-white'
            }`}
            title="Filter cards"
          >
            <Filter className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Filters</span>
            {isFilterActive && (
              <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
            )}
          </button>

          {filterMenuOpen && (
            <>
              {/* Mobile Filter Bottom Sheet (<sm) - Portaled directly to body */}
              {typeof document !== 'undefined' &&
                createPortal(
                  <div
                    className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-xs flex items-end sm:hidden animate-in fade-in duration-200"
                    onClick={() => setFilterMenuOpen(false)}
                  >
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="w-full bg-[#FAF8F5] border-t border-stone-200 rounded-t-3xl shadow-2xl p-4 max-h-[85vh] overflow-y-auto overscroll-contain animate-in slide-in-from-bottom duration-300 text-stone-900 pb-safe"
                    >
                      <div className="w-12 h-1.5 bg-stone-300 rounded-full mx-auto mb-3 shrink-0" />
                      <div className="flex items-center justify-between pb-2 border-b border-stone-200 mb-2">
                        <span className="text-sm font-bold text-stone-900">
                          Filter Cards
                        </span>
                        <div className="flex items-center gap-2">
                          {isFilterActive && (
                            <button
                              onClick={() => {
                                onSelectFilterLabel(null);
                                onSelectFilterMember(null);
                              }}
                              className="text-xs text-rose-600 hover:underline cursor-pointer font-semibold"
                            >
                              Clear all
                            </button>
                          )}
                          <button
                            onClick={() => setFilterMenuOpen(false)}
                            className="p-1.5 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-100"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* By Label */}
                      <p className="text-xs font-semibold text-stone-500 mb-1.5">By Label</p>
                      <div className="space-y-1 max-h-40 overflow-y-auto mb-3 custom-card-scroll">
                        {board.labels.map((lbl) => (
                          <button
                            key={lbl.id}
                            onClick={() =>
                              onSelectFilterLabel(
                                activeFilterLabelId === lbl.id ? null : lbl.id
                              )
                            }
                            className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs cursor-pointer transition-colors ${
                              activeFilterLabelId === lbl.id
                                ? 'bg-amber-100 text-amber-900 font-bold border border-amber-300'
                                : 'hover:bg-stone-200/60 text-stone-800'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <span
                                className="w-3.5 h-3.5 rounded-full"
                                style={{ backgroundColor: lbl.color }}
                              />
                              <span>{lbl.name}</span>
                            </div>
                            {activeFilterLabelId === lbl.id && (
                              <Check className="w-3.5 h-3.5 text-amber-800" />
                            )}
                          </button>
                        ))}
                      </div>

                      {/* By Member */}
                      <p className="text-xs font-semibold text-stone-500 mb-1.5">By Assigned Member</p>
                      <div className="space-y-1 max-h-40 overflow-y-auto custom-card-scroll">
                        {members.map((m) => (
                          <button
                            key={m.id}
                            onClick={() =>
                              onSelectFilterMember(
                                activeFilterMemberId === m.id ? null : m.id
                              )
                            }
                            className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs cursor-pointer transition-colors ${
                              activeFilterMemberId === m.id
                                ? 'bg-amber-100 text-amber-900 font-bold border border-amber-300'
                                : 'hover:bg-stone-200/60 text-stone-800'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <span
                                className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] text-white font-bold"
                                style={{ backgroundColor: m.color }}
                              >
                                {m.initials}
                              </span>
                              <span>{m.name}</span>
                            </div>
                            {activeFilterMemberId === m.id && (
                              <Check className="w-3.5 h-3.5 text-amber-800" />
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>,
                  document.body
                )}

              {/* Desktop Filter Popover (>=sm) */}
              <div
                onWheel={(e) => e.stopPropagation()}
                onTouchMove={(e) => e.stopPropagation()}
                className="hidden sm:block absolute right-0 top-full mt-2 w-72 max-w-[calc(100vw-24px)] max-h-[min(80vh,500px)] overflow-y-auto custom-card-scroll overscroll-contain bg-[#FAF8F5] border border-stone-200 rounded-2xl shadow-xl p-3 z-50 text-stone-900 animate-in fade-in zoom-in-95 duration-150"
              >
                <div className="flex items-center justify-between pb-2 border-b border-stone-200 mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-stone-700">
                    Filter Cards
                  </span>
                  {isFilterActive && (
                    <button
                      onClick={() => {
                        onSelectFilterLabel(null);
                        onSelectFilterMember(null);
                      }}
                      className="text-xs text-rose-600 hover:underline cursor-pointer font-semibold"
                    >
                      Clear all
                    </button>
                  )}
                </div>

                {/* By Label */}
                <p className="text-xs font-semibold text-stone-500 mb-1.5">By Label</p>
                <div className="space-y-1 max-h-36 overflow-y-auto mb-3 custom-card-scroll">
                  {board.labels.map((lbl) => (
                    <button
                      key={lbl.id}
                      onClick={() =>
                        onSelectFilterLabel(
                          activeFilterLabelId === lbl.id ? null : lbl.id
                        )
                      }
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs cursor-pointer transition-colors ${
                        activeFilterLabelId === lbl.id
                          ? 'bg-amber-100 text-amber-900 font-bold border border-amber-300'
                          : 'hover:bg-stone-200/60 text-stone-800'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: lbl.color }}
                        />
                        <span>{lbl.name}</span>
                      </div>
                      {activeFilterLabelId === lbl.id && (
                        <Check className="w-3.5 h-3.5 text-amber-800" />
                      )}
                    </button>
                  ))}
                </div>

                {/* By Member */}
                <p className="text-xs font-semibold text-stone-500 mb-1.5">By Assigned Member</p>
                <div className="space-y-1 max-h-36 overflow-y-auto custom-card-scroll">
                  {members.map((m) => (
                    <button
                      key={m.id}
                      onClick={() =>
                        onSelectFilterMember(
                          activeFilterMemberId === m.id ? null : m.id
                        )
                      }
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs cursor-pointer transition-colors ${
                        activeFilterMemberId === m.id
                          ? 'bg-amber-100 text-amber-900 font-bold border border-amber-300'
                          : 'hover:bg-stone-200/60 text-stone-800'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] text-white font-bold"
                          style={{ backgroundColor: m.color }}
                        >
                          {m.initials}
                        </span>
                        <span>{m.name}</span>
                      </div>
                      {activeFilterMemberId === m.id && (
                        <Check className="w-3.5 h-3.5 text-amber-800" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Offlo Butler Automations Trigger */}
        {onOpenButler && (
          <button
            id="btn-board-butler"
            onClick={onOpenButler}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-purple-500/15 hover:bg-purple-500/25 text-purple-300 hover:text-white border border-purple-500/30 text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            title="Open Offlo Butler Automation Rules"
          >
            <Zap className="w-3.5 h-3.5 text-purple-400" />
            <span className="hidden md:inline">Butler</span>
          </button>
        )}

        {/* Share Button (white pill matching Offlo screenshot) */}
        <button
          id="btn-board-share"
          onClick={onOpenShareModal}
          className="flex items-center gap-1.5 bg-white text-slate-900 hover:bg-slate-100 text-xs font-semibold px-2 sm:px-3 py-1.5 rounded shadow transition-all cursor-pointer shrink-0"
        >
          <Share2 className="w-3.5 h-3.5" />
          <span className="hidden xs:inline">Share</span>
        </button>

        {/* Board Main Menu Button */}
        <div className="relative shrink-0">
          <button
            id="btn-board-more-menu"
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-lg bg-white/20 hover:bg-white/30 border border-white/25 text-white transition-all cursor-pointer shrink-0 shadow-sm active:scale-95"
            title="Board Main Menu (Background, Labels, Visibility, Export, Settings)"
          >
            <MoreHorizontal className="w-4 h-4" />
            <span className="text-xs font-bold tracking-tight">Menu</span>
          </button>

          {menuOpen && (
            <>
              {/* Mobile Bottom Sheet Overlay (<sm) - Portaled directly to body to escape backdrop-filter bounds */}
              {typeof document !== 'undefined' &&
                createPortal(
                  <div
                    className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-xs flex items-end sm:hidden animate-in fade-in duration-200"
                    onClick={() => setMenuOpen(false)}
                  >
                    <div
                      onWheel={(e) => e.stopPropagation()}
                      onClick={(e) => e.stopPropagation()}
                      className="w-full bg-[#FAF8F5] border-t border-stone-200 rounded-t-3xl shadow-2xl p-4 max-h-[85vh] overflow-y-auto overscroll-contain animate-in slide-in-from-bottom duration-300 text-stone-900 pb-safe"
                    >
                      {/* Swipe Handle - Only this triggers swipe-down to dismiss */}
                      <div
                        onTouchStart={handleMenuTouchStart}
                        onTouchEnd={handleMenuTouchEnd}
                        className="w-full py-1 -mt-1 cursor-grab active:cursor-grabbing"
                      >
                        <div className="w-12 h-1.5 bg-stone-300 rounded-full mx-auto mb-3 shrink-0" />
                      </div>
                      <div
                        onTouchStart={handleMenuTouchStart}
                        onTouchEnd={handleMenuTouchEnd}
                        className="flex items-center justify-between pb-3 border-b border-stone-200 mb-2"
                      >
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setMenuOpen(false)}
                            className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-stone-700 bg-stone-100 hover:bg-stone-200 border border-stone-200 rounded-lg"
                          >
                            <ArrowLeft className="w-3.5 h-3.5" />
                            <span>Back</span>
                          </button>
                          <span className="text-sm font-bold text-stone-900">
                            Board Menu
                          </span>
                        </div>
                        <button
                          onClick={() => setMenuOpen(false)}
                          className="p-1.5 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-100"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="space-y-1">
                        {/* Menu Items */}
                        <button
                          onClick={() => {
                            setBgMenuOpen(true);
                            setMenuOpen(false);
                          }}
                          className="w-full text-left px-3 py-2.5 text-xs font-medium rounded-xl hover:bg-stone-200/60 flex items-center gap-2.5 cursor-pointer text-stone-800 transition-colors"
                        >
                          <Palette className="w-4 h-4 text-purple-700" />
                          <span>Change Board Background</span>
                        </button>

                        <button
                          onClick={() => {
                            onOpenLabelsModal();
                            setMenuOpen(false);
                          }}
                          className="w-full text-left px-3 py-2.5 text-xs font-medium rounded-xl hover:bg-stone-200/60 flex items-center gap-2.5 cursor-pointer text-stone-800 transition-colors"
                        >
                          <Tag className="w-4 h-4 text-amber-700" />
                          <span>Custom Labels Manager</span>
                        </button>

                        {isAdmin && (
                          <button
                            onClick={() => {
                              onOpenAutomations();
                              setMenuOpen(false);
                            }}
                            className="w-full text-left px-3 py-2.5 text-xs font-medium rounded-xl hover:bg-stone-200/60 flex items-center gap-2.5 cursor-pointer text-stone-800 transition-colors"
                          >
                            <Zap className="w-4 h-4 text-amber-600" />
                            <span>Email Automations & Rules (Admin)</span>
                          </button>
                        )}

                        <button
                          id="btn-menu-change-visibility-mobile"
                          onClick={() => {
                            setIsVisibilityModalOpen(true);
                            setMenuOpen(false);
                          }}
                          className="w-full text-left px-3 py-2.5 text-xs font-medium rounded-xl hover:bg-stone-200/60 flex items-center gap-2.5 cursor-pointer border-t border-stone-200 pt-2.5 mt-1 text-stone-800 transition-colors"
                        >
                          {board.visibility === 'private' && <Lock className="w-4 h-4 text-rose-600" />}
                          {board.visibility === 'public' && <Globe className="w-4 h-4 text-emerald-600" />}
                          {(!board.visibility || board.visibility === 'workspace') && <Users className="w-4 h-4 text-stone-600" />}
                          <span>Change Visibility ({board.visibility || 'workspace'})</span>
                        </button>

                        {onDuplicateBoard && (
                          <button
                            onClick={() => {
                              onDuplicateBoard(board.id);
                              setMenuOpen(false);
                            }}
                            className="w-full text-left px-3 py-2.5 text-xs font-medium rounded-xl hover:bg-stone-200/60 flex items-center gap-2.5 cursor-pointer text-stone-800 transition-colors"
                          >
                            <Copy className="w-4 h-4 text-blue-700" />
                            <span>Duplicate Board</span>
                          </button>
                        )}

                        <div className="border-t border-stone-200 pt-2 mt-1 space-y-0.5">
                          {onExportPdf && (
                            <button
                              onClick={() => {
                                onExportPdf();
                                setMenuOpen(false);
                              }}
                              className="w-full text-left px-3 py-2 text-xs font-medium rounded-xl hover:bg-stone-200/60 flex items-center gap-2.5 cursor-pointer text-stone-700 hover:text-stone-900 transition-colors"
                            >
                              <FileText className="w-4 h-4 text-rose-600" />
                              <span>Export Board (PDF Report)</span>
                              {!workspace.isPro && (
                                <span className="ml-auto text-[10px] font-bold text-amber-700 bg-amber-500/15 px-1.5 py-0.5 rounded border border-amber-500/30">
                                  Free with Ad
                                </span>
                              )}
                            </button>
                          )}
                          {onExportJson && (
                            <button
                              onClick={() => {
                                onExportJson();
                                setMenuOpen(false);
                              }}
                              className="w-full text-left px-3 py-2 text-xs font-medium rounded-xl hover:bg-stone-200/60 flex items-center gap-2.5 cursor-pointer text-stone-700 hover:text-stone-900 transition-colors"
                            >
                              <FileJson className="w-4 h-4 text-sky-700" />
                              <span>Export Board (JSON)</span>
                            </button>
                          )}
                          {onExportCsv && (
                            <button
                              onClick={() => {
                                onExportCsv();
                                setMenuOpen(false);
                              }}
                              className="w-full text-left px-3 py-2 text-xs font-medium rounded-xl hover:bg-stone-200/60 flex items-center gap-2.5 cursor-pointer text-stone-700 hover:text-stone-900 transition-colors"
                            >
                              <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
                              <span>Export Cards (CSV)</span>
                              {!workspace.isPro && (
                                <span className="ml-auto text-[10px] font-bold text-amber-700 bg-amber-500/15 px-1.5 py-0.5 rounded border border-amber-500/30">
                                  Free with Ad
                                </span>
                              )}
                            </button>
                          )}
                          {onExportMarkdown && (
                            <button
                              onClick={() => {
                                onExportMarkdown();
                                setMenuOpen(false);
                              }}
                              className="w-full text-left px-3 py-2 text-xs font-medium rounded-xl hover:bg-stone-200/60 flex items-center gap-2.5 cursor-pointer text-stone-700 hover:text-stone-900 transition-colors"
                            >
                              <FileCode className="w-4 h-4 text-violet-700" />
                              <span>Export Summary (Markdown)</span>
                            </button>
                          )}
                          {onImportBoard && (
                            <button
                              onClick={() => {
                                importInputRef.current?.click();
                                setTimeout(() => setMenuOpen(false), 250);
                              }}
                              className="w-full text-left px-3 py-2 text-xs font-medium rounded-xl hover:bg-stone-200/60 flex items-center gap-2.5 cursor-pointer text-stone-700 hover:text-stone-900 transition-colors"
                            >
                              <Upload className="w-4 h-4 text-purple-700" />
                              <span>Import Board (JSON)</span>
                            </button>
                          )}
                        </div>

                        {onDeleteBoard && (
                          <button
                            onClick={() => {
                              onDeleteBoard(board.id);
                              setMenuOpen(false);
                            }}
                            className="w-full text-left px-3 py-2.5 text-xs rounded-xl hover:bg-rose-50 text-rose-700 flex items-center gap-2.5 cursor-pointer border-t border-stone-200 pt-2.5 mt-1 font-semibold transition-colors"
                          >
                            <Trash2 className="w-4 h-4 text-rose-600" />
                            <span>Delete Board</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>,
                  document.body
                )}

              {/* Desktop Dropdown Popover (>=sm) */}
              <div
                onWheel={(e) => e.stopPropagation()}
                onTouchMove={(e) => e.stopPropagation()}
                className="hidden sm:block absolute right-0 top-full mt-2 w-72 max-h-[min(82vh,540px)] overflow-y-auto custom-card-scroll overscroll-contain bg-[#FAF8F5] border border-stone-200 rounded-2xl shadow-xl p-2 z-50 text-stone-900 animate-in fade-in zoom-in-95 duration-150"
              >
                <div className="flex items-center justify-between px-2.5 py-1.5 border-b border-stone-200 mb-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-stone-700">
                    Board Menu
                  </span>
                  <button
                    onClick={() => setMenuOpen(false)}
                    className="p-1 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-100 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Change Background */}
                <button
                  onClick={() => {
                    setBgMenuOpen(true);
                    setMenuOpen(false);
                  }}
                  className="w-full text-left px-2.5 py-2 text-xs font-medium rounded-xl hover:bg-stone-200/60 flex items-center gap-2 cursor-pointer text-stone-800 transition-colors"
                >
                  <Palette className="w-3.5 h-3.5 text-purple-700" />
                  <span>Change Board Background</span>
                </button>

                {/* Manage Labels */}
                <button
                  onClick={() => {
                    onOpenLabelsModal();
                    setMenuOpen(false);
                  }}
                  className="w-full text-left px-2.5 py-2 text-xs font-medium rounded-xl hover:bg-stone-200/60 flex items-center gap-2 cursor-pointer text-stone-800 transition-colors"
                >
                  <Tag className="w-3.5 h-3.5 text-amber-700" />
                  <span>Custom Labels Manager</span>
                </button>

                {/* Automations (Admin Only) */}
                {isAdmin && (
                  <button
                    onClick={() => {
                      onOpenAutomations();
                      setMenuOpen(false);
                    }}
                    className="w-full text-left px-2.5 py-2 text-xs font-medium rounded-xl hover:bg-stone-200/60 flex items-center gap-2 cursor-pointer text-stone-800 transition-colors"
                  >
                    <Zap className="w-3.5 h-3.5 text-amber-600" />
                    <span>Email Automations & Rules (Admin)</span>
                  </button>
                )}

                {/* Change Visibility */}
                <button
                  id="btn-menu-change-visibility"
                  onClick={() => {
                    setIsVisibilityModalOpen(true);
                    setMenuOpen(false);
                  }}
                  className="w-full text-left px-2.5 py-2 text-xs font-medium rounded-xl hover:bg-stone-200/60 flex items-center gap-2 cursor-pointer border-t border-stone-200 pt-2 mt-1 text-stone-800 transition-colors"
                >
                  {board.visibility === 'private' && <Lock className="w-3.5 h-3.5 text-rose-600" />}
                  {board.visibility === 'public' && <Globe className="w-3.5 h-3.5 text-emerald-600" />}
                  {(!board.visibility || board.visibility === 'workspace') && <Users className="w-3.5 h-3.5 text-stone-600" />}
                  <span>Change Visibility ({board.visibility || 'workspace'})</span>
                </button>

                {/* Duplicate Board */}
                {onDuplicateBoard && (
                  <button
                    onClick={() => {
                      onDuplicateBoard(board.id);
                      setMenuOpen(false);
                    }}
                    className="w-full text-left px-2.5 py-2 text-xs font-medium rounded-xl hover:bg-stone-200/60 flex items-center gap-2 cursor-pointer text-stone-800 transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5 text-blue-700" />
                    <span>Duplicate Board</span>
                  </button>
                )}

                {/* Export & Import Suite */}
                <div className="border-t border-stone-200 pt-1.5 mt-1 space-y-0.5">
                  {onExportPdf && (
                    <button
                      onClick={() => {
                        onExportPdf();
                        setMenuOpen(false);
                      }}
                      className="w-full text-left px-2.5 py-1.5 text-xs font-medium rounded-xl hover:bg-stone-200/60 flex items-center gap-2 cursor-pointer text-stone-700 hover:text-stone-900 transition-colors"
                    >
                      <FileText className="w-3.5 h-3.5 text-rose-600" />
                      <span>Export Board (PDF Report)</span>
                      {!workspace.isPro && (
                        <span className="ml-auto text-[9px] font-bold text-amber-700 bg-amber-500/15 px-1 py-0.5 rounded border border-amber-500/30">
                          Ad
                        </span>
                      )}
                    </button>
                  )}
                  {onExportJson && (
                    <button
                      onClick={() => {
                        onExportJson();
                        setMenuOpen(false);
                      }}
                      className="w-full text-left px-2.5 py-1.5 text-xs font-medium rounded-xl hover:bg-stone-200/60 flex items-center gap-2 cursor-pointer text-stone-700 hover:text-stone-900 transition-colors"
                    >
                      <FileJson className="w-3.5 h-3.5 text-sky-700" />
                      <span>Export Board (JSON)</span>
                    </button>
                  )}
                  {onExportCsv && (
                    <button
                      onClick={() => {
                        onExportCsv();
                        setMenuOpen(false);
                      }}
                      className="w-full text-left px-2.5 py-1.5 text-xs font-medium rounded-xl hover:bg-stone-200/60 flex items-center gap-2 cursor-pointer text-stone-700 hover:text-stone-900 transition-colors"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Export Cards (CSV)</span>
                      {!workspace.isPro && (
                        <span className="ml-auto text-[9px] font-bold text-amber-700 bg-amber-500/15 px-1 py-0.5 rounded border border-amber-500/30">
                          Ad
                        </span>
                      )}
                    </button>
                  )}
                  {onExportMarkdown && (
                    <button
                      onClick={() => {
                        onExportMarkdown();
                        setMenuOpen(false);
                      }}
                      className="w-full text-left px-2.5 py-1.5 text-xs font-medium rounded-xl hover:bg-stone-200/60 flex items-center gap-2 cursor-pointer text-stone-700 hover:text-stone-900 transition-colors"
                    >
                      <FileCode className="w-3.5 h-3.5 text-violet-700" />
                      <span>Export Summary (Markdown)</span>
                    </button>
                  )}
                  {onImportBoard && (
                    <button
                      onClick={() => {
                        importInputRef.current?.click();
                        setMenuOpen(false);
                      }}
                      className="w-full text-left px-2.5 py-1.5 text-xs font-medium rounded-xl hover:bg-stone-200/60 flex items-center gap-2 cursor-pointer text-stone-700 hover:text-stone-900 transition-colors"
                    >
                      <Upload className="w-3.5 h-3.5 text-purple-700" />
                      <span>Import Board (JSON)</span>
                    </button>
                  )}
                </div>



                {/* Delete Board */}
                {onDeleteBoard && (
                  <button
                    onClick={() => {
                      onDeleteBoard(board.id);
                      setMenuOpen(false);
                    }}
                    className="w-full text-left px-2.5 py-2 text-xs rounded-xl hover:bg-rose-50 text-rose-700 flex items-center gap-2 cursor-pointer border-t border-stone-200 pt-2 mt-1 font-semibold transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                    <span>Delete Board</span>
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>

      {/* 2. Dedicated Board Context & Visibility Banner (Under Area at Top) */}
      <div className="w-full px-2.5 sm:px-4 py-1.5 bg-black/40 backdrop-blur-md border-b border-white/10 flex items-center justify-between text-xs gap-2">
        {/* Workspace & Board Breadcrumb */}
        <div className="flex items-center gap-1.5 min-w-0 flex-1 text-slate-300">
          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white/10 text-slate-300 shrink-0">
            {workspace.type === 'personal' || workspace.id.startsWith('ws-personal') ? '👤 Personal' : '🏢 Team'}
          </span>
          <span className="text-slate-400 font-medium truncate max-w-[90px] xs:max-w-[130px]">
            {workspace.name}
          </span>
          <span className="text-white/40 font-bold">/</span>
          <span className="font-bold text-white truncate max-w-[140px] xs:max-w-[200px] sm:max-w-none">
            {board.title}
          </span>
        </div>

        {/* High-Visibility Status Badge */}
        <button
          id="btn-board-visibility-banner"
          onClick={() => setIsVisibilityModalOpen(true)}
          className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full transition-all cursor-pointer shadow-xs shrink-0 border ${
            isBoardPrivate
              ? 'bg-rose-500/25 text-rose-200 border-rose-500/50 hover:bg-rose-500/35'
              : board.visibility === 'public'
              ? 'bg-emerald-500/25 text-emerald-200 border-emerald-500/50 hover:bg-emerald-500/35'
              : 'bg-sky-500/25 text-sky-200 border-sky-500/50 hover:bg-sky-500/35'
          }`}
          title={`Board visibility: ${isBoardPrivate ? 'Private' : board.visibility || 'workspace'}. Tap to change visibility.`}
        >
          {isBoardPrivate && <Lock className="w-3 h-3 text-rose-300 shrink-0" />}
          {!isBoardPrivate && board.visibility === 'public' && <Globe className="w-3 h-3 text-emerald-300 shrink-0" />}
          {!isBoardPrivate && board.visibility !== 'public' && <Users className="w-3 h-3 text-sky-300 shrink-0" />}
          <span className="tracking-tight whitespace-nowrap">
            {isBoardPrivate
              ? 'Private Board'
              : board.visibility === 'public'
              ? 'Public Board'
              : 'Workspace Board'}
          </span>
        </button>
      </div>

      {/* Change Visibility Modal */}
      <ChangeVisibilityModal
        isOpen={isVisibilityModalOpen}
        onClose={() => setIsVisibilityModalOpen(false)}
        board={board}
        workspace={workspace}
        onChangeVisibility={(vis) => {
          if (onUpdateBoardVisibility) {
            onUpdateBoardVisibility(vis);
          }
        }}
      />

      {/* Background Picker Modal/Drawer - Portaled to document.body */}
      {bgMenuOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center z-[9999] p-0 sm:p-4 overscroll-contain animate-in fade-in duration-200"
            onClick={() => setBgMenuOpen(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              onTouchEnd={(e) => e.stopPropagation()}
              className="bg-[#FAF8F5] border border-stone-200 rounded-t-3xl sm:rounded-2xl max-w-md w-full p-5 text-stone-900 shadow-2xl overscroll-contain max-h-[90vh] flex flex-col animate-in slide-in-from-bottom duration-300 sm:duration-200 pb-safe"
            >
              {/* Swipe Handle */}
              <div
                onTouchStart={handleBgTouchStart}
                onTouchEnd={handleBgTouchEnd}
                className="w-full py-1 -mt-1 cursor-grab active:cursor-grabbing sm:hidden"
              >
                <div className="w-12 h-1.5 bg-stone-300 rounded-full mx-auto mb-2 shrink-0" />
              </div>
              <div
                onTouchStart={handleBgTouchStart}
                onTouchEnd={handleBgTouchEnd}
                className="flex items-center justify-between pb-3 border-b border-stone-200 mb-3"
              >
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setBgMenuOpen(false)}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-stone-700 bg-stone-100 hover:bg-stone-200 border border-stone-200 rounded-lg transition-colors cursor-pointer"
                    title="Go Back"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 text-stone-700" />
                    <span>Back</span>
                  </button>
                  <div className="w-7 h-7 rounded-lg bg-amber-100 border border-amber-200 flex items-center justify-center text-amber-800">
                    <Palette className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold text-stone-900">Board Theme & Background</h3>
                </div>
                <button
                  onClick={() => setBgMenuOpen(false)}
                  className="text-stone-400 hover:text-stone-700 p-1 rounded-lg hover:bg-stone-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-stone-500 mb-3">
                Select a visual gradient backdrop for <strong>{board.title}</strong>:
              </p>

              <div className="grid grid-cols-2 gap-3 max-h-80 overflow-y-auto custom-card-scroll pr-1">
                {BOARD_BACKGROUND_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => {
                      onUpdateBackground(preset.bg);
                      setBgMenuOpen(false);
                    }}
                    className={`h-20 rounded-xl p-2.5 flex flex-col justify-end text-left border cursor-pointer transition-all ${
                      board.background === preset.bg
                        ? 'border-stone-900 ring-2 ring-stone-900 scale-[1.02]'
                        : 'border-stone-200 hover:border-stone-400'
                    }`}
                    style={{ background: preset.bg }}
                  >
                    <span className="text-[11px] font-bold text-white drop-shadow-md bg-black/50 px-2 py-0.5 rounded backdrop-blur-xs inline-block">
                      {preset.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Hidden File Input for Board Import - Always mounted at root so mobile and desktop can trigger it reliably */}
      <input
        type="file"
        ref={importInputRef}
        accept=".json"
        className="hidden"
        style={{ display: 'none' }}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file && onImportBoard) {
            onImportBoard(file);
          }
          setMenuOpen(false);
          e.target.value = '';
        }}
      />
    </div>
  );
};
