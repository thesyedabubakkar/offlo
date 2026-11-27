import React, { useState } from 'react';
import { X, Search, Check, Globe, ArrowLeft } from 'lucide-react';
import { useTranslation } from '../i18n/I18nContext';
import { LanguageCode } from '../i18n/types';
import { useModalBackNavigation } from '../hooks/useModalBackNavigation';

interface LanguageSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LanguageSelectorModal: React.FC<LanguageSelectorModalProps> = ({
  isOpen,
  onClose,
}) => {
  useModalBackNavigation(isOpen, onClose);
  const { currentLanguage, setLanguage, languages, t } = useTranslation();
  const [search, setSearch] = useState('');

  if (!isOpen) return null;

  const filteredLanguages = languages.filter((l) => {
    const q = search.toLowerCase();
    return (
      l.name.toLowerCase().includes(q) ||
      l.nativeName.toLowerCase().includes(q) ||
      l.code.toLowerCase().includes(q) ||
      l.region.toLowerCase().includes(q)
    );
  });

  const handleSelect = (code: LanguageCode) => {
    setLanguage(code);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 overscroll-contain animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#FAF8F5] border border-stone-200/90 rounded-t-3xl sm:rounded-2xl w-full max-w-md shadow-2xl text-stone-800 flex flex-col max-h-[85vh] sm:max-h-[80vh] overflow-hidden animate-in slide-in-from-bottom-8 sm:zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="p-4 border-b border-stone-200/80 flex items-center justify-between bg-[#F5F1EB]">
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-stone-700 bg-white hover:bg-stone-100 active:scale-95 rounded-lg transition-all cursor-pointer border border-stone-200 shadow-xs shrink-0"
              title="Back"
            >
              <ArrowLeft className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>{t('back')}</span>
            </button>

            <Globe className="w-5 h-5 text-blue-600" />
            <div>
              <h3 className="text-sm font-bold text-stone-900">{t('nav_select_language')}</h3>
              <p className="text-[11px] text-stone-500">178 Countries Supported</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-stone-400 hover:text-stone-700 p-1 rounded-lg hover:bg-stone-200/50 cursor-pointer transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search */}
        <div className="p-3 border-b border-stone-200/60 bg-white">
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search language or country..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#FAF8F5] text-xs text-stone-900 pl-9 pr-3 py-2 rounded-xl border border-stone-200 outline-none focus:border-blue-500 shadow-2xs"
              autoFocus
            />
          </div>
        </div>

        {/* Languages List */}
        <div className="p-2.5 overflow-y-auto custom-card-scroll flex-1 space-y-1">
          {filteredLanguages.map((l) => {
            const isSelected = l.code === currentLanguage.code;
            return (
              <button
                key={l.code}
                onClick={() => handleSelect(l.code)}
                className={`w-full flex items-center justify-between p-2.5 rounded-xl border cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-blue-50/70 border-blue-500 shadow-xs'
                    : 'bg-white border-stone-200 hover:bg-stone-50'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-2xl leading-none">{l.flag}</span>
                  <div className="text-left truncate">
                    <p className="text-xs font-bold text-stone-900 flex items-center gap-1.5 truncate">
                      <span>{l.nativeName}</span>
                      {l.nativeName !== l.name && (
                        <span className="text-[11px] text-stone-500 font-normal">({l.name})</span>
                      )}
                      {l.dir === 'rtl' && (
                        <span className="text-[9px] px-1 py-0.2 rounded bg-amber-100 text-amber-800 font-bold uppercase">
                          RTL
                        </span>
                      )}
                    </p>
                    <p className="text-[10px] text-stone-400 truncate">{l.region}</p>
                  </div>
                </div>

                {isSelected && (
                  <div className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
