import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, Check, Plus } from 'lucide-react';
import { Card, Board, Member, Label } from '../types';

interface PlannerViewProps {
  board: Board;
  cards: Record<string, Card>;
  labels: Label[];
  members: Member[];
  onCardClick: (card: Card) => void;
}

export const PlannerView: React.FC<PlannerViewProps> = ({
  board,
  cards,
  labels,
  members,
  onCardClick,
}) => {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 8, 1)); // September 2026 (local demo date matching 30 Sept)

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const firstDayIndex = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // Filter cards belonging to this board with due dates
  const boardCardIds = board.lists.flatMap((l) => l.cardIds);
  const boardCardsWithDue = boardCardIds
    .map((id) => cards[id])
    .filter((c) => !!c && !!c.dueDate);

  // Group cards by ISO day string "YYYY-MM-DD"
  const cardsByDate: Record<string, Card[]> = {};
  boardCardsWithDue.forEach((c) => {
    if (c.dueDate) {
      if (!cardsByDate[c.dueDate]) {
        cardsByDate[c.dueDate] = [];
      }
      cardsByDate[c.dueDate].push(c);
    }
  });

  const calendarDays = [];
  // Empty slots for previous month
  for (let i = 0; i < firstDayIndex; i++) {
    calendarDays.push(null);
  }
  // Days of current month
  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push(day);
  }

  return (
    <div className="flex-1 p-4 sm:p-6 overflow-y-auto pb-24 text-slate-100 max-w-6xl mx-auto w-full">
      {/* Planner Header */}
      <div className="bg-[#101418]/80 backdrop-blur-md p-4 rounded-2xl border border-white/10 mb-5 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center">
            <CalendarIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">
              {monthNames[month]} {year}
            </h2>
            <p className="text-xs text-slate-400">
              {boardCardsWithDue.length} scheduled deliverables on {board.title}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrevMonth}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => setCurrentDate(new Date(2026, 8, 1))}
            className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors cursor-pointer"
          >
            Today
          </button>
          <button
            onClick={handleNextMonth}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Weekday Labels */}
      <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-2 text-center text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">
        <span><span className="hidden sm:inline">Sun</span><span className="sm:hidden">S</span></span>
        <span><span className="hidden sm:inline">Mon</span><span className="sm:hidden">M</span></span>
        <span><span className="hidden sm:inline">Tue</span><span className="sm:hidden">T</span></span>
        <span><span className="hidden sm:inline">Wed</span><span className="sm:hidden">W</span></span>
        <span><span className="hidden sm:inline">Thu</span><span className="sm:hidden">T</span></span>
        <span><span className="hidden sm:inline">Fri</span><span className="sm:hidden">F</span></span>
        <span><span className="hidden sm:inline">Sat</span><span className="sm:hidden">S</span></span>
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-1 sm:gap-2">
        {calendarDays.map((day, idx) => {
          if (day === null) {
            return (
              <div
                key={`empty-${idx}`}
                className="h-20 sm:h-28 bg-black/15 rounded-lg sm:rounded-xl border border-white/5 opacity-30"
              />
            );
          }

          const dateString = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const dayCards = cardsByDate[dateString] || [];
          const isToday = day === 4 && month === 8; // Sep 4, 2026

          return (
            <div
              key={`day-${day}`}
              className={`h-20 sm:h-28 p-1 sm:p-2 bg-[#101418]/70 border rounded-lg sm:rounded-xl flex flex-col justify-between overflow-hidden shadow-xs hover:border-blue-500/50 transition-all ${
                isToday ? 'border-blue-500 ring-1 ring-blue-500/50 bg-[#151c24]' : 'border-white/10'
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`text-[10px] sm:text-xs font-bold px-1 sm:px-1.5 py-0.5 rounded ${
                    isToday ? 'bg-blue-600 text-white' : 'text-slate-300'
                  }`}
                >
                  {day}
                </span>
                {dayCards.length > 0 && (
                  <span className="text-[9px] sm:text-[10px] text-blue-400 font-semibold">
                    {dayCards.length}
                  </span>
                )}
              </div>

              {/* Cards inside this day */}
              <div className="space-y-1 overflow-y-auto custom-card-scroll my-0.5 sm:my-1 flex-1">
                {dayCards.map((c) => {
                  const cardLabels = c.labelIds
                    .map((id) => labels.find((l) => l.id === id))
                    .filter(Boolean) as Label[];

                  return (
                    <div
                      key={c.id}
                      onClick={() => onCardClick(c)}
                      className={`p-1 sm:p-1.5 rounded text-[9px] sm:text-[11px] font-medium cursor-pointer border truncate ${
                        c.dueComplete
                          ? 'bg-emerald-500/20 text-emerald-200 border-emerald-500/30 line-through'
                          : 'bg-[#22272b] hover:bg-[#2c3238] text-slate-100 border-white/10'
                      }`}
                      title={`${c.title} (${c.dueDate})`}
                    >
                      <div className="flex items-center gap-1 truncate">
                        {cardLabels[0] && (
                          <span
                            className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full shrink-0"
                            style={{ backgroundColor: cardLabels[0].color }}
                          />
                        )}
                        <span className="truncate">{c.title}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
