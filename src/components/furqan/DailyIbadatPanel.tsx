import React, { useState, useEffect, useMemo } from 'react';
import { IbadatField, DailyIbadatLog } from '../../types';
import {
  Flame,
  Calendar,
  Check,
  Plus,
  Minus,
  Save,
  BarChart3,
  Clock,
} from 'lucide-react';

interface DailyIbadatPanelProps {
  personType: 'teacher' | 'student';
  personId: string;
  personNumber: string;
  personName: string;
  fields: IbadatField[];
  logs: DailyIbadatLog[];
  onSaveLog: (data: Omit<DailyIbadatLog, 'id' | 'updatedAt'>) => Promise<any>;
}

export const DailyIbadatPanel: React.FC<DailyIbadatPanelProps> = ({
  personType,
  personId,
  personNumber,
  personName,
  fields,
  logs,
  onSaveLog,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];
  const [viewMode, setViewMode] = useState<'daily' | 'weekly'>('daily');
  const [selectedDate, setSelectedDate] = useState(todayStr);

  // Weekly 7-day range
  const sevenDaysAgo = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 6);
    return d.toISOString().split('T')[0];
  }, []);
  const [weekFrom, setWeekFrom] = useState(sevenDaysAgo);
  const [weekTo, setWeekTo] = useState(todayStr);

  const [values, setValues] = useState<Record<string, boolean | number | string>>({});
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');

  // Active fields for this audience
  const activeFields = useMemo(
    () =>
      fields
        .filter((f) => f.isActive && (f.audience === 'both' || f.audience === personType))
        .sort((a, b) => (a.order || 0) - (b.order || 0)),
    [fields, personType]
  );

  // Group fields by groupName
  const groupedFields = useMemo(() => {
    const map = new Map<string, IbadatField[]>();
    activeFields.forEach((f) => {
      const grp = f.groupName || 'متابعة عامة';
      if (!map.has(grp)) map.set(grp, []);
      map.get(grp)!.push(f);
    });
    return Array.from(map.entries());
  }, [activeFields]);

  // Load saved values when person or selectedDate changes
  useEffect(() => {
    const existing = logs.find(
      (l) => l.personType === personType && l.personId === personId && l.date === selectedDate
    );
    if (existing && existing.values) {
      setValues(existing.values);
    } else {
      setValues({});
    }
  }, [logs, personType, personId, selectedDate]);

  const handleSave = async () => {
    if (!personId) return;
    try {
      setSaving(true);
      await onSaveLog({
        personType,
        personId,
        personNumber,
        personName,
        date: selectedDate,
        values,
      });
      setSavedNotice(`تم حفظ إنجاز يوم ${selectedDate} بنجاح`);
      setTimeout(() => setSavedNotice(''), 3000);
    } finally {
      setSaving(false);
    }
  };

  const adjustCounter = (
    field: IbadatField,
    delta: number
  ) => {
    const current = Number(values[field.id] || 0);
    let next = current;
    if (field.inputType === 'oddCounter') {
      if (delta > 0) {
        next = current === 0 ? 1 : current + 2;
      } else {
        next = current <= 1 ? 0 : current - 2;
      }
    } else if (field.inputType === 'evenCounter') {
      next = Math.max(0, current + (delta > 0 ? 2 : -2));
    } else if (field.inputType === 'pagesCounter') {
      next = Math.max(0, Number((current + (delta > 0 ? 0.5 : -0.5)).toFixed(1)));
    } else {
      next = Math.max(0, current + (delta > 0 ? 1 : -1));
    }
    setValues((prev) => ({ ...prev, [field.id]: next }));
  };

  // Compute today's completion summary
  const completedCount = activeFields.filter((f) => {
    const val = values[f.id];
    if (f.inputType === 'checkbox') return val === true;
    if (f.inputType === 'textarea') return typeof val === 'string' && val.trim().length > 0;
    return Number(val || 0) > 0;
  }).length;

  // Weekly logs for this person within range
  const weekDays = useMemo(() => {
    const list: string[] = [];
    if (!weekFrom || !weekTo || weekFrom > weekTo) return list;
    const start = new Date(weekFrom + 'T00:00:00');
    const end = new Date(weekTo + 'T00:00:00');
    for (let d = new Date(start); d <= end && list.length < 7; d.setDate(d.getDate() + 1)) {
      list.push(d.toISOString().split('T')[0]);
    }
    return list;
  }, [weekFrom, weekTo]);

  const panelTitle = personType === 'teacher' ? 'معسكر همة اليومي للآنسات' : 'سجل إنجازي اليومي';

  return (
    <div className="space-y-4">
      {/* Header Controls */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-sm sm:text-base font-quran text-slate-900">
              {panelTitle}
            </h3>
            <p className="text-[11px] text-slate-500">
              {personName} · منجز اليوم: <strong className="text-emerald-800 tabular-nums">{completedCount} / {activeFields.length}</strong> بند
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex bg-slate-100 p-1 rounded-xl text-xs font-bold">
            <button
              type="button"
              onClick={() => setViewMode('daily')}
              className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
                viewMode === 'daily'
                  ? 'bg-emerald-800 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              إنجاز اليوم
            </button>
            <button
              type="button"
              onClick={() => setViewMode('weekly')}
              className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
                viewMode === 'weekly'
                  ? 'bg-emerald-800 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              التقرير الأسبوعي
            </button>
          </div>

          {viewMode === 'daily' && (
            <div className="flex items-center gap-1.5">
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="px-2.5 py-1.5 border border-slate-300 rounded-xl text-xs font-mono bg-white"
              />
              {selectedDate !== todayStr && (
                <button
                  type="button"
                  onClick={() => setSelectedDate(todayStr)}
                  className="px-2.5 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-900 rounded-xl text-xs font-bold whitespace-nowrap"
                >
                  اليوم
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {savedNotice && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 text-xs font-bold flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {activeFields.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500">
          لم يتم تفعيل حقول متابعة بعد. يمكن للإدارة تفعيل أو إضافة حقول الإنجاز من تبويب «حقول الإنجاز».
        </div>
      ) : viewMode === 'daily' ? (
        <div className="space-y-4">
          {groupedFields.map(([groupName, groupFields]) => (
            <div key={groupName} className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <h4 className="font-bold text-xs sm:text-sm text-emerald-900 font-quran">
                  {groupName}
                </h4>
                <span className="text-[11px] text-slate-400 tabular-nums">
                  {groupFields.length} بنود
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {groupFields.map((field) => {
                  const val = values[field.id];
                  const isChecked = val === true;
                  const numVal = Number(val || 0);

                  return (
                    <div
                      key={field.id}
                      className={`p-3.5 rounded-xl border transition-colors ${
                        (field.inputType === 'checkbox' && isChecked) ||
                        (field.inputType !== 'checkbox' && field.inputType !== 'textarea' && numVal > 0)
                          ? 'bg-amber-50/60 border-amber-300'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <span className="font-bold text-xs text-slate-800 block">
                            {field.label}
                          </span>
                          <span className="text-[10px] text-slate-500">
                            {field.inputType === 'evenCounter' && 'عداد زوجي (ركعات)'}
                            {field.inputType === 'oddCounter' && 'عداد فردي (١، ٣، ٥...)'}
                            {field.inputType === 'pagesCounter' && 'عداد أجزاء (٠.٥ جزء)'}
                            {field.inputType === 'increment' && 'عداد يومي'}
                            {field.inputType === 'checkbox' && 'تأكيد الإنجاز'}
                            {field.inputType === 'textarea' && 'تدوين ملاحظة'}
                            {field.pointsWeight > 0 ? ` · ${field.pointsWeight} نقاط` : ''}
                          </span>
                        </div>

                        {field.inputType === 'checkbox' && (
                          <button
                            type="button"
                            onClick={() =>
                              setValues((prev) => ({ ...prev, [field.id]: !isChecked }))
                            }
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 transition-colors ${
                              isChecked
                                ? 'bg-emerald-800 text-white'
                                : 'bg-white border border-slate-300 text-slate-700 hover:bg-emerald-50'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>{isChecked ? 'تم بحمد الله' : 'تحديد'}</span>
                          </button>
                        )}

                        {(field.inputType === 'evenCounter' ||
                          field.inputType === 'oddCounter' ||
                          field.inputType === 'increment' ||
                          field.inputType === 'pagesCounter') && (
                          <div className="flex items-center gap-1.5 shrink-0 bg-white border border-slate-200 rounded-xl p-1">
                            <button
                              type="button"
                              onClick={() => adjustCounter(field, -1)}
                              className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center"
                              aria-label="إنقاص"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-10 text-center font-mono font-bold text-sm text-emerald-900 tabular-nums">
                              {numVal}
                            </span>
                            <button
                              type="button"
                              onClick={() => adjustCounter(field, 1)}
                              className="w-7 h-7 rounded-lg bg-amber-400 hover:bg-amber-300 text-emerald-950 flex items-center justify-center"
                              aria-label="زيادة"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>

                      {field.inputType === 'textarea' && (
                        <textarea
                          rows={2}
                          value={typeof val === 'string' ? val : ''}
                          onChange={(e) =>
                            setValues((prev) => ({ ...prev, [field.id]: e.target.value }))
                          }
                          placeholder="اكتب الفائدة أو الملحوظة اليومية..."
                          className="w-full mt-2 px-3 py-2 border border-slate-300 rounded-xl text-xs bg-white focus:ring-2 focus:ring-emerald-500"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="w-full sm:w-auto px-6 py-3 bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
            >
              <Save className="w-4 h-4 text-amber-300" />
              <span>{saving ? 'جاري حفظ البيانات...' : `حفظ بيانات يوم ${selectedDate}`}</span>
            </button>
          </div>
        </div>
      ) : (
        /* WEEKLY 7-DAY REPORT */
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-emerald-800" />
              <h4 className="font-bold text-xs sm:text-sm text-slate-800">
                تقرير الأسبوع (حتى ٧ أيام)
              </h4>
            </div>
            <div className="grid grid-cols-2 sm:flex items-center gap-2 text-xs">
              <div className="flex items-center gap-1">
                <span className="text-slate-500">من:</span>
                <input
                  type="date"
                  value={weekFrom}
                  onChange={(e) => setWeekFrom(e.target.value)}
                  className="px-2 py-1 border border-slate-300 rounded-lg font-mono text-xs"
                />
              </div>
              <div className="flex items-center gap-1">
                <span className="text-slate-500">إلى:</span>
                <input
                  type="date"
                  value={weekTo}
                  onChange={(e) => setWeekTo(e.target.value)}
                  className="px-2 py-1 border border-slate-300 rounded-lg font-mono text-xs"
                />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold">
                <tr>
                  <th className="p-2.5 whitespace-nowrap">البند</th>
                  {weekDays.map((d) => (
                    <th key={d} className="p-2.5 text-center font-mono whitespace-nowrap">
                      {d.slice(5)}
                    </th>
                  ))}
                  <th className="p-2.5 text-center whitespace-nowrap text-emerald-900">المجموع</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {activeFields
                  .filter((f) => f.inputType !== 'textarea')
                  .map((field) => {
                    let rowSum = 0;
                    return (
                      <tr key={field.id} className="hover:bg-slate-50">
                        <td className="p-2.5 font-semibold text-slate-800 whitespace-nowrap">
                          {field.label}
                        </td>
                        {weekDays.map((day) => {
                          const log = logs.find(
                            (l) =>
                              l.personType === personType &&
                              l.personId === personId &&
                              l.date === day
                          );
                          const v = log?.values?.[field.id];
                          const num = v === true ? 1 : Number(v || 0);
                          rowSum += num;
                          return (
                            <td key={day} className="p-2.5 text-center font-mono tabular-nums">
                              {field.inputType === 'checkbox' ? (
                                v === true ? (
                                  <span className="text-emerald-700 font-bold">✓</span>
                                ) : (
                                  <span className="text-slate-300">—</span>
                                )
                              ) : num > 0 ? (
                                <span className="font-bold text-amber-700">{num}</span>
                              ) : (
                                <span className="text-slate-300">0</span>
                              )}
                            </td>
                          );
                        })}
                        <td className="p-2.5 text-center font-mono font-bold text-emerald-900 tabular-nums bg-emerald-50/40">
                          {Number(rowSum.toFixed(1))}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
