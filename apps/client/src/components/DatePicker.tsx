// import React, { useRef } from 'react';

// interface DatePickerProps {
//   selectedDate: string; // Формат YYYY-MM-DD
//   onChange: (date: string) => void;
// }

// export const DatePicker: React.FC<DatePickerProps> = ({ selectedDate, onChange }) => {
//   const dateInputRef = useRef<HTMLInputElement>(null);

//   // Хелпер для сдвига дней (влево/вправо)
//   const shiftDate = (days: number) => {
//     const date = new Date(selectedDate);
//     date.setDate(date.getDate() + days);
//     onChange(date.toISOString().split('T')[0]);
//   };

//   // Красивое форматирование для центральной кнопки
//   const formatCenterLabel = (dateStr: string) => {
//     const todayStr = new Date().toISOString().split('T')[0];

//     const yesterday = new Date();
//     yesterday.setDate(yesterday.getDate() - 1);
//     const yesterdayStr = yesterday.toISOString().split('T')[0];

//     const tomorrow = new Date();
//     tomorrow.setDate(tomorrow.getDate() + 1);
//     const tomorrowStr = tomorrow.toISOString().split('T')[0];

//     if (dateStr === todayStr) return 'Сегодня 📅';
//     if (dateStr === yesterdayStr) return 'Вчера ↩️';
//     if (dateStr === tomorrowStr) return 'Завтра ↪️';

//     // Если дата произвольная, выводим её красиво локализованно
//     return new Date(dateStr).toLocaleDateString('ru-RU', {
//       day: 'numeric',
//       month: 'short',
//     });
//   };

//   return (
//     <div className="flex items-center justify-between bg-white p-2 rounded-xl shadow-sm border border-gray-100 max-w-md mx-auto w-full">
//       <button
//         onClick={() => shiftDate(-1)}
//         className="p-2 text-gray-600 hover:bg-gray-50 active:scale-95 rounded-lg transition-transform"
//       >
//         ◀ Левее
//       </button>

//       {/* Обертка для центральной кнопки с невидимым инпутом календаря */}
//       <div className="relative">
//         <button
//           onClick={() => dateInputRef.current?.showPicker()}
//           className="bg-green-600 text-white font-semibold py-2 px-6 rounded-xl shadow-md hover:bg-green-700 active:scale-95 transition-all"
//         >
//           {formatCenterLabel(selectedDate)}
//         </button>
//         <input
//           type="date"
//           ref={dateInputRef}
//           value={selectedDate}
//           onChange={(e) => e.target.value && onChange(e.target.value)}
//           className="absolute inset-0 opacity-0 w-full h-full pointer-events-none"
//         />
//       </div>

//       <button
//         onClick={() => shiftDate(1)}
//         className="p-2 text-gray-600 hover:bg-gray-50 active:scale-95 rounded-lg transition-transform"
//       >
//         Правее ▶
//       </button>
//     </div>
//   );
// };

import React, { useRef } from 'react';

interface DatePickerProps {
  selectedDate: string; // Формат YYYY-MM-DD
  onChange: (date: string) => void;
}

export const DatePicker: React.FC<DatePickerProps> = ({ selectedDate, onChange }) => {
  const dateInputRef = useRef<HTMLInputElement>(null);

  // Универсальный хелпер для получения строки YYYY-MM-DD со смещением от базовой даты
  const getShiftedDateStr = (baseDateStr: string, daysObj: number): string => {
    const date = new Date(baseDateStr);
    date.setDate(date.getDate() + daysObj);
    return date.toISOString().split('T')[0];
  };

  // Вычисляем строковые даты для левой и правой кнопок относительно выбранной
  const leftDateStr = getShiftedDateStr(selectedDate, -1);
  const rightDateStr = getShiftedDateStr(selectedDate, 1);

  // Функция красивого форматирования текста для ЛЮБОЙ кнопки
  const formatButtonLabel = (dateStr: string) => {
    const todayStr = new Date().toISOString().split('T')[0];

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];

    // Базовое слово-определение (Сегодня / Вчера / Завтра)
    let mainLabel = '';
    if (dateStr === todayStr) mainLabel = 'Сегодня';
    else if (dateStr === yesterdayStr) mainLabel = 'Вчера';
    else if (dateStr === tomorrowStr) mainLabel = 'Завтра';
    else {
      // Если дата ушла дальше, пишем число и месяц (например: "14 мая")
      mainLabel = new Date(dateStr).toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'short',
      }).replace('.', ''); // Убираем точку, если локализация вернет "мая."
    }

    // Добавляем день недели в скобках (например: "Сб")
    const weekday = new Date(dateStr).toLocaleDateString('ru-RU', { weekday: 'short' });
    // Делаем первую букву дня недели заглавной (например: "сб" -> "Сб")
    const formattedWeekday = weekday.charAt(0).toUpperCase() + weekday.slice(1);

    return `${mainLabel} (${formattedWeekday})`;
  };

  return (
    <div className="flex items-center justify-between bg-white p-1.5 rounded-2xl shadow-sm border border-gray-100 max-w-md mx-auto w-full gap-2">

      {/* ЛЕВАЯ КНОПКА (Всегда -1 день от выбранного) */}
      <button
        onClick={() => onChange(leftDateStr)}
        className="flex-1 text-xs text-gray-500 hover:bg-gray-50 active:scale-95 py-2 px-1 rounded-xl transition-all font-medium text-center truncate border border-transparent hover:border-gray-100"
      >
        {formatButtonLabel(leftDateStr)}
      </button>

      {/* ЦЕНТРАЛЬНАЯ КНОПКА (Выбранный день + вызов календаря) */}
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

      {/* ПРАВАЯ КНОПКА (Всегда +1 день от выбранного) */}
      <button
        onClick={() => onChange(rightDateStr)}
        className="flex-1 text-xs text-gray-500 hover:bg-gray-50 active:scale-95 py-2 px-1 rounded-xl transition-all font-medium text-center truncate border border-transparent hover:border-gray-100"
      >
        {formatButtonLabel(rightDateStr)}
      </button>

    </div>
  );
};