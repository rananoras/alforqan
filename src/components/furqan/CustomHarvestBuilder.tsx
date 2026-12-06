import React, { useState, useMemo } from 'react';
import {
  IbadatField,
  DailyIbadatLog,
  Teacher,
  Student,
  CustomHarvestColumn,
} from '../../types';
import {
  Columns3,
  Plus,
  Trash2,
  Printer,
  Search,
  Check,
  SlidersHorizontal,
} from 'lucide-react';

interface CustomHarvestBuilderProps {
  fields: IbadatField[];
  logs: DailyIbadatLog[];
  teachers: Teacher[];
  students: Student[];
}

const STORAGE_KEY = 'saeed_aljabi_custom_harvest_cols_v1';

export const CustomHarvestBuilder: React.FC<CustomHarvestBuilderProps> = ({
  fields,
  logs,
  teachers,
  students,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];
  const weekAgoStr = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    return d.toISOString().split('T')[0];
  }, []);

  const [audience, setAudience] = useState<'teacher' | 'student'>('teacher');
  const [fromDate, setFromDate] = useState(weekAgoStr);
  const [toDate, setToDate] = useState(todayStr);
  const [searchQuery, setSearchQuery] = useState('');
  const [showConfigModal, setShowConfigModal] = useState(false);

  const [columns, setColumns] = useState<CustomHarvestColumn[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });

  // Auto-initialize 2 helpful columns from active fields if empty
  const effectiveColumns = useMemo(() => {
    const forAud = columns.filter((c) => c.audience === audience);
    if (forAud.length > 0) return forAud;
    const active = fields.filter(
      (f) => f.isActive && f.inputType !== 'textarea' && (f.audience === 'both' || f.audience === audience)
    );
    if (active.length === 0) return [];
    return [
      {
        id: 'default-1',
        title: 'مجموع الصلوات والنوافل',
        audience,
        fieldIds: active.filter((f) => f.groupName.includes('الصلوات')).map((f) => f.id),
      },
      {
        id: 'default-2',
        title: 'القرآن والأذكار والمتابعة',
        audience,
        fieldIds: active.filter((f) => !f.groupName.includes('الصلوات')).map((f) => f.id),
      },
    ].filter((c) => c.fieldIds.length > 0);
  }, [columns, fields, audience]);

  const [draftCols, setDraftCols] = useState<CustomHarvestColumn[]>([]);

  const openColumnEditor = () => {
    setDraftCols(effectiveColumns.length > 0 ? effectiveColumns : []);
    setShowConfigModal(true);
  };

  const addDraftCol = () => {
    setDraftCols((prev) => [
      ...prev,
      {
        id: `col_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        title: `عمود ${prev.length + 1}`,
        fieldIds: [],
        audience,
      },
    ]);
  };

  const saveColumns = () => {
    const cleaned = draftCols.map((c) => ({
      ...c,
      title: c.title.trim() || 'عمود إنجاز',
      audience,
    }));
    const others = columns.filter((c) => c.audience !== audience);
    const updated = [...others, ...cleaned];
    setColumns(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {}
    setShowConfigModal(false);
  };

  const availableFieldsForAudience = fields.filter(
    (f) => f.isActive && f.inputType !== 'textarea' && (f.audience === 'both' || f.audience === audience)
  );

  const roster = useMemo(() => {
    const base =
      audience === 'teacher'
        ? teachers.map((t) => ({ id: t.id, name: t.fullName, number: t.teacherNumber }))
        : students
            .filter((s) => s.status !== 'archived')
            .map((s) => ({ id: s.id, name: s.fullName, number: s.studentNumber }));

    const q = searchQuery.trim().toLowerCase();
    return q
      ? base.filter((p) => p.name.toLowerCase().includes(q) || p.number.toLowerCase().includes(q))
      : base;
  }, [audience, teachers, students, searchQuery]);

  const computeCell = (personId: string, fieldIds: string[]) => {
    const personLogs = logs.filter(
      (l) =>
        l.personType === audience &&
        l.personId === personId &&
        l.date >= fromDate &&
        l.date <= toDate
    );
    let total = 0;
    personLogs.forEach((l) => {
      fieldIds.forEach((fid) => {
        const val = l.values?.[fid];
        if (val === true) total += 1;
        else if (typeof val === 'number') total += val;
      });
    });
    return Number(total.toFixed(1));
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 text-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="inline-flex bg-slate-100 p-1 rounded-xl font-bold self-start">
            <button
              type="button"
              onClick={() => setAudience('teacher')}
              className={`px-3.5 py-1.5 rounded-lg transition-colors ${
                audience === 'teacher' ? 'bg-emerald-800 text-white' : 'text-slate-600'
              }`}
            >
              حصاد الآنسات (معسكر همة)
            </button>
            <button
              type="button"
              onClick={() => setAudience('student')}
              className={`px-3.5 py-1.5 rounded-lg transition-colors ${
                audience === 'student' ? 'bg-emerald-800 text-white' : 'text-slate-600'
              }`}
            >
              حصاد الطالبات (إنجازي)
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={openColumnEditor}
              className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-emerald-950 font-bold rounded-xl flex items-center gap-1.5"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>إعداد أعمدة الجدول</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>طباعة الحصاد</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-slate-100">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute right-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="بحث بالاسم أو الرقم التعريفي..."
              className="w-full pr-8 pl-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
            />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 shrink-0">من تاريخ:</span>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full px-2.5 py-2 border border-slate-300 rounded-xl font-mono"
            />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 shrink-0">إلى تاريخ:</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full px-2.5 py-2 border border-slate-300 rounded-xl font-mono"
            />
          </div>
        </div>
      </div>

      {/* Harvest Matrix */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-emerald-950 text-white font-bold">
              <tr>
                <th className="p-3 whitespace-nowrap">الاسم</th>
                <th className="p-3 whitespace-nowrap">الرقم التعريفي</th>
                {effectiveColumns.map((col) => (
                  <th key={col.id} className="p-3 text-center whitespace-nowrap text-amber-300">
                    {col.title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {roster.map((person) => (
                <tr key={person.id} className="hover:bg-slate-50">
                  <td className="p-3 font-bold text-slate-900 whitespace-nowrap">{person.name}</td>
                  <td className="p-3 font-mono text-emerald-800 whitespace-nowrap">{person.number}</td>
                  {effectiveColumns.map((col) => {
                    const val = computeCell(person.id, col.fieldIds);
                    return (
                      <td key={col.id} className="p-3 text-center font-mono font-bold tabular-nums">
                        <span
                          className={`px-2 py-0.5 rounded-lg ${
                            val > 0 ? 'bg-amber-100 text-amber-900' : 'text-slate-400'
                          }`}
                        >
                          {val}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Column Builder Modal */}
      {showConfigModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowConfigModal(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-5 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h4 className="font-bold text-sm text-slate-900 flex items-center gap-2 font-quran">
                  <Columns3 className="w-4 h-4 text-amber-600" />
                  <span>إعداد أعمدة جدول الحصاد المخصص</span>
                </h4>
                <p className="text-[11px] text-slate-500">
                  يمكنك إنشاء أعمدة متعددة وتحديد بند واحد أو أكثر ليُحسب مجموعها داخل كل عمود
                </p>
              </div>
              <button
                type="button"
                onClick={addDraftCol}
                className="px-3 py-1.5 bg-emerald-800 text-white text-xs font-bold rounded-xl flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>عمود جديد</span>
              </button>
            </div>

            <div className="space-y-3 text-xs">
              {draftCols.map((col, idx) => (
                <div key={col.id} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={col.title}
                      onChange={(e) => {
                        const next = [...draftCols];
                        next[idx] = { ...next[idx], title: e.target.value };
                        setDraftCols(next);
                      }}
                      placeholder="اسم العمود"
                      className="flex-1 px-3 py-1.5 border border-slate-300 rounded-lg font-bold bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => setDraftCols(draftCols.filter((_, i) => i !== idx))}
                      className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
                      title="حذف العمود"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {availableFieldsForAudience.map((f) => {
                      const checked = col.fieldIds.includes(f.id);
                      return (
                        <label
                          key={f.id}
                          className={`p-2 rounded-lg border flex items-center gap-2 cursor-pointer ${
                            checked ? 'bg-amber-50 border-amber-300 font-bold' : 'bg-white border-slate-200'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              const next = [...draftCols];
                              const ids = e.target.checked
                                ? [...col.fieldIds, f.id]
                                : col.fieldIds.filter((x) => x !== f.id);
                              next[idx] = { ...next[idx], fieldIds: ids };
                              setDraftCols(next);
                            }}
                          />
                          <span>{f.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowConfigModal(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={saveColumns}
                className="px-4 py-2 bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                <span>حفظ الإعدادات</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
