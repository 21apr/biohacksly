import React, { useState } from 'react';
import { SmartInput } from './SmartInput';

interface SchemaItem {
  slug: string;
  label: string;
  category: string;
  uiType: any;
  value: any;
  scaleLabels?: Record<string, string>;
}

interface CategoryAccordionProps {
  categoryName: string;
  items: SchemaItem[];
  onItemChange: (slug: string, newValue: any) => void;
  onOpenNote: (slug: string, label: string, currentNote: string) => void;
}

// Простой маппинг системных имен в красивые заголовки с иконками
const categoryTitles: Record<string, string> = {
  sleep: "💤 Сон и ночной отдых",
  activity: "🏃‍♂️ Активность и спорт",
  nutrition: "🥑 Питание и гидратация",
  skin_care: "🧴 Уход за кожей",
  physio: "🩺 Физиология и цикл",
  efficiency: "🦖 Продуктивность и проекты",
  summary: "📊 Итоги дня",
};

export const CategoryAccordion: React.FC<CategoryAccordionProps> = ({
  categoryName,
  items,
  onItemChange,
  onOpenNote,
}) => {
  const [isOpen, setIsOpen] = useState(true); // По умолчанию аккордеоны открыты

  const title = categoryTitles[categoryName] || `Категория: ${categoryName}`;

  return (
    <div className="bg-gray-50 rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
      {/* Шапка аккордеона */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex justify-between items-center p-4 bg-white hover:bg-gray-50 transition-colors border-b border-gray-100 text-left"
      >
        <span className="font-bold text-gray-800 text-base">{title}</span>
        <span className={`transform transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}>
          ▼
        </span>
      </button>

      {/* Контентная часть (список инпутов) */}
      {isOpen && (
        <div className="p-3 flex flex-col gap-3 transition-all duration-300">
          {items.map((item) => (
            <SmartInput key={item.slug} item={item} onChange={onItemChange} onOpenNote={onOpenNote} />
          ))}
        </div>
      )}
    </div>
  );
};