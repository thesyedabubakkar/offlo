import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Tag, Plus, Check, Edit2, Trash2, ArrowLeft } from 'lucide-react';
import { Label } from '../types';
import { useModalBackNavigation } from '../hooks/useModalBackNavigation';

interface CustomLabelsModalProps {
  labels: Label[];
  onSaveLabel: (label: Label) => void;
  onDeleteLabel: (labelId: string) => void;
  onClose: () => void;
}

const COLOR_OPTIONS = [
  { color: '#16a34a', bgClass: 'bg-emerald-600', textClass: 'text-white', name: 'Emerald' },
  { color: '#ca8a04', bgClass: 'bg-amber-500', textClass: 'text-white', name: 'Amber' },
  { color: '#ea580c', bgClass: 'bg-orange-500', textClass: 'text-white', name: 'Orange' },
  { color: '#dc2626', bgClass: 'bg-rose-600', textClass: 'text-white', name: 'Ruby Red' },
  { color: '#9333ea', bgClass: 'bg-purple-600', textClass: 'text-white', name: 'Purple' },
  { color: '#2563eb', bgClass: 'bg-blue-600', textClass: 'text-white', name: 'Azure Blue' },
  { color: '#0891b2', bgClass: 'bg-cyan-600', textClass: 'text-white', name: 'Cyan' },
  { color: '#db2777', bgClass: 'bg-pink-600', textClass: 'text-white', name: 'Hot Pink' },
  { color: '#4b5563', bgClass: 'bg-slate-600', textClass: 'text-white', name: 'Slate Gray' },
  { color: '#4f46e5', bgClass: 'bg-indigo-600', textClass: 'text-white', name: 'Indigo' },
];

export const CustomLabelsModal: React.FC<CustomLabelsModalProps> = ({
  labels,
  onSaveLabel,
  onDeleteLabel,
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

  const [editingLabelId, setEditingLabelId] = useState<string | null>(null);
  const [nameInput, setNameInput] = useState('');
  const [selectedColorOption, setSelectedColorOption] = useState(COLOR_OPTIONS[0]);

  const handleStartCreate = () => {
    setEditingLabelId('new');
    setNameInput('');
    setSelectedColorOption(COLOR_OPTIONS[0]);
  };

  const handleStartEdit = (lbl: Label) => {
    setEditingLabelId(lbl.id);
    setNameInput(lbl.name);
    const matched = COLOR_OPTIONS.find((c) => c.color === lbl.color) || COLOR_OPTIONS[0];
    setSelectedColorOption(matched);
  };

  const handleSave = () => {
    if (!nameInput.trim()) return;

    if (editingLabelId === 'new') {
      const newLabel: Label = {
        id: `lbl-${Date.now()}`,
        name: nameInput.trim(),
        color: selectedColorOption.color,
        bgClass: selectedColorOption.bgClass,
        textClass: selectedColorOption.textClass,
      };
      onSaveLabel(newLabel);
    } else if (editingLabelId) {
      const updated: Label = {
        id: editingLabelId,
        name: nameInput.trim(),
        color: selectedColorOption.color,
        bgClass: selectedColorOption.bgClass,
        textClass: selectedColorOption.textClass,
      };
      onSaveLabel(updated);
    }
    setEditingLabelId(null);
    setNameInput('');
  };

  const modalContent = (
    <div
      className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 overscroll-contain animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        onTouchEnd={(e) => e.stopPropagation()}
        className="bg-[#FAF8F5] border border-stone-200/90 rounded-t-3xl sm:rounded-2xl w-full max-w-md shadow-2xl text-stone-800 flex flex-col max-h-[94vh] sm:max-h-[90vh] overflow-hidden overscroll-contain animate-in slide-in-from-bottom-8 sm:zoom-in-95 pb-safe"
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

            <Tag className="w-4 h-4 text-emerald-600" />
            <h3 className="text-sm font-bold text-stone-900">Custom Labels</h3>
          </div>
          <button
            onClick={onClose}
            className="text-stone-400 hover:text-stone-700 p-1 rounded-lg hover:bg-stone-200/50 cursor-pointer transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-4 overflow-y-auto custom-card-scroll flex-1">
          {/* Existing labels list */}
          <div className="space-y-2 max-h-60 overflow-y-auto custom-card-scroll pr-1">
            {labels.map((lbl) => (
              <div
                key={lbl.id}
                className="flex items-center justify-between gap-2 p-1.5 bg-white rounded-lg border border-stone-200 shadow-xs"
              >
                <div
                  className={`flex-1 px-3 py-1.5 rounded-md text-xs font-semibold ${lbl.bgClass} ${lbl.textClass} shadow-xs truncate`}
                >
                  {lbl.name}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleStartEdit(lbl)}
                    className="p-1 text-stone-400 hover:text-stone-800 rounded hover:bg-stone-100 cursor-pointer"
                    title="Edit label"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onDeleteLabel(lbl.id)}
                    className="p-1 text-stone-400 hover:text-rose-600 rounded hover:bg-rose-50 cursor-pointer"
                    title="Delete label"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Editor Form (Create or Edit) */}
          {editingLabelId ? (
            <div className="bg-white p-3.5 rounded-xl border border-blue-400 shadow-xs space-y-3">
              <h4 className="text-xs font-bold text-stone-900">
                {editingLabelId === 'new' ? 'Create New Label' : 'Edit Label'}
              </h4>
              <input
                type="text"
                placeholder="Label title (e.g. Urgent Bug, Marketing)"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                autoFocus
                className="w-full bg-stone-50 text-xs text-stone-900 px-2.5 py-1.5 rounded border border-stone-300 outline-none focus:border-blue-500 shadow-2xs"
              />

              <div>
                <p className="text-[11px] font-semibold text-stone-500 mb-1.5">Select Color</p>
                <div className="grid grid-cols-5 gap-2">
                  {COLOR_OPTIONS.map((c) => (
                    <button
                      key={c.color}
                      onClick={() => setSelectedColorOption(c)}
                      className={`h-7 rounded-md flex items-center justify-center cursor-pointer transition-all ${
                        c.bgClass
                      } ${
                        selectedColorOption.color === c.color
                          ? 'ring-2 ring-stone-900 ring-offset-2 ring-offset-[#FAF8F5]'
                          : 'opacity-85 hover:opacity-100'
                      }`}
                    >
                      {selectedColorOption.color === c.color && (
                        <Check className="w-3.5 h-3.5 text-white" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={handleSave}
                  disabled={!nameInput.trim()}
                  className="bg-[#0052cc] hover:bg-[#0747a6] disabled:opacity-50 text-white text-xs font-semibold px-3 py-1.5 rounded cursor-pointer shadow-xs"
                >
                  Save Label
                </button>
                <button
                  onClick={() => setEditingLabelId(null)}
                  className="text-xs text-stone-500 hover:text-stone-800 px-2 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={handleStartCreate}
              className="w-full py-2 bg-white hover:bg-stone-50 text-stone-800 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 cursor-pointer transition-colors border border-stone-200 shadow-xs"
            >
              <Plus className="w-3.5 h-3.5 text-blue-600" />
              <span>Create a new label</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
};
