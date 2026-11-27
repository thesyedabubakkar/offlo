import React, { useState } from 'react';
import {
  LayoutGrid,
  Copy,
  Home as HomeIcon,
  ChevronDown,
  ChevronUp,
  X,
  Clock,
  Plus,
  Star,
  Users,
  Settings,
  Trash2,
  Lock,
  Globe,
  Layers,
} from 'lucide-react';
import { Board, Workspace } from '../types';
import { OffloTemplate } from '../data/templates';
import { TemplateGalleryModal } from './TemplateGalleryModal';
import { useTranslation } from '../i18n/I18nContext';
import { adGateService } from '../services/adGateService';
import { AdUnlockModal } from './AdUnlockModal';

interface OffloHomeProps {
  boards: Board[];
  currentWorkspace: Workspace;
  workspaces: Workspace[];
  onSelectBoard: (board: Board) => void;
  onCreateBoard: (
    title: string,
    background: string,
    starterLists?: { title: string; cards?: any[] }[],
    templateAutomations?: any[]
  ) => void;
  onOpenWorkspaceModal: () => void;
  onOpenShareModal: () => void;
  onDeleteBoard?: (boardId: string) => void;
  onDuplicateBoard?: (boardId: string) => void;
  onCreateWorkspaceClick?: () => void;
  onDeleteWorkspace?: (workspaceId: string) => void;
  onSelectWorkspace?: (ws: Workspace) => void;
}

export type TrelloHomeProps = OffloHomeProps;

interface BoardCardProps {
  board: Board;
  workspace?: Workspace;
  onSelect: () => void;
  onDuplicate?: (id: string) => void;
  onDelete?: (id: string) => void;
}

