import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DatePicker } from '../ui/DatePicker';
import { CategoryAccordion } from '../ui/CategoryAccordion';
import { NoteModal } from '../ui/NoteModal';
import GoogleFitConnect from '../ui/GoogleFitConnect';
import type { SchemaItem } from '@biohacksly/shared';
import { API_URL } from '../../config';

const Dashboard = () => {
  const { t } = useTranslation();
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [schema, setSchema] = useState<SchemaItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  const [noteModal, setNoteModal] = useState({
    isOpen: false,
    slug: '',
    label: '',
    currentNote: ''
  });

  useEffect(() => {
    fetch(`${API_URL}/api/user/daily-schema?date=${selectedDate}`, {
      credentials: 'include',
    })
      .then((res) => res.json())
      .then((data) => {
        setSchema(data.schema || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error loading schema:", err);
        setLoading(false);
      });
  }, [selectedDate]);

  const handleUpdate = (slug: string, newValue: unknown) => {
    setSchema((prev) =>
      prev.map((item) => (item.slug === slug ? { ...item, value: newValue } : item))
    );
  };

  const saveAll = async () => {
    try {
      const res = await fetch(`${API_URL}/api/user/daily-save`, {
        method: 'POST',
        body: JSON.stringify({ date: selectedDate, schema }),
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Save failed');
      }
      alert('Hacksly saved everything! 🦖');
    } catch (err) {
      console.error('Save failed:', err);
      alert('Failed to save. Check console for details.');
    }
  };

  const openNoteModal = (slug: string, label: string, currentNote: string) => {
    setNoteModal({ isOpen: true, slug, label, currentNote });
  };

  const saveNoteFromModal = (newNoteText: string) => {
    const { slug } = noteModal;

    setSchema((prev) =>
      prev.map((item) => {
        if (item.slug === slug) {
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

    setNoteModal(prev => ({ ...prev, isOpen: false }));
  };

  const refreshSchema = () => {
    setLoading(true);
    fetch(`${API_URL}/api/user/daily-schema?date=${selectedDate}`, {
      credentials: 'include',
    })
      .then((res) => res.json())
      .then((data) => {
        setSchema(data.schema || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error loading schema:", err);
        setLoading(false);
      });
  };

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
        {t('dashboard.title')}
      </h1>
      <GoogleFitConnect date={selectedDate} onSyncComplete={refreshSchema} />
      <DatePicker selectedDate={selectedDate} onChange={setSelectedDate} />

      {loading ? (
        <div className="text-center py-10 text-gray-400">{t('common.loading')}</div>
      ) : (
        <div className="flex flex-col gap-4">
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

      <NoteModal
        key={noteModal.isOpen ? noteModal.slug : 'closed'}
        isOpen={noteModal.isOpen}
        title={noteModal.label}
        currentNote={noteModal.currentNote}
        onClose={() => setNoteModal(prev => ({ ...prev, isOpen: false }))}
        onSave={saveNoteFromModal}
      />

      <button
        onClick={saveAll}
        className="fixed bottom-4 left-1/2 transform -translate-x-1/2 w-11/12 max-w-sm bg-green-600 hover:bg-green-700 text-white font-bold py-3.5 rounded-2xl shadow-xl active:scale-95 transition-all text-center z-10"
      >
        {t('dashboard.save_day')}
      </button>
    </div>
  );
};

export default Dashboard;
