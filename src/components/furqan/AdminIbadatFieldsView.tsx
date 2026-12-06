import React, { useState, useMemo } from 'react';
import { IbadatField, IbadatInputType } from '../../types';
import {
  Flame,
  Plus,
  CheckCircle2,
  Power,
} from 'lucide-react';

interface AdminIbadatFieldsViewProps {
  fields: IbadatField[];
  onCreateField: (data: Omit<IbadatField, 'id' | 'createdAt'>) => Promise<any>;
  onToggleActive: (fieldId: string, isActive: boolean) => Promise<any>;
}

const INPUT_TYPE_LABELS: Record<IbadatInputType, string> = {
  checkbox: 'إشارة صح (نعم / لا)',
  evenCounter: 'عداد زوجي (ركعات: ٢، ٤، ٦)',
  oddCounter: 'عداد فردي (وتر: ١، ٣، ٥)',
  increment: 'عداد عادي (صفحات / تسبيح)',
  pagesCounter: 'عداد أجزاء (٠.٥، ١، ١.٥)',
  textarea: 'حقل نصي (فوائد وملاحظات)',
};

export const AdminIbadatFieldsView: React.FC<AdminIbadatFieldsViewProps> = ({
  fields,
  onCreateField,
  onToggleActive,
}) => {
  const [groupName, setGroupName] = useState('الصلوات والنوافل');
  const [customGroup, setCustomGroup] = useState('');
  const [label, setLabel] = useState('');
  const [inputType, setInputType] = useState<IbadatInputType>('checkbox');
  const [audience, setAudience] = useState<'both' | 'teacher' | 'student'>('both');
  const [pointsWeight, setPointsWeight] = useState(2);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  const existingGroups = useMemo(() => {
    const set = new Set<string>(['الصلوات والنوافل', 'القرآن والأذكار', 'المتابعة والعلم']);
    fields.forEach((f) => {
      if (f.groupName) set.add(f.groupName);
    });
    return Array.from(set);
  }, [fields]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim()) return;
    const chosenGroup = customGroup.trim() || groupName;
    try {
      setSaving(true);
      await onCreateField({
        groupName: chosenGroup,
        label: label.trim(),
        inputType,
        audience,
        pointsWeight: Number(pointsWeight) || 1,
        isActive: true,
        order: fields.length + 1,
      });
      setLabel('');
      setCustomGroup('');
      setNotice('تمت إضافة حقل الإنجاز وتفعيله بنجاح');
      setTimeout(() => setNotice(''), 3000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold font-quran text-slate-900 flex items-center gap-2">
            <Flame className="w-5 h-5 text-amber-600" />
            <span>حقول الإنجاز والعبادات (معسكر همة وإنجازي)</span>
          </h2>
          <p className="text-xs text-slate-500">
            إدارة وتفعيل وبناء حقول المتابعة اليومية للآنسات والطالبات بأنواع إدخال متعددة
          </p>
        </div>
        <span className="text-xs font-bold text-emerald-900 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200 self-start sm:self-center">
          إجمالي الحقول: {fields.length}
        </span>
      </div>

      {notice && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 min-w-0">
        {/* Create New Field Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3.5 text-xs h-fit"
        >
          <h3 className="font-bold text-sm text-slate-900 font-quran border-b border-slate-100 pb-2 flex items-center gap-1.5">
            <Plus className="w-4 h-4 text-amber-600" />
            <span>إضافة حقل جديد</span>
          </h3>

          <div>
            <label className="block font-bold text-slate-700 mb-1">المجموعة التابع لها</label>
            <select
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
            >
              {existingGroups.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">أو إنشاء مجموعة جديدة (اختياري)</label>
            <input
              type="text"
              value={customGroup}
              onChange={(e) => setCustomGroup(e.target.value)}
              placeholder="مثال: بر الوالدين والأخلاق"
              className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">اسم حقل الإنجاز *</label>
            <input
              type="text"
              required
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="مثال: صلاة الضحى أو ورد المراجعة"
              className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">نوع طريقة الإدخال</label>
            <select
              value={inputType}
              onChange={(e) => setInputType(e.target.value as IbadatInputType)}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
            >
              {Object.entries(INPUT_TYPE_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">الفئة المستهدفة</label>
              <select
                value={audience}
                onChange={(e) => setAudience(e.target.value as any)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
              >
                <option value="both">الجميع (آنسات + طالبات)</option>
                <option value="teacher">الآنسات فقط</option>
                <option value="student">الطالبات فقط</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">وزن النقاط</label>
              <input
                type="number"
                min={0}
                max={50}
                value={pointsWeight}
                onChange={(e) => setPointsWeight(Number(e.target.value))}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono font-bold text-center"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 bg-emerald-800 hover:bg-emerald-700 text-white font-bold rounded-xl transition-colors"
          >
            {saving ? 'جاري الحفظ...' : 'حفظ الحقل الجديد'}
          </button>
        </form>

        {/* Existing Fields List */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-3 min-w-0">
          <h3 className="font-bold text-sm text-slate-900 font-quran border-b border-slate-100 pb-2">
            الهيكلية الحالية للحقول والمجموعات
          </h3>

          {fields.length === 0 ? (
            <p className="text-center py-8 text-slate-400 text-xs">
              لا توجد حقول مسجلة حالياً.
            </p>
          ) : (
            <div className="space-y-2.5">
              {fields
                .slice()
                .sort((a, b) => (a.order || 0) - (b.order || 0))
                .map((f) => (
                  <div
                    key={f.id}
                    className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${
                      f.isActive ? 'bg-slate-50 border-slate-200' : 'bg-slate-100/60 border-slate-200 opacity-65'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">{f.label}</span>
                        <span className="text-[11px] text-amber-800 font-semibold">
                          ({f.groupName})
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                        <span>{INPUT_TYPE_LABELS[f.inputType]}</span>
                        <span>·</span>
                        <span>
                          {f.audience === 'both'
                            ? 'الآنسات والطالبات'
                            : f.audience === 'teacher'
                            ? 'الآنسات'
                            : 'الطالبات'}
                        </span>
                        <span>·</span>
                        <span className="font-mono font-bold text-emerald-800">
                          {f.pointsWeight} نقاط
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleActive(f.id, !f.isActive)}
                      className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 self-start sm:self-center whitespace-nowrap ${
                        f.isActive
                          ? 'bg-emerald-100 hover:bg-emerald-200 text-emerald-900'
                          : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
                      }`}
                    >
                      <Power className="w-3.5 h-3.5" />
                      <span>{f.isActive ? 'مفعّل' : 'معطّل'}</span>
                    </button>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