const BoardCard: React.FC<BoardCardProps> = ({
  board,
  workspace,
  onSelect,
  onDuplicate,
  onDelete,
}) => {
  const { t } = useTranslation();
  const listCount = board.lists?.length || 0;
  const cardCount =
    board.lists?.reduce((acc, l) => acc + (l.cardIds?.length || 0), 0) || 0;

  const isPersonalWs =
    workspace?.type === 'personal' ||
    workspace?.id?.startsWith('ws-personal') ||
    (workspace?.members?.length || 0) <= 1;
  const isPrivate =
    board.visibility === 'private' ||
    (!board.visibility && isPersonalWs) ||
    (board.visibility === 'workspace' && isPersonalWs);

  return (
    <div
      onClick={onSelect}
      className="group relative rounded-2xl p-3 sm:p-3.5 min-h-[136px] sm:min-h-[148px] flex flex-col justify-between cursor-pointer overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl active:scale-[0.98] border border-white/20 hover:border-white/40 shadow-sm select-none"
      style={{
        background: board.background || 'linear-gradient(135deg, #1e293b, #0f172a)',
      }}
    >
      {/* High-contrast smooth ambient gradient vignette */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/15 pointer-events-none transition-opacity duration-300 group-hover:from-black/90 group-hover:via-black/40" />
      <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

      {/* Top Bar: Visibility Badge + Quick Action Controls */}
      <div className="relative z-10 flex items-center justify-between gap-1">
        {/* Visibility Badge */}
        <span
          className={`text-[10px] font-bold px-2 py-0.5 rounded-full backdrop-blur-md border inline-flex items-center gap-1 shadow-xs transition-transform shrink-0 ${
            isPrivate
              ? 'bg-rose-950/75 text-rose-200 border-rose-500/40'
              : board.visibility === 'public'
              ? 'bg-emerald-950/75 text-emerald-200 border-emerald-500/40'
              : 'bg-sky-950/75 text-sky-200 border-sky-500/40'
          }`}
        >
          {isPrivate && (
            <Lock className="w-2.5 h-2.5 text-rose-300 shrink-0" />
          )}
          {!isPrivate && board.visibility === 'public' && (
            <Globe className="w-2.5 h-2.5 text-emerald-300 shrink-0" />
          )}
          {!isPrivate && board.visibility !== 'public' && (
            <Users className="w-2.5 h-2.5 text-sky-300 shrink-0" />
          )}
          <span className="capitalize tracking-tight">
            {isPrivate
              ? t('ws_private')
              : board.visibility === 'public'
              ? t('ws_public')
              : 'Team'}
          </span>
        </span>

        {/* Action Controls */}
        <div className="flex items-center gap-1 shrink-0">
          {board.starred && (
            <span
              className="w-6 h-6 rounded-lg bg-black/40 backdrop-blur-md flex items-center justify-center text-amber-300 border border-amber-400/30 shadow-xs"
              title="Starred board"
            >
              <Star className="w-3.5 h-3.5 fill-amber-300 drop-shadow" />
            </span>
          )}
          {onDuplicate && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDuplicate(board.id);
              }}
              title="Duplicate board"
              className="w-6 h-6 rounded-lg bg-black/40 hover:bg-stone-900 text-slate-200 hover:text-white backdrop-blur-md transition-all flex items-center justify-center border border-white/10 opacity-75 group-hover:opacity-100 cursor-pointer shadow-xs"
            >
              <Copy className="w-3 h-3" />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(board.id);
              }}
              title="Delete board"
              className="w-6 h-6 rounded-lg bg-black/40 hover:bg-rose-600 text-rose-200 hover:text-white backdrop-blur-md transition-all flex items-center justify-center border border-white/10 opacity-75 group-hover:opacity-100 cursor-pointer shadow-xs"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Middle: Title with 2-line clamp and crisp drop shadow */}
      <div className="relative z-10 my-auto py-1.5">
        <h4
          className="font-bold text-sm sm:text-base text-white tracking-tight leading-snug line-clamp-2 drop-shadow-md group-hover:text-amber-100 transition-colors"
          title={board.title}
        >
          {board.title}
        </h4>
      </div>

      {/* Bottom Bar: Live Counts & Mini Kanban Preview */}
      <div className="relative z-10 flex items-center justify-between text-[11px] pt-1 border-t border-white/10">
        <div className="flex items-center gap-1 text-[10px] font-semibold text-white/90 bg-black/40 backdrop-blur-md px-2 py-0.5 rounded-md border border-white/10 shadow-xs">
          <Layers className="w-3 h-3 text-white/70 shrink-0" />
          <span>
            {listCount} {t('board_lists_count')} • {cardCount} {t('board_cards_count')}
          </span>
        </div>

        {/* Mini Kanban Column Preview Bars */}
        <div
          className="flex items-center gap-0.5 opacity-80"
          title={`${listCount} columns in this board`}
        >
          <span className="w-1 h-3 rounded-full bg-blue-400 shadow-xs" />
          <span className="w-1 h-4 rounded-full bg-amber-400 shadow-xs" />
          <span className="w-1 h-2.5 rounded-full bg-emerald-400 shadow-xs" />
        </div>
      </div>
    </div>
  );
};

