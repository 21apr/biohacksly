import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

interface NoteModalProps {
  isOpen: boolean;
  title: string;
  currentNote: string;
  onClose: () => void;
  onSave: (note: string) => void;
}

export const NoteModal: React.FC<NoteModalProps> = ({
  isOpen,
  title,
  currentNote,
  onClose,
  onSave,
}) => {
  const { t } = useTranslation();
  const [text, setText] = useState(currentNote);

  useEffect(() => {
    if (isOpen) setText(currentNote);
  }, [isOpen, currentNote]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full overflow-hidden p-5 flex flex-col gap-4 animate-in fade-in zoom-in-95 duration-150">

        <div>
          <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">{t('notes.title')}</h3>
          <p className="text-base font-extrabold text-gray-800 mt-0.5">{title}</p>
        </div>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="w-full border border-gray-200 p-3 rounded-xl text-sm text-gray-700 focus:outline-none focus:border-green-500 bg-gray-50"
          rows={5}
          placeholder={t('notes.placeholder')}
          autoFocus
        />

        <div className="flex gap-3 mt-2">
          <button
            onClick={onClose}
            className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold py-2.5 rounded-xl transition-colors text-sm"
          >
            {t('common.cancel')}
          </button>
          <button
            onClick={() => onSave(text)}
            className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-2.5 rounded-xl transition-colors shadow-md text-sm"
          >
            {t('common.save')}
          </button>
        </div>
      </div>
    </div>
  );
};
