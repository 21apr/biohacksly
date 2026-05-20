import React, { useState } from 'react';
import { SmartInput } from './SmartInput';

interface SchemaItem {
  slug: string;
  label: string;
  category: string;
  type: 'group' | 'parameter';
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

const categoryTitles: Record<string, string> = {
  sleep: "💤 Сон и ночной отдых",
  activity: "🏃‍♂️ Активность и спорт",
  nutrition: "🥑 Питание и гидратация",
  skin_care: "🧴 Уход за кожей",
  physio: "🩺 Физиология и цикл",
  energy: "⚡ Динамика энергии",
  efficiency: "🦖 Продуктивность и проекты",
  summary: "📊 Итоги дня",
};

export const CategoryAccordion: React.FC<CategoryAccordionProps> = ({
  categoryName,
  items,
  onItemChange,
  onOpenNote,
}) => {
  const [isOpen, setIsOpen] = useState(true);

  const title = categoryTitles[categoryName] || `Категория: ${categoryName}`;

  // Находим все группы внутри текущей категории
  const groups = items.filter(item => item.type === 'group');

  // Находим параметры верхнего уровня (не принадлежащие ни одной подгруппе)
  const rootParameters = items.filter(item => {
    if (item.type === 'group') return false;
    return !groups.some(group => item.slug.startsWith(group.slug + '.'));
  });

  return (
    <div className="bg-gray-50 rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
      {/* Шапка главного аккордеона */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex justify-between items-center p-4 bg-white hover:bg-gray-50 transition-colors border-b border-gray-100 text-left"
      >
        <span className="font-bold text-gray-800 text-base">{title}</span>
        <span className={`transform transition-transform duration-200 text-xs text-gray-400 ${isOpen ? 'rotate-180' : ''}`}>
          ▼
        </span>
      </button>

      {/* Контентная часть */}
      {isOpen && (
        <div className="p-3 flex flex-col gap-4">

          {/* 1. Корневые параметры */}
          {rootParameters.map((item) => (
            <SmartInput
              key={item.slug}
              item={item}
              onChange={onItemChange}
              onOpenNote={onOpenNote}
            />
          ))}

          {/* 2. Сворачиваемые подгруппы */}
          {groups.map((group) => {
            const childParameters = items.filter(item => item.slug.startsWith(group.slug + '.'));

            return (
              <SubCategoryGroup
                key={group.slug}
                group={group}
                childParameters={childParameters}
                onItemChange={onItemChange}
                onOpenNote={onOpenNote}
              />
            );
          })}

        </div>
      )}
    </div>
  );
};

// --- Вспомогательный изолированный компонент для сворачиваемой подгруппы ---
interface SubCategoryGroupProps {
  group: SchemaItem;
  childParameters: SchemaItem[];
  onItemChange: (slug: string, newValue: any) => void;
  onOpenNote: (slug: string, label: string, currentNote: string) => void;
}

const SubCategoryGroup: React.FC<SubCategoryGroupProps> = ({
  group,
  childParameters,
  onItemChange,
  onOpenNote,
}) => {
  // По умолчанию подгруппы можно оставить открытыми (true) или закрытыми (false)
  const [isGroupOpen, setIsGroupOpen] = useState(true);

  return (
    <div className="bg-green-50/30 rounded-xl border border-green-100/70 overflow-hidden">
      {/* Кликабельная шапка подгруппы */}
      <button
        onClick={() => setIsGroupOpen(!isGroupOpen)}
        className="w-full flex items-center justify-between px-3 py-2.5 bg-green-50/50 hover:bg-green-50 active:bg-green-100/50 transition-colors border-b border-green-100/30 text-left"
      >
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-3.5 bg-green-500 rounded-full"></div>
          <span className="text-xs font-black text-green-800 uppercase tracking-wider">
            {group.label}
          </span>
        </div>
        <span className={`transform transition-transform duration-200 text-[10px] text-green-600 font-bold ${isGroupOpen ? 'rotate-180' : ''}`}>
          ▼
        </span>
      </button>

      {/* Внутренние параметры подгруппы */}
      {isGroupOpen && (
        <div className="p-3 flex flex-col gap-2.5 pl-4 bg-white/50">
          {childParameters.map((childItem) => (
            <SmartInput
              key={childItem.slug}
              item={childItem}
              onChange={onItemChange}
              onOpenNote={onOpenNote}
            />
          ))}
        </div>
      )}
    </div>
  );
};