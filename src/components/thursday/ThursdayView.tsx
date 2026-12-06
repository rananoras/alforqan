import React, { useState } from 'react';
import {
  Student,
  Teacher,
  ThursdayHarvestRecord,
  ThursdayHarvestType,
  PerformanceGrade,
  AttendanceRecord,
  TeacherAttendanceRecord,
  IbadatField,
  DailyIbadatLog,
} from '../../types';
import { THURSDAY_HARVEST_TYPES } from '../../data/quranData';
import {
  CalendarDays,
  Search,
  Save,
  Check,
  Copy,
  Award,
  BookOpen,
  UserCheck,
  Edit2,
  Hash,
  Columns3,
} from 'lucide-react';
import { CustomHarvestBuilder } from '../furqan/CustomHarvestBuilder';

interface ThursdayViewProps {
  students: Student[];
  teachers: Teacher[];
  thursdayHarvests: ThursdayHarvestRecord[];
  attendanceRecords: AttendanceRecord[];
  teacherAttendanceRecords: TeacherAttendanceRecord[];
  onRecordHarvest: (
    data: Omit<ThursdayHarvestRecord, 'id' | 'createdAt' | 'harvestLabel'>
  ) => Promise<any>;
  onUpdateStudentThursdayNumber: (studentId: string, thursdayNumber: string) => Promise<void>;
  onOpenTeacherPage?: (teacherId: string) => void;
  ibadatFields?: IbadatField[];
  dailyIbadatLogs?: DailyIbadatLog[];
}

