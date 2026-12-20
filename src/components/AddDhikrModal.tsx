import { FormEvent, useState } from 'react';
import { X } from 'lucide-react';
import { CategoryId } from '../types/adhkar';

interface AddDhikrModalProps {
  isOpen: boolean;
  defaultCategory: CategoryId;
  onClose: () => void;
  onSave: (payload: {
    title: string;
    text: string;
    targetCount: number;
    category: CategoryId;
    virtue?: string;
  }) => void;
}

const CATEGORY_OPTIONS: { id: CategoryId; label: string }[] = [
  { id: 'morning', label: 'أذكار الصباح' },
  { id: 'evening', label: 'أذكار المساء' },
  { id: 'after_prayer', label: 'أذكار بعد الصلاة' },
  { id: 'sleep', label: 'أذكار النوم' },
  { id: 'waking', label: 'أذكار الاستيقاظ' },
  { id: 'duas', label: 'أدعية مختارة' },
];

export function AddDhikrModal({
  isOpen,
  defaultCategory,
  onClose,
  onSave,
}: AddDhikrModalProps) {
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [category, setCategory] = useState<CategoryId>(defaultCategory);
  const [targetCount, setTargetCount] = useState(3);
  const [virtue, setVirtue] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSave({
      title,
      text,
      targetCount,
      category,
      virtue,
    });
    setTitle('');
    setText('');
    setTargetCount(3);
    setVirtue('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="إضافة ذكر أو دعاء جديد"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg bg-white dark:bg-[#131C19] border border-[#E5E8E3] dark:border-[#22302B] rounded-t-3xl sm:rounded-3xl p-6 sm:p-7 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Drag Handle */}
        <div className="sm:hidden w-10 h-1.5 bg-[#D4DBD3] dark:bg-[#2C3E38] rounded-full mx-auto mb-4" />

        <div className="flex items-center justify-between gap-4 mb-6">
          <h2 className="text-xl font-bold text-[#141F1B] dark:text-[#EDF2EF]">
            إضافة ذكر أو دعاء خاص
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center text-[#52625B] dark:text-[#94A8A0] hover:bg-[#F2F4F1] dark:hover:bg-[#1B2723] cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="dhikr-title"
              className="block text-xs font-medium text-[#52625B] dark:text-[#94A8A0] mb-1.5"
            >
              العنوان (اختياري)
            </label>
            <input
              id="dhikr-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثال: دعاء تيسير الرزق"
              className="w-full min-h-[44px] px-4 rounded-xl bg-[#F6F7F5] dark:bg-[#182420] border border-[#DCE1DA] dark:border-[#273832] text-sm text-[#141F1B] dark:text-[#EDF2EF] placeholder:text-[#8A9992] focus:outline-none focus:border-[#0F5C4A] dark:focus:border-[#2CA587]"
            />
          </div>

          <div>
            <label
              htmlFor="dhikr-text"
              className="block text-xs font-medium text-[#52625B] dark:text-[#94A8A0] mb-1.5"
            >
              نص الذكر أو الدعاء
            </label>
            <textarea
              id="dhikr-text"
              required
              rows={4}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="اكتب الذكر أو الدعاء الذي تود المواظبة عليه..."
              className="w-full p-4 rounded-xl bg-[#F6F7F5] dark:bg-[#182420] border border-[#DCE1DA] dark:border-[#273832] text-base dhikr-text text-[#141F1B] dark:text-[#EDF2EF] placeholder:font-sans placeholder:text-sm placeholder:text-[#8A9992] focus:outline-none focus:border-[#0F5C4A] dark:focus:border-[#2CA587]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="dhikr-category"
                className="block text-xs font-medium text-[#52625B] dark:text-[#94A8A0] mb-1.5"
              >
                القسم
              </label>
              <select
                id="dhikr-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as CategoryId)}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#F6F7F5] dark:bg-[#182420] border border-[#DCE1DA] dark:border-[#273832] text-sm text-[#141F1B] dark:text-[#EDF2EF] focus:outline-none focus:border-[#0F5C4A] dark:focus:border-[#2CA587]"
              >
                {CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="dhikr-target"
                className="block text-xs font-medium text-[#52625B] dark:text-[#94A8A0] mb-1.5"
              >
                عدد التكرار
              </label>
              <input
                id="dhikr-target"
                type="number"
                min={1}
                max={1000}
                required
                value={targetCount}
                onChange={(e) => setTargetCount(Number(e.target.value))}
                className="w-full min-h-[44px] px-4 rounded-xl bg-[#F6F7F5] dark:bg-[#182420] border border-[#DCE1DA] dark:border-[#273832] text-sm text-[#141F1B] dark:text-[#EDF2EF] tabular-nums focus:outline-none focus:border-[#0F5C4A] dark:focus:border-[#2CA587]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="dhikr-virtue"
              className="block text-xs font-medium text-[#52625B] dark:text-[#94A8A0] mb-1.5"
            >
              ملاحظة أو فضل الذكر (اختياري)
            </label>
            <input
              id="dhikr-virtue"
              type="text"
              value={virtue}
              onChange={(e) => setVirtue(e.target.value)}
              placeholder="مثال: يُقال بعد صلاة الفجر"
              className="w-full min-h-[44px] px-4 rounded-xl bg-[#F6F7F5] dark:bg-[#182420] border border-[#DCE1DA] dark:border-[#273832] text-sm text-[#141F1B] dark:text-[#EDF2EF] placeholder:text-[#8A9992] focus:outline-none focus:border-[#0F5C4A] dark:focus:border-[#2CA587]"
            />
          </div>

          <div className="pt-3 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-5 rounded-xl border border-[#DCE1DA] dark:border-[#273832] text-sm font-medium text-[#52625B] dark:text-[#94A8A0] hover:text-[#141F1B] dark:hover:text-[#EDF2EF] transition-colors cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-6 rounded-xl bg-[#0F5C4A] dark:bg-[#2CA587] text-white dark:text-[#081511] text-sm font-semibold hover:bg-[#0C4C3D] dark:hover:bg-[#35B998] transition-colors cursor-pointer"
            >
              حفظ الذكر
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
