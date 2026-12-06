import React, { useState } from 'react';
import {
  MosqueCourse,
  CourseEnrollment,
  VolunteerRequest,
} from '../../types';
import {
  GraduationCap,
  HeartHandshake,
  Calendar,
  Clock,
  Users,
  CheckCircle2,
  Send,
  XCircle,
} from 'lucide-react';

interface CoursesVolunteerPanelProps {
  personType: 'teacher' | 'student';
  personId: string;
  personNumber: string;
  personName: string;
  courses: MosqueCourse[];
  enrollments: CourseEnrollment[];
  volunteerRequests: VolunteerRequest[];
  onEnrollCourse: (
    course: MosqueCourse,
    personType: 'teacher' | 'student',
    personId: string,
    personNumber: string,
    personName: string
  ) => Promise<any>;
  onCancelCourse: (courseId: string, personId: string) => Promise<any>;
  onJoinVolunteer: (reqId: string, personKey: string, currentIds: string[]) => Promise<any>;
  onSubmitVolunteerRequest: (data: Omit<VolunteerRequest, 'id' | 'createdAt'>) => Promise<any>;
}

export const CoursesVolunteerPanel: React.FC<CoursesVolunteerPanelProps> = ({
  personType,
  personId,
  personNumber,
  personName,
  courses,
  enrollments,
  volunteerRequests,
  onEnrollCourse,
  onCancelCourse,
  onJoinVolunteer,
  onSubmitVolunteerRequest,
}) => {
  const [section, setSection] = useState<'courses' | 'volunteer'>('courses');
  const [busyId, setBusyId] = useState('');
  const [notice, setNotice] = useState('');

  // Personal request form
  const [reqTitle, setReqTitle] = useState('');
  const [reqDesc, setReqDesc] = useState('');
  const [sendingReq, setSendingReq] = useState(false);

  const visibleCourses = courses.filter(
    (c) =>
      c.status === 'open' &&
      (c.targetAudience === 'all' ||
        (personType === 'student' && c.targetAudience === 'students') ||
        (personType === 'teacher' && c.targetAudience === 'teachers'))
  );

  const mosqueNeeds = volunteerRequests.filter(
    (v) =>
      v.requestType === 'mosque_need' &&
      (v.targetAudience === 'all' ||
        (personType === 'student' && v.targetAudience === 'students') ||
        (personType === 'teacher' && v.targetAudience === 'teachers'))
  );

  const myRequests = volunteerRequests.filter(
    (v) => v.requestType === 'personal_request' && v.requesterId === personId
  );

  const personKey = `${personType}:${personId}`;

  const handleEnroll = async (course: MosqueCourse) => {
    try {
      setBusyId(course.id);
      await onEnrollCourse(course, personType, personId, personNumber, personName);
      setNotice(`تم تسجيلك بنجاح في «${course.title}»`);
      setTimeout(() => setNotice(''), 3000);
    } finally {
      setBusyId('');
    }
  };

  const handleCancel = async (course: MosqueCourse) => {
    try {
      setBusyId(course.id);
      await onCancelCourse(course.id, personId);
      setNotice(`تم إلغاء التسجيل من «${course.title}»`);
      setTimeout(() => setNotice(''), 3000);
    } finally {
      setBusyId('');
    }
  };

  const handleVolunteerJoin = async (req: VolunteerRequest) => {
    try {
      setBusyId(req.id);
      await onJoinVolunteer(req.id, personKey, req.volunteerIds || []);
      setNotice(`بارك الله فيك، تم تسجيل تطوعك في «${req.title}»`);
      setTimeout(() => setNotice(''), 3000);
    } finally {
      setBusyId('');
    }
  };

  const handleSendPersonalRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqTitle.trim()) return;
    try {
      setSendingReq(true);
      await onSubmitVolunteerRequest({
        title: reqTitle.trim(),
        description: reqDesc.trim() || 'مبادرة أو طلب تطوعي مقدم لإدارة الجامع',
        requestType: 'personal_request',
        targetAudience: 'all',
        pointsReward: 10,
        requesterId: personId,
        requesterName: `${personName} (${personNumber})`,
        requesterType: personType,
        status: 'pending',
      });
      setReqTitle('');
      setReqDesc('');
      setNotice('تم إرسال طلبك التطوعي لإدارة الجامع بنجاح');
      setTimeout(() => setNotice(''), 3500);
    } finally {
      setSendingReq(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-bold text-sm sm:text-base font-quran text-slate-900">
            الدورات العلمية والمشاركات التطوعية
          </h3>
          <p className="text-[11px] text-slate-500">
            التسجيل المباشر في الدورات المتاحة أو المساهمة في اللجان والطلبات التطوعية بالجامع
          </p>
        </div>

        <div className="inline-flex bg-slate-100 p-1 rounded-xl text-xs font-bold self-start sm:self-center">
          <button
            type="button"
            onClick={() => setSection('courses')}
            className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              section === 'courses'
                ? 'bg-emerald-800 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>الدورات ({visibleCourses.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSection('volunteer')}
            className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              section === 'volunteer'
                ? 'bg-emerald-800 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <HeartHandshake className="w-3.5 h-3.5" />
            <span>الطلبات التطوعية ({mosqueNeeds.length})</span>
          </button>
        </div>
      </div>

      {notice && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {section === 'courses' ? (
        visibleCourses.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500">
            لا توجد دورات مفتوحة للتسجيل حالياً.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {visibleCourses.map((c) => {
              const enrolledList = enrollments.filter((e) => e.courseId === c.id);
              const isEnrolled = enrolledList.some((e) => e.personId === personId);
              const isFull = c.maxSeats > 0 && enrolledList.length >= c.maxSeats;

              return (
                <div
                  key={c.id}
                  className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col justify-between gap-4 shadow-xs"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-bold text-sm text-slate-900 font-quran">{c.title}</h4>
                      <span className="text-[11px] font-mono text-emerald-800 font-bold bg-emerald-50 px-2 py-0.5 rounded-lg whitespace-nowrap shrink-0 tabular-nums">
                        {enrolledList.length} / {c.maxSeats}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">
                      المشرفة / المحاضرة: <strong>{c.instructorName}</strong>
                    </p>
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-amber-600" />
                        كل {c.dayOfWeek} · تبدأ {c.startDate}
                      </span>
                      <span className="flex items-center gap-1 font-mono">
                        <Clock className="w-3.5 h-3.5 text-amber-600" />
                        {c.time}
                      </span>
                    </div>
                    {c.conditions && (
                      <p className="text-[11px] text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                        الشروط: {c.conditions}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    {isEnrolled ? (
                      <>
                        <span className="text-xs font-bold text-emerald-800 flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>مسجل في الدورة</span>
                        </span>
                        {c.allowCancel && (
                          <button
                            type="button"
                            disabled={busyId === c.id}
                            onClick={() => handleCancel(c)}
                            className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-xl flex items-center gap-1"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>إلغاء التسجيل</span>
                          </button>
                        )}
                      </>
                    ) : (
                      <>
                        <span className="text-[11px] text-slate-500">
                          {isFull ? 'اكتمل العدد' : 'التسجيل متاح'}
                        </span>
                        <button
                          type="button"
                          disabled={isFull || busyId === c.id}
                          onClick={() => handleEnroll(c)}
                          className="px-4 py-2 bg-emerald-800 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-xs rounded-xl transition-colors"
                        >
                          {busyId === c.id ? 'جاري التسجيل...' : 'تسجيل في الدورة'}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 min-w-0">
          {/* Open Mosque Volunteer Tasks */}
          <div className="space-y-3 min-w-0">
            <h4 className="font-bold text-xs sm:text-sm text-slate-800">
              فرص التطوع والاحتياجات الحالية بالجامع
            </h4>
            {mosqueNeeds.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center text-xs text-slate-500">
                لا توجد مهام تطوعية منشورة حالياً.
              </div>
            ) : (
              mosqueNeeds.map((req) => {
                const joined = (req.volunteerIds || []).includes(personKey);
                return (
                  <div
                    key={req.id}
                    className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h5 className="font-bold text-xs sm:text-sm text-slate-900">{req.title}</h5>
                      <span className="px-2 py-0.5 bg-amber-100 text-amber-900 rounded-lg text-[11px] font-bold font-mono whitespace-nowrap shrink-0">
                        +{req.pointsReward} نقطة
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">{req.description}</p>
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-slate-500 flex items-center gap-1 font-mono">
                        <Users className="w-3.5 h-3.5 text-emerald-700" />
                        المشاركات: {req.volunteersCount || 0}
                      </span>
                      <button
                        type="button"
                        disabled={joined || busyId === req.id}
                        onClick={() => handleVolunteerJoin(req)}
                        className={`px-3.5 py-1.5 rounded-xl font-bold text-xs transition-colors ${
                          joined
                            ? 'bg-emerald-100 text-emerald-900'
                            : 'bg-emerald-800 hover:bg-emerald-700 text-white'
                        }`}
                      >
                        {joined ? 'تم تسجيل مشاركتك ✓' : 'تطوع ومشاركة'}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Submit Personal Request / Initiative */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-4 min-w-0">
            <h4 className="font-bold text-xs sm:text-sm text-slate-800">
              تقديم مبادرة أو طلب تطوعي للإدارة
            </h4>
            <form onSubmit={handleSendPersonalRequest} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 font-bold mb-1">عنوان الطلب أو المبادرة *</label>
                <input
                  type="text"
                  required
                  value={reqTitle}
                  onChange={(e) => setReqTitle(e.target.value)}
                  placeholder="مثال: المساهمة في تنظيم مكتبة الجامع أو تحفيظ البراعم..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-slate-700 font-bold mb-1">التفاصيل والوقت المقترح</label>
                <textarea
                  rows={3}
                  value={reqDesc}
                  onChange={(e) => setReqDesc(e.target.value)}
                  placeholder="اذكري تفاصيل المبادرة أو الأوقات المناسبة..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <button
                type="submit"
                disabled={sendingReq}
                className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-emerald-950 font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{sendingReq ? 'جاري الإرسال...' : 'إرسال الطلب للإدارة'}</span>
              </button>
            </form>

            {myRequests.length > 0 && (
              <div className="pt-3 border-t border-slate-100 space-y-2">
                <span className="text-[11px] font-bold text-slate-500 block">طلباتي المرسلة:</span>
                {myRequests.map((mr) => (
                  <div
                    key={mr.id}
                    className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-xs"
                  >
                    <span className="font-semibold text-slate-800 truncate">{mr.title}</span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                        mr.status === 'approved' || mr.status === 'completed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {mr.status === 'approved'
                        ? 'مقبول'
                        : mr.status === 'completed'
                        ? 'مكتمل'
                        : 'قيد المراجعة'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
