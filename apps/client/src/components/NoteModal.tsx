import React, { useState, useEffect } from 'react';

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
  const [text, setText] = useState(currentNote);

  // Синхронизируем текст, когда модалка открывается для нового поля
  useEffect(() => {
    if (isOpen) setText(currentNote);
  }, [isOpen, currentNote]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full overflow-hidden p-5 flex flex-col gap-4 animate-in fade-in zoom-in-95 duration-150">

        <div>
          <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Заметка на полях</h3>
          <p className="text-base font-extrabold text-gray-800 mt-0.5">{title}</p>
        </div>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="w-full border border-gray-200 p-3 rounded-xl text-sm text-gray-700 focus:outline-none focus:border-green-500 bg-gray-50"
          rows={5}
          placeholder="Расскажи Хаксли контекст: что пошло не так, мысли, триггеры..."
          autoFocus
        />

        <div className="flex gap-3 mt-2">
          <button
            onClick={onClose}
            className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold py-2.5 rounded-xl transition-colors text-sm"
          >
            Отмена
          </button>
          <button
            onClick={() => onSave(text)}
            className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-2.5 rounded-xl transition-colors shadow-md text-sm"
          >
            Сохранить
          </button>
        </div>
      </div>
    </div>
  );
};