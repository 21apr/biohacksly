import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';

interface DatePickerProps {
  selectedDate: string;
  onChange: (date: string) => void;
}

export const DatePicker: React.FC<DatePickerProps> = ({ selectedDate, onChange }) => {
  const { t, i18n } = useTranslation();
  const dateInputRef = useRef<HTMLInputElement>(null);
  const locale = i18n.language === 'ru' ? 'ru-RU' : 'en-US';

  const getShiftedDateStr = (baseDateStr: string, daysObj: number): string => {
    const date = new Date(baseDateStr);
    date.setDate(date.getDate() + daysObj);
    return date.toISOString().split('T')[0];
  };

  const leftDateStr = getShiftedDateStr(selectedDate, -1);
  const rightDateStr = getShiftedDateStr(selectedDate, 1);

  const formatButtonLabel = (dateStr: string) => {
    const todayStr = new Date().toISOString().split('T')[0];

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];

    let mainLabel: string;
    if (dateStr === todayStr) mainLabel = t('datepicker.today');
    else if (dateStr === yesterdayStr) mainLabel = t('datepicker.yesterday');
    else if (dateStr === tomorrowStr) mainLabel = t('datepicker.tomorrow');
    else {
      mainLabel = new Date(dateStr).toLocaleDateString(locale, {
        day: 'numeric',
        month: 'short',
      });
    }

    const weekday = new Date(dateStr).toLocaleDateString(locale, { weekday: 'short' });
    const formattedWeekday = weekday.charAt(0).toUpperCase() + weekday.slice(1);

    return `${mainLabel} (${formattedWeekday})`;
  };

  return (
    <div className="flex items-center justify-between bg-white p-1.5 rounded-2xl shadow-sm border border-gray-100 max-w-md mx-auto w-full gap-2">

      <button
        onClick={() => onChange(leftDateStr)}
        className="flex-1 text-xs text-gray-500 hover:bg-gray-50 active:scale-95 py-2 px-1 rounded-xl transition-all font-medium text-center truncate border border-transparent hover:border-gray-100"
      >
        {formatButtonLabel(leftDateStr)}
      </button>

      <div className="relative flex-1">
        <button
          onClick={() => dateInputRef.current?.showPicker()}
          className="w-full bg-green-600 text-white font-bold py-2.5 px-2 rounded-xl shadow-md hover:bg-green-700 active:scale-95 transition-all text-xs sm:text-sm text-center truncate"
        >
          {formatButtonLabel(selectedDate)} 📅
        </button>
        <input
          type="date"
          ref={dateInputRef}
          value={selectedDate}
          onChange={(e) => e.target.value && onChange(e.target.value)}
          className="absolute inset-0 opacity-0 w-full h-full pointer-events-none"
        />
      </div>

      <button
        onClick={() => onChange(rightDateStr)}
        className="flex-1 text-xs text-gray-500 hover:bg-gray-50 active:scale-95 py-2 px-1 rounded-xl transition-all font-medium text-center truncate border border-transparent hover:border-gray-100"
      >
        {formatButtonLabel(rightDateStr)}
      </button>

    </div>
  );
};
