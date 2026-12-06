import React, { useState } from 'react';
import {
  MosqueCourse,
  CourseEnrollment,
  VolunteerRequest,
} from '../../types';
import {
  GraduationCap,
  HeartHandshake,
  Plus,
  Users,
  CheckCircle2,
  Calendar,
  Clock,
} from 'lucide-react';

interface AdminCoursesVolunteerViewProps {
  courses: MosqueCourse[];
  enrollments: CourseEnrollment[];
  volunteerRequests: VolunteerRequest[];
  onCreateCourse: (data: Omit<MosqueCourse, 'id' | 'createdAt'>) => Promise<any>;
  onToggleCourseStatus: (courseId: string, status: 'open' | 'closed') => Promise<any>;
  onCreateVolunteerRequest: (data: Omit<VolunteerRequest, 'id' | 'createdAt'>) => Promise<any>;
  onUpdateVolunteerStatus: (reqId: string, status: VolunteerRequest['status']) => Promise<any>;
}

const WEEK_DAYS = ['السبت', 'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];

export const AdminCoursesVolunteerView: React.FC<AdminCoursesVolunteerViewProps> = ({
  courses,
  enrollments,
  volunteerRequests,
  onCreateCourse,
  onToggleCourseStatus,
  onCreateVolunteerRequest,
  onUpdateVolunteerStatus,
}) => {
  const [subTab, setSubTab] = useState<'courses' | 'volunteer'>('courses');
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [notice, setNotice] = useState('');

  // Course Form
  const [cTitle, setCTitle] = useState('');
  const [cInstructor, setCInstructor] = useState('');
  const [cStartDate, setCStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [cDay, setCDay] = useState('الخميس');
  const [cTime, setCTime] = useState('16:00');
  const [cConditions, setCConditions] = useState('');
  const [cAudience, setCAudience] = useState<'all' | 'students' | 'teachers'>('all');
  const [cMaxSeats, setCMaxSeats] = useState(25);
  const [cAllowCancel, setCAllowCancel] = useState(true);
  const [savingCourse, setSavingCourse] = useState(false);

  // Volunteer Form
  const [vTitle, setVTitle] = useState('');
  const [vDesc, setVDesc] = useState('');
  const [vAudience, setVAudience] = useState<'all' | 'students' | 'teachers'>('all');
  const [vPoints, setVPoints] = useState(15);
  const [savingVol, setSavingVol] = useState(false);

  const handleAddCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cTitle.trim()) return;
    try {
      setSavingCourse(true);
      await onCreateCourse({
        title: cTitle.trim(),
        instructorName: cInstructor.trim() || 'إدارة جامع سعيد الجابي',
        startDate: cStartDate,
        dayOfWeek: cDay,
        time: cTime,
        conditions: cConditions.trim(),
        targetAudience: cAudience,
        allowCancel: cAllowCancel,
        maxSeats: Number(cMaxSeats) || 25,
        status: 'open',
      });
      setCTitle('');
      setCConditions('');
      setNotice('تم إنشاء الدورة ونشرها في بوابات الآنسات والطالبات');
      setTimeout(() => setNotice(''), 3000);
    } finally {
      setSavingCourse(false);
    }
  };

  const handleAddVolunteerNeed = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vTitle.trim()) return;
    try {
      setSavingVol(true);
      await onCreateVolunteerRequest({
        title: vTitle.trim(),
        description: vDesc.trim() || 'فرصة تطوعية في جامع سعيد الجابي',
        requestType: 'mosque_need',
        targetAudience: vAudience,
        eventDate: new Date().toISOString().split('T')[0],
        pointsReward: Number(vPoints) || 10,
        requesterType: 'admin',
        requesterName: 'إدارة الجامع',
        volunteerIds: [],
        volunteersCount: 0,
        status: 'open',
      });
      setVTitle('');
      setVDesc('');
      setNotice('تم نشر الفرصة التطوعية بنجاح');
      setTimeout(() => setNotice(''), 3000);
    } finally {
      setSavingVol(false);
    }
  };

  const selectedCourseEnrollments = selectedCourseId
    ? enrollments.filter((e) => e.courseId === selectedCourseId)
    : [];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold font-quran text-slate-900">
            إدارة الدورات والطلبات التطوعية
          </h2>
          <p className="text-xs text-slate-500">
            إضافة الدورات وتتبع المسجلات، وإدارة فرص التطوع ومعالجة المبادرات
          </p>
        </div>

        <div className="inline-flex bg-slate-100 p-1 rounded-xl text-xs font-bold self-start sm:self-center">
          <button
            type="button"
            onClick={() => setSubTab('courses')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 whitespace-nowrap ${
              subTab === 'courses' ? 'bg-emerald-800 text-white' : 'text-slate-600'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>إدارة الدورات ({courses.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('volunteer')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 whitespace-nowrap ${
              subTab === 'volunteer' ? 'bg-emerald-800 text-white' : 'text-slate-600'
            }`}
          >
            <HeartHandshake className="w-3.5 h-3.5" />
            <span>الطلبات التطوعية ({volunteerRequests.length})</span>
          </button>
        </div>
      </div>

      {notice && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {subTab === 'courses' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 min-w-0">
          <form
            onSubmit={handleAddCourse}
            className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 text-xs h-fit"
          >
            <h3 className="font-bold text-sm text-slate-900 font-quran border-b border-slate-100 pb-2 flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-amber-600" />
              <span>إضافة دورة جديدة</span>
            </h3>
            <div>
              <label className="block font-bold text-slate-700 mb-1">اسم الدورة *</label>
              <input
                type="text"
                required
                value={cTitle}
                onChange={(e) => setCTitle(e.target.value)}
                placeholder="مثال: دورة أحكام التجويد العملية"
                className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">المشرفة / المحاضرة</label>
              <input
                type="text"
                value={cInstructor}
                onChange={(e) => setCInstructor(e.target.value)}
                placeholder="اسم الآنسة أو المحاضرة"
                className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block font-bold text-slate-700 mb-1">تاريخ البداية</label>
                <input
                  type="date"
                  value={cStartDate}
                  onChange={(e) => setCStartDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">اليوم</label>
                <select
                  value={cDay}
                  onChange={(e) => setCDay(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
                >
                  {WEEK_DAYS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block font-bold text-slate-700 mb-1">الساعة</label>
                <input
                  type="time"
                  value={cTime}
                  onChange={(e) => setCTime(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">السعة القصوى</label>
                <input
                  type="number"
                  min={1}
                  value={cMaxSeats}
                  onChange={(e) => setCMaxSeats(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono text-center font-bold"
                />
              </div>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">الفئة المستهدفة</label>
              <select
                value={cAudience}
                onChange={(e) => setCAudience(e.target.value as any)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
              >
                <option value="all">الجميع (طالبات وآنسات)</option>
                <option value="students">الطالبات فقط</option>
                <option value="teachers">الآنسات فقط</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">شروط الدورة</label>
              <textarea
                rows={2}
                value={cConditions}
                onChange={(e) => setCConditions(e.target.value)}
                placeholder="مثال: الالتزام بالحضور وحفظ ٣ أجزاء..."
                className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
              />
            </div>
            <label className="flex items-center gap-2 font-medium text-slate-700">
              <input
                type="checkbox"
                checked={cAllowCancel}
                onChange={(e) => setCAllowCancel(e.target.checked)}
                className="rounded text-emerald-700"
              />
              <span>السماح بإلغاء التسجيل من قبل المسجلة</span>
            </label>
            <button
              type="submit"
              disabled={savingCourse}
              className="w-full py-2.5 bg-emerald-800 hover:bg-emerald-700 text-white font-bold rounded-xl"
            >
              {savingCourse ? 'جاري النشر...' : 'حفظ ونشر الدورة'}
            </button>
          </form>

          <div className="lg:col-span-2 space-y-4 min-w-0">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-3">
              <h3 className="font-bold text-sm text-slate-900 font-quran border-b border-slate-100 pb-2">
                قائمة الدورات والمسجلات
              </h3>
              {courses.length === 0 ? (
                <p className="text-center py-8 text-slate-400 text-xs">لا توجد دورات مسجلة بعد.</p>
              ) : (
                <div className="space-y-3">
                  {courses.map((c) => {
                    const count = enrollments.filter((e) => e.courseId === c.id).length;
                    return (
                      <div
                        key={c.id}
                        className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                      >
                        <div className="space-y-1">
                          <h4 className="font-bold text-sm text-slate-900 font-quran">{c.title}</h4>
                          <p className="text-slate-600">{c.instructorName}</p>
                          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 text-amber-600" />
                              {c.dayOfWeek} · {c.startDate}
                            </span>
                            <span className="flex items-center gap-1 font-mono">
                              <Clock className="w-3.5 h-3.5 text-amber-600" />
                              {c.time}
                            </span>
                            <span className="font-mono font-bold text-emerald-800">
                              المسجلات: {count} / {c.maxSeats}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedCourseId(selectedCourseId === c.id ? '' : c.id)
                            }
                            className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 rounded-xl font-bold text-slate-700 flex items-center gap-1"
                          >
                            <Users className="w-3.5 h-3.5" />
                            <span>المسجلات ({count})</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onToggleCourseStatus(c.id, c.status === 'open' ? 'closed' : 'open')
                            }
                            className={`px-3 py-1.5 rounded-xl font-bold ${
                              c.status === 'open'
                                ? 'bg-emerald-100 text-emerald-900'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {c.status === 'open' ? 'مفتوحة' : 'مغلقة'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {selectedCourseId && (
              <div className="bg-amber-50/70 rounded-2xl border border-amber-200 p-4 space-y-2 text-xs">
                <h4 className="font-bold text-amber-950">
                  قائمة المسجلات في الدورة ({selectedCourseEnrollments.length}):
                </h4>
                {selectedCourseEnrollments.length === 0 ? (
                  <p className="text-slate-600">لا توجد مسجلات في هذه الدورة حتى الآن.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {selectedCourseEnrollments.map((en) => (
                      <div
                        key={en.id}
                        className="p-2.5 bg-white rounded-xl border border-amber-200 flex items-center justify-between"
                      >
                        <span className="font-bold text-slate-800">{en.personName}</span>
                        <span className="font-mono text-[11px] text-emerald-800">
                          {en.personNumber}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 min-w-0">
          <form
            onSubmit={handleAddVolunteerNeed}
            className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 text-xs h-fit"
          >
            <h3 className="font-bold text-sm text-slate-900 font-quran border-b border-slate-100 pb-2 flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-amber-600" />
              <span>نشر فرصة تطوعية جديدة</span>
            </h3>
            <div>
              <label className="block font-bold text-slate-700 mb-1">عنوان المهمة التطوعية *</label>
              <input
                type="text"
                required
                value={vTitle}
                onChange={(e) => setVTitle(e.target.value)}
                placeholder="مثال: تنسيق قاعة الاختبار أو الضيافة"
                className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">الوصف والتفاصيل</label>
              <textarea
                rows={3}
                value={vDesc}
                onChange={(e) => setVDesc(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block font-bold text-slate-700 mb-1">الفئة المستهدفة</label>
                <select
                  value={vAudience}
                  onChange={(e) => setVAudience(e.target.value as any)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
                >
                  <option value="all">الجميع</option>
                  <option value="students">الطالبات</option>
                  <option value="teachers">الآنسات</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">نقاط المكافأة</label>
                <input
                  type="number"
                  min={1}
                  value={vPoints}
                  onChange={(e) => setVPoints(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono text-center font-bold"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={savingVol}
              className="w-full py-2.5 bg-emerald-800 hover:bg-emerald-700 text-white font-bold rounded-xl"
            >
              {savingVol ? 'جاري النشر...' : 'نشر الفرصة التطوعية'}
            </button>
          </form>

          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-3 min-w-0">
            <h3 className="font-bold text-sm text-slate-900 font-quran border-b border-slate-100 pb-2">
              سجل الفرص والطلبات التطوعية ({volunteerRequests.length})
            </h3>
            <div className="space-y-3">
              {volunteerRequests.map((req) => (
                <div
                  key={req.id}
                  className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm text-slate-900">{req.title}</span>
                      <span className="text-[11px] font-bold text-amber-800">
                        {req.requestType === 'mosque_need' ? 'احتياج جامع' : `مبادرة من: ${req.requesterName || 'مشارك'}`}
                      </span>
                    </div>
                    <p className="text-slate-600">{req.description}</p>
                    <span className="text-[11px] text-slate-500 font-mono block">
                      المشاركات: {req.volunteersCount || 0} · المكافأة: +{req.pointsReward} نقطة
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    {req.status === 'pending' && (
                      <button
                        type="button"
                        onClick={() => onUpdateVolunteerStatus(req.id, 'approved')}
                        className="px-3 py-1.5 bg-emerald-800 text-white font-bold rounded-xl"
                      >
                        اعتماد الطلب
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onUpdateVolunteerStatus(req.id, 'completed')}
                      className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold rounded-xl"
                    >
                      {req.status === 'completed' ? 'مكتمل ✓' : 'تحديد كمكتمل'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
