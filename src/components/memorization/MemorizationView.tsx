import React, { useState } from 'react';
import { MemorizationRecord, Student } from '../../types';
import {
  BookOpen,
  Plus,
  Search,
  Sparkles,
  ScrollText,
} from 'lucide-react';

interface MemorizationViewProps {
  memorizationRecords: MemorizationRecord[];
  students: Student[];
  onOpenAddModal: () => void;
}

export const MemorizationView: React.FC<MemorizationViewProps> = ({
  memorizationRecords,
  onOpenAddModal,
}) => {
  const [searchStudent, setSearchStudent] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'quran' | 'hadith'>('all');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedGrade, setSelectedGrade] = useState('all');

  const filteredRecords = memorizationRecords.filter((rec) => {
    const recCat = rec.category || 'quran';
    const matchesCategory = selectedCategory === 'all' || recCat === selectedCategory;

    const q = searchStudent.toLowerCase();
    const matchesStudent =
      rec.studentName.toLowerCase().includes(q) ||
      rec.surahName.toLowerCase().includes(q) ||
      (rec.hadithNumberOrTitle && rec.hadithNumberOrTitle.toLowerCase().includes(q)) ||
      (rec.studentNumber && rec.studentNumber.toLowerCase().includes(q));

    const matchesType = selectedType === 'all' || rec.type === selectedType;
    const matchesGrade = selectedGrade === 'all' || rec.grade === selectedGrade;

    return matchesCategory && matchesStudent && matchesType && matchesGrade;
  });

  const quranCount = memorizationRecords.filter((r) => (r.category || 'quran') === 'quran').length;
  const hadithCount = memorizationRecords.filter((r) => r.category === 'hadith').length;
  const totalPagesRecited = memorizationRecords
    .filter((r) => (r.category || 'quran') === 'quran')
    .reduce((acc, r) => acc + (r.pagesCount || 0), 0);
  const excellentCount = memorizationRecords.filter((r) => r.grade === 'excellent').length;

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl shadow-xs border border-slate-200">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-800 font-quran flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-emerald-800" />
            <span>متابعة تسميع القرآن الكريم والحديث النبوي</span>
          </h2>
          <p className="text-xs text-slate-500">
            رصد جلسات القرآن والحديث النبوي الشريف وتقييم الإتقان والتجويد وضبط الألفاظ
          </p>
        </div>

        <button
          onClick={onOpenAddModal}
          className="px-3.5 py-1.5 bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-sm transition-colors flex items-center gap-1.5 self-start sm:self-center"
        >
          <Plus className="w-4 h-4 text-amber-300" />
          <span>رصد تسميع قرآن / حديث</span>
        </button>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[11px] text-slate-500 font-semibold block">جلسات القرآن الكريم</span>
          <span className="text-2xl font-bold text-emerald-800 font-mono tabular-nums">{quranCount}</span>
          <span className="text-[10px] text-slate-400 block mt-0.5">{totalPagesRecited.toFixed(1)} وجه مصحف</span>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[11px] text-slate-500 font-semibold block">جلسات الحديث النبوي</span>
          <span className="text-2xl font-bold text-amber-600 font-mono tabular-nums">{hadithCount}</span>
          <span className="text-[10px] text-slate-400 block mt-0.5">الأربعون ورياض الصالحين</span>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[11px] text-slate-500 font-semibold block">إجمالي الجلسات</span>
          <span className="text-2xl font-bold text-slate-800 font-mono tabular-nums">{memorizationRecords.length}</span>
          <span className="text-[10px] text-slate-400 block mt-0.5">موثقة بالنظام</span>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[11px] text-slate-500 font-semibold block">نسبة الإتقان (ممتاز)</span>
          <span className="text-2xl font-bold text-teal-700 font-mono tabular-nums">
            {memorizationRecords.length > 0
              ? Math.round((excellentCount / memorizationRecords.length) * 100)
              : 100}
            %
          </span>
          <span className="text-[10px] text-slate-400 block mt-0.5">حفظ متقن ومثبت</span>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-white p-3.5 rounded-xl shadow-xs border border-slate-200 text-xs">
        <div className="relative">
          <Search className="w-4 h-4 absolute right-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchStudent}
            onChange={(e) => setSearchStudent(e.target.value)}
            placeholder="بحث بالاسم، الرقم، السورة، الحديث..."
            className="w-full pr-9 pl-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value as any)}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 font-bold"
          >
            <option value="all">القرآن والحديث معاً</option>
            <option value="quran">تسميع القرآن فقط</option>
            <option value="hadith">تسميع الحديث فقط</option>
          </select>
        </div>

        <div>
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500"
          >
            <option value="all">جميع أنواع التسميع</option>
            <option value="new_memorization">حفظ جديد</option>
            <option value="near_review">مراجعة قريبة</option>
            <option value="far_review">مراجعة بعيدة</option>
            <option value="recitation">تلقين وتصحيح</option>
          </select>
        </div>

        <div>
          <select
            value={selectedGrade}
            onChange={(e) => setSelectedGrade(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500"
          >
            <option value="all">جميع التقديرات</option>
            <option value="excellent">ممتاز (5/5)</option>
            <option value="very_good">جيد جداً (4/5)</option>
            <option value="good">جيد (3/5)</option>
            <option value="acceptable">مقبول</option>
            <option value="needs_repeat">يحتاج إعادة</option>
          </select>
        </div>
      </div>

      {/* History Table */}
      <div className="bg-white rounded-xl shadow-xs border border-slate-200 overflow-hidden">
        {filteredRecords.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-xs">
            لا توجد سجلات تسميع مطابقة حالياً.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                <tr>
                  <th className="p-3.5">التاريخ</th>
                  <th className="p-3.5">الطالبة</th>
                  <th className="p-3.5">المسار</th>
                  <th className="p-3.5">المقدار / الحديث</th>
                  <th className="p-3.5">التقييم</th>
                  <th className="p-3.5">التقدير</th>
                  <th className="p-3.5">ملاحظات الآنسة</th>
                  <th className="p-3.5">النقاط</th>
                  <th className="p-3.5">الآنسة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRecords.map((r) => {
                  const isHadith = r.category === 'hadith';
                  const gradeLabels: Record<string, string> = {
                    excellent: 'ممتاز',
                    very_good: 'جيد جداً',
                    good: 'جيد',
                    acceptable: 'مقبول',
                    needs_repeat: 'يحتاج إعادة',
                  };

                  return (
                    <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-3.5 font-mono text-slate-600 whitespace-nowrap">{r.date}</td>
                      <td className="p-3.5 font-bold text-slate-800">{r.studentName}</td>
                      <td className="p-3.5 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 font-bold text-[11px] ${isHadith ? 'text-amber-700' : 'text-emerald-800'}`}>
                          {isHadith ? <ScrollText className="w-3.5 h-3.5" /> : <BookOpen className="w-3.5 h-3.5" />}
                          <span>{isHadith ? 'حديث' : 'قرآن'}</span>
                        </span>
                      </td>
                      <td className="p-3.5 font-medium text-emerald-950">
                        {isHadith ? (
                          <div>
                            <span className="font-bold text-amber-900 block">{r.hadithBook || 'حديث نبوي'}</span>
                            <span className="text-[11px] text-slate-600">{r.hadithNumberOrTitle || r.surahName}</span>
                          </div>
                        ) : (
                          <div>
                            <span>سورة {r.surahName} (الآيات {r.fromAyah} - {r.toAyah})</span>
                            <span className="text-[10px] text-slate-400 block">{r.pagesCount} صفحة</span>
                          </div>
                        )}
                      </td>
                      <td className="p-3.5 whitespace-nowrap tabular-nums">
                        <span className="text-amber-600 font-bold">★ {r.masteryScore}/5</span>
                        <span className="text-slate-300 mx-1">·</span>
                        <span className="text-emerald-700 text-[11px]">{r.tajweedScore}/5</span>
                      </td>
                      <td className="p-3.5 whitespace-nowrap font-semibold text-emerald-800">
                        {gradeLabels[r.grade] || r.grade}
                      </td>
                      <td className="p-3.5 text-slate-600 max-w-xs truncate">
                        {r.teacherNotes || r.nextAssignment || '—'}
                      </td>
                      <td className="p-3.5 whitespace-nowrap tabular-nums">
                        {r.pointsAwarded > 0 ? (
                          <span className="text-amber-600 font-bold flex items-center gap-0.5">
                            <Sparkles className="w-3 h-3 text-amber-500" />
                            +{r.pointsAwarded}
                          </span>
                        ) : (
                          <span className="text-slate-400">0</span>
                        )}
                      </td>
                      <td className="p-3.5 text-slate-500 whitespace-nowrap">{r.teacherName}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
