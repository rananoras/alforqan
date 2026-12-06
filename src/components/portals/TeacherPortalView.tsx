import React, { useState, useEffect } from 'react';
import {
  Teacher,
  Circle,
  Student,
  MemorizationRecord,
  AttendanceRecord,
  TeacherAttendanceRecord,
  PostCircleLesson,
  AttendanceStatus,
  IbadatField,
  DailyIbadatLog,
  MosqueCourse,
  CourseEnrollment,
  VolunteerRequest,
  RedeemOpportunity,
  RedeemRequest,
  TeacherPointRecord,
} from '../../types';
import {
  BookOpen,
  CalendarCheck,
  Users,
  Clock,
  Sparkles,
  ScrollText,
  Check,
  Save,
  Search,
  Copy,
  BookMarked,
  CalendarDays,
  UserCheck,
  Flame,
  Gift,
  GraduationCap,
} from 'lucide-react';
import { DailyIbadatPanel } from '../furqan/DailyIbadatPanel';
import { WalletRedeemPanel } from '../furqan/WalletRedeemPanel';
import { CoursesVolunteerPanel } from '../furqan/CoursesVolunteerPanel';

interface TeacherPortalViewProps {
  teachers: Teacher[];
  circles: Circle[];
  students: Student[];
  memorizationRecords: MemorizationRecord[];
  attendanceRecords: AttendanceRecord[];
  teacherAttendanceRecords: TeacherAttendanceRecord[];
  postCircleLessons: PostCircleLesson[];
  selectedTeacherParam?: string;
  onSelectTeacherRoute?: (teacherNumber: string) => void;
  onSaveTeacherAttendance: (data: Omit<TeacherAttendanceRecord, 'id' | 'createdAt'>) => Promise<any>;
  onSaveStudentAttendance: (data: Omit<AttendanceRecord, 'id' | 'createdAt'>) => Promise<any>;
  onSavePostCircleLesson: (data: Omit<PostCircleLesson, 'id' | 'createdAt'>) => Promise<any>;
  onOpenAddMemorization: (
    student?: Student,
    category?: 'quran' | 'hadith',
    teacher?: Teacher
  ) => void;
  onOpenAwardPoints: (student?: Student) => void;
  onViewStudent: (student: Student) => void;
  onNavigateToThursday: () => void;
  // Al-Furqan inspired props
  ibadatFields?: IbadatField[];
  dailyIbadatLogs?: DailyIbadatLog[];
  courses?: MosqueCourse[];
  courseEnrollments?: CourseEnrollment[];
  volunteerRequests?: VolunteerRequest[];
  redeemOpportunities?: RedeemOpportunity[];
  redeemRequests?: RedeemRequest[];
  teacherPointsLedger?: TeacherPointRecord[];
  onSaveDailyIbadatLog?: (data: Omit<DailyIbadatLog, 'id' | 'updatedAt'>) => Promise<any>;
  onEnrollCourse?: (
    course: MosqueCourse,
    personType: 'teacher' | 'student',
    personId: string,
    personNumber: string,
    personName: string
  ) => Promise<any>;
  onCancelCourse?: (courseId: string, personId: string) => Promise<any>;
  onJoinVolunteer?: (reqId: string, personKey: string, currentIds: string[]) => Promise<any>;
  onSubmitVolunteerRequest?: (data: Omit<VolunteerRequest, 'id' | 'createdAt'>) => Promise<any>;
  onRedeemOpportunity?: (
    opp: RedeemOpportunity,
    personType: 'teacher' | 'student',
    personId: string,
    personNumber: string,
    personName: string
  ) => Promise<any>;
}

type TeacherWorkspaceTab =
  | 'teacher_attendance'
  | 'student_attendance'
  | 'recitations'
  | 'post_lesson'
  | 'ibadat_camp'
  | 'wallet'
  | 'courses_volunteer';