export const OffloHome: React.FC<OffloHomeProps> = ({
  boards,
  currentWorkspace,
  workspaces,
  onSelectBoard,
  onCreateBoard,
  onOpenWorkspaceModal,
  onOpenShareModal,
  onDeleteBoard,
  onDuplicateBoard,
  onCreateWorkspaceClick,
  onDeleteWorkspace,
  onSelectWorkspace,
}) => {
  const { t } = useTranslation();
  const [activeSidebarTab, setActiveSidebarTab] = useState<'boards' | 'templates' | 'home'>('boards');
  const [isWorkspaceExpanded, setIsWorkspaceExpanded] = useState(true);
  const [isGalleryModalOpen, setIsGalleryModalOpen] = useState(false);

  // Quick new board inline
  const [isCreatingBoardInline, setIsCreatingBoardInline] = useState(false);
  const [newBoardTitle, setNewBoardTitle] = useState('');
  const [isAdUnlockModalOpen, setIsAdUnlockModalOpen] = useState(false);
  const [pendingTemplateToCreate, setPendingTemplateToCreate] = useState<OffloTemplate | null>(null);

  const boardLimitInfo = adGateService.getBoardLimitInfo(boards.length);

  const recentlyViewedBoards = boards.slice(0, 3);
  const workspaceBoards = boards.filter(
    (b) => currentWorkspace.boardIds.includes(b.id) || b.workspaceId === currentWorkspace.id
  );

  const handleStartCreateBoard = () => {
    if (boardLimitInfo.isLocked) {
      setIsAdUnlockModalOpen(true);
      return;
    }
    setIsCreatingBoardInline(true);
  };

  const handleUseTemplate = (tpl: OffloTemplate) => {
    if (boardLimitInfo.isLocked) {
      setPendingTemplateToCreate(tpl);
      setIsAdUnlockModalOpen(true);
      return;
    }
    onCreateBoard(tpl.title, tpl.bg, tpl.lists as any, tpl.automations);
  };

  const handleBoardUnlocked = () => {
    setIsAdUnlockModalOpen(false);
    if (pendingTemplateToCreate) {
      onCreateBoard(
        pendingTemplateToCreate.title,
        pendingTemplateToCreate.bg,
        pendingTemplateToCreate.lists as any,
        pendingTemplateToCreate.automations
      );
      setPendingTemplateToCreate(null);
    } else {
      setIsCreatingBoardInline(true);
    }
  };

  const handleInlineBoardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBoardTitle.trim()) return;
    onCreateBoard(newBoardTitle.trim(), 'linear-gradient(135deg, #FAF8F5 0%, #F5F0EA 50%, #ECE5DB 100%)');
    setNewBoardTitle('');
    setIsCreatingBoardInline(false);
  };

  return (
    <div className="flex-1 flex bg-[#FAF8F5] text-stone-800 overflow-hidden select-none font-sans">
      {/* Left Sidebar matching luxury creamy design */}
      <aside className="w-64 shrink-0 p-4 border-r border-stone-200/80 bg-[#F5F1EB]/80 flex flex-col gap-6 overflow-y-auto hidden md:flex">
        {/* Navigation items */}
        <div className="space-y-1">
          <button
            onClick={() => setActiveSidebarTab('boards')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
              activeSidebarTab === 'boards'
                ? 'bg-white text-stone-900 shadow-xs border border-stone-200/80 font-bold'
                : 'text-stone-600 hover:bg-stone-200/50 hover:text-stone-900'
            }`}
          >
            <LayoutGrid className="w-4 h-4 text-stone-700" />
            <span>{t('nav_boards')}</span>
          </button>

          <button
            onClick={() => {
              setActiveSidebarTab('templates');
              setIsGalleryModalOpen(true);
            }}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
              activeSidebarTab === 'templates'
                ? 'bg-white text-stone-900 shadow-xs border border-stone-200/80 font-bold'
                : 'text-stone-600 hover:bg-stone-200/50 hover:text-stone-900'
            }`}
          >
            <Copy className="w-4 h-4 text-stone-700" />
            <span>{t('ws_templates')}</span>
          </button>

          <button
            onClick={() => setActiveSidebarTab('home')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
              activeSidebarTab === 'home'
                ? 'bg-white text-stone-900 shadow-xs border border-stone-200/80 font-bold'
                : 'text-stone-600 hover:bg-stone-200/50 hover:text-stone-900'
            }`}
          >
            <HomeIcon className="w-4 h-4 text-stone-700" />
            <span>{t('nav_home')}</span>
          </button>
        </div>

        {/* Workspaces Section */}
        <div>
          <div className="flex items-center justify-between text-xs font-bold text-stone-500 px-3 py-1 uppercase tracking-wider">
            <span>{t('nav_workspaces')}</span>
            <button
              type="button"
              onClick={onCreateWorkspaceClick || onOpenWorkspaceModal}
              title="Create Workspace"
              className="p-1 hover:bg-stone-200/70 hover:text-stone-900 rounded text-stone-500 transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="mt-1 space-y-1">
            {workspaces.map((ws) => {
              const isPersonal = ws.type === 'personal' || ws.id.startsWith('ws-personal');
              return (
                <div key={ws.id} className="rounded-lg">
                  <button
                    onClick={() => {
                      if (onSelectWorkspace) onSelectWorkspace(ws);
                      if (ws.id === currentWorkspace.id) {
                        setIsWorkspaceExpanded(!isWorkspaceExpanded);
                      } else {
                        setIsWorkspaceExpanded(true);
                      }
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg transition-colors cursor-pointer group ${
                      ws.id === currentWorkspace.id
                        ? 'bg-white text-stone-900 font-bold shadow-xs border border-stone-200/80'
                        : 'hover:bg-stone-200/50 text-stone-700 hover:text-stone-900'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={`w-6 h-6 rounded flex items-center justify-center font-bold text-white text-xs shadow-xs shrink-0 ${
                        isPersonal 
                          ? 'bg-gradient-to-tr from-purple-600 to-indigo-600' 
                          : 'bg-gradient-to-tr from-amber-600 to-orange-500'
                      }`}>
                        {isPersonal ? <Lock className="w-3.5 h-3.5" /> : ws.name.charAt(0)}
                      </div>
                      <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                        <span className="text-sm truncate font-medium">
                          {ws.name}
                        </span>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded border shrink-0 font-medium ${
                          isPersonal
                            ? 'text-purple-700 bg-purple-100 border-purple-200'
                            : 'text-blue-700 bg-blue-100 border-blue-200'
                        }`}>
                          {isPersonal ? 'Personal' : 'Team'}
                        </span>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded border shrink-0 font-medium ${
                          ws.visibility === 'public'
                            ? 'text-emerald-700 bg-emerald-100 border-emerald-200'
                            : 'text-stone-700 bg-stone-100 border-stone-200'
                        }`}>
                          {ws.visibility === 'public' ? '🌐 Public' : '🔒 Private'}
                        </span>
                      </div>
                    </div>
                    {ws.id === currentWorkspace.id ? (
                      isWorkspaceExpanded ? (
                        <ChevronUp className="w-4 h-4 text-stone-500 group-hover:text-stone-900 shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-stone-500 group-hover:text-stone-900 shrink-0" />
                      )
                    ) : null}
                  </button>

                  {/* Sub-items for active workspace */}
                  {ws.id === currentWorkspace.id && isWorkspaceExpanded && (
                    <div className="pl-6 pr-2 pt-1 pb-1 space-y-1 text-xs text-stone-600">
                      <button
                        onClick={() => setActiveSidebarTab('boards')}
                        className="w-full text-left py-1.5 px-2.5 rounded hover:bg-stone-200/60 hover:text-stone-900 flex items-center gap-2 cursor-pointer font-medium"
                      >
                        <LayoutGrid className="w-3.5 h-3.5 text-stone-500" />
                        <span>Boards ({ws.boardIds.length})</span>
                      </button>
                      <button
                        onClick={onOpenShareModal}
                        className="w-full text-left py-1.5 px-2.5 rounded hover:bg-stone-200/60 hover:text-stone-900 flex items-center gap-2 cursor-pointer"
                      >
                        <Users className="w-3.5 h-3.5 text-stone-500" />
                        <span>Members ({ws.members.length})</span>
                      </button>
                      <button
                        onClick={onOpenWorkspaceModal}
                        className="w-full text-left py-1.5 px-2.5 rounded hover:bg-stone-200/60 hover:text-stone-900 flex items-center gap-2 cursor-pointer"
                      >
                        <Settings className="w-3.5 h-3.5 text-stone-500" />
                        <span>Settings</span>
                      </button>
                      {onDeleteWorkspace && workspaces.length > 1 && !isPersonal && (
                        <button
                          onClick={() => onDeleteWorkspace(ws.id)}
                          className="w-full text-left py-1.5 px-2.5 rounded hover:bg-rose-100 text-rose-600 hover:text-rose-700 flex items-center gap-2 cursor-pointer transition font-medium"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                          <span>Delete Workspace</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Direct Add Workspace button in sidebar */}
            <button
              onClick={onCreateWorkspaceClick || onOpenWorkspaceModal}
              className="w-full text-left px-3 py-2 text-xs text-stone-700 hover:bg-stone-200/60 hover:text-stone-900 flex items-center gap-2 font-medium cursor-pointer rounded-lg transition mt-1"
            >
              <Plus className="w-3.5 h-3.5 text-stone-600" />
              <span>{t('ws_new_workspace')}</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-8 max-w-6xl mx-auto custom-card-scroll">
        {/* Recently viewed */}
        {recentlyViewedBoards.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-stone-900 font-bold text-base">
              <Clock className="w-4 h-4 text-stone-500" />
              <h3>{t('ws_recently_viewed')}</h3>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
              {recentlyViewedBoards.map((board) => (
                <BoardCard
                  key={board.id}
                  board={board}
                  workspace={currentWorkspace}
                  onSelect={() => onSelectBoard(board)}
                  onDuplicate={onDuplicateBoard}
                  onDelete={onDeleteBoard}
                />
              ))}
            </div>
          </div>
        )}

        {/* Section: YOUR WORKSPACES */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between border-b border-stone-200/80 pb-3 flex-wrap gap-2">
            <div className="flex items-center gap-3">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-white text-sm shadow-xs ${
                  currentWorkspace.type === 'personal' || currentWorkspace.id.startsWith('ws-personal')
                    ? 'bg-gradient-to-tr from-purple-600 to-indigo-600'
                    : 'bg-gradient-to-tr from-amber-600 to-orange-500'
                }`}
              >
                {currentWorkspace.type === 'personal' || currentWorkspace.id.startsWith('ws-personal') ? (
                  <Lock className="w-4 h-4" />
                ) : (
                  currentWorkspace.name.charAt(0)
                )}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-bold text-base text-stone-900">{currentWorkspace.name}</h3>
                  {/* Type Badge */}
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border flex items-center gap-1 ${
                      currentWorkspace.type === 'personal' || currentWorkspace.id.startsWith('ws-personal')
                        ? 'bg-purple-100 text-purple-700 border-purple-200'
                        : 'bg-blue-100 text-blue-700 border-blue-200'
                    }`}
                  >
                    {currentWorkspace.type === 'personal' || currentWorkspace.id.startsWith('ws-personal')
                      ? `👤 ${t('ws_personal')}`
                      : '🏢 Team Workspace'}
                  </span>
                  {/* Visibility Badge */}
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border flex items-center gap-1.5 shadow-xs ${
                      currentWorkspace.visibility === 'public'
                        ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
                        : 'bg-indigo-100 text-indigo-700 border-indigo-200'
                    }`}
                  >
                    {currentWorkspace.visibility === 'public' ? (
                      <>
                        <Globe className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{t('ws_public')}</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5 text-indigo-600" />
                        <span>{t('ws_private')}</span>
                      </>
                    )}
                  </span>
                </div>
                <p className="text-xs text-stone-500 mt-0.5">
                  {currentWorkspace.type === 'personal' || currentWorkspace.id.startsWith('ws-personal')
                    ? t('ws_only_visible_to_you')
                    : `${t('ws_shared_with_team')} • ${currentWorkspace.members.length} ${t('ws_members')}`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => setIsGalleryModalOpen(true)}
                className="bg-white hover:bg-stone-50 text-stone-700 hover:text-stone-900 px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer border border-stone-200/80 shadow-xs"
                title="Browse template gallery"
              >
                <Copy className="w-3.5 h-3.5 text-stone-600" />
                <span>{t('ws_templates')}</span>
              </button>
              <button
                onClick={onOpenShareModal}
                className="bg-white hover:bg-stone-50 text-stone-700 hover:text-stone-900 px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer border border-stone-200/80 shadow-xs"
              >
                <Users className="w-3.5 h-3.5 text-stone-600" />
                <span>{t('ws_members')} ({currentWorkspace.members.length})</span>
              </button>
              <button
                onClick={onOpenWorkspaceModal}
                className="bg-white hover:bg-stone-50 text-stone-700 hover:text-stone-900 px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer border border-stone-200/80 shadow-xs"
              >
                <Settings className="w-3.5 h-3.5 text-stone-600" />
                <span>{t('settings')}</span>
              </button>
              {onCreateWorkspaceClick && (
                <button
                  onClick={onCreateWorkspaceClick}
                  className="bg-stone-900 hover:bg-stone-800 text-white px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                  title="Create a new workspace"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t('ws_new_workspace')}</span>
                </button>
              )}
              {onDeleteWorkspace && workspaces && workspaces.length > 1 && currentWorkspace.type !== 'personal' && !currentWorkspace.id.startsWith('ws-personal') && (
                <button
                  onClick={() => onDeleteWorkspace(currentWorkspace.id)}
                  className="bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Delete this workspace"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                  <span>Delete Workspace</span>
                </button>
              )}
            </div>
          </div>

          {/* Grid of all workspace boards + Create New Board card */}
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {workspaceBoards.map((board) => (
              <BoardCard
                key={board.id}
                board={board}
                workspace={currentWorkspace}
                onSelect={() => onSelectBoard(board)}
                onDuplicate={onDuplicateBoard}
                onDelete={onDeleteBoard}
              />
            ))}

            {/* Create New Board tile */}
            {isCreatingBoardInline ? (
              <form
                onSubmit={handleInlineBoardSubmit}
                className="min-h-[136px] sm:min-h-[148px] bg-white border-2 border-stone-400 rounded-2xl p-3.5 flex flex-col justify-between shadow-sm animate-in fade-in duration-200"
              >
                <div>
                  <label className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block mb-1">
                    New Board Title
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Sprint Tasks..."
                    value={newBoardTitle}
                    onChange={(e) => setNewBoardTitle(e.target.value)}
                    autoFocus
                    className="w-full bg-stone-50 text-xs text-stone-900 px-2.5 py-1.5 rounded-lg outline-none border border-stone-300 focus:border-stone-900 font-medium"
                  />
                </div>
                <div className="flex items-center justify-between gap-1.5 pt-2">
                  <button
                    type="submit"
                    className="flex-1 bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold py-1.5 px-3 rounded-lg cursor-pointer transition shadow-xs"
                  >
                    {t('create')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsCreatingBoardInline(false)}
                    className="text-stone-500 hover:text-stone-900 text-xs px-2 py-1.5 cursor-pointer font-medium"
                  >
                    {t('cancel')}
                  </button>
                </div>
              </form>
            ) : (
              <button
                onClick={handleStartCreateBoard}
                className={`min-h-[136px] sm:min-h-[148px] rounded-2xl p-4 flex flex-col items-center justify-center gap-2 transition-all cursor-pointer shadow-xs group active:scale-[0.98] border-2 border-dashed ${
                  boardLimitInfo.isLocked
                    ? 'bg-amber-50/70 hover:bg-amber-100/80 border-amber-300 hover:border-amber-400 text-amber-950'
                    : 'bg-white/70 hover:bg-white border-stone-300 hover:border-stone-400 text-stone-600 hover:text-stone-900'
                }`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors shadow-xs ${
                  boardLimitInfo.isLocked
                    ? 'bg-amber-200 text-amber-900 group-hover:bg-amber-300'
                    : 'bg-stone-100 group-hover:bg-stone-200 text-stone-500 group-hover:text-stone-900'
                }`}>
                  {boardLimitInfo.isLocked ? <Lock className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                </div>
                <div className="flex flex-col items-center">
                  <span className="text-xs font-bold leading-tight">
                    {boardLimitInfo.isLocked ? 'Unlock Extra Board' : t('ws_create_new_board')}
                  </span>
                  <span className={`text-[10px] mt-0.5 font-semibold ${
                    boardLimitInfo.isLocked ? 'text-amber-700' : 'text-stone-500'
                  }`}>
                    {boardLimitInfo.currentCount}/{boardLimitInfo.totalLimit} Boards
                    {boardLimitInfo.isLocked && ' • Watch Video Ad 🔓'}
                  </span>
                </div>
              </button>
            )}
          </div>
        </div>
      </main>

      {/* Full Template Gallery Modal */}
      <TemplateGalleryModal
        isOpen={isGalleryModalOpen}
        onClose={() => setIsGalleryModalOpen(false)}
        onSelectTemplate={handleUseTemplate}
        initialCategory="All"
      />

      {/* AdMob Rewarded Video Gating Modal (Board Limit > 10) */}
      <AdUnlockModal
        isOpen={isAdUnlockModalOpen}
        onClose={() => {
          setIsAdUnlockModalOpen(false);
          setPendingTemplateToCreate(null);
        }}
        featureType="board"
        onUnlocked={handleBoardUnlocked}
      />
    </div>
  );
};

export const TrelloHome = OffloHome;
