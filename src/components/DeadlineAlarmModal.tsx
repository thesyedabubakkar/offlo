import React, { useEffect } from 'react';
import { BellRing, CheckCircle2, Clock, X, ExternalLink, AlertTriangle } from 'lucide-react';
import { ActiveAlarmItem, playAlarmChime, triggerDeviceVibrate } from '../utils/deadlineAlarmService';
import { useModalBackNavigation } from '../hooks/useModalBackNavigation';
import { useTranslation } from '../i18n/I18nContext';

interface DeadlineAlarmModalProps {
  alarm: ActiveAlarmItem;
  onOpenCard: (cardId: string) => void;
  onMarkComplete: (cardId: string) => void;
  onSnooze: (cardId: string, minutes: number) => void;
  onDismiss: (cardId: string) => void;
}

export const DeadlineAlarmModal: React.FC<DeadlineAlarmModalProps> = ({
  alarm,
  onOpenCard,
  onMarkComplete,
  onSnooze,
  onDismiss,
}) => {
  const { t } = useTranslation();
  useModalBackNavigation(true, () => onDismiss(alarm.card.id));

  const { card, board, isOverdue } = alarm;

  // Ring chime and vibrate when alarm opens
  useEffect(() => {
    playAlarmChime();
    triggerDeviceVibrate();
  }, [card.id]);

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overscroll-contain animate-in fade-in duration-200">
      <div className="bg-[#111827] border-2 border-amber-500/80 rounded-2xl w-full max-w-md shadow-2xl text-white p-5 sm:p-6 flex flex-col gap-4 relative animate-in zoom-in-95 duration-200">
        {/* Pulsing Bell & Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
              isOverdue
                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 animate-pulse'
                : 'bg-amber-500/20 text-amber-400 border border-amber-500/40 animate-bounce'
            }`}>
              {isOverdue ? <AlertTriangle className="w-6 h-6" /> : <BellRing className="w-6 h-6" />}
            </div>
            <div>
              <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase mb-0.5 ${
                isOverdue
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
              }`}>
                {isOverdue ? t('alarm_overdue') : t('alarm_title')}
              </span>
              <h3 className="text-base font-bold text-white line-clamp-1">{card.title}</h3>
            </div>
          </div>

          <button
            onClick={() => onDismiss(card.id)}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition cursor-pointer"
            title={t('dismiss')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Due Information */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span className="flex items-center gap-1.5 text-slate-400">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span>{t('card_due_date')}:</span>
            </span>
            <span className="font-semibold text-white">
              {card.dueDate} {card.dueTime ? `at ${card.dueTime}` : ''}
            </span>
          </div>

          {board && (
            <div className="flex items-center justify-between text-xs text-slate-300 border-t border-slate-800 pt-2">
              <span className="text-slate-400">Board:</span>
              <span className="font-semibold text-blue-400 truncate max-w-[200px]">
                {board.title}
              </span>
            </div>
          )}

          {card.customFields?.priority && (
            <div className="flex items-center justify-between text-xs text-slate-300 border-t border-slate-800 pt-2">
              <span className="text-slate-400">{t('card_priority')}:</span>
              <span className={`font-semibold ${
                card.customFields.priority === 'Urgent' ? 'text-rose-400' :
                card.customFields.priority === 'High' ? 'text-amber-400' : 'text-slate-300'
              }`}>
                {card.customFields.priority}
              </span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            onClick={() => onOpenCard(card.id)}
            className="px-3.5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 active:scale-95 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-lg transition-all"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>{t('alarm_open_card')}</span>
          </button>

          <button
            onClick={() => onMarkComplete(card.id)}
            className="px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow-lg transition-all"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{t('done')}</span>
          </button>

          <button
            onClick={() => onSnooze(card.id, 10)}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer border border-slate-700 transition-all"
          >
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>{t('alarm_snooze_10m')}</span>
          </button>

          <button
            onClick={() => onDismiss(card.id)}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-400 hover:text-white text-xs font-semibold flex items-center justify-center cursor-pointer border border-slate-700 transition-all"
          >
            <span>{t('dismiss')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
