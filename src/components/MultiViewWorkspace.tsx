import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  LayoutGrid,
  Calendar,
  Mail,
  Maximize2,
  X,
  Columns2,
  Rows2,
  SlidersHorizontal,
  RotateCcw,
  Code2,
  Table as TableIcon
} from 'lucide-react';
import { Board, Card, Member, Label, EmailNotification, ActiveView, LayoutOrientation } from '../types';
import { KanbanBoard } from './KanbanBoard';
import { PlannerView } from './PlannerView';
import { ProjectEngineeringBoard } from './ProjectEngineeringBoard';
import { TableSpreadsheetView } from './TableSpreadsheetView';

interface MultiViewWorkspaceProps {
  selectedViews: ActiveView[];
  layoutOrientation: LayoutOrientation;
  onChangeOrientation: (orientation: LayoutOrientation) => void;
  splitRatio: number; // 20 to 80, for 2 views
  onChangeSplitRatio: (ratio: number) => void;
  onToggleView: (view: ActiveView) => void;
  onSoloView: (view: ActiveView) => void;
  board: Board;
  cards: Record<string, Card>;
  labels: Label[];
  members: Member[];
  currentUser?: Member;
  searchQuery: string;
  activeFilterLabelId: string | null;
  activeFilterMemberId: string | null;
  onCardClick: (card: Card, initialTab?: 'overview' | 'engineering') => void;
  onUpdateCard?: (updatedCard: Card) => void;
  onDeleteCard?: (cardId: string) => void;
  onAddCard: (listId: string, title: string, dueDate?: string | null) => void;
  onAddList: (title: string) => void;
  onDeleteList: (listId: string) => void;
  onUpdateListTitle: (listId: string, title: string) => void;
  onMoveCard: (cardId: string, sourceListId: string, targetListId: string, newIndex: number) => void;
  onMoveList: (listId: string, newIndex: number) => void;
  notifications: EmailNotification[];
  onSelectNotification: (notif: EmailNotification) => void;
  onOpenEmailModal: () => void;
  onClearNotifications: () => void;
  onSendAutomatedEmail?: (
    triggerType: 'card_assigned' | 'due_date_set' | 'comment_added' | 'card_completed',
    recipientMember: Member,
    cardTitle: string,
    details?: string
  ) => void;
}

export const MultiViewWorkspace: React.FC<MultiViewWorkspaceProps> = ({
  selectedViews,
  layoutOrientation,
  onChangeOrientation,
  splitRatio,
  onChangeSplitRatio,
  onToggleView,
  onSoloView,
  board,
  cards,
  labels,
  members,
  currentUser,
  searchQuery,
  activeFilterLabelId,
  activeFilterMemberId,
  onCardClick,
  onUpdateCard,
  onDeleteCard,
  onAddCard,
  onAddList,
  onDeleteList,
  onUpdateListTitle,
  onMoveCard,
  onMoveList,
  notifications,
  onSelectNotification,
  onOpenEmailModal,
  onClearNotifications,
  onSendAutomatedEmail,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showLayoutMenu, setShowLayoutMenu] = useState(false);
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth < 768);
  const [activeMobileTab, setActiveMobileTab] = useState<ActiveView>(selectedViews[0] || 'board');

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Synchronize mobile active tab if views change
  useEffect(() => {
    if (!selectedViews.includes(activeMobileTab)) {
      setActiveMobileTab(selectedViews[0] || 'board');
    }
  }, [selectedViews, activeMobileTab]);

  const updateSplitFromPointer = useCallback((clientX: number, clientY: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    if (layoutOrientation === 'side-by-side') {
      const offsetX = clientX - rect.left;
      const newRatio = Math.round(Math.max(20, Math.min(80, (offsetX / rect.width) * 100)));
      onChangeSplitRatio(newRatio);
    } else {
      const offsetY = clientY - rect.top;
      const newRatio = Math.round(Math.max(20, Math.min(80, (offsetY / rect.height) * 100)));
      onChangeSplitRatio(newRatio);
    }
  }, [layoutOrientation, onChangeSplitRatio]);

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      updateSplitFromPointer(e.clientX, e.clientY);
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        updateSplitFromPointer(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('touchmove', handleTouchMove);
    window.addEventListener('touchend', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleMouseUp);
    };
  }, [isDragging, updateSplitFromPointer]);

  // Handle Drag to Resize Splitter
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleTouchStart = () => {
    setIsDragging(true);
  };

  // Single view rendering - direct and full-screen
  if (selectedViews.length <= 1) {
    const activeSingle = selectedViews[0] || 'board';
    if (activeSingle === 'board') {
      return (
        <KanbanBoard
          board={board}
          cards={cards}
          labels={labels}
          members={members}
          searchQuery={searchQuery}
          activeFilterLabelId={activeFilterLabelId}
          activeFilterMemberId={activeFilterMemberId}
          onCardClick={onCardClick}
          onUpdateCard={onUpdateCard}
          onAddCard={onAddCard}
          onDeleteCard={onDeleteCard}
          onAddList={onAddList}
          onDeleteList={onDeleteList}
          onUpdateListTitle={onUpdateListTitle}
          onMoveCard={onMoveCard}
          onMoveList={onMoveList}
          onSendAutomatedEmail={onSendAutomatedEmail}
        />
      );
    }
    if (activeSingle === 'planner') {
      return (
        <PlannerView
          board={board}
          cards={cards}
          labels={labels}
          members={members}
          onCardClick={onCardClick}
        />
      );
    }
    if (activeSingle === 'table') {
      return (
        <TableSpreadsheetView
          board={board}
          cards={cards}
          labels={labels}
          members={members}
          onCardClick={onCardClick}
          onUpdateCard={onUpdateCard}
          onAddCard={onAddCard}
          onMoveCard={onMoveCard}
        />
      );
    }
    if (activeSingle === 'engineering') {
      return (
        <div className="flex-1 overflow-hidden">
          <ProjectEngineeringBoard
            board={board}
            cards={cards}
            members={members}
            currentUser={currentUser || members[0]}
            onUpdateCard={onUpdateCard || (() => {})}
            onCardClick={onCardClick}
            onSwitchToKanban={() => onSoloView('board')}
            onSendAutomatedEmail={onSendAutomatedEmail}
          />
        </div>
      );
    }
    // Inbox single view
    return (
      <div className="flex-1 p-4 sm:p-6 max-w-4xl mx-auto w-full overflow-y-auto pb-24">
        {renderInboxContent(notifications, onSelectNotification, onOpenEmailModal, onClearNotifications, false)}
      </div>
    );
  }

  // Graceful degradation on mobile (<768px): render full-screen view with a clean mobile tab switcher
  if (isMobile && selectedViews.length > 1) {
    const getTabMeta = (v: ActiveView) => {
      switch (v) {
        case 'board':
          return { label: 'Board', icon: LayoutGrid, color: 'text-blue-400' };
        case 'planner':
          return { label: 'Planner', icon: Calendar, color: 'text-emerald-400' };
        case 'table':
          return { label: 'Table', icon: TableIcon, color: 'text-sky-400' };
        case 'inbox':
          return { label: 'Inbox', icon: Mail, color: 'text-purple-400' };
        case 'engineering':
          return { label: 'Dev Board', icon: Code2, color: 'text-indigo-400' };
      }
    };

    return (
      <div className="flex-1 flex flex-col overflow-hidden relative">
        {/* Mobile View Switcher Tab Strip */}
        <div className="bg-[#12161a] border-b border-white/10 px-2.5 py-1.5 flex items-center justify-between shrink-0 z-10">
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none flex-1 pr-2">
            {selectedViews.map((v) => {
              const meta = getTabMeta(v);
              const Icon = meta.icon;
              const isActive = activeMobileTab === v;
              return (
                <button
                  key={v}
                  onClick={() => setActiveMobileTab(v)}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer shrink-0 ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-white bg-white/5'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : meta.color}`} />
                  <span>{meta.label}</span>
                </button>
              );
            })}
          </div>

          <button
            onClick={() => onSoloView(activeMobileTab)}
            className="text-[10px] text-blue-400 hover:text-blue-300 font-medium px-2 py-1 rounded bg-white/10 hover:bg-white/15 shrink-0 cursor-pointer"
            title="Keep only this view"
          >
            Solo View
          </button>
        </div>

        {/* Render currently active view on mobile */}
        <div className="flex-1 overflow-hidden relative">
          {activeMobileTab === 'board' && (
            <KanbanBoard
              board={board}
              cards={cards}
              labels={labels}
              members={members}
              searchQuery={searchQuery}
              activeFilterLabelId={activeFilterLabelId}
              activeFilterMemberId={activeFilterMemberId}
              onCardClick={onCardClick}
              onUpdateCard={onUpdateCard}
              onAddCard={onAddCard}
              onDeleteCard={onDeleteCard}
              onAddList={onAddList}
              onDeleteList={onDeleteList}
              onUpdateListTitle={onUpdateListTitle}
              onMoveCard={onMoveCard}
              onMoveList={onMoveList}
              onSendAutomatedEmail={onSendAutomatedEmail}
            />
          )}

          {activeMobileTab === 'planner' && (
            <div className="h-full overflow-y-auto">
              <PlannerView
                board={board}
                cards={cards}
                labels={labels}
                members={members}
                onCardClick={onCardClick}
              />
            </div>
          )}

          {activeMobileTab === 'table' && (
            <div className="h-full overflow-hidden">
              <TableSpreadsheetView
                board={board}
                cards={cards}
                labels={labels}
                members={members}
                onCardClick={onCardClick}
                onUpdateCard={onUpdateCard}
                onAddCard={onAddCard}
                onMoveCard={onMoveCard}
              />
            </div>
          )}

          {activeMobileTab === 'inbox' && (
            <div className="h-full overflow-y-auto p-3 sm:p-4">
              {renderInboxContent(notifications, onSelectNotification, onOpenEmailModal, onClearNotifications, true)}
            </div>
          )}

          {activeMobileTab === 'engineering' && (
            <div className="h-full overflow-hidden">
              <ProjectEngineeringBoard
                board={board}
                cards={cards}
                members={members}
                currentUser={currentUser || members[0]}
                onUpdateCard={onUpdateCard || (() => {})}
                onCardClick={onCardClick}
                onSwitchToKanban={() => onSoloView('board')}
                onSendAutomatedEmail={onSendAutomatedEmail}
              />
            </div>
          )}
        </div>
      </div>
    );
  }

  // Render individual panels
  const renderPanel = (view: ActiveView, index: number) => {
    const isFirst = index === 0;
    const count = selectedViews.length;

    // Calculate style width/height based on layout and splitRatio
    let panelStyle: React.CSSProperties = {};
    if (count === 2) {
      const ratio = isFirst ? splitRatio : 100 - splitRatio;
      if (layoutOrientation === 'side-by-side') {
        panelStyle = { width: `${ratio}%`, minWidth: '280px' };
      } else {
        panelStyle = { height: `${ratio}%`, minHeight: '220px' };
      }
    } else {
      // 3 views
      if (layoutOrientation === 'side-by-side') {
        panelStyle = { flex: 1, minWidth: '280px' };
      } else {
        panelStyle = { flex: 1, minHeight: '220px' };
      }
    }

    const getMeta = (v: ActiveView) => {
      switch (v) {
        case 'board':
          return { label: 'Board', icon: LayoutGrid, color: 'text-blue-400' };
        case 'planner':
          return { label: 'Planner & Calendar', icon: Calendar, color: 'text-emerald-400' };
        case 'inbox':
          return { label: 'Automated Inbox', icon: Mail, color: 'text-purple-400' };
        case 'engineering':
          return { label: 'Dedicated Engineering Board', icon: Code2, color: 'text-indigo-400' };
      }
    };

    const meta = getMeta(view);
    const Icon = meta.icon;

    return (
      <div
        key={view}
        style={panelStyle}
        className="flex flex-col overflow-hidden relative min-w-0 bg-[#161a1e]/90 backdrop-blur-md"
      >
        {/* Panel Header Bar */}
        <div className="h-8 px-3 bg-black/40 border-b border-white/10 flex items-center justify-between text-xs text-slate-300 font-semibold select-none shrink-0 z-10">
          <div className="flex items-center gap-2">
            <Icon className={`w-3.5 h-3.5 ${meta.color}`} />
            <span className="truncate">{meta.label}</span>
            {count === 2 && (
              <span className="text-[10px] text-slate-500 font-normal hidden sm:inline">
                ({isFirst ? splitRatio : 100 - splitRatio}%)
              </span>
            )}
          </div>

          <div className="flex items-center gap-1">
            {/* Quick Width Presets (for 2 views in side-by-side) */}
            {count === 2 && layoutOrientation === 'side-by-side' && (
              <div className="hidden md:flex items-center gap-0.5 bg-white/5 p-0.5 rounded border border-white/10 mr-1">
                <button
                  type="button"
                  onClick={() => onChangeSplitRatio(isFirst ? 35 : 65)}
                  className={`px-1.5 py-0.5 text-[10px] rounded hover:bg-white/10 transition cursor-pointer ${
                    (isFirst ? splitRatio : 100 - splitRatio) === 35 ? 'bg-blue-600 text-white font-bold' : 'text-slate-400'
                  }`}
                  title="Compact width (35%)"
                >
                  35%
                </button>
                <button
                  type="button"
                  onClick={() => onChangeSplitRatio(50)}
                  className={`px-1.5 py-0.5 text-[10px] rounded hover:bg-white/10 transition cursor-pointer ${
                    splitRatio === 50 ? 'bg-blue-600 text-white font-bold' : 'text-slate-400'
                  }`}
                  title="Equal width (50/50)"
                >
                  50%
                </button>
                <button
                  type="button"
                  onClick={() => onChangeSplitRatio(isFirst ? 65 : 35)}
                  className={`px-1.5 py-0.5 text-[10px] rounded hover:bg-white/10 transition cursor-pointer ${
                    (isFirst ? splitRatio : 100 - splitRatio) === 65 ? 'bg-blue-600 text-white font-bold' : 'text-slate-400'
                  }`}
                  title="Wide width (65%)"
                >
                  65%
                </button>
              </div>
            )}

            {/* Solo / Fullscreen button */}
            <button
              onClick={() => onSoloView(view)}
              className="p-1 text-slate-400 hover:text-white hover:bg-white/10 rounded transition cursor-pointer"
              title={`Maximize ${meta.label} (Solo view)`}
            >
              <Maximize2 className="w-3 h-3" />
            </button>

            {/* Close button */}
            <button
              onClick={() => onToggleView(view)}
              className="p-1 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded transition cursor-pointer"
              title={`Close ${meta.label} panel`}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Panel Content Body */}
        <div className="flex-1 overflow-hidden relative">
          {view === 'board' && (
            <KanbanBoard
              board={board}
              cards={cards}
              labels={labels}
              members={members}
              searchQuery={searchQuery}
              activeFilterLabelId={activeFilterLabelId}
              activeFilterMemberId={activeFilterMemberId}
              onCardClick={onCardClick}
              onUpdateCard={onUpdateCard}
              onAddCard={onAddCard}
              onDeleteCard={onDeleteCard}
              onAddList={onAddList}
              onDeleteList={onDeleteList}
              onUpdateListTitle={onUpdateListTitle}
              onMoveCard={onMoveCard}
              onMoveList={onMoveList}
              onSendAutomatedEmail={onSendAutomatedEmail}
            />
          )}

          {view === 'planner' && (
            <div className="h-full overflow-y-auto">
              <PlannerView
                board={board}
                cards={cards}
                labels={labels}
                members={members}
                onCardClick={onCardClick}
              />
            </div>
          )}

          {view === 'table' && (
            <div className="h-full overflow-hidden">
              <TableSpreadsheetView
                board={board}
                cards={cards}
                labels={labels}
                members={members}
                onCardClick={onCardClick}
                onUpdateCard={onUpdateCard}
                onAddCard={onAddCard}
                onMoveCard={onMoveCard}
              />
            </div>
          )}

          {view === 'inbox' && (
            <div className="h-full overflow-y-auto p-4">
              {renderInboxContent(notifications, onSelectNotification, onOpenEmailModal, onClearNotifications, true)}
            </div>
          )}

          {view === 'engineering' && (
            <div className="h-full overflow-hidden">
              <ProjectEngineeringBoard
                board={board}
                cards={cards}
                members={members}
                currentUser={currentUser || members[0]}
                onUpdateCard={onUpdateCard || (() => {})}
                onCardClick={onCardClick}
                onSwitchToKanban={() => onSoloView('board')}
                onSendAutomatedEmail={onSendAutomatedEmail}
              />
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden relative">
      {/* Top Floating Mini Layout Bar */}
      <div className="absolute top-2 right-4 z-20 flex items-center gap-1.5 bg-[#12161a]/95 backdrop-blur-md border border-white/20 px-2.5 py-1 rounded-full shadow-lg text-xs text-slate-300">
        <span className="text-[11px] font-medium text-slate-400 mr-1">
          Layout:
        </span>

        {/* Toggle Orientation: Side-by-side vs Stacked */}
        <button
          type="button"
          onClick={() => onChangeOrientation(layoutOrientation === 'side-by-side' ? 'stacked' : 'side-by-side')}
          className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 transition cursor-pointer font-medium"
          title={`Switch to ${layoutOrientation === 'side-by-side' ? 'Stacked (Rows)' : 'Side-by-side (Columns)'}`}
        >
          {layoutOrientation === 'side-by-side' ? (
            <>
              <Columns2 className="w-3 h-3 text-blue-400" />
              <span>Side-by-side</span>
            </>
          ) : (
            <>
              <Rows2 className="w-3 h-3 text-emerald-400" />
              <span>Stacked</span>
            </>
          )}
        </button>

        {/* Quick Equalize 50/50 */}
        {selectedViews.length === 2 && splitRatio !== 50 && (
          <button
            type="button"
            onClick={() => onChangeSplitRatio(50)}
            className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-600/30 hover:bg-blue-600/50 text-blue-200 text-[11px] transition cursor-pointer"
            title="Reset to equal 50/50 split"
          >
            <RotateCcw className="w-2.5 h-2.5" />
            <span>50/50</span>
          </button>
        )}

        {/* Layout customization dropdown toggle */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowLayoutMenu(!showLayoutMenu)}
            className="p-1 hover:bg-white/10 rounded-full text-slate-400 hover:text-white transition cursor-pointer"
            title="Customizable Layout Options"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </button>

          {showLayoutMenu && (
            <div className="absolute right-0 top-full mt-2 w-56 bg-[#181c20] border border-white/20 rounded-xl shadow-2xl p-3 z-30 text-slate-200 space-y-2.5">
              <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                <span className="text-xs font-bold text-white">Layout Options</span>
                <button
                  type="button"
                  onClick={() => setShowLayoutMenu(false)}
                  className="text-slate-400 hover:text-white p-0.5 rounded"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>

              {/* Orientation Option */}
              <div className="space-y-1">
                <p className="text-[10px] uppercase font-semibold text-slate-400">Direction</p>
                <div className="grid grid-cols-2 gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      onChangeOrientation('side-by-side');
                      setShowLayoutMenu(false);
                    }}
                    className={`flex items-center justify-center gap-1.5 py-1.5 px-2 text-xs rounded-lg border transition cursor-pointer ${
                      layoutOrientation === 'side-by-side'
                        ? 'bg-blue-600 border-blue-400 text-white font-semibold'
                        : 'bg-white/5 border-white/10 hover:bg-white/10 text-slate-300'
                    }`}
                  >
                    <Columns2 className="w-3 h-3" />
                    <span>Columns</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onChangeOrientation('stacked');
                      setShowLayoutMenu(false);
                    }}
                    className={`flex items-center justify-center gap-1.5 py-1.5 px-2 text-xs rounded-lg border transition cursor-pointer ${
                      layoutOrientation === 'stacked'
                        ? 'bg-blue-600 border-blue-400 text-white font-semibold'
                        : 'bg-white/5 border-white/10 hover:bg-white/10 text-slate-300'
                    }`}
                  >
                    <Rows2 className="w-3 h-3" />
                    <span>Rows</span>
                  </button>
                </div>
              </div>

              {/* Split Ratio Presets */}
              {selectedViews.length === 2 && (
                <div className="space-y-1">
                  <p className="text-[10px] uppercase font-semibold text-slate-400">Split Presets</p>
                  <div className="grid grid-cols-3 gap-1">
                    {[
                      { label: '65 / 35', val: 65 },
                      { label: '50 / 50', val: 50 },
                      { label: '35 / 65', val: 35 },
                    ].map((p) => (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => {
                          onChangeSplitRatio(p.val);
                          setShowLayoutMenu(false);
                        }}
                        className={`py-1 text-xs text-center rounded border transition cursor-pointer ${
                          splitRatio === p.val
                            ? 'bg-blue-600 border-blue-400 text-white font-semibold'
                            : 'bg-white/5 border-white/10 hover:bg-white/10 text-slate-300'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <p className="text-[10px] text-slate-400 italic pt-1 border-t border-white/10 leading-tight">
                Tip: Drag the divider line between panels to resize to any custom width!
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Main Multi-panel Container */}
      <div
        ref={containerRef}
        className={`flex-1 flex overflow-hidden relative pb-16 ${
          layoutOrientation === 'side-by-side' ? 'flex-row' : 'flex-col'
        }`}
      >
        {selectedViews.map((view, idx) => (
          <React.Fragment key={view}>
            {renderPanel(view, idx)}

            {/* Draggable Divider between panels */}
            {idx < selectedViews.length - 1 && (
              <div
                onMouseDown={handleMouseDown}
                onTouchStart={handleTouchStart}
                onDoubleClick={() => onChangeSplitRatio(50)}
                className={`relative z-20 group transition-colors select-none ${
                  layoutOrientation === 'side-by-side'
                    ? 'w-2 hover:w-2.5 bg-black/40 hover:bg-blue-500 cursor-col-resize flex items-center justify-center'
                    : 'h-2 hover:h-2.5 bg-black/40 hover:bg-blue-500 cursor-row-resize flex items-center justify-center'
                } ${isDragging ? 'bg-blue-500 ring-2 ring-blue-400/50' : 'border-x border-white/10'}`}
                title="Drag to customize width • Double-click to reset 50/50"
              >
                {/* Center visual grip line */}
                <div
                  className={`rounded-full transition-colors ${
                    layoutOrientation === 'side-by-side'
                      ? 'w-0.5 h-8 bg-white/30 group-hover:bg-white'
                      : 'h-0.5 w-8 bg-white/30 group-hover:bg-white'
                  }`}
                />

                {/* Floating percentage badge when dragging */}
                {isDragging && selectedViews.length === 2 && (
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-lg whitespace-nowrap pointer-events-none">
                    {splitRatio}% | {100 - splitRatio}%
                  </div>
                )}
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

// Reusable Inbox UI renderer
function renderInboxContent(
  notifications: EmailNotification[],
  onSelectNotification: (notif: EmailNotification) => void,
  onOpenEmailModal: () => void,
  onClearNotifications: () => void,
  isPanel: boolean
) {
  return (
    <div className={`bg-[#1e2327]/90 backdrop-blur-md rounded-2xl border border-white/15 p-4 sm:p-5 shadow-2xl space-y-4 ${isPanel ? 'w-full' : ''}`}>
      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <Mail className="w-5 h-5 text-blue-400" />
          <h2 className="text-sm sm:text-base font-bold text-white">
            Automated Email Notifications Inbox
          </h2>
        </div>
        <button
          onClick={onOpenEmailModal}
          className="text-xs text-blue-400 hover:underline cursor-pointer"
        >
          Configure Rules &rarr;
        </button>
      </div>

      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>{notifications.length} message(s) captured</span>
        {notifications.length > 0 && (
          <button
            onClick={onClearNotifications}
            className="hover:text-rose-400 cursor-pointer transition text-xs"
          >
            Clear inbox
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="text-center py-10 text-slate-400 text-xs">
          <p>No automated email notifications yet.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((notif) => (
            <div
              key={notif.id}
              onClick={() => onSelectNotification(notif)}
              className="p-3 bg-[#171a1d] hover:bg-[#22272b] rounded-xl border border-white/5 hover:border-blue-500/50 cursor-pointer transition-all flex items-start justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider bg-blue-500/10 px-2 py-0.5 rounded">
                    {notif.triggerType.replace('_', ' ')}
                  </span>
                  <span className="text-xs font-bold text-white">{notif.subject}</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {notif.previewSnippet}
                </p>
                <p className="text-[11px] text-slate-500">
                  To: {notif.toEmail} • {new Date(notif.sentAt).toLocaleString()}
                </p>
              </div>
              {!notif.read && (
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500 mt-1 shrink-0" />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
