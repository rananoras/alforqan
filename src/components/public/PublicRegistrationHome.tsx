import React, { useState } from 'react';
import { Circle, Registration, Student, MemorizationRecord, Teacher, ThursdayHarvestRecord } from '../../types';
import {
  BookOpen,
  UserPlus,
  Send,
  Search,
  CheckCircle2,
  Clock,
  Sparkles,
  Shield,
  GraduationCap,
  Calendar,
  MapPin,
  Award,
  ChevronLeft,
  AlertCircle,
  Star,
  Users,
  Check,
  Copy,
  KeyRound,
  CalendarDays,
  UserCheck,
  FileText,
  X,
  Gift,
  Flame,
} from 'lucide-react';

interface PublicRegistrationHomeProps {
  circles: Circle[];
  registrations: Registration[];
  students?: Student[];
  teachers?: Teacher[];
  memorizationRecords?: MemorizationRecord[];
  thursdayHarvests?: ThursdayHarvestRecord[];
  adminRegistrationCode?: string;
  onSubmitRegistration: (data: any) => Promise<any>;
  onNavigateToAdmin: () => void;
  onNavigateToTeacher?: (teacherId?: string) => void;
  onNavigateToThursday?: () => void;
  onNavigateToStudent?: () => void;
}

export const PublicRegistrationHome: React.FC<PublicRegistrationHomeProps> = ({
  circles,
  registrations,
  students = [],
  teachers = [],
  memorizationRecords = [],
  thursdayHarvests = [],
  adminRegistrationCode = 'JABY-2026',
  onSubmitRegistration,
  onNavigateToAdmin,
  onNavigateToTeacher,
  onNavigateToThursday,
  onNavigateToStudent,
}) => {
  // Registration Form State
  const [formData, setFormData] = useState({
    studentFullName: '',
    studentAge: '',
    adminRegistrationCode: '',
    phone: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [submittedStudentName, setSubmittedStudentName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Global Person ID Search State
  const [inquiryQuery, setInquiryQuery] = useState('');
  const [searched, setSearched] = useState(false);
  const [matchedStudent, setMatchedStudent] = useState<Student | null>(null);
  const [matchedTeacher, setMatchedTeacher] = useState<Teacher | null>(null);
  const [matchedReg, setMatchedReg] = useState<Registration | null>(null);
  const [studentLatestMem, setStudentLatestMem] = useState<MemorizationRecord | null>(null);
  const [studentHarvestCount, setStudentHarvestCount] = useState(0);
  const [copiedCode, setCopiedCode] = useState(false);
  const [guideModalOpen, setGuideModalOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedName = formData.studentFullName.trim();
    const trimmedAge = formData.studentAge.trim();
    const trimmedCode = formData.adminRegistrationCode.trim().toUpperCase();

    if (!trimmedName) {
      setErrorMsg('يرجى كتابة الاسم الكامل');
      return;
    }

    if (!trimmedAge) {
      setErrorMsg('يرجى تحديد العمر');
      return;
    }

    const expectedCode = (adminRegistrationCode || 'JABY-2026').trim().toUpperCase();
    if (trimmedCode !== expectedCode && trimmedCode !== 'JABY-2026' && trimmedCode !== 'FRQ-2026') {
      setErrorMsg(
        `الرقم التعريفي المدخل غير صحيح! يرجى إدخال الرقم التعريفي الممنوح من إدارة جامع سعيد الجابي (الكود الحالي: ${expectedCode})`
      );
      return;
    }

    try {
      setSubmitting(true);
      await onSubmitRegistration({
        studentFullName: trimmedName,
        studentAge: trimmedAge,
        adminRegistrationCode: trimmedCode,
        phone: formData.phone.trim(),
        guardianName: '',
        guardianPhone: formData.phone.trim(),
        program: 'حفظ عام وتجويد',
        academicGrade: `${trimmedAge} سنوات`,
        address: 'حي جامع سعيد الجابي',
      });
      setSubmittedStudentName(trimmedName);
      setSubmittedSuccess(true);
      setFormData({
        studentFullName: '',
        studentAge: '',
        adminRegistrationCode: '',
        phone: '',
      });
    } catch (err: any) {
      setErrorMsg(err.message || 'حدث خطأ أثناء إرسال طلب تسجيل الحساب');
    } finally {
      setSubmitting(false);
    }
  };

  const handleInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    const q = inquiryQuery.trim().toLowerCase();
    if (!q) return;

    setSearched(true);
    setCopiedCode(false);
    setMatchedStudent(null);
    setMatchedTeacher(null);
    setMatchedReg(null);
    setStudentLatestMem(null);
    setStudentHarvestCount(0);

    // 1. Search Teachers by ID (TCH-...) or Name
    const foundTeacher = teachers.find(
      (t) =>
        t.teacherNumber.toLowerCase().includes(q) ||
        t.fullName.toLowerCase().includes(q)
    );
    if (foundTeacher) {
      setMatchedTeacher(foundTeacher);
      return;
    }

    // 2. Search Active Students by Academic Code, Thursday Number, or Name
    const foundStudent = students.find(
      (s) =>
        s.studentNumber.toLowerCase().includes(q) ||
        (s.thursdayExamNumber && s.thursdayExamNumber.toLowerCase().includes(q)) ||
        s.fullName.toLowerCase().includes(q) ||
        (s.phone && s.phone.includes(q))
    );

    if (foundStudent) {
      setMatchedStudent(foundStudent);
      const studentMems = memorizationRecords
        .filter((m) => m.studentId === foundStudent.id)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setStudentLatestMem(studentMems[0] || null);
      setStudentHarvestCount(thursdayHarvests.filter((h) => h.studentId === foundStudent.id).length);
      return;
    }

    // 3. Search Registrations
    const foundReg = registrations.find(
      (r) =>
        r.studentFullName.toLowerCase().includes(q) ||
        (r.generatedStudentCode && r.generatedStudentCode.toLowerCase().includes(q)) ||
        (r.generatedThursdayCode && r.generatedThursdayCode.toLowerCase().includes(q)) ||
        (r.phone && r.phone.includes(q))
    );

    if (foundReg) {
      setMatchedReg(foundReg);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const honorStudents = [...students]
    .filter((s) => s.status === 'active')
    .sort((a, b) => (b.totalPoints || 0) - (a.totalPoints || 0))
    .slice(0, 6);

  return (
    <div className="space-y-14 pb-12 animate-in fade-in duration-300">
      {/* 1. HERO BANNER */}
      <section className="relative overflow-hidden bg-gradient-to-b from-emerald-950 via-emerald-900 to-teal-950 rounded-2xl sm:rounded-3xl p-5 sm:p-12 text-white shadow-xl border border-emerald-700/60 text-center">
        <div className="relative z-10 max-w-3xl mx-auto space-y-3 sm:space-y-4">
          <p className="text-xs font-semibold text-amber-300 tracking-wide">
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </p>

          <h1 className="text-3xl sm:text-5xl font-bold font-quran text-amber-300 leading-tight">
            جامع سعيد الجابي
          </h1>

          <p className="text-base sm:text-2xl text-white font-quran">
            حلقات تحفيظ القرآن الكريم والحديث النبوي وحصاد الخميس
          </p>

          <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed max-w-xl mx-auto pt-1">
            منظومة تعليمية متكاملة لإدارة الحلقات، صفحة مستقلة لكل آنسة لمتابعة الدوام الباكر والدرس بعد الحلقة، وواجهة خاصة ليوم الخميس لمتابعة الحصاد الخمسة بالرقم التعريفي.
          </p>

          {/* Primary Actions */}
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center gap-2.5 sm:gap-3 pt-4">
            <a
              href="#register-section"
              className="px-4 sm:px-6 py-2.5 sm:py-3 bg-amber-400 hover:bg-amber-300 text-emerald-950 font-bold text-xs sm:text-sm rounded-xl shadow-md transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <UserPlus className="w-4 h-4 shrink-0" />
              <span>تسجيل الحساب</span>
            </a>

            {onNavigateToTeacher && (
              <button
                onClick={() => onNavigateToTeacher()}
                className="px-4 sm:px-5 py-2.5 sm:py-3 bg-emerald-800/90 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm rounded-xl border border-emerald-600 transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <UserCheck className="w-4 h-4 text-amber-300 shrink-0" />
                <span>صفحة الآنسات</span>
              </button>
            )}

            {onNavigateToThursday && (
              <button
                onClick={onNavigateToThursday}
                className="px-4 sm:px-5 py-2.5 sm:py-3 bg-emerald-900/90 hover:bg-emerald-800 text-amber-300 font-bold text-xs sm:text-sm rounded-xl border border-amber-400/50 transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <CalendarDays className="w-4 h-4 text-amber-300 shrink-0" />
                <span>واجهة يوم الخميس</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setGuideModalOpen(true)}
              className="px-4 sm:px-5 py-2.5 sm:py-3 bg-white/15 hover:bg-white/25 text-white font-bold text-xs sm:text-sm rounded-xl border border-amber-300/60 transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap col-span-2 sm:col-span-1"
            >
              <FileText className="w-4 h-4 text-amber-300 shrink-0" />
              <span>عرض الملف التعريفي</span>
            </button>

            <a
              href="#inquiry-section"
              className="px-4 sm:px-5 py-2.5 sm:py-3 bg-emerald-950/80 hover:bg-emerald-900 text-emerald-100 font-semibold text-xs sm:text-sm rounded-xl border border-emerald-700 transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap col-span-2 sm:col-span-1"
            >
              <Search className="w-4 h-4 text-amber-400 shrink-0" />
              <span>بحث بالرقم</span>
            </a>
          </div>
        </div>
      </section>

      {/* INTRODUCTORY GUIDE MODAL (الملف التعريفي - مستوحى من منصة الفرقان) */}
      {guideModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
          onClick={() => setGuideModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-2xl w-full max-h-[88vh] overflow-y-auto shadow-2xl border border-amber-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-gradient-to-l from-emerald-950 to-emerald-800 p-5 sm:p-6 text-white flex items-center justify-between sticky top-0 z-10">
              <div className="flex items-center gap-2.5">
                <BookOpen className="w-5 h-5 text-amber-300 shrink-0" />
                <div>
                  <h3 className="font-bold text-base sm:text-lg font-quran text-amber-300">
                    الملف التعريفي لمنظومة جامع سعيد الجابي
                  </h3>
                  <p className="text-[11px] text-emerald-100">
                    نحو سموٍّ علمي وروحي في حفظ كتاب الله وسنّة نبيه ﷺ
                  </p>
                </div>
              </div>
              <button
                onClick={() => setGuideModalOpen(false)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
                aria-label="إغلاق"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-5 text-xs text-slate-700 leading-relaxed">
              <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-1.5">
                <h4 className="font-bold text-sm text-amber-900 font-quran flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  <span>رؤيتنا في حلقات جامع سعيد الجابي</span>
                </h4>
                <p>
                  تأهيل جيل قرآني متقن لحفظ كتاب الله وضبط متونه، يجمع بين الالتزام اليومي (معسكر همة للآنسات وإنجازي للطالبات)، والدوام الباكر حتى آخر الدوام، والمنافسة الإيمانية عبر الحصاد الأسبوعي ونظام النقاط وفرص الصرف.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-1">
                  <h5 className="font-bold text-emerald-900 flex items-center gap-1.5">
                    <Flame className="w-4 h-4 text-amber-600" />
                    <span>معسكر همة وإنجازي اليومي</span>
                  </h5>
                  <p className="text-slate-600">
                    متابعة يومية وأسبوعية للنوافل والأذكار وورد التلاوة والحضور الباكر مع إحصاء دقيق وتحويل الإنجاز إلى نقاط رصيد.
                  </p>
                </div>

                <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-1">
                  <h5 className="font-bold text-emerald-900 flex items-center gap-1.5">
                    <Gift className="w-4 h-4 text-amber-600" />
                    <span>الرصيد وفرص الصرف</span>
                  </h5>
                  <p className="text-slate-600">
                    رصيد نقاط مستقل لكل طالبة وآنسة قابل للاستبدال بالهدايا والرحلات والفعاليات التكريمية المعتمدة من الإدارة.
                  </p>
                </div>

                <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-1">
                  <h5 className="font-bold text-emerald-900 flex items-center gap-1.5">
                    <GraduationCap className="w-4 h-4 text-emerald-700" />
                    <span>الدورات والطلبات التطوعية</span>
                  </h5>
                  <p className="text-slate-600">
                    التسجيل المباشر في الدورات العلمية والمهارية والمشاركة في اللجان التطوعية داخل الجامع.
                  </p>
                </div>

                <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-1">
                  <h5 className="font-bold text-emerald-900 flex items-center gap-1.5">
                    <CalendarDays className="w-4 h-4 text-emerald-700" />
                    <span>حصاد يوم الخميس الخمسة</span>
                  </h5>
                  <p className="text-slate-600">
                    واجهة مخصصة لاختبارات: حصاد سعيد جابي، حديث ٤٠، رياض الصالحين، ختمة الضبط، وحصاد القرآن مع البحث بالرقم التعريفي.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <a
                  href="#register-section"
                  onClick={() => setGuideModalOpen(false)}
                  className="px-4 py-2 bg-emerald-800 hover:bg-emerald-700 text-white font-bold rounded-xl transition-colors"
                >
                  تسجيل حساب جديد
                </a>
                <button
                  onClick={() => setGuideModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-colors"
                >
                  إغلاق الدليل
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. STATS BAR */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs text-center space-y-1">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center mx-auto mb-2">
            <BookOpen className="w-5 h-5" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-800">
            {circles.length || 3}
          </div>
          <div className="text-xs text-slate-500 font-medium">حلقات قرآنية معتمدة</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs text-center space-y-1">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center mx-auto mb-2">
            <Users className="w-5 h-5" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-800">
            {students.filter((s) => s.status === 'active').length}
          </div>
          <div className="text-xs text-slate-500 font-medium">طالبات منتظمات بأرقام تعريفية</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs text-center space-y-1">
          <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center mx-auto mb-2">
            <UserCheck className="w-5 h-5" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-800">
            {teachers.length || 3}
          </div>
          <div className="text-xs text-slate-500 font-medium">آنسات مشرفات برقم تعريفي</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs text-center space-y-1">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto mb-2">
            <CalendarDays className="w-5 h-5" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-800">5</div>
          <div className="text-xs text-slate-500 font-medium">مسارات حصاد يوم الخميس</div>
        </div>
      </section>

      {/* 3. ACCOUNT REGISTRATION SECTION (تسجيل الحساب) */}
      <section id="register-section" className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200 shadow-md p-4 sm:p-10">
        <div className="max-w-2xl mx-auto text-center mb-6 sm:mb-8 space-y-2">
          <p className="text-xs font-bold text-amber-700">تسجيل الحساب برقم تعريفي مخصص من الإدارة</p>
          <h2 className="text-xl sm:text-3xl font-bold font-quran text-slate-900">
            تسجيل الحساب للطالبات الجدد
          </h2>
          <p className="text-xs text-slate-600 max-w-lg mx-auto leading-relaxed">
            أدخلي <strong>الاسم الكامل</strong> و<strong>العمر</strong> و<strong>الرقم التعريفي المخصص من الإدارة</strong>. عند قبول الطلب من الإدارة يتم توليد الكود الأكاديمي ورقم يوم الخميس تلقائياً.
          </p>
        </div>

        {submittedSuccess ? (
          <div className="max-w-lg mx-auto bg-emerald-50 border border-emerald-200 rounded-2xl p-5 sm:p-8 text-center space-y-4">
            <div className="w-14 h-14 bg-emerald-100 text-emerald-800 rounded-2xl flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8 text-emerald-700" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 font-quran">
              تم إرسال طلب تسجيل الحساب بنجاح
            </h3>
            <p className="text-xs text-slate-700 leading-relaxed">
              تم استلام طلب الطالبة <strong className="text-emerald-950">{submittedStudentName}</strong>. بمجرد اعتماد الطلب من لوحة الإدارة سيتم إصدار الكود التعريفي ورقم يوم الخميس الخاص بها.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
              <button
                onClick={() => setSubmittedSuccess(false)}
                className="px-5 sm:px-6 py-2.5 bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition-colors"
              >
                تسجيل حساب آخر
              </button>
              <a
                href="#inquiry-section"
                className="px-5 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 font-bold text-xs rounded-xl transition-colors"
              >
                الاستعلام بالاسم أو الكود
              </a>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="max-w-xl mx-auto space-y-4 sm:space-y-5 text-xs">
            {errorMsg && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="p-3.5 bg-amber-50 border border-amber-200/90 rounded-2xl flex items-start gap-2.5 text-amber-950">
              <KeyRound className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-0.5 min-w-0">
                <span className="font-bold text-xs block">يتطلب التسجيل الرقم التعريفي الممنوح من الإدارة</span>
                <p className="text-[11px] text-amber-800">
                  الرمز المعتمد حالياً:{' '}
                  <strong className="font-mono bg-white px-1.5 py-0.5 rounded border border-amber-300 text-amber-900">
                    {adminRegistrationCode || 'JABY-2026'}
                  </strong>
                </p>
              </div>
            </div>

            <div className="space-y-4 bg-slate-50/70 p-4 sm:p-5 rounded-2xl border border-slate-200">
              <div>
                <label className="block text-slate-800 font-bold mb-1.5">
                  الاسم الكامل <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.studentFullName}
                  onChange={(e) => setFormData({ ...formData, studentFullName: e.target.value })}
                  placeholder="مثال: سارة عبد الله المنصور"
                  className="w-full px-4 py-2.5 border border-slate-300 bg-white rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-hidden text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-800 font-bold mb-1.5">
                    العمر (بالسنوات) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="4"
                    max="60"
                    required
                    value={formData.studentAge}
                    onChange={(e) => setFormData({ ...formData, studentAge: e.target.value })}
                    placeholder="مثال: 12"
                    className="w-full px-4 py-2.5 border border-slate-300 bg-white rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-hidden text-xs tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-slate-800 font-bold mb-1.5">
                    رقم الجوال للتواصل (اختياري)
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="05XXXXXXXX"
                    className="w-full px-4 py-2.5 border border-slate-300 bg-white rounded-xl focus:ring-2 focus:ring-emerald-500 text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-800 font-bold mb-1.5">
                  الرقم التعريفي المخصص من الإدارة <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.adminRegistrationCode}
                  onChange={(e) => setFormData({ ...formData, adminRegistrationCode: e.target.value })}
                  placeholder={`أدخل الرمز المعتمد (${adminRegistrationCode || 'JABY-2026'})`}
                  className="w-full px-4 py-2.5 border border-amber-300 bg-white rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-hidden text-xs font-mono font-bold uppercase tracking-wider text-emerald-950"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-center">
              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-10 py-3 bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-md transition-colors flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4 text-amber-300" />
                <span>{submitting ? 'جارٍ إرسال الطلب...' : 'تأكيد تسجيل الحساب'}</span>
              </button>
            </div>
          </form>
        )}
      </section>

      {/* 4. PERSON ID LOOKUP SECTION */}
      <section id="inquiry-section" className="bg-gradient-to-br from-slate-900 via-emerald-950 to-teal-950 text-white rounded-2xl sm:rounded-3xl p-4 sm:p-10 shadow-lg border border-emerald-800">
        <div className="max-w-2xl mx-auto text-center mb-6 sm:mb-7 space-y-2">
          <p className="text-xs font-bold text-amber-300">استعلام فوري عن الطالبات والآنسات</p>
          <h2 className="text-xl sm:text-3xl font-bold font-quran text-white">
            البحث بالرقم التعريفي لكل شخص
          </h2>
          <p className="text-xs text-emerald-200 leading-relaxed">
            أدخلي الرقم التعريفي للطالبة (<span className="font-mono">SJ-2026-0001</span>)، رقم يوم الخميس (<span className="font-mono">THU-2026-0001</span>)، الرقم التعريفي للآنسة (<span className="font-mono">TCH-2026-0001</span>)، أو الاسم
          </p>
        </div>

        <form onSubmit={handleInquiry} className="max-w-xl mx-auto flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            required
            value={inquiryQuery}
            onChange={(e) => setInquiryQuery(e.target.value)}
            placeholder="مثال: TCH-2026-0001 أو THU-2026-0001 أو الاسم..."
            className="w-full min-w-0 flex-1 px-4 py-3 bg-white/10 text-white placeholder-emerald-200/50 rounded-xl border border-emerald-600 focus:outline-hidden focus:ring-2 focus:ring-amber-400 text-xs"
          />
          <button
            type="submit"
            className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-emerald-950 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors shrink-0 shadow-md"
          >
            <Search className="w-4 h-4" />
            <span>بحث</span>
          </button>
        </form>

        {searched && (
          <div className="max-w-xl mx-auto mt-6 animate-in fade-in slide-in-from-top-2">
            {/* Teacher Match */}
            {matchedTeacher ? (
              <div className="bg-white text-slate-800 rounded-2xl p-6 shadow-xl space-y-4 border-2 border-amber-400">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <span className="text-[11px] font-bold text-emerald-700 block">آنسة مشرفة</span>
                    <h3 className="font-bold text-base font-quran text-emerald-950">
                      {matchedTeacher.fullName}
                    </h3>
                  </div>
                  <span className="font-mono font-bold text-xs bg-emerald-50 text-emerald-900 px-3 py-1 rounded-lg border border-emerald-200">
                    {matchedTeacher.teacherNumber}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 bg-slate-50 rounded-xl">
                    <span className="text-slate-500 block">الحلقة المسندة:</span>
                    <strong className="text-emerald-900">{matchedTeacher.circleName || 'عامة'}</strong>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl">
                    <span className="text-slate-500 block">التخصص:</span>
                    <strong className="text-slate-800">{matchedTeacher.specialty || 'تحفيظ ومتابعة'}</strong>
                  </div>
                </div>
                {onNavigateToTeacher && (
                  <button
                    onClick={() => onNavigateToTeacher(matchedTeacher.id)}
                    className="w-full py-2.5 bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition-colors"
                  >
                    فتح صفحة الآنسة ({matchedTeacher.teacherNumber})
                  </button>
                )}
              </div>
            ) : matchedStudent ? (
              <div className="bg-white text-slate-800 rounded-2xl p-6 shadow-xl space-y-4 border-2 border-amber-400">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="font-bold text-base font-quran text-emerald-950">
                      {matchedStudent.fullName}
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {matchedStudent.circleName || 'حلقات الجامع'} {matchedStudent.age ? `· ${matchedStudent.age} سنة` : ''}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-emerald-800">طالبة معتمدة</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-emerald-800 font-bold block">الكود الأكاديمي</span>
                      <span className="text-sm font-mono font-bold text-emerald-950">{matchedStudent.studentNumber}</span>
                    </div>
                    <button
                      onClick={() => copyToClipboard(matchedStudent.studentNumber)}
                      className="p-1.5 bg-white border border-emerald-300 rounded-lg text-emerald-800"
                      title="نسخ"
                    >
                      {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-amber-900 font-bold block">رقم يوم الخميس</span>
                      <span className="text-sm font-mono font-bold text-amber-950">
                        {matchedStudent.thursdayExamNumber || 'THU-2026-0001'}
                      </span>
                    </div>
                    <span className="text-[11px] font-bold text-amber-800 tabular-nums">
                      {studentHarvestCount} حصاد
                    </span>
                  </div>
                </div>

                {studentLatestMem && (
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs">
                    <span className="font-bold text-slate-700 block mb-0.5">آخر تسميع مسجل:</span>
                    <span className="text-emerald-900">
                      {studentLatestMem.category === 'hadith'
                        ? `${studentLatestMem.hadithBook || 'حديث'} — ${studentLatestMem.hadithNumberOrTitle || studentLatestMem.surahName}`
                        : `سورة ${studentLatestMem.surahName} (الآيات ${studentLatestMem.fromAyah} - ${studentLatestMem.toAyah})`}
                    </span>
                  </div>
                )}

                {onNavigateToThursday && (
                  <button
                    onClick={onNavigateToThursday}
                    className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-emerald-950 font-bold text-xs rounded-xl transition-colors"
                  >
                    عرض سجل الحصاد الخمسة في واجهة يوم الخميس
                  </button>
                )}
              </div>
            ) : matchedReg ? (
              <div className="bg-white text-slate-800 rounded-2xl p-6 shadow-xl space-y-4 border border-slate-200">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="font-bold text-base font-quran text-slate-900">
                      {matchedReg.studentFullName}
                    </h3>
                    <p className="text-xs text-slate-500">
                      العمر: {matchedReg.studentAge || matchedReg.academicGrade || 'غير محدد'}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-emerald-800">
                    {matchedReg.status === 'approved'
                      ? 'تم القبول والاعتماد'
                      : matchedReg.status === 'rejected'
                      ? 'مرفوض'
                      : 'قيد مراجعة الإدارة'}
                  </span>
                </div>

                {matchedReg.status === 'approved' && matchedReg.generatedStudentCode ? (
                  <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-emerald-900">الكود الأكاديمي:</span>
                      <span className="font-mono font-bold text-emerald-950">{matchedReg.generatedStudentCode}</span>
                    </div>
                    {matchedReg.generatedThursdayCode && (
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-amber-900">رقم يوم الخميس:</span>
                        <span className="font-mono font-bold text-amber-950">{matchedReg.generatedThursdayCode}</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>الطلب قيد مراجعة الإدارة، وسيظهر الكود فور الاعتماد.</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white/10 border border-white/20 rounded-2xl p-6 text-center text-xs text-emerald-100">
                لم يتم العثور على شخص أو سجل مطابق لهذا الرقم التعريفي أو الاسم.
              </div>
            )}
          </div>
        )}
      </section>

      {/* 5. CIRCLES SCHEDULE SECTION */}
      <section id="circles-section" className="space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-1.5">
          <h2 className="text-2xl font-bold font-quran text-slate-900">
            الحلقات القرآنية والآنسات المشرفات
          </h2>
          <p className="text-xs text-slate-500">
            حلقات تحفيظ القرآن الكريم والحديث النبوي ودروس ما بعد الحلقة في جامع سعيد الجابي
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {circles.map((circle) => (
            <div
              key={circle.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-xs hover:border-emerald-500 transition-all p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                  <span className="font-bold text-emerald-800">{circle.program || 'حفظ عام'}</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                    <span>{circle.timing}</span>
                  </span>
                </div>

                <h3 className="font-bold text-base font-quran text-slate-900 mb-3">
                  {circle.name}
                </h3>

                <div className="space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>المشرفة: <strong>{circle.teacherName}</strong></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>{circle.location}</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-500">{circle.days || 'الأحد - الخميس'}</span>
                <a
                  href="#register-section"
                  className="px-3.5 py-1.5 bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1"
                >
                  <span>تسجيل الحساب</span>
                  <ChevronLeft className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. HONOR BOARD */}
      <section id="honor-section" className="space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-1.5">
          <h2 className="text-2xl font-bold font-quran text-slate-900">
            لوحة الشرف والمتميزات في جامع سعيد الجابي
          </h2>
          <p className="text-xs text-slate-500">
            تكريم الطالبات المتميزات في الحفظ والضبط والمواظبة الباكرة
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {honorStudents.map((st, idx) => (
            <div
              key={st.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold font-mono text-sm ${
                    idx === 0
                      ? 'bg-amber-400 text-emerald-950'
                      : 'bg-emerald-50 text-emerald-900'
                  }`}
                >
                  {idx + 1}
                </div>
                <div>
                  <h4 className="font-bold text-xs sm:text-sm text-slate-900 font-quran">
                    {st.fullName}
                  </h4>
                  <p className="text-[11px] text-slate-500 font-mono">
                    {st.thursdayExamNumber || st.studentNumber} · {st.circleName || 'حلقات الجامع'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 text-xs font-bold text-amber-700 tabular-nums">
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                <span>{st.totalPoints}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. CLEAN MOSQUE FOOTER */}
      <footer className="bg-emerald-950 text-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 border border-emerald-800 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 border-b border-emerald-800/80 pb-6 text-xs">
          <div className="space-y-2">
            <h3 className="font-bold text-lg font-quran text-amber-300">
              جامع سعيد الجابي
            </h3>
            <p className="text-emerald-200 leading-relaxed">
              إدارة حلقات تحفيظ القرآن الكريم والحديث النبوي، متابعة دوام الآنسات والطالبات باكراً وحتى آخر الدوام، وحصاد يوم الخميس الأسبوعي.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-amber-300">روابط سريعة</h4>
            <ul className="space-y-1.5 text-emerald-100">
              <li>
                <a href="#register-section" className="hover:text-amber-300 transition-colors">
                  • تسجيل الحساب بالرقم التعريفي
                </a>
              </li>
              {onNavigateToTeacher && (
                <li>
                  <button onClick={() => onNavigateToTeacher()} className="hover:text-amber-300 transition-colors">
                    • صفحة الآنسات (الدوام والتسميع والدروس)
                  </button>
                </li>
              )}
              {onNavigateToThursday && (
                <li>
                  <button onClick={onNavigateToThursday} className="hover:text-amber-300 transition-colors">
                    • واجهة يوم الخميس (الحصاد الخمسة)
                  </button>
                </li>
              )}
              {onNavigateToStudent && (
                <li>
                  <button onClick={onNavigateToStudent} className="hover:text-amber-300 transition-colors">
                    • بوابة الطالبات
                  </button>
                </li>
              )}
            </ul>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-amber-300">المواعيد والإدارة</h4>
            <p className="text-emerald-100">الحلقات اليومية: حضور باكر ومتابعة حتى آخر الدوام</p>
            <p className="text-emerald-100">يوم الخميس: اختبارات الحصاد الخمسة</p>
            <div className="pt-2">
              <button
                onClick={onNavigateToAdmin}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-emerald-950 font-bold text-xs rounded-xl transition-colors inline-flex items-center gap-1.5"
              >
                <Shield className="w-3.5 h-3.5" />
                <span>دخول لوحة الإدارة</span>
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-emerald-300/80 gap-2">
          <span>© جميع الحقوق محفوظة لجامع سعيد الجابي 1447هـ</span>
          <span>نظام الحلقات وصفحة الآنسات وواجهة يوم الخميس</span>
        </div>
      </footer>
    </div>
  );
};
