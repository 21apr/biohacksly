import React from 'react';
import { useTranslation } from 'react-i18next';
import type { SchemaItem } from '@biohacksly/shared';

interface SmartInputProps {
  item: SchemaItem;
  onChange: (slug: string, newValue: unknown) => void;
  onOpenNote: (slug: string, label: string, currentNote: string) => void;
}

const NoteButton: React.FC<{
  slug: string;
  label: string;
  dataNote: string;
  onOpenNote: (slug: string, label: string, currentNote: string) => void;
}> = ({ slug, label, dataNote, onOpenNote }) => {
  const { t } = useTranslation();

  return (
    <button
      type="button"
      onClick={() => onOpenNote(slug, label, dataNote)}
      className={`p-1.5 rounded-lg transition-all active:scale-90 text-sm flex-shrink-0 ${dataNote.trim()
          ? 'bg-green-100 text-green-700 font-bold border border-green-300'
          : 'bg-gray-100 text-gray-400 hover:text-gray-600'
        }`}
      title={dataNote ? t('notes.note_label', { text: dataNote }) : t('notes.add_note')}
    >
      {dataNote.trim() ? '🟢' : '⚪'}
    </button>
  );
};

export const SmartInput: React.FC<SmartInputProps> = ({ item, onChange, onOpenNote }) => {
  const { t } = useTranslation();
  const { uiType, label, value, slug, scaleLabels } = item;
  if (!uiType) return null;

  const dataValue = value && typeof value === 'object' && 'value' in value ? value.value : value;
  const dataNote = value && typeof value === 'object' && 'note' in value ? value.note : '';

  const handleValueChange = (newValue: unknown) => {
    if (value && typeof value === 'object' && 'note' in value) {
      onChange(slug, { ...value, value: newValue });
    } else {
      onChange(slug, newValue);
    }
  };

  const isInlineType = uiType === 'boolean' || uiType === 'time' || uiType === 'number';

  return (
    <div className="flex flex-col gap-2 p-3 bg-white rounded-lg shadow-sm border border-gray-100 justify-center">

      {isInlineType ? (
        <div className="flex items-center justify-between gap-3 w-full">
          <div className="flex items-center gap-2 min-w-0">
            <NoteButton slug={slug} label={label} dataNote={dataNote} onOpenNote={onOpenNote} />
            <span className="text-gray-700 font-semibold text-sm sm:text-base truncate">{label}</span>
          </div>

          <div className="flex-shrink-0">
            {uiType === 'boolean' && (
              <input
                type="checkbox"
                checked={!!dataValue}
                onChange={(e) => handleValueChange(e.target.checked)}
                className="w-6 h-6 accent-green-600 rounded cursor-pointer block"
              />
            )}

            {uiType === 'time' && (
              <input
                type="time"
                value={dataValue || ''}
                onChange={(e) => handleValueChange(e.target.value)}
                className="border border-gray-200 p-1.5 rounded-xl focus:outline-none focus:border-green-500 text-gray-700 text-sm w-28 text-center"
              />
            )}

            {uiType === 'number' && (
              <input
                type="number"
                value={dataValue ?? ''}
                onChange={(e) => handleValueChange(e.target.value === '' ? 0 : parseInt(e.target.value, 10))}
                className="border border-gray-200 p-1.5 rounded-xl focus:outline-none focus:border-green-500 text-gray-700 text-sm w-20 text-center"
                placeholder="0"
              />
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-2">
            <NoteButton slug={slug} label={label} dataNote={dataNote} onOpenNote={onOpenNote} />
            <span className="text-gray-700 font-semibold text-sm sm:text-base">{label}</span>
          </div>

          {uiType === 'scale' && (
            <div className="flex flex-col gap-1.5 w-full mt-1">
              <div className="flex justify-between text-xs font-bold text-green-600 bg-green-50/50 px-2 py-0.5 rounded">
                <span>{t('notes.value_label')}</span>
                <span>{dataValue || 0}</span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                step={1}
                value={dataValue || 0}
                onChange={(e) => handleValueChange(parseInt(e.target.value, 10))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-green-600"
              />
              {scaleLabels && (
                <div className="flex justify-between text-[10px] text-gray-400 px-0.5">
                  {Object.entries(scaleLabels).map(([key, text]) => (
                    <span key={key}>{key}: {text}</span>
                  ))}
                </div>
              )}
            </div>
          )}

          {uiType === 'string' && (
            <textarea
              value={dataValue || ''}
              onChange={(e) => handleValueChange(e.target.value)}
              className="border border-gray-200 p-2 rounded-xl text-sm text-gray-600 focus:outline-none focus:border-green-500 w-full mt-1"
              rows={2}
              placeholder={t('input.details_placeholder')}
            />
          )}
        </>
      )}

    </div>
  );
};
