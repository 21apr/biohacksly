import { useEffect, useState } from 'react';
import { DatePicker } from './DatePicker';
import { CategoryAccordion } from './CategoryAccordion';
import { NoteModal } from './NoteModal';
import GoogleFitConnect from './GoogleFitConnect';

const API_URL = import.meta.env.VITE_API_URL;

interface SchemaItem {
  slug: string;
  label: string;
  category: string;
  type: 'group' | 'parameter';
  uiType: any;
  value: any;
  scaleLabels?: Record<string, string>;
}

const Dashboard = () => {
  // Инициализируем текущей датой в формате YYYY-MM-DD
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [schema, setSchema] = useState<SchemaItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  // Стейт для управления открытой заметкой
  const [noteModal, setNoteModal] = useState({
    isOpen: false,
    slug: '',
    label: '',
    currentNote: ''
  });

  // Запрашиваем структуру при изменении даты
  useEffect(() => {
    // setLoading(true);
    fetch(`${API_URL}/api/user/daily-schema?date=${selectedDate}`, {
      credentials: 'include',
    })
      .then((res) => res.json())
      .then((data) => {
        setSchema(data.schema || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Ошибка загрузки:", err);
        setLoading(false);
      });
  }, [selectedDate]);

  const handleUpdate = (slug: string, newValue: any) => {
    setSchema((prev) =>
      prev.map((item) => (item.slug === slug ? { ...item, value: newValue } : item))
    );
  };

  const saveAll = async () => {
    await fetch(`${API_URL}/api/user/daily-save`, {
      method: 'POST',
      body: JSON.stringify({ date: selectedDate, schema }),
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
    });
    alert('Хаксли всё сохранил! 🦖');
  };

  // Функция открытия модалки заметок (передается в SmartInput)
  const openNoteModal = (slug: string, label: string, currentNote: string) => {
    setNoteModal({ isOpen: true, slug, label, currentNote });
  };

  // Функция сохранения заметки из модалки обратно в схему структуры данных лога
  const saveNoteFromModal = (newNoteText: string) => {
    const { slug } = noteModal;

    setSchema((prev) =>
      prev.map((item) => {
        if (item.slug === slug) {
          // Если текущее значение уже объект, обновляем в нем note. Если примитив — упаковываем в объект
          const currentValue = item.value;
          if (currentValue && typeof currentValue === 'object' && 'value' in currentValue) {
            return { ...item, value: { ...currentValue, note: newNoteText } };
          } else {
            return { ...item, value: { value: currentValue, note: newNoteText } };
          }
        }
        return item;
      })
    );

    // Закрываем модалку
    setNoteModal(prev => ({ ...prev, isOpen: false }));
  };

  // --- ГРУППИРОВКА ДАННЫХ ПО КАТЕГОРИЯМ ---
  const groupedSchema = schema.reduce<Record<string, SchemaItem[]>>((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = [];
    }
    acc[item.category].push(item);
    return acc;
  }, {});

  return (
    <div className="max-w-md mx-auto p-4 flex flex-col gap-5 min-h-screen bg-gray-100 pb-24">
      <h1 className="text-2xl font-black text-green-800 tracking-tight text-center">
        BioHacksly Дашборд
      </h1>
      <GoogleFitConnect />
      {/* Наш новый гибкий переключатель дат */}
      <DatePicker selectedDate={selectedDate} onChange={setSelectedDate} />

      {loading ? (
        <div className="text-center py-10 text-gray-400">Хаксли ищет логи в архивах... 🔎</div>
      ) : (
        <div className="flex flex-col gap-4">
          {/* Рендерим аккордеоны динамически на основе сгруппированных данных */}
          {Object.entries(groupedSchema).map(([categoryName, items]) => (
            <CategoryAccordion
              key={categoryName}
              categoryName={categoryName}
              items={items}
              onItemChange={handleUpdate}
              onOpenNote={openNoteModal}
            />
          ))}
        </div>
      )}

      {/* Наше единое глобальное окно заметок на полях */}
      <NoteModal
        isOpen={noteModal.isOpen}
        title={noteModal.label}
        currentNote={noteModal.currentNote}
        onClose={() => setNoteModal(prev => ({ ...prev, isOpen: false }))}
        onSave={saveNoteFromModal}
      />

      {/* Кнопка сохранения */}
      <button
        onClick={saveAll}
        className="fixed bottom-4 left-1/2 transform -translate-x-1/2 w-11/12 max-w-sm bg-green-600 hover:bg-green-700 text-white font-bold py-3.5 rounded-2xl shadow-xl active:scale-95 transition-all text-center z-10"
      >
        Сохранить этот день
      </button>
    </div>
  );
};

export default Dashboard;