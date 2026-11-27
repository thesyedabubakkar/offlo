import React, { useState, useEffect } from 'react';
import {
  Inbox,
  Calendar,
  LayoutGrid,
  Code2,
  Layers,
  Columns2,
  Rows2,
  SlidersHorizontal,
  RotateCcw,
  Check,
  Sparkles,
  Table
} from 'lucide-react';
import { ActiveView, LayoutOrientation } from '../types';

interface BottomDockProps {
  selectedViews: ActiveView[];
  onToggleView: (view: ActiveView) => void;
  onSoloView: (view: ActiveView) => void;
  layoutOrientation?: LayoutOrientation;
  onChangeOrientation?: (orientation: LayoutOrientation) => void;
  splitRatio?: number;
  onChangeSplitRatio?: (ratio: number) => void;
  onOpenBoardSwitcher: () => void;
  unreadEmailCount: number;
  onOpenCorporateSuite?: () => void;
  hasBottomAd?: boolean;
}

const BottomDockComponent: React.FC<BottomDockProps> = ({
  selectedViews,
  onToggleView,
  onSoloView,
  layoutOrientation = 'side-by-side',
  onChangeOrientation,
  splitRatio = 50,
  onChangeSplitRatio,
  onOpenBoardSwitcher,
  unreadEmailCount,
  onOpenCorporateSuite,
  hasBottomAd = false,
}) => {
  const [showLayoutMenu, setShowLayoutMenu] = useState(false);
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const checkKeyboard = () => {
      // 1. Check visualViewport height reduction (standard for mobile soft keyboards)
      if (window.visualViewport) {
        const isShrunk = window.visualViewport.height < window.innerHeight * 0.82;
        if (isShrunk) {
          setIsKeyboardOpen(true);
          return;
        }
      }

      // 2. Check if an active input/textarea is focused on mobile screens
      const activeEl = document.activeElement;
      const isInputFocused =
        activeEl &&
        (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA') &&
        activeEl.getAttribute('type') !== 'button' &&
        activeEl.getAttribute('type') !== 'submit';

      if (window.innerWidth < 768 && isInputFocused) {
        setIsKeyboardOpen(true);
      } else {
        setIsKeyboardOpen(false);
      }
    };

    window.visualViewport?.addEventListener('resize', checkKeyboard);
    window.addEventListener('focusin', checkKeyboard);
    const handleFocusOut = () => setTimeout(checkKeyboard, 100);
    window.addEventListener('focusout', handleFocusOut);

    return () => {
      window.visualViewport?.removeEventListener('resize', checkKeyboard);
      window.removeEventListener('focusin', checkKeyboard);
      window.removeEventListener('focusout', handleFocusOut);
    };
  }, []);

  const isSelected = (view: ActiveView) => selectedViews.includes(view);
  const isMulti = selectedViews.length > 1;

  const handleClick = (view: ActiveView) => {
    onToggleView(view);
  };

  const handleDoubleClick = (view: ActiveView) => {
    onSoloView(view);
  };

  const getButtonTitle = (view: ActiveView, name: string) => {
    if (isSelected(view)) {
      if (selectedViews.length > 1) {
        return `Click to remove ${name} from layout • Double-click to view only ${name}`;
      }
      return `${name} is active • Click Planner or Inbox to view side-by-side`;
    }
    return `Click to add ${name} side-by-side • Double-click to view only ${name}`;
  };

  return (
    <div
      style={{
        bottom: hasBottomAd
          ? 'max(62px, calc(env(safe-area-inset-bottom) + 58px))'
          : 'max(8px, calc(env(safe-area-inset-bottom) + 6px))',
      }}
      className={`fixed left-1/2 -translate-x-1/2 z-40 max-w-[calc(100vw-16px)] transition-all duration-300 pointer-events-auto ${
        isKeyboardOpen ? 'translate-y-24 opacity-0 pointer-events-none' : 'translate-y-0 opacity-100'
      }`}
    >
      <div className="flex items-center gap-1 bg-[#101418]/95 backdrop-blur-md border border-white/20 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-full shadow-2xl text-slate-300 select-none relative overflow-x-auto scrollbar-none">
        {/* Inbox Button */}
        <button
          id="btn-dock-inbox"
          onClick={() => handleClick('inbox')}
          onDoubleClick={() => handleDoubleClick('inbox')}
          className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-xs font-semibold transition-all relative cursor-pointer shrink-0 ${
            isSelected('inbox')
              ? 'bg-[#0052cc] text-white shadow-sm ring-1 ring-white/20'
              : 'hover:bg-white/10 text-slate-300 hover:text-white'
          }`}
          title={getButtonTitle('inbox', 'Inbox')}
        >
          <Inbox className="w-3.5 h-3.5 shrink-0" />
          <span>Inbox</span>
          {unreadEmailCount > 0 && (
            <span className="w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center -mr-1">
              {unreadEmailCount}
            </span>
          )}
        </button>

        {/* Planner Button */}
        <button
          id="btn-dock-planner"
          onClick={() => handleClick('planner')}
          onDoubleClick={() => handleDoubleClick('planner')}
          className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer shrink-0 ${
            isSelected('planner')
              ? 'bg-[#0052cc] text-white shadow-sm ring-1 ring-white/20'
              : 'hover:bg-white/10 text-slate-300 hover:text-white'
          }`}
          title={getButtonTitle('planner', 'Planner')}
        >
          <Calendar className="w-3.5 h-3.5 shrink-0" />
          <span>Planner</span>
        </button>

        {/* Table / Spreadsheet Button */}
        <button
          id="btn-dock-table"
          onClick={() => handleClick('table')}
          onDoubleClick={() => handleDoubleClick('table')}
          className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer shrink-0 ${
            isSelected('table')
              ? 'bg-[#0052cc] text-white shadow-sm ring-1 ring-white/20'
              : 'hover:bg-white/10 text-slate-300 hover:text-white'
          }`}
          title={getButtonTitle('table', 'Table')}
        >
          <Table className="w-3.5 h-3.5 shrink-0 text-sky-400" />
          <span>Table</span>
        </button>

        {/* Board Button */}
        <button
          id="btn-dock-board"
          onClick={() => handleClick('board')}
          onDoubleClick={() => handleDoubleClick('board')}
          className={`flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer shrink-0 ${
            isSelected('board')
              ? 'bg-[#0052cc] text-white shadow-sm ring-1 ring-white/20'
              : 'hover:bg-white/10 text-slate-300 hover:text-white'
          }`}
          title={getButtonTitle('board', 'Board')}
        >
          <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
          <span>Board</span>
        </button>

        {/* Dedicated Engineering Board Button */}
        <button
          id="btn-dock-engineering"
          onClick={() => handleClick('engineering')}
          onDoubleClick={() => handleDoubleClick('engineering')}
          className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer shrink-0 ${
            isSelected('engineering')
              ? 'bg-indigo-600 text-white shadow-sm ring-1 ring-white/20'
              : 'hover:bg-white/10 text-slate-300 hover:text-white'
          }`}
          title={getButtonTitle('engineering', 'Engineering Board')}
        >
          <Code2 className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
          <span>Dev<span className="hidden sm:inline"> Board</span></span>
        </button>

        {/* Corporate Studio Quick Trigger */}
        {onOpenCorporateSuite && (
          <button
            id="btn-dock-corporate"
            onClick={onOpenCorporateSuite}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer shrink-0 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 hover:text-white border border-amber-500/20 shadow-xs"
            title="Open Corporate Studio (Lead Hunter, Demos, SRS)"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>Corporate</span>
          </button>
        )}


        {/* Customizable Layout Controller (appears when 2 or more views are active) */}
        {isMulti && onChangeOrientation && (
          <>
            <div className="w-px h-4 bg-white/20 mx-0.5 shrink-0" />
            <div className="relative shrink-0">
              <button
                id="btn-dock-layout"
                onClick={() => setShowLayoutMenu(!showLayoutMenu)}
                className={`flex items-center gap-1.5 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  showLayoutMenu
                    ? 'bg-blue-600/40 text-blue-200 ring-1 ring-blue-400/40'
                    : 'bg-white/10 hover:bg-white/20 text-slate-200 hover:text-white'
                }`}
                title="Customizable Split Layout options"
              >
                {layoutOrientation === 'side-by-side' ? (
                  <Columns2 className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                ) : (
                  <Rows2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                )}
                <span className="hidden md:inline text-[11px]">
                  {layoutOrientation === 'side-by-side' ? 'Side-by-side' : 'Stacked'}
                </span>
                <SlidersHorizontal className="w-3 h-3 text-slate-400 ml-0.5 shrink-0" />
              </button>

              {/* Layout Dropdown Menu */}
              {showLayoutMenu && (
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-60 max-w-[calc(100vw-32px)] bg-[#161a1e] border border-white/20 rounded-2xl shadow-2xl p-3 z-50 text-slate-200 space-y-3 backdrop-blur-xl">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <SlidersHorizontal className="w-3.5 h-3.5 text-blue-400" />
                      Customizable Layout
                    </span>
                    <span className="text-[10px] text-blue-300 font-medium">
                      {selectedViews.length} views active
                    </span>
                  </div>

                  {/* Orientation */}
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase font-semibold text-slate-400">Direction</p>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onChangeOrientation('side-by-side');
                          setShowLayoutMenu(false);
                        }}
                        className={`flex items-center justify-center gap-1.5 py-1.5 px-2 text-xs rounded-lg border transition cursor-pointer ${
                          layoutOrientation === 'side-by-side'
                            ? 'bg-blue-600 border-blue-400 text-white font-semibold shadow'
                            : 'bg-white/5 border-white/10 hover:bg-white/10 text-slate-300'
                        }`}
                      >
                        <Columns2 className="w-3.5 h-3.5" />
                        <span>Side-by-side</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onChangeOrientation('stacked');
                          setShowLayoutMenu(false);
                        }}
                        className={`flex items-center justify-center gap-1.5 py-1.5 px-2 text-xs rounded-lg border transition cursor-pointer ${
                          layoutOrientation === 'stacked'
                            ? 'bg-blue-600 border-blue-400 text-white font-semibold shadow'
                            : 'bg-white/5 border-white/10 hover:bg-white/10 text-slate-300'
                        }`}
                      >
                        <Rows2 className="w-3.5 h-3.5" />
                        <span>Stacked</span>
                      </button>
                    </div>
                  </div>

                  {/* Width Presets (when 2 views are open) */}
                  {selectedViews.length === 2 && onChangeSplitRatio && (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <p className="text-[10px] uppercase font-semibold text-slate-400">Width Split</p>
                        {splitRatio !== 50 && (
                          <button
                            type="button"
                            onClick={() => onChangeSplitRatio(50)}
                            className="text-[10px] text-blue-400 hover:underline flex items-center gap-0.5 cursor-pointer"
                          >
                            <RotateCcw className="w-2.5 h-2.5" /> Reset 50/50
                          </button>
                        )}
                      </div>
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

                  {/* Active view selection toggles */}
                  <div className="space-y-1 pt-1 border-t border-white/10">
                    <p className="text-[10px] uppercase font-semibold text-slate-400">Toggle views</p>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {(['board', 'planner', 'inbox'] as ActiveView[]).map((v) => {
                        const active = isSelected(v);
                        return (
                          <button
                            key={v}
                            type="button"
                            onClick={() => onToggleView(v)}
                            className={`px-2 py-1 rounded text-xs flex items-center gap-1 transition cursor-pointer ${
                              active
                                ? 'bg-blue-500/20 text-blue-300 border border-blue-400/40'
                                : 'bg-white/5 text-slate-400 border border-white/10 hover:bg-white/10'
                            }`}
                          >
                            {active && <Check className="w-3 h-3 text-blue-400" />}
                            <span className="capitalize">{v}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <p className="text-[10px] text-slate-400 italic leading-tight">
                    💡 Drag the separator line between panels to adjust width dynamically!
                  </p>
                </div>
              )}
            </div>
          </>
        )}

        <div className="w-px h-4 bg-white/20 mx-1" />

        {/* Switch boards Button */}
        <button
          id="btn-dock-switch-boards"
          onClick={onOpenBoardSwitcher}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold hover:bg-white/10 text-slate-300 hover:text-white transition-all cursor-pointer"
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Switch boards</span>
        </button>
      </div>
    </div>
  );
};

export const BottomDock = React.memo(BottomDockComponent);