export const ThursdayView: React.FC<ThursdayViewProps> = ({
  students,
  teachers,
  thursdayHarvests,
  attendanceRecords,
  teacherAttendanceRecords,
  onRecordHarvest,
  onUpdateStudentThursdayNumber,
  onOpenTeacherPage,
  ibadatFields = [],
  dailyIbadatLogs = [],
}) => {
  const activeStudents = students.filter((s) => s.status !== 'archived');

  // Top Person ID Lookup Search
  const [personSearch, setPersonSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Active Harvest Filter Tab
  const [activeTab, setActiveTab] = useState<'all' | ThursdayHarvestType | 'directory' | 'custom_harvest'>('all');

  // Record Form State
  const [studentId, setStudentId] = useState(activeStudents[0]?.id || '');
  const [harvestType, setHarvestType] = useState<ThursdayHarvestType>('saeed_aljabi');
  const [examinerId, setExaminerId] = useState(teachers[0]?.id || '');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [testedContent, setTestedContent] = useState('');
  const [score, setScore] = useState(95);
  const [grade, setGrade] = useState<PerformanceGrade>('excellent');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Inline edit Thursday Exam Number in directory
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [editingThuCode, setEditingThuCode] = useState('');

  React.useEffect(() => {
    if (!studentId && activeStudents.length > 0) {
      setStudentId(activeStudents[0].id);
    }
    if (!examinerId && teachers.length > 0) {
      setExaminerId(teachers[0].id);
    }
  }, [activeStudents, teachers]);

  const copyCode = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(text);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Global Person Lookup logic (searches Student ID, Thursday ID, Teacher ID, or Name)
  const q = personSearch.trim().toLowerCase();
  const matchedStudents = q
    ? activeStudents.filter(
        (s) =>
          s.fullName.toLowerCase().includes(q) ||
          s.studentNumber.toLowerCase().includes(q) ||
          (s.thursdayExamNumber && s.thursdayExamNumber.toLowerCase().includes(q))
      )
    : [];

  const matchedTeachers = q
    ? teachers.filter(
        (t) =>
          t.fullName.toLowerCase().includes(q) ||
          t.teacherNumber.toLowerCase().includes(q)
      )
    : [];

  const selectedHarvestMeta =
    THURSDAY_HARVEST_TYPES.find((h) => h.id === harvestType) || THURSDAY_HARVEST_TYPES[0];

  const handleSubmitHarvest = async (e: React.FormEvent) => {
    e.preventDefault();
    const st = activeStudents.find((s) => s.id === studentId);
    if (!st || !testedContent.trim()) return;

    const ex = teachers.find((t) => t.id === examinerId);
    const thuNum = st.thursdayExamNumber || `THU-${new Date().getFullYear()}-0001`;

    try {
      setSubmitting(true);
      await onRecordHarvest({
        studentId: st.id,
        studentNumber: st.studentNumber,
        thursdayExamNumber: thuNum,
        studentName: st.fullName,
        circleId: st.circleId || '',
        circleName: st.circleName || '',
        date,
        harvestType,
        testedContent: testedContent.trim(),
        score: Number(score),
        grade,
        examinerId: ex?.id || '',
        examinerNumber: ex?.teacherNumber || '',
        examinerName: ex?.fullName || 'لجنة يوم الخميس',
        notes: notes.trim(),
      });
      setTestedContent('');
      setNotes('');
      setSuccessMsg(`تم تسجيل ${selectedHarvestMeta.label} للطالبة ${st.fullName} (${thuNum}) بنجاح`);
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      alert(err.message || 'حدث خطأ أثناء تسجيل الحصاد');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveEditedThuCode = async (stId: string) => {
    if (!editingThuCode.trim()) return;
    await onUpdateStudentThursdayNumber(stId, editingThuCode.trim().toUpperCase());
    setEditingStudentId(null);
    setEditingThuCode('');
  };

  // Filtered Harvest Records
  const filteredHarvests = thursdayHarvests
    .filter((rec) => {
      if (activeTab !== 'all' && activeTab !== 'directory' && rec.harvestType !== activeTab) {
        return false;
      }
      if (!q) return true;
      return (
        rec.studentName.toLowerCase().includes(q) ||
        rec.studentNumber.toLowerCase().includes(q) ||
        rec.thursdayExamNumber.toLowerCase().includes(q) ||
        (rec.examinerNumber && rec.examinerNumber.toLowerCase().includes(q)) ||
        rec.examinerName.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const gradeLabels: Record<string, string> = {
    excellent: 'ممتاز',
    very_good: 'جيد جداً',
    good: 'جيد',
    acceptable: 'مقبول',
    needs_repeat: 'يحتاج إعادة',
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* 1. Thursday Header Banner */}
      <div className="bg-gradient-to-r from-emerald-950 via-emerald-900 to-teal-950 text-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 shadow-lg border border-emerald-700/60">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <p className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
              <CalendarDays className="w-4 h-4 shrink-0" />
              <span>الواجهة المستقلة ليوم الخميس والحصاد الأسبوعي</span>
            </p>
            <h1 className="text-xl sm:text-3xl font-bold font-quran text-white">
              واجهة يوم الخميس — الحصاد الخمسة والأرقام الخاصة
            </h1>
            <p className="text-xs text-emerald-100 max-w-2xl">
              رقم تعريفي خاص لكل طالبة في يوم الخميس، بحث شامل بالرقم التعريفي لكل شخص (طالبة أو آنسة)، ومتابعة الحصاد الخمسة المعتمدة.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3 text-center shrink-0">
            <div className="bg-emerald-950/60 border border-emerald-800 rounded-xl px-3 sm:px-4 py-2.5">
              <span className="text-[11px] text-emerald-200 block">طالبات بأرقام الخميس</span>
              <span className="text-lg font-bold font-mono tabular-nums text-amber-300">
                {activeStudents.length}
              </span>
            </div>
            <div className="bg-emerald-950/60 border border-emerald-800 rounded-xl px-3 sm:px-4 py-2.5">
              <span className="text-[11px] text-emerald-200 block">اختبارات الحصاد</span>
              <span className="text-lg font-bold font-mono tabular-nums text-amber-300">
                {thursdayHarvests.length}
              </span>
            </div>
            <div className="bg-emerald-950/60 border border-emerald-800 rounded-xl px-3 sm:px-4 py-2.5 col-span-2 sm:col-span-1">
              <span className="text-[11px] text-emerald-200 block">الآنسات المختبرات</span>
              <span className="text-lg font-bold font-mono tabular-nums text-amber-300">
                {teachers.length}
              </span>
            </div>
          </div>
        </div>

        {/* Global ID Search Bar ("بحث على الرقم التعريفي لكل شخص") */}
        <div className="mt-5 pt-4 sm:pt-5 border-t border-emerald-800/80">
          <label className="block text-xs font-bold text-amber-300 mb-2">
            بحث فوري بالرقم التعريفي لكل شخص (رقم يوم الخميس، رقم الطالبة، أو رقم الآنسة):
          </label>
          <div className="relative">
            <Search className="w-4 h-4 absolute right-3.5 top-3.5 text-emerald-700" />
            <input
              type="text"
              value={personSearch}
              onChange={(e) => setPersonSearch(e.target.value)}
              placeholder="ابحثي برقم THU-... أو SJ-... أو TCH-... أو الاسم"
              className="w-full pr-10 pl-3 py-3 bg-white text-slate-900 placeholder-slate-400 rounded-xl text-xs font-medium focus:ring-2 focus:ring-amber-400 focus:outline-hidden shadow-inner"
            />
          </div>
        </div>
      </div>

      {/* 2. Search Results Card when Person Search is Active */}
      {q && (
        <div className="bg-white rounded-2xl border-2 border-amber-400 p-5 shadow-md space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <h3 className="font-bold text-sm text-slate-900 font-quran">
              نتائج البحث بالرقم التعريفي ({matchedStudents.length + matchedTeachers.length})
            </h3>
            <button
              onClick={() => setPersonSearch('')}
              className="text-xs text-slate-500 hover:text-slate-800 font-bold"
            >
              مسح البحث
            </button>
          </div>

          {matchedStudents.length === 0 && matchedTeachers.length === 0 ? (
            <p className="text-xs text-slate-500 py-4 text-center">
              لم يتم العثور على طالبة أو آنسة مطابقة للرقم أو الاسم «{personSearch}».
            </p>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 min-w-0">
              {matchedStudents.map((st) => {
                const stHarvests = thursdayHarvests.filter((h) => h.studentId === st.id);
                const earlyDays = attendanceRecords.filter(
                  (a) => a.studentId === st.id && (a.status === 'early_present' || a.status === 'present')
                ).length;

                return (
                  <div
                    key={st.id}
                    className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-bold text-emerald-800 block">طالبة مختبرة</span>
                        <h4 className="font-bold text-base font-quran text-slate-900">{st.fullName}</h4>
                        <p className="text-[11px] text-slate-500">{st.circleName || 'حلقات الجامع'}</p>
                      </div>
                      <div className="text-left font-mono">
                        <span className="block font-bold text-amber-800 bg-amber-100 px-2.5 py-1 rounded-lg border border-amber-300">
                          {st.thursdayExamNumber || 'THU-2026-0001'}
                        </span>
                        <span className="block text-[10px] text-slate-500 mt-1">{st.studentNumber}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-[11px] text-slate-700 pt-1 border-t border-slate-200">
                      <span>أيام الحضور: <strong className="tabular-nums">{earlyDays}</strong></span>
                      <span>·</span>
                      <span>سجلات الخميس: <strong className="tabular-nums">{stHarvests.length}</strong></span>
                      <span>·</span>
                      <span>النقاط: <strong className="tabular-nums">{st.totalPoints}</strong></span>
                    </div>

                    {/* 5 Harvests Status Strip for this Student */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                      {THURSDAY_HARVEST_TYPES.map((ht) => {
                        const latest = stHarvests.find((h) => h.harvestType === ht.id);
                        return (
                          <div
                            key={ht.id}
                            className="p-2 bg-white rounded-lg border border-slate-200 flex items-center justify-between"
                          >
                            <span className="font-bold text-slate-800">{ht.label}</span>
                            <span className="font-mono font-bold tabular-nums text-emerald-800">
                              {latest ? `${latest.score}/100` : 'لم يُختبر'}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => setStudentId(st.id)}
                      className="w-full py-2 bg-emerald-800 hover:bg-emerald-700 text-white font-bold rounded-xl transition-colors"
                    >
                      تحديد الطالبة لرصد اختبار خميس جديد لها
                    </button>
                  </div>
                );
              })}

              {matchedTeachers.map((t) => {
                const tAttCount = teacherAttendanceRecords.filter((r) => r.teacherId === t.id).length;
                const examinedCount = thursdayHarvests.filter((h) => h.examinerId === t.id).length;

                return (
                  <div
                    key={t.id}
                    className="p-4 bg-emerald-50/70 rounded-2xl border border-emerald-200 space-y-3 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-bold text-emerald-800 block">آنسة مشرفة ومختبرة</span>
                        <h4 className="font-bold text-base font-quran text-emerald-950">{t.fullName}</h4>
                        <p className="text-[11px] text-emerald-700">{t.circleName || t.specialty}</p>
                      </div>
                      <span className="font-mono font-bold text-emerald-950 bg-white px-2.5 py-1 rounded-lg border border-emerald-300">
                        {t.teacherNumber}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-[11px] text-emerald-900 pt-1 border-t border-emerald-200">
                      <span>أيام الدوام المسجلة: <strong className="tabular-nums">{tAttCount}</strong></span>
                      <span>·</span>
                      <span>اختبارات أشرفت عليها: <strong className="tabular-nums">{examinedCount}</strong></span>
                    </div>

                    {onOpenTeacherPage && (
                      <button
                        type="button"
                        onClick={() => onOpenTeacherPage(t.id)}
                        className="w-full py-2 bg-emerald-800 hover:bg-emerald-700 text-white font-bold rounded-xl transition-colors"
                      >
                        فتح صفحة الآنسة المستقلة
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 3. The 5 Harvests Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3">
        {THURSDAY_HARVEST_TYPES.map((ht) => {
          const count = thursdayHarvests.filter((r) => r.harvestType === ht.id).length;
          const isSelected = activeTab === ht.id;
          return (
            <button
              key={ht.id}
              type="button"
              onClick={() => {
                setActiveTab(ht.id);
                setHarvestType(ht.id);
              }}
              className={`text-right p-3.5 sm:p-4 rounded-2xl border transition-all ${
                isSelected
                  ? 'bg-emerald-900 text-white border-emerald-800 shadow-md'
                  : 'bg-white hover:border-emerald-400 text-slate-800 border-slate-200 shadow-xs'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <Award className={`w-4 h-4 ${isSelected ? 'text-amber-300' : 'text-amber-600'}`} />
                <span className={`font-mono font-bold text-sm tabular-nums ${isSelected ? 'text-amber-300' : 'text-emerald-800'}`}>
                  {count}
                </span>
              </div>
              <h3 className="font-bold text-xs sm:text-sm font-quran">{ht.label}</h3>
              <p className={`text-[10px] mt-0.5 line-clamp-1 ${isSelected ? 'text-emerald-200' : 'text-slate-500'}`}>
                {ht.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* 4. Filter Tabs Strip */}
      <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-xs flex overflow-x-auto sm:flex-wrap gap-1.5 text-xs">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-3.5 py-2 rounded-xl font-bold transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'all' ? 'bg-emerald-800 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          جميع الحصاد ({thursdayHarvests.length})
        </button>

        {THURSDAY_HARVEST_TYPES.map((ht) => (
          <button
            key={ht.id}
            onClick={() => {
              setActiveTab(ht.id);
              setHarvestType(ht.id);
            }}
            className={`px-3.5 py-2 rounded-xl font-bold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === ht.id
                ? 'bg-emerald-800 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {ht.label}
          </button>
        ))}

        <button
          onClick={() => setActiveTab('directory')}
          className={`px-3.5 py-2 rounded-xl font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
            activeTab === 'directory'
              ? 'bg-amber-500 text-emerald-950'
              : 'text-amber-900 bg-amber-50 hover:bg-amber-100'
          }`}
        >
          <Hash className="w-3.5 h-3.5 shrink-0" />
          <span>أرقام الطالبات ({activeStudents.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('custom_harvest')}
          className={`px-3.5 py-2 rounded-xl font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
            activeTab === 'custom_harvest'
              ? 'bg-emerald-900 text-amber-300'
              : 'text-emerald-900 bg-emerald-50 hover:bg-emerald-100'
          }`}
        >
          <Columns3 className="w-3.5 h-3.5 shrink-0" />
          <span>الحصاد المخصص (إعداد الأعمدة)</span>
        </button>
      </div>

      {successMsg && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl text-xs font-bold flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* DIRECTORY VIEW: Dedicated Thursday Numbers per Student */}
      {activeTab === 'directory' ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-100">
            <h3 className="font-bold text-sm text-slate-900 font-quran">
              دليل الأرقام الخاصة بالطالبات ليوم الخميس
            </h3>
            <p className="text-[11px] text-slate-500">
              كل طالبة تمتلك رقماً خاصاً بها ليوم الخميس والاختبارات لتسهيل الفرز والتسميع والبحث
            </p>
          </div>
          {/* Mobile Cards for Directory */}
          <div className="md:hidden divide-y divide-slate-100">
            {activeStudents.map((st, idx) => {
              const thuNum =
                st.thursdayExamNumber || `THU-${new Date().getFullYear()}-${String(idx + 1).padStart(4, '0')}`;
              const isEditing = editingStudentId === st.id;

              return (
                <div key={st.id} className="p-4 space-y-2.5 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-bold text-slate-900 block text-sm font-quran">{st.fullName}</span>
                      <span className="text-[11px] text-slate-500">
                        {st.circleName || 'حلقات الجامع'} · <span className="font-mono text-emerald-900">{st.studentNumber}</span>
                      </span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => copyCode(thuNum)}
                        className="p-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-700"
                        title="نسخ رقم الخميس"
                      >
                        {copiedId === thuNum ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        onClick={() => {
                          setEditingStudentId(st.id);
                          setEditingThuCode(thuNum);
                        }}
                        className="p-1.5 bg-amber-50 hover:bg-amber-100 rounded-lg text-amber-800"
                        title="تعديل رقم الخميس"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {isEditing ? (
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={editingThuCode}
                        onChange={(e) => setEditingThuCode(e.target.value)}
                        className="flex-1 min-w-0 px-2.5 py-1.5 border border-amber-400 rounded-lg font-mono text-xs uppercase"
                      />
                      <button
                        onClick={() => handleSaveEditedThuCode(st.id)}
                        className="px-3 py-1.5 bg-emerald-800 text-white rounded-lg text-xs font-bold shrink-0"
                      >
                        حفظ
                      </button>
                    </div>
                  ) : (
                    <div className="inline-block bg-amber-50 px-2.5 py-1 rounded border border-amber-200 font-mono font-bold text-amber-900">
                      {thuNum}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                <tr>
                  <th className="p-3.5">رقم يوم الخميس الخاص</th>
                  <th className="p-3.5">الرقم الأكاديمي</th>
                  <th className="p-3.5">اسم الطالبة</th>
                  <th className="p-3.5">الحلقة</th>
                  <th className="p-3.5 text-center">إجراء</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {activeStudents.map((st, idx) => {
                  const thuNum =
                    st.thursdayExamNumber || `THU-${new Date().getFullYear()}-${String(idx + 1).padStart(4, '0')}`;
                  const isEditing = editingStudentId === st.id;

                  return (
                    <tr key={st.id} className="hover:bg-slate-50">
                      <td className="p-3.5 font-mono font-bold text-amber-800 whitespace-nowrap">
                        {isEditing ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={editingThuCode}
                              onChange={(e) => setEditingThuCode(e.target.value)}
                              className="px-2 py-1 border border-amber-400 rounded font-mono text-xs uppercase w-36"
                            />
                            <button
                              onClick={() => handleSaveEditedThuCode(st.id)}
                              className="px-2 py-1 bg-emerald-800 text-white rounded text-[11px]"
                            >
                              حفظ
                            </button>
                          </div>
                        ) : (
                          <span className="bg-amber-50 px-2.5 py-1 rounded border border-amber-200">
                            {thuNum}
                          </span>
                        )}
                      </td>
                      <td className="p-3.5 font-mono text-emerald-900 font-semibold whitespace-nowrap">
                        {st.studentNumber}
                      </td>
                      <td className="p-3.5 font-bold text-slate-800 whitespace-nowrap">{st.fullName}</td>
                      <td className="p-3.5 text-slate-500">{st.circleName || 'حلقات الجامع'}</td>
                      <td className="p-3.5 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => copyCode(thuNum)}
                            className="p-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-700"
                            title="نسخ رقم الخميس"
                          >
                            {copiedId === thuNum ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            onClick={() => {
                              setEditingStudentId(st.id);
                              setEditingThuCode(thuNum);
                            }}
                            className="p-1.5 bg-amber-50 hover:bg-amber-100 rounded-lg text-amber-800"
                            title="تعديل رقم الخميس"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : activeTab === 'custom_harvest' ? (
        <CustomHarvestBuilder
          fields={ibadatFields}
          logs={dailyIbadatLogs}
          teachers={teachers}
          students={students}
        />
      ) : (
        /* HARVEST RECORDING FORM & RESULTS TABLE */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 min-w-0">
          {/* Form Column */}
          <form
            onSubmit={handleSubmitHarvest}
            className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-4 text-xs h-fit min-w-0"
          >
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-bold text-sm text-slate-900 font-quran flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-emerald-800" />
                <span>رصد اختبار يوم الخميس</span>
              </h3>
              <p className="text-[11px] text-slate-500">
                توثيق إنجاز الطالبة برقمها الخاص في أحد الحصاد الخمسة
              </p>
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">نوع الحصاد</label>
              <select
                value={harvestType}
                onChange={(e) => setHarvestType(e.target.value as ThursdayHarvestType)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-bold text-emerald-950 bg-amber-50/50"
              >
                {THURSDAY_HARVEST_TYPES.map((ht) => (
                  <option key={ht.id} value={ht.id}>
                    {ht.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">الطالبة (الرقم الخاص ليوم الخميس)</label>
              <select
                required
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-medium"
              >
                {activeStudents.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.thursdayExamNumber || st.studentNumber} — {st.fullName}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 font-bold mb-1">التاريخ</label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">الآنسة المختبرة</label>
                <select
                  value={examinerId}
                  onChange={(e) => setExaminerId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                >
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.fullName} ({t.teacherNumber})
                    </option>
                  ))}
                  {teachers.length === 0 && <option value="">لجنة يوم الخميس</option>}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">
                المقدار المختبر به <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={testedContent}
                onChange={(e) => setTestedContent(e.target.value)}
                placeholder={selectedHarvestMeta.placeholder}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 font-bold mb-1">الدرجة (من 100)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  required
                  value={score}
                  onChange={(e) => setScore(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-center font-bold font-mono tabular-nums"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">التقدير</label>
                <select
                  value={grade}
                  onChange={(e) => setGrade(e.target.value as PerformanceGrade)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-bold"
                >
                  <option value="excellent">ممتاز</option>
                  <option value="very_good">جيد جداً</option>
                  <option value="good">جيد</option>
                  <option value="acceptable">مقبول</option>
                  <option value="needs_repeat">يحتاج إعادة</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-slate-700 font-medium mb-1">ملاحظات اللجنة</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="توصيات الضبط والحفظ ليوم الخميس القادم..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || activeStudents.length === 0}
              className="w-full py-2.5 bg-emerald-800 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-xs flex items-center justify-center gap-1.5"
            >
              <Save className="w-4 h-4 text-amber-300" />
              <span>{submitting ? 'جارٍ التسجيل...' : `اعتماد ${selectedHarvestMeta.label}`}</span>
            </button>
          </form>

          {/* Records Table Column */}
          <div className="lg:col-span-2 min-w-0 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900 font-quran">
                سجلات {activeTab === 'all' ? 'الحصاد الخمسة ليوم الخميس' : selectedHarvestMeta.label} ({filteredHarvests.length})
              </h3>
            </div>

            {filteredHarvests.length === 0 ? (
              <div className="text-center py-14 text-slate-400 text-xs">
                لا توجد اختبارات مسجلة في هذا الحصاد بعد. يمكنك رصد أول نتيجة من النموذج الجانبي.
              </div>
            ) : (
              <>
                {/* Mobile Harvest Cards */}
                <div className="md:hidden divide-y divide-slate-100">
                  {filteredHarvests.map((rec) => (
                    <div key={rec.id} className="p-4 space-y-2 text-xs">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="font-bold text-slate-900 block font-quran text-sm">{rec.studentName}</span>
                          <span className="font-mono text-[11px] text-amber-800 font-bold">
                            {rec.thursdayExamNumber} · {rec.studentNumber}
                          </span>
                        </div>
                        <div className="text-left font-mono font-bold tabular-nums shrink-0">
                          <span className="text-emerald-800 text-sm block">{rec.score}/100</span>
                          <span className="text-[10px] font-sans text-slate-500">{gradeLabels[rec.grade] || rec.grade}</span>
                        </div>
                      </div>
                      <div className="text-emerald-900 font-bold">{rec.harvestLabel}</div>
                      <div className="text-slate-700">{rec.testedContent}</div>
                      {rec.notes && <div className="text-[11px] text-slate-500">{rec.notes}</div>}
                      <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                        <span>المختبرة: {rec.examinerName}</span>
                        <span className="font-mono">{rec.date}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-right text-xs">
                    <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                      <tr>
                        <th className="p-3.5">رقم الخميس</th>
                        <th className="p-3.5">الطالبة</th>
                        <th className="p-3.5">الحصاد</th>
                        <th className="p-3.5">المقدار المختبر به</th>
                        <th className="p-3.5">الدرجة</th>
                        <th className="p-3.5">الآنسة المختبرة</th>
                        <th className="p-3.5">التاريخ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredHarvests.map((rec) => (
                        <tr key={rec.id} className="hover:bg-slate-50">
                          <td className="p-3.5 font-mono font-bold text-amber-800 whitespace-nowrap">
                            {rec.thursdayExamNumber}
                          </td>
                          <td className="p-3.5 whitespace-nowrap">
                            <span className="font-bold text-slate-800 block">{rec.studentName}</span>
                            <span className="text-[10px] font-mono text-slate-400">{rec.studentNumber}</span>
                          </td>
                          <td className="p-3.5 font-bold text-emerald-900 whitespace-nowrap">
                            {rec.harvestLabel}
                          </td>
                          <td className="p-3.5 text-slate-700 max-w-xs">
                            <span className="block">{rec.testedContent}</span>
                            {rec.notes && <span className="text-[10px] text-slate-400 block">{rec.notes}</span>}
                          </td>
                          <td className="p-3.5 whitespace-nowrap font-mono font-bold tabular-nums">
                            <span className="text-emerald-800">{rec.score}/100</span>
                            <span className="text-[10px] font-sans text-slate-500 block">
                              {gradeLabels[rec.grade] || rec.grade}
                            </span>
                          </td>
                          <td className="p-3.5 text-slate-600 whitespace-nowrap">
                            <span className="block">{rec.examinerName}</span>
                            {rec.examinerNumber && (
                              <span className="text-[10px] font-mono text-slate-400">{rec.examinerNumber}</span>
                            )}
                          </td>
                          <td className="p-3.5 font-mono text-slate-500 whitespace-nowrap">{rec.date}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