export const TeacherPortalView: React.FC<TeacherPortalViewProps> = ({
  teachers,
  circles,
  students,
  memorizationRecords,
  attendanceRecords,
  teacherAttendanceRecords,
  postCircleLessons,
  selectedTeacherParam,
  onSelectTeacherRoute,
  onSaveTeacherAttendance,
  onSaveStudentAttendance,
  onSavePostCircleLesson,
  onOpenAddMemorization,
  onOpenAwardPoints,
  onViewStudent,
  onNavigateToThursday,
  ibadatFields = [],
  dailyIbadatLogs = [],
  courses = [],
  courseEnrollments = [],
  volunteerRequests = [],
  redeemOpportunities = [],
  redeemRequests = [],
  teacherPointsLedger = [],
  onSaveDailyIbadatLog,
  onEnrollCourse,
  onCancelCourse,
  onJoinVolunteer,
  onSubmitVolunteerRequest,
  onRedeemOpportunity,
}) => {
  const activeTeachers = teachers.filter((t) => t.status === 'active');
  const displayTeachers = activeTeachers.length > 0 ? activeTeachers : teachers;

  const [selectedTeacherId, setSelectedTeacherId] = useState<string>('');
  const [activeTab, setActiveTab] = useState<TeacherWorkspaceTab>('teacher_attendance');
  const [idSearchQuery, setIdSearchQuery] = useState('');
  const [showAllStudents, setShowAllStudents] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [bannerMessage, setBannerMessage] = useState('');

  // Sync selected teacher from URL parameter or default to first teacher
  useEffect(() => {
    if (displayTeachers.length === 0) return;
    if (selectedTeacherParam) {
      const match = displayTeachers.find(
        (t) =>
          t.id === selectedTeacherParam ||
          t.teacherNumber.toLowerCase() === selectedTeacherParam.toLowerCase()
      );
      if (match) {
        setSelectedTeacherId(match.id);
        return;
      }
    }
    if (!selectedTeacherId || !displayTeachers.some((t) => t.id === selectedTeacherId)) {
      setSelectedTeacherId(displayTeachers[0].id);
    }
  }, [displayTeachers, selectedTeacherParam]);

  const currentTeacher =
    displayTeachers.find((t) => t.id === selectedTeacherId) || displayTeachers[0];

  const teacherCircle = circles.find(
    (c) =>
      c.id === currentTeacher?.circleId ||
      (currentTeacher?.circleName && c.name === currentTeacher.circleName)
  );

  // Circle students (or all active students if toggle enabled or circle has none yet)
  const activeStudents = students.filter((s) => s.status !== 'archived');
  const circleOnlyStudents = activeStudents.filter(
    (s) =>
      s.circleId === currentTeacher?.circleId ||
      (currentTeacher?.circleName && s.circleName === currentTeacher.circleName)
  );
  const visibleStudents =
    showAllStudents || circleOnlyStudents.length === 0 ? activeStudents : circleOnlyStudents;

  const searchedStudents = idSearchQuery.trim()
    ? visibleStudents.filter((s) => {
        const q = idSearchQuery.trim().toLowerCase();
        return (
          s.fullName.toLowerCase().includes(q) ||
          s.studentNumber.toLowerCase().includes(q) ||
          (s.thursdayExamNumber && s.thursdayExamNumber.toLowerCase().includes(q))
        );
      })
    : visibleStudents;

  // --- TAB 1 STATE: Teacher Attendance (دوام الآنسة باكراً - لآخر الدوام) ---
  const [attDate, setAttDate] = useState(new Date().toISOString().split('T')[0]);
  const [tStatus, setTStatus] = useState<AttendanceStatus>('early_present');
  const [tCheckIn, setTCheckIn] = useState('07:30');
  const [tStayedUntilEnd, setTStayedUntilEnd] = useState(true);
  const [tCheckOut, setTCheckOut] = useState('11:30');
  const [tNotes, setTNotes] = useState('');
  const [savingTeacherAtt, setSavingTeacherAtt] = useState(false);

  useEffect(() => {
    if (!currentTeacher) return;
    const existing = teacherAttendanceRecords.find(
      (r) => r.teacherId === currentTeacher.id && r.date === attDate
    );
    if (existing) {
      setTStatus(existing.status);
      setTCheckIn(existing.earlyCheckInTime || '07:30');
      setTStayedUntilEnd(existing.stayedUntilEnd);
      setTCheckOut(existing.checkOutTime || '11:30');
      setTNotes(existing.notes || '');
    } else {
      setTStatus('early_present');
      setTCheckIn('07:30');
      setTStayedUntilEnd(true);
      setTCheckOut('11:30');
      setTNotes('');
    }
  }, [currentTeacher?.id, attDate, teacherAttendanceRecords]);

  const handleSaveMyAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentTeacher) return;
    try {
      setSavingTeacherAtt(true);
      await onSaveTeacherAttendance({
        teacherId: currentTeacher.id,
        teacherNumber: currentTeacher.teacherNumber,
        teacherName: currentTeacher.fullName,
        circleId: currentTeacher.circleId || '',
        circleName: currentTeacher.circleName || '',
        date: attDate,
        status: tStatus,
        earlyCheckInTime: tCheckIn,
        stayedUntilEnd: tStayedUntilEnd,
        checkOutTime: tStayedUntilEnd ? tCheckOut : '',
        notes: tNotes,
      });
      setBannerMessage(`تم حفظ دوام ${currentTeacher.fullName} بتاريخ ${attDate} بنجاح`);
      setTimeout(() => setBannerMessage(''), 4000);
    } catch (err: any) {
      alert(err.message || 'حدث خطأ أثناء حفظ الدوام');
    } finally {
      setSavingTeacherAtt(false);
    }
  };

  // --- TAB 2 STATE: Student Attendance (باكراً - لآخر الدوام) ---
  const [studentAttDate, setStudentAttDate] = useState(new Date().toISOString().split('T')[0]);
  const [studentAttMap, setStudentAttMap] = useState<
    Record<
      string,
      {
        status: AttendanceStatus;
        earlyCheckInTime: string;
        stayedUntilEnd: boolean;
        checkOutTime: string;
      }
    >
  >({});
  const [savingStudentAtt, setSavingStudentAtt] = useState(false);

  useEffect(() => {
    const map: Record<
      string,
      {
        status: AttendanceStatus;
        earlyCheckInTime: string;
        stayedUntilEnd: boolean;
        checkOutTime: string;
      }
    > = {};
    attendanceRecords.forEach((rec) => {
      if (rec.date === studentAttDate) {
        map[rec.studentId] = {
          status: rec.status,
          earlyCheckInTime: rec.earlyCheckInTime || '07:40',
          stayedUntilEnd: rec.stayedUntilEnd ?? true,
          checkOutTime: rec.checkOutTime || '11:30',
        };
      }
    });
    setStudentAttMap(map);
  }, [studentAttDate, attendanceRecords]);

  const updateStudentAttField = (
    studentId: string,
    patch: Partial<{
      status: AttendanceStatus;
      earlyCheckInTime: string;
      stayedUntilEnd: boolean;
      checkOutTime: string;
    }>
  ) => {
    setStudentAttMap((prev) => {
      const current = prev[studentId] || {
        status: 'early_present' as AttendanceStatus,
        earlyCheckInTime: '07:40',
        stayedUntilEnd: true,
        checkOutTime: '11:30',
      };
      return {
        ...prev,
        [studentId]: { ...current, ...patch },
      };
    });
  };

  const handleMarkAllStudentsEarly = () => {
    const updated = { ...studentAttMap };
    visibleStudents.forEach((st) => {
      updated[st.id] = {
        status: 'early_present',
        earlyCheckInTime: '07:40',
        stayedUntilEnd: true,
        checkOutTime: '11:30',
      };
    });
    setStudentAttMap(updated);
  };

  const handleSaveAllStudentsAttendance = async () => {
    if (visibleStudents.length === 0) return;
    try {
      setSavingStudentAtt(true);
      for (const st of visibleStudents) {
        const entry = studentAttMap[st.id] || {
          status: 'early_present' as AttendanceStatus,
          earlyCheckInTime: '07:40',
          stayedUntilEnd: true,
          checkOutTime: '11:30',
        };
        await onSaveStudentAttendance({
          studentId: st.id,
          studentNumber: st.studentNumber,
          thursdayExamNumber: st.thursdayExamNumber || '',
          studentName: st.fullName,
          circleId: st.circleId || '',
          circleName: st.circleName || '',
          date: studentAttDate,
          status: entry.status,
          earlyCheckInTime: entry.earlyCheckInTime,
          stayedUntilEnd: entry.stayedUntilEnd,
          checkOutTime: entry.stayedUntilEnd ? entry.checkOutTime : '',
          markedBy: currentTeacher ? `${currentTeacher.fullName} (${currentTeacher.teacherNumber})` : 'الآنسة',
        });
      }
      setBannerMessage(`تم حفظ دوام ${visibleStudents.length} طالبة (باكراً ولآخر الدوام) بنجاح`);
      setTimeout(() => setBannerMessage(''), 4000);
    } catch (err: any) {
      alert(err.message || 'حدث خطأ أثناء حفظ دوام الطالبات');
    } finally {
      setSavingStudentAtt(false);
    }
  };

  // --- TAB 3 STATE: Recitations filter ---
  const [recCategoryFilter, setRecCategoryFilter] = useState<'all' | 'quran' | 'hadith'>('all');
  const visibleStudentIds = new Set(visibleStudents.map((s) => s.id));
  const teacherRecitations = memorizationRecords
    .filter((m) => visibleStudentIds.has(m.studentId))
    .filter((m) => recCategoryFilter === 'all' || (m.category || 'quran') === recCategoryFilter)
    .slice(0, 12);

  // --- TAB 4 STATE: Post-Circle Lesson (متابعة الدرس بعد الحلقة) ---
  const [lessonDate, setLessonDate] = useState(new Date().toISOString().split('T')[0]);
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonCategory, setLessonCategory] = useState('أخلاق وتزكية');
  const [lessonAttendees, setLessonAttendees] = useState(visibleStudents.length || 10);
  const [lessonSummary, setLessonSummary] = useState('');
  const [lessonFollowUp, setLessonFollowUp] = useState('');
  const [savingLesson, setSavingLesson] = useState(false);

  const handleSaveLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentTeacher || !lessonTitle.trim()) return;
    try {
      setSavingLesson(true);
      await onSavePostCircleLesson({
        teacherId: currentTeacher.id,
        teacherNumber: currentTeacher.teacherNumber,
        teacherName: currentTeacher.fullName,
        circleId: currentTeacher.circleId || '',
        circleName: currentTeacher.circleName || '',
        date: lessonDate,
        lessonTitle: lessonTitle.trim(),
        category: lessonCategory,
        summary: lessonSummary.trim(),
        attendeesCount: Number(lessonAttendees),
        studentFollowUpNotes: lessonFollowUp.trim(),
      });
      setLessonTitle('');
      setLessonSummary('');
      setLessonFollowUp('');
      setBannerMessage('تم تسجيل درس ما بعد الحلقة ومتابعة الطالبات بنجاح');
      setTimeout(() => setBannerMessage(''), 4000);
    } catch (err: any) {
      alert(err.message || 'حدث خطأ أثناء حفظ الدرس');
    } finally {
      setSavingLesson(false);
    }
  };

  const teacherHistoryAtt = currentTeacher
    ? teacherAttendanceRecords
        .filter((r) => r.teacherId === currentTeacher.id)
        .sort((a, b) => b.date.localeCompare(a.date))
    : [];

  const teacherLessons = currentTeacher
    ? postCircleLessons
        .filter((l) => l.teacherId === currentTeacher.id)
        .sort((a, b) => b.date.localeCompare(a.date))
    : [];

  const selectTeacher = (t: Teacher) => {
    setSelectedTeacherId(t.id);
    if (onSelectTeacherRoute) {
      onSelectTeacherRoute(t.teacherNumber);
    }
  };

  // Search jump to teacher if query matches teacherNumber
  const handleQuickIdJump = (e: React.FormEvent) => {
    e.preventDefault();
    const q = idSearchQuery.trim().toLowerCase();
    if (!q) return;
    const matchedT = displayTeachers.find(
      (t) => t.teacherNumber.toLowerCase().includes(q) || t.fullName.toLowerCase().includes(q)
    );
    if (matchedT) {
      selectTeacher(matchedT);
    }
  };

  const copyTeacherCode = () => {
    if (!currentTeacher) return;
    navigator.clipboard.writeText(currentTeacher.teacherNumber);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  if (!currentTeacher) {
    return (
      <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 text-slate-500 text-xs">
        لا توجد آنسات مسجلات حالياً. يمكن للإدارة إضافة آنسات من لوحة التحكم.
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* 1. Teacher Switcher & ID Lookup */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold font-quran text-slate-900 flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-emerald-800" />
              <span>صفحات الآنسات — لكل آنسة صفحة مستقلة ورقم تعريفي</span>
            </h2>
            <p className="text-xs text-slate-500">
              اختاري الآنسة لفتح صفحتها الخاصة لمتابعة دوامها الباكر، دوام الطالبات، تسميع القرآن والحديث، ودرس ما بعد الحلقة
            </p>
          </div>

          <form onSubmit={handleQuickIdJump} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full md:w-auto">
            <div className="relative flex-1 min-w-0">
              <Search className="w-3.5 h-3.5 absolute right-3 top-2.5 text-slate-400" />
              <input
                type="text"
                value={idSearchQuery}
                onChange={(e) => setIdSearchQuery(e.target.value)}
                placeholder="بحث برقم الآنسة أو الطالبة..."
                className="pr-8 pl-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 w-full sm:w-56"
              />
            </div>
            <button
              type="button"
              onClick={onNavigateToThursday}
              className="px-3 py-2 bg-amber-500 hover:bg-amber-400 text-emerald-950 font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5 shrink-0"
            >
              <CalendarDays className="w-3.5 h-3.5" />
              <span>واجهة الخميس</span>
            </button>
          </form>
        </div>

        {/* Dedicated Page Cards per Teacher */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {displayTeachers.map((t) => {
            const isSelected = t.id === currentTeacher.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => selectTeacher(t)}
                className={`text-right p-3.5 rounded-xl border transition-all flex items-center justify-between gap-2 ${
                  isSelected
                    ? 'bg-emerald-900 text-white border-emerald-800 shadow-sm'
                    : 'bg-slate-50 hover:bg-emerald-50/70 text-slate-800 border-slate-200'
                }`}
              >
                <div className="min-w-0">
                  <span
                    className={`text-[11px] font-mono font-bold block ${
                      isSelected ? 'text-amber-300' : 'text-emerald-800'
                    }`}
                  >
                    {t.teacherNumber}
                  </span>
                  <span className="font-bold text-sm font-quran block truncate">
                    {t.fullName}
                  </span>
                  <span
                    className={`text-[11px] block truncate ${
                      isSelected ? 'text-emerald-200' : 'text-slate-500'
                    }`}
                  >
                    {t.circleName || t.specialty || 'مشرفة حلقة'}
                  </span>
                </div>
                <span
                  className={`text-[11px] font-bold px-2.5 py-1 rounded-lg shrink-0 ${
                    isSelected
                      ? 'bg-amber-400 text-emerald-950'
                      : 'bg-white text-emerald-900 border border-slate-200'
                  }`}
                >
                  {isSelected ? 'الصفحة المفتوحة' : 'فتح الصفحة'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Selected Teacher Dedicated Page Header */}
      <div className="bg-gradient-to-r from-emerald-950 via-emerald-900 to-teal-900 rounded-2xl sm:rounded-3xl p-4 sm:p-6 text-white shadow-lg border border-emerald-700/60 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-amber-300 font-mono">
            <span className="bg-emerald-950/80 px-2.5 py-1 rounded-lg border border-amber-400/40 font-bold">
              الرقم التعريفي للآنسة: {currentTeacher.teacherNumber}
            </span>
            <button
              onClick={copyTeacherCode}
              className="px-2 py-1 bg-white/10 hover:bg-white/20 rounded-lg text-white flex items-center gap-1"
              title="نسخ الرقم التعريفي"
            >
              {copiedId ? <Check className="w-3 h-3 text-amber-300" /> : <Copy className="w-3 h-3" />}
              <span className="font-sans text-[11px]">{copiedId ? 'تم النسخ' : 'نسخ'}</span>
            </button>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold font-quran text-white">
            صفحة {currentTeacher.fullName}
          </h2>
          <p className="text-xs text-emerald-100">
            {currentTeacher.circleName || 'حلقات جامع سعيد الجابي'}
            {teacherCircle ? ` · ${teacherCircle.timing} · ${teacherCircle.location}` : ''}
            {currentTeacher.specialty ? ` · ${currentTeacher.specialty}` : ''}
          </p>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap items-center gap-2 self-start lg:self-center">
          <button
            onClick={() => onOpenAddMemorization(undefined, 'quran', currentTeacher)}
            className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-emerald-950 font-bold text-xs rounded-xl shadow transition-colors flex items-center gap-1.5"
          >
            <BookOpen className="w-4 h-4" />
            <span>تسميع قرآن</span>
          </button>

          <button
            onClick={() => onOpenAddMemorization(undefined, 'hadith', currentTeacher)}
            className="px-4 py-2.5 bg-white hover:bg-amber-50 text-emerald-950 font-bold text-xs rounded-xl shadow transition-colors flex items-center gap-1.5"
          >
            <ScrollText className="w-4 h-4 text-amber-600" />
            <span>تسميع حديث</span>
          </button>
        </div>
      </div>

      {bannerMessage && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl text-xs font-bold flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{bannerMessage}</span>
        </div>
      )}

      {/* 3. Workspace Tabs Navigation */}
      <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-xs flex overflow-x-auto sm:flex-wrap gap-1.5 text-xs">
        <button
          onClick={() => setActiveTab('teacher_attendance')}
          className={`px-3.5 sm:px-4 py-2.5 rounded-xl font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
            activeTab === 'teacher_attendance'
              ? 'bg-emerald-800 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Clock className="w-4 h-4 shrink-0" />
          <span>دوام الآنسة (باكراً - لآخر الدوام)</span>
        </button>

        <button
          onClick={() => setActiveTab('student_attendance')}
          className={`px-3.5 sm:px-4 py-2.5 rounded-xl font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
            activeTab === 'student_attendance'
              ? 'bg-emerald-800 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <CalendarCheck className="w-4 h-4 shrink-0" />
          <span>دوام الطالبات (باكراً - لآخر الدوام)</span>
        </button>

        <button
          onClick={() => setActiveTab('recitations')}
          className={`px-3.5 sm:px-4 py-2.5 rounded-xl font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
            activeTab === 'recitations'
              ? 'bg-emerald-800 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <BookOpen className="w-4 h-4 shrink-0" />
          <span>تسميع القرآن والحديث</span>
        </button>

        <button
          onClick={() => setActiveTab('post_lesson')}
          className={`px-3.5 sm:px-4 py-2.5 rounded-xl font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
            activeTab === 'post_lesson'
              ? 'bg-emerald-800 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <BookMarked className="w-4 h-4 shrink-0" />
          <span>متابعة الدرس (درس بعد الحلقة)</span>
        </button>

        <button
          onClick={() => setActiveTab('ibadat_camp')}
          className={`px-3.5 sm:px-4 py-2.5 rounded-xl font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
            activeTab === 'ibadat_camp'
              ? 'bg-amber-500 text-emerald-950'
              : 'text-slate-600 hover:bg-amber-50'
          }`}
        >
          <Flame className="w-4 h-4 shrink-0" />
          <span>معسكر همة</span>
        </button>

        <button
          onClick={() => setActiveTab('wallet')}
          className={`px-3.5 sm:px-4 py-2.5 rounded-xl font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
            activeTab === 'wallet'
              ? 'bg-amber-500 text-emerald-950'
              : 'text-slate-600 hover:bg-amber-50'
          }`}
        >
          <Gift className="w-4 h-4 shrink-0" />
          <span>رصيدي وفرص الصرف</span>
        </button>

        <button
          onClick={() => setActiveTab('courses_volunteer')}
          className={`px-3.5 sm:px-4 py-2.5 rounded-xl font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
            activeTab === 'courses_volunteer'
              ? 'bg-emerald-800 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <GraduationCap className="w-4 h-4 shrink-0" />
          <span>الدورات والطلبات</span>
        </button>
      </div>

      {/* TAB 1: TEACHER EARLY ATTENDANCE & END OF SHIFT */}
      {activeTab === 'teacher_attendance' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-w-0">
          <form
            onSubmit={handleSaveMyAttendance}
            className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4 text-xs"
          >
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-bold text-sm text-slate-900 font-quran">
                تسجيل دوام {currentTeacher.fullName}
              </h3>
              <p className="text-[11px] text-slate-500">
                توثيق الحضور باكراً والالتزام بالحضور حتى آخر الدوام
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 font-bold mb-1">التاريخ</label>
                <input
                  type="date"
                  required
                  value={attDate}
                  onChange={(e) => setAttDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">حالة الدوام</label>
                <select
                  value={tStatus}
                  onChange={(e) => setTStatus(e.target.value as AttendanceStatus)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-bold"
                >
                  <option value="early_present">حضور باكراً</option>
                  <option value="present">حضور بالموعد</option>
                  <option value="late">تأخر</option>
                  <option value="excused">إذن / عذر</option>
                  <option value="absent">غائب</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">وقت الحضور باكراً</label>
                <input
                  type="time"
                  value={tCheckIn}
                  onChange={(e) => setTCheckIn(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">وقت الانصراف آخر الدوام</label>
                <input
                  type="time"
                  value={tCheckOut}
                  onChange={(e) => setTCheckOut(e.target.value)}
                  disabled={!tStayedUntilEnd}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono disabled:bg-slate-100"
                />
              </div>
            </div>

            <label className="flex items-center gap-2.5 p-3 bg-emerald-50 border border-emerald-200 rounded-xl cursor-pointer">
              <input
                type="checkbox"
                checked={tStayedUntilEnd}
                onChange={(e) => setTStayedUntilEnd(e.target.checked)}
                className="w-4 h-4 accent-emerald-700"
              />
              <div>
                <span className="font-bold text-emerald-950 block">حضور لآخر الدوام</span>
                <span className="text-[11px] text-emerald-700">
                  تأكيد التزام الآنسة بالدوام الكامل حتى انتهاء الحلقة والدرس
                </span>
              </div>
            </label>

            <div>
              <label className="block text-slate-700 font-medium mb-1">ملاحظات الدوام</label>
              <textarea
                rows={2}
                value={tNotes}
                onChange={(e) => setTNotes(e.target.value)}
                placeholder="أي ملاحظات حول الحضور الباكر أو المغادرة..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>

            <button
              type="submit"
              disabled={savingTeacherAtt}
              className="w-full py-2.5 bg-emerald-800 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-xs flex items-center justify-center gap-1.5"
            >
              <Save className="w-4 h-4 text-amber-300" />
              <span>{savingTeacherAtt ? 'جارٍ الحفظ...' : 'حفظ سجل دوام الآنسة'}</span>
            </button>
          </form>

          {/* Teacher Attendance Log */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
            <h3 className="font-bold text-sm text-slate-900 font-quran border-b border-slate-100 pb-2">
              سجل دوام {currentTeacher.fullName} ({teacherHistoryAtt.length})
            </h3>
            {teacherHistoryAtt.length === 0 ? (
              <p className="text-center py-10 text-slate-400 text-xs">لا توجد سجلات دوام مسجلة لهذه الآنسة بعد.</p>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto text-xs">
                {teacherHistoryAtt.map((rec) => (
                  <div
                    key={rec.id}
                    className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between gap-2"
                  >
                    <div>
                      <span className="font-mono font-bold text-slate-900 block">{rec.date}</span>
                      <span className="text-[11px] text-slate-600 font-mono">
                        حضور: {rec.earlyCheckInTime || '—'} ·{' '}
                        {rec.stayedUntilEnd
                          ? `لآخر الدوام (${rec.checkOutTime || 'مكتمل'})`
                          : 'لم يكتمل لآخر الدوام'}
                      </span>
                    </div>
                    <span className="font-bold text-emerald-800">
                      {rec.status === 'early_present'
                        ? 'حضور باكراً'
                        : rec.status === 'present'
                        ? 'حاضر'
                        : rec.status === 'late'
                        ? 'متأخر'
                        : rec.status === 'excused'
                        ? 'معذور'
                        : 'غائب'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: STUDENT EARLY ATTENDANCE & END OF SHIFT */}
      {activeTab === 'student_attendance' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              <div>
                <label className="block text-slate-500 font-semibold mb-1">تاريخ الدوام:</label>
                <input
                  type="date"
                  value={studentAttDate}
                  onChange={(e) => setStudentAttDate(e.target.value)}
                  className="px-3 py-1.5 border border-slate-300 rounded-lg font-mono font-bold"
                />
              </div>
              <label className="flex items-center gap-1.5 pt-4 cursor-pointer text-slate-600 font-medium">
                <input
                  type="checkbox"
                  checked={showAllStudents}
                  onChange={(e) => setShowAllStudents(e.target.checked)}
                  className="accent-emerald-700"
                />
                <span>عرض جميع طالبات الجامع</span>
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleMarkAllStudentsEarly}
                className="px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-bold rounded-xl border border-emerald-200"
              >
                تحضير الكل باكراً لآخر الدوام
              </button>
              <button
                type="button"
                onClick={handleSaveAllStudentsAttendance}
                disabled={savingStudentAtt || searchedStudents.length === 0}
                className="px-4 py-2 bg-emerald-800 hover:bg-emerald-700 text-white font-bold rounded-xl flex items-center gap-1.5"
              >
                <Save className="w-4 h-4 text-amber-300" />
                <span>{savingStudentAtt ? 'جارٍ الحفظ...' : 'حفظ دوام الطالبات'}</span>
              </button>
            </div>
          </div>

          {searchedStudents.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs">
              لا توجد طالبات مسجلات في هذه الحلقة حالياً.
            </div>
          ) : (
            <>
              {/* Mobile Cards View */}
              <div className="md:hidden divide-y divide-slate-100">
                {searchedStudents.map((st) => {
                  const entry = studentAttMap[st.id] || {
                    status: 'early_present' as AttendanceStatus,
                    earlyCheckInTime: '07:40',
                    stayedUntilEnd: true,
                    checkOutTime: '11:30',
                  };
                  return (
                    <div key={st.id} className="p-4 space-y-3 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <span className="font-bold text-slate-900 block text-sm font-quran">
                            {st.fullName}
                          </span>
                          <span className="font-mono text-[11px] text-emerald-800">
                            {st.studentNumber}
                            {st.thursdayExamNumber ? ` · خميس: ${st.thursdayExamNumber}` : ''}
                          </span>
                        </div>
                        <select
                          value={entry.status}
                          onChange={(e) =>
                            updateStudentAttField(st.id, {
                              status: e.target.value as AttendanceStatus,
                              stayedUntilEnd: e.target.value !== 'absent',
                            })
                          }
                          className="px-2.5 py-1.5 border border-slate-300 rounded-lg font-bold bg-white shrink-0"
                        >
                          <option value="early_present">حضور باكراً</option>
                          <option value="present">حاضر</option>
                          <option value="late">متأخر</option>
                          <option value="excused">معذور</option>
                          <option value="absent">غائب</option>
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <span className="text-[11px] text-slate-500 block mb-1">حضور باكراً</span>
                          <input
                            type="time"
                            value={entry.earlyCheckInTime}
                            onChange={(e) =>
                              updateStudentAttField(st.id, { earlyCheckInTime: e.target.value })
                            }
                            disabled={entry.status === 'absent'}
                            className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg font-mono disabled:bg-slate-100"
                          />
                        </div>
                        <div>
                          <span className="text-[11px] text-slate-500 block mb-1">وقت الانصراف</span>
                          <input
                            type="time"
                            value={entry.checkOutTime}
                            onChange={(e) =>
                              updateStudentAttField(st.id, { checkOutTime: e.target.value })
                            }
                            disabled={!entry.stayedUntilEnd || entry.status === 'absent'}
                            className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg font-mono disabled:bg-slate-100"
                          />
                        </div>
                      </div>

                      <label className="flex items-center gap-2 p-2.5 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={entry.stayedUntilEnd}
                          disabled={entry.status === 'absent'}
                          onChange={(e) =>
                            updateStudentAttField(st.id, { stayedUntilEnd: e.target.checked })
                          }
                          className="w-4 h-4 accent-emerald-700"
                        />
                        <span className="font-semibold text-emerald-900">حضور لآخر الدوام</span>
                      </label>
                    </div>
                  );
                })}
              </div>

              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="p-3">الأرقام التعريفية</th>
                      <th className="p-3">اسم الطالبة</th>
                      <th className="p-3">الحالة</th>
                      <th className="p-3">حضور باكراً</th>
                      <th className="p-3 text-center">لآخر الدوام</th>
                      <th className="p-3">وقت الانصراف</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {searchedStudents.map((st) => {
                      const entry = studentAttMap[st.id] || {
                        status: 'early_present' as AttendanceStatus,
                        earlyCheckInTime: '07:40',
                        stayedUntilEnd: true,
                        checkOutTime: '11:30',
                      };
                      return (
                        <tr key={st.id} className="hover:bg-slate-50">
                          <td className="p-3 font-mono whitespace-nowrap">
                            <span className="font-bold text-emerald-900 block">{st.studentNumber}</span>
                            {st.thursdayExamNumber && (
                              <span className="text-[10px] text-amber-700">خميس: {st.thursdayExamNumber}</span>
                            )}
                          </td>
                          <td className="p-3 font-bold text-slate-800 whitespace-nowrap">{st.fullName}</td>
                          <td className="p-3 whitespace-nowrap">
                            <select
                              value={entry.status}
                              onChange={(e) =>
                                updateStudentAttField(st.id, {
                                  status: e.target.value as AttendanceStatus,
                                  stayedUntilEnd: e.target.value !== 'absent',
                                })
                              }
                              className="px-2.5 py-1.5 border border-slate-300 rounded-lg font-bold bg-white"
                            >
                              <option value="early_present">حضور باكراً</option>
                              <option value="present">حاضر</option>
                              <option value="late">متأخر</option>
                              <option value="excused">معذور</option>
                              <option value="absent">غائب</option>
                            </select>
                          </td>
                          <td className="p-3 whitespace-nowrap">
                            <input
                              type="time"
                              value={entry.earlyCheckInTime}
                              onChange={(e) =>
                                updateStudentAttField(st.id, { earlyCheckInTime: e.target.value })
                              }
                              disabled={entry.status === 'absent'}
                              className="px-2 py-1 border border-slate-300 rounded-lg font-mono disabled:bg-slate-100"
                            />
                          </td>
                          <td className="p-3 text-center whitespace-nowrap">
                            <label className="inline-flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={entry.stayedUntilEnd}
                                disabled={entry.status === 'absent'}
                                onChange={(e) =>
                                  updateStudentAttField(st.id, { stayedUntilEnd: e.target.checked })
                                }
                                className="w-4 h-4 accent-emerald-700"
                              />
                              <span className="font-semibold text-emerald-900">نعم</span>
                            </label>
                          </td>
                          <td className="p-3 whitespace-nowrap">
                            <input
                              type="time"
                              value={entry.checkOutTime}
                              onChange={(e) =>
                                updateStudentAttField(st.id, { checkOutTime: e.target.value })
                              }
                              disabled={!entry.stayedUntilEnd || entry.status === 'absent'}
                              className="px-2 py-1 border border-slate-300 rounded-lg font-mono disabled:bg-slate-100"
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 3: QURAN & HADITH RECITATIONS + EXAMINEE CODES */}
      {activeTab === 'recitations' && (
        <div className="space-y-6">
          {/* Students Quick Recitation Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-bold text-sm text-slate-900 font-quran flex items-center gap-2">
                  <Users className="w-4 h-4 text-emerald-800" />
                  <span>طالبات الحلقة وتسميع القرآن والحديث ({searchedStudents.length})</span>
                </h3>
                <p className="text-[11px] text-slate-500">
                  يظهر الرقم التعريفي لكل طالبة مختبرة ورقم يوم الخميس مع أزرار التسميع المباشر
                </p>
              </div>

              <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showAllStudents}
                  onChange={(e) => setShowAllStudents(e.target.checked)}
                  className="accent-emerald-700"
                />
                <span>عرض كل طالبات الجامع</span>
              </label>
            </div>

            {searchedStudents.length === 0 ? (
              <div className="text-center py-10 text-slate-400 text-xs">
                لا توجد طالبات مطابقات.
              </div>
            ) : (
              <>
                {/* Mobile Cards View */}
                <div className="md:hidden divide-y divide-slate-100">
                  {searchedStudents.map((st) => (
                    <div key={st.id} className="p-4 space-y-3 text-xs">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="font-bold text-slate-900 block text-sm font-quran">
                            {st.fullName}
                          </span>
                          <span className="font-mono text-[11px] text-emerald-800 block">
                            {st.studentNumber}
                            {st.thursdayExamNumber ? ` · خميس: ${st.thursdayExamNumber}` : ''}
                          </span>
                        </div>
                        <div className="text-left tabular-nums text-[11px] shrink-0">
                          <span className="font-bold text-emerald-800 block">{st.completedJuz} جزء</span>
                          <span className="font-bold text-amber-700">{st.totalPoints} نقطة</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-4 gap-1.5">
                        <button
                          onClick={() => onOpenAddMemorization(st, 'quran', currentTeacher)}
                          className="py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 rounded-lg font-bold flex items-center justify-center gap-1"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>قرآن</span>
                        </button>
                        <button
                          onClick={() => onOpenAddMemorization(st, 'hadith', currentTeacher)}
                          className="py-2 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-lg font-bold flex items-center justify-center gap-1"
                        >
                          <ScrollText className="w-3.5 h-3.5" />
                          <span>حديث</span>
                        </button>
                        <button
                          onClick={() => onOpenAwardPoints(st)}
                          className="py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-bold flex items-center justify-center gap-1"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                          <span>نقاط</span>
                        </button>
                        <button
                          onClick={() => onViewStudent(st)}
                          className="py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold"
                        >
                          الملف
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop Table View */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-right text-xs">
                    <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                      <tr>
                        <th className="p-3.5">الرقم التعريفي</th>
                        <th className="p-3.5">رقم الخميس</th>
                        <th className="p-3.5">اسم الطالبة</th>
                        <th className="p-3.5">الأجزاء / النقاط</th>
                        <th className="p-3.5 text-center">التسميع والإجراء</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {searchedStudents.map((st) => (
                        <tr key={st.id} className="hover:bg-slate-50 transition-colors">
                          <td className="p-3.5 font-mono font-bold text-emerald-900 whitespace-nowrap">
                            {st.studentNumber}
                          </td>
                          <td className="p-3.5 font-mono font-bold text-amber-700 whitespace-nowrap">
                            {st.thursdayExamNumber || '—'}
                          </td>
                          <td className="p-3.5">
                            <span className="font-bold text-slate-800 block">{st.fullName}</span>
                            {st.phone && (
                              <span className="text-[10px] font-mono text-slate-500">{st.phone}</span>
                            )}
                          </td>
                          <td className="p-3.5 whitespace-nowrap tabular-nums">
                            <span className="font-bold text-emerald-800">{st.completedJuz} جزء</span>
                            <span className="text-slate-300 mx-1">·</span>
                            <span className="font-bold text-amber-700">{st.totalPoints} نقطة</span>
                          </td>
                          <td className="p-3.5 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                onClick={() => onOpenAddMemorization(st, 'quran', currentTeacher)}
                                className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 rounded-lg font-bold text-xs flex items-center gap-1"
                              >
                                <BookOpen className="w-3.5 h-3.5" />
                                <span>قرآن</span>
                              </button>

                              <button
                                onClick={() => onOpenAddMemorization(st, 'hadith', currentTeacher)}
                                className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-lg font-bold text-xs flex items-center gap-1"
                              >
                                <ScrollText className="w-3.5 h-3.5" />
                                <span>حديث</span>
                              </button>

                              <button
                                onClick={() => onOpenAwardPoints(st)}
                                className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-bold text-xs flex items-center gap-1"
                                title="منح نقاط"
                              >
                                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                              </button>

                              <button
                                onClick={() => onViewStudent(st)}
                                className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold text-xs"
                              >
                                الملف
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>

          {/* Recent Quran & Hadith Recitations */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h4 className="font-bold text-sm text-slate-900 font-quran">
                أحدث جلسات تسميع القرآن والحديث ({teacherRecitations.length})
              </h4>
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs">
                <button
                  onClick={() => setRecCategoryFilter('all')}
                  className={`px-3 py-1 rounded-lg font-bold ${
                    recCategoryFilter === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  الكل
                </button>
                <button
                  onClick={() => setRecCategoryFilter('quran')}
                  className={`px-3 py-1 rounded-lg font-bold ${
                    recCategoryFilter === 'quran' ? 'bg-white text-emerald-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  القرآن
                </button>
                <button
                  onClick={() => setRecCategoryFilter('hadith')}
                  className={`px-3 py-1 rounded-lg font-bold ${
                    recCategoryFilter === 'hadith' ? 'bg-white text-amber-800 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  الحديث
                </button>
              </div>
            </div>

            {teacherRecitations.length === 0 ? (
              <p className="text-center py-8 text-slate-400 text-xs">لا توجد جلسات تسميع مسجلة بعد.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {teacherRecitations.map((r) => {
                  const isHadith = r.category === 'hadith';
                  return (
                    <div
                      key={r.id}
                      className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 flex items-center justify-between text-xs"
                    >
                      <div className="space-y-0.5">
                        <span className="font-bold text-slate-900 block">{r.studentName}</span>
                        <span className={`text-[11px] font-bold block ${isHadith ? 'text-amber-800' : 'text-emerald-800'}`}>
                          {isHadith
                            ? `${r.hadithBook || 'حديث'} — ${r.hadithNumberOrTitle || r.surahName}`
                            : `سورة ${r.surahName} (${r.fromAyah} - ${r.toAyah})`}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono block">{r.date}</span>
                      </div>
                      <div className="text-left tabular-nums">
                        <span className="text-amber-600 font-bold block">★ {r.masteryScore}/5</span>
                        <span className="text-[10px] text-slate-600">{isHadith ? 'حديث' : 'قرآن'}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: POST-CIRCLE LESSON FOLLOW-UP (متابعة الدرس بعد الحلقة) */}
      {activeTab === 'post_lesson' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form
            onSubmit={handleSaveLesson}
            className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4 text-xs"
          >
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-bold text-sm text-slate-900 font-quran">
                تسجيل ومتابعة الدرس بعد الحلقة
              </h3>
              <p className="text-[11px] text-slate-500">
                تدوين عنوان الدرس التربوي/العلمي بعد انتهاء الحلقة ومتابعة استيعاب وتفاعل الطالبات
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 font-bold mb-1">تاريخ الدرس</label>
                <input
                  type="date"
                  required
                  value={lessonDate}
                  onChange={(e) => setLessonDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">مجال الدرس</label>
                <select
                  value={lessonCategory}
                  onChange={(e) => setLessonCategory(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-bold"
                >
                  <option value="أخلاق وتزكية">أخلاق وتزكية</option>
                  <option value="حديث وأربعون نووية">حديث وأربعون نووية</option>
                  <option value="رياض الصالحين">رياض الصالحين</option>
                  <option value="تفسير وتدبر">تفسير وتدبر</option>
                  <option value="فقه العبادات">فقه العبادات</option>
                  <option value="سيرة نبوية">سيرة نبوية</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-slate-700 font-bold mb-1">
                  عنوان الدرس بعد الحلقة <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={lessonTitle}
                  onChange={(e) => setLessonTitle(e.target.value)}
                  placeholder="مثال: شرح حديث الإخلاص وأثره على طلب العلم"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">عدد الحاضرات</label>
                <input
                  type="number"
                  min="0"
                  value={lessonAttendees}
                  onChange={(e) => setLessonAttendees(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-center font-bold tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">ملخص ومحاور الدرس</label>
              <textarea
                rows={2}
                value={lessonSummary}
                onChange={(e) => setLessonSummary(e.target.value)}
                placeholder="أبرز النقاط التي نوقشت في الدرس بعد الحلقة..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-bold mb-1">متابعة الطالبات والتطبيق العملي</label>
              <textarea
                rows={2}
                value={lessonFollowUp}
                onChange={(e) => setLessonFollowUp(e.target.value)}
                placeholder="مدى تفاعل الطالبات والتكليف العملي للدرس..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>

            <button
              type="submit"
              disabled={savingLesson}
              className="w-full py-2.5 bg-emerald-800 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-xs flex items-center justify-center gap-1.5"
            >
              <Save className="w-4 h-4 text-amber-300" />
              <span>{savingLesson ? 'جارٍ الحفظ...' : 'حفظ متابعة الدرس بعد الحلقة'}</span>
            </button>
          </form>

          {/* Lessons History */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
            <h3 className="font-bold text-sm text-slate-900 font-quran border-b border-slate-100 pb-2">
              سجل دروس ما بعد الحلقة ({teacherLessons.length})
            </h3>
            {teacherLessons.length === 0 ? (
              <p className="text-center py-10 text-slate-400 text-xs">
                لم يتم تسجيل دروس ما بعد الحلقة لهذه الآنسة بعد.
              </p>
            ) : (
              <div className="space-y-3 max-h-[460px] overflow-y-auto text-xs">
                {teacherLessons.map((lesson) => (
                  <div
                    key={lesson.id}
                    className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-emerald-950 font-quran text-sm">
                        {lesson.lessonTitle}
                      </span>
                      <span className="font-mono text-[11px] text-slate-500 shrink-0">
                        {lesson.date}
                      </span>
                    </div>
                    <div className="text-[11px] text-amber-800 font-semibold">
                      {lesson.category} · {lesson.attendeesCount} حاضرات
                    </div>
                    {lesson.summary && (
                      <p className="text-slate-700 leading-relaxed">{lesson.summary}</p>
                    )}
                    {lesson.studentFollowUpNotes && (
                      <p className="text-emerald-800 text-[11px] pt-1 border-t border-slate-200/70">
                        المتابعة: {lesson.studentFollowUpNotes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: معسكر همة (DAILY IBADAT CAMP) */}
      {activeTab === 'ibadat_camp' && onSaveDailyIbadatLog && (
        <DailyIbadatPanel
          personType="teacher"
          personId={currentTeacher.id}
          personNumber={currentTeacher.teacherNumber}
          personName={currentTeacher.fullName}
          fields={ibadatFields}
          logs={dailyIbadatLogs}
          onSaveLog={onSaveDailyIbadatLog}
        />
      )}

      {/* TAB 6: الرصيد وفرص الصرف */}
      {activeTab === 'wallet' && onRedeemOpportunity && (
        <WalletRedeemPanel
          personType="teacher"
          personId={currentTeacher.id}
          personNumber={currentTeacher.teacherNumber}
          personName={currentTeacher.fullName}
          currentBalance={currentTeacher.pointsBalance || 0}
          opportunities={redeemOpportunities}
          redeemHistory={redeemRequests}
          ledgerRows={teacherPointsLedger
            .filter((p) => p.teacherId === currentTeacher.id)
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())}
          onRedeem={onRedeemOpportunity}
        />
      )}

      {/* TAB 7: الدورات والطلبات التطوعية */}
      {activeTab === 'courses_volunteer' &&
        onEnrollCourse &&
        onCancelCourse &&
        onJoinVolunteer &&
        onSubmitVolunteerRequest && (
          <CoursesVolunteerPanel
            personType="teacher"
            personId={currentTeacher.id}
            personNumber={currentTeacher.teacherNumber}
            personName={currentTeacher.fullName}
            courses={courses}
            enrollments={courseEnrollments}
            volunteerRequests={volunteerRequests}
            onEnrollCourse={onEnrollCourse}
            onCancelCourse={onCancelCourse}
            onJoinVolunteer={onJoinVolunteer}
            onSubmitVolunteerRequest={onSubmitVolunteerRequest}
          />
        )}
    </div>
  );
};
