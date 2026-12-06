import React, { useState, useMemo } from 'react';
import {
  RedeemOpportunity,
  RedeemRequest,
  IbadatField,
  DailyIbadatLog,
  Teacher,
  Student,
} from '../../types';
import {
  Gift,
  Coins,
  Plus,
  CheckCircle2,
  ArrowLeftRight,
  Power,
} from 'lucide-react';

interface AdminRedeemConvertViewProps {
  opportunities: RedeemOpportunity[];
  redeemRequests: RedeemRequest[];
  fields: IbadatField[];
  dailyLogs: DailyIbadatLog[];
  teachers: Teacher[];
  students: Student[];
  onCreateOpportunity: (
    data: Omit<RedeemOpportunity, 'id' | 'createdAt' | 'redeemedCount'>
  ) => Promise<any>;
  onToggleOpportunity: (oppId: string, isActive: boolean) => Promise<any>;
  onAwardTeacherPoints: (
    teacherId: string,
    teacherName: string,
    points: number,
    reason: string,
    eventKey: string
  ) => Promise<any>;
  onAwardStudentPoints: (
    studentId: string,
    studentName: string,
    type: 'add' | 'deduct',
    points: number,
    reason: string,
    eventKey: string
  ) => Promise<any>;
}

export const AdminRedeemConvertView: React.FC<AdminRedeemConvertViewProps> = ({
  opportunities,
  redeemRequests,
  fields,
  dailyLogs,
  teachers,
  students,
  onCreateOpportunity,
  onToggleOpportunity,
  onAwardTeacherPoints,
  onAwardStudentPoints,
}) => {
  const [subTab, setSubTab] = useState<'redeem' | 'convert'>('redeem');
  const [notice, setNotice] = useState('');

  // Opportunity form
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [eventDate, setEventDate] = useState(new Date().toISOString().split('T')[0]);
  const [eventTime, setEventTime] = useState('16:00');
  const [pointsCost, setPointsCost] = useState(40);
  const [targetAudience, setTargetAudience] = useState<'all' | 'students' | 'teachers'>('all');
  const [savingOpp, setSavingOpp] = useState(false);

  // Batch conversion state
  const todayStr = new Date().toISOString().split('T')[0];
  const weekAgoStr = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    return d.toISOString().split('T')[0];
  }, []);
  const [convAudience, setConvAudience] = useState<'teacher' | 'student'>('teacher');
  const [fromDate, setFromDate] = useState(weekAgoStr);
  const [toDate, setToDate] = useState(todayStr);
  const [converting, setConverting] = useState(false);

  const handleAddOpp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      setSavingOpp(true);
      await onCreateOpportunity({
        title: title.trim(),
        description: description.trim(),
        eventDate,
        eventTime,
        pointsCost: Number(pointsCost) || 10,
        targetAudience,
        isActive: true,
      });
      setTitle('');
      setDescription('');
      setNotice('تم نشر فرصة صرف الرصيد بنجاح');
      setTimeout(() => setNotice(''), 3000);
    } finally {
      setSavingOpp(false);
    }
  };

  // Compute earned points per person from daily_ibadat_logs in [fromDate, toDate]
  const conversionPreview = useMemo(() => {
    const fieldWeights = new Map<string, number>();
    fields.forEach((f) => fieldWeights.set(f.id, Number(f.pointsWeight || 1)));

    const people =
      convAudience === 'teacher'
        ? teachers.map((t) => ({ id: t.id, name: t.fullName, number: t.teacherNumber }))
        : students
            .filter((s) => s.status !== 'archived')
            .map((s) => ({ id: s.id, name: s.fullName, number: s.studentNumber }));

    return people
      .map((person) => {
        const logs = dailyLogs.filter(
          (l) =>
            l.personType === convAudience &&
            l.personId === person.id &&
            l.date >= fromDate &&
            l.date <= toDate
        );
        let earned = 0;
        logs.forEach((log) => {
          Object.entries(log.values || {}).forEach(([fieldId, val]) => {
            const weight = fieldWeights.get(fieldId) || 1;
            if (val === true) earned += weight;
            else if (typeof val === 'number' && val > 0) earned += Math.round(val * weight);
            else if (typeof val === 'string' && val.trim()) earned += weight;
          });
        });
        return { ...person, daysLogged: logs.length, earned };
      })
      .filter((p) => p.earned > 0);
  }, [convAudience, teachers, students, dailyLogs, fields, fromDate, toDate]);

  const handleExecuteConversion = async () => {
    if (conversionPreview.length === 0) return;
    try {
      setConverting(true);
      let convertedCount = 0;
      for (const row of conversionPreview) {
        const eventKey = `ibadat-conv-${convAudience}-${row.id}-${fromDate}-${toDate}`;
        const reason = `تحويل إنجاز (${fromDate} إلى ${toDate}) إلى رصيد نقاط`;
        if (convAudience === 'teacher') {
          const res = await onAwardTeacherPoints(row.id, row.name, row.earned, reason, eventKey);
          if (res) convertedCount++;
        } else {
          try {
            await onAwardStudentPoints(row.id, row.name, 'add', row.earned, reason, eventKey);
            convertedCount++;
          } catch {
            // Skip duplicates
          }
        }
      }
      setNotice(`تم اعتماد تحويل النقاط إلى أرصدة ${convertedCount} مستفيداً بنجاح`);
      setTimeout(() => setNotice(''), 4000);
    } finally {
      setConverting(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold font-quran text-slate-900 flex items-center gap-2">
            <Gift className="w-5 h-5 text-amber-600" />
            <span>إدارة صرف الرصيد وتحويل نقاط الإنجاز</span>
          </h2>
          <p className="text-xs text-slate-500">
            نشر فعاليات وهدايا صرف النقاط، وتحويل إنجازات «معسكر همة وإنجازي» إلى رصيد فعلي
          </p>
        </div>

        <div className="inline-flex bg-slate-100 p-1 rounded-xl text-xs font-bold self-start sm:self-center">
          <button
            type="button"
            onClick={() => setSubTab('redeem')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 whitespace-nowrap ${
              subTab === 'redeem' ? 'bg-emerald-800 text-white' : 'text-slate-600'
            }`}
          >
            <Coins className="w-3.5 h-3.5" />
            <span>فرص الصرف ({opportunities.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('convert')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 whitespace-nowrap ${
              subTab === 'convert' ? 'bg-emerald-800 text-white' : 'text-slate-600'
            }`}
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span>تحويل الإنجاز إلى رصيد</span>
          </button>
        </div>
      </div>

      {notice && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {subTab === 'redeem' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 min-w-0">
          <form
            onSubmit={handleAddOpp}
            className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 text-xs h-fit"
          >
            <h3 className="font-bold text-sm text-slate-900 font-quran border-b border-slate-100 pb-2 flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-amber-600" />
              <span>فرصة صرف جديدة</span>
            </h3>
            <div>
              <label className="block font-bold text-slate-700 mb-1">عنوان الفعالية / الهدية *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="مثال: رحلة تكريمية أو هدية مصحف فاخر"
                className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">التفاصيل</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block font-bold text-slate-700 mb-1">التاريخ</label>
                <input
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">الوقت</label>
                <input
                  type="time"
                  value={eventTime}
                  onChange={(e) => setEventTime(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block font-bold text-slate-700 mb-1">عدد النقاط المطلوبة</label>
                <input
                  type="number"
                  min={1}
                  value={pointsCost}
                  onChange={(e) => setPointsCost(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono font-bold text-center"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">المستهدفات</label>
                <select
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value as any)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50"
                >
                  <option value="all">الجميع</option>
                  <option value="students">الطالبات</option>
                  <option value="teachers">الآنسات</option>
                </select>
              </div>
            </div>
            <button
              type="submit"
              disabled={savingOpp}
              className="w-full py-2.5 bg-emerald-800 hover:bg-emerald-700 text-white font-bold rounded-xl"
            >
              {savingOpp ? 'جاري النشر...' : 'تأكيد ونشر الفرصة'}
            </button>
          </form>

          <div className="lg:col-span-2 space-y-4 min-w-0">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-3">
              <h3 className="font-bold text-sm text-slate-900 font-quran border-b border-slate-100 pb-2">
                فرص الصرف المنشورة
              </h3>
              <div className="space-y-2.5">
                {opportunities.map((opp) => (
                  <div
                    key={opp.id}
                    className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <h4 className="font-bold text-sm text-slate-900">{opp.title}</h4>
                      <span className="text-[11px] text-slate-500 font-mono block">
                        {opp.eventDate} · {opp.pointsCost} نقطة · مرات الاستفادة: {opp.redeemedCount}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleOpportunity(opp.id, !opp.isActive)}
                      className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1 self-start sm:self-center ${
                        opp.isActive
                          ? 'bg-emerald-100 text-emerald-900'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      <Power className="w-3.5 h-3.5" />
                      <span>{opp.isActive ? 'نشطة' : 'متوقفة'}</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-2.5">
              <h3 className="font-bold text-sm text-slate-900 font-quran border-b border-slate-100 pb-2">
                أحدث عمليات الصرف المنفذة ({redeemRequests.length})
              </h3>
              {redeemRequests.length === 0 ? (
                <p className="text-center py-6 text-slate-400 text-xs">لم يتم تنفيذ عمليات صرف بعد.</p>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto text-xs">
                  {redeemRequests.map((req) => (
                    <div
                      key={req.id}
                      className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between"
                    >
                      <div>
                        <span className="font-bold text-slate-800 block">{req.personName}</span>
                        <span className="text-[11px] text-slate-500">{req.opportunityTitle}</span>
                      </div>
                      <span className="font-mono font-bold text-amber-800 bg-amber-100 px-2.5 py-1 rounded-lg">
                        -{req.pointsCost} نقطة
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* BATCH CONVERT IBADAT POINTS */
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">الفئة المستهدفة</label>
              <select
                value={convAudience}
                onChange={(e) => setConvAudience(e.target.value as any)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 font-bold"
              >
                <option value="teacher">الآنسات (معسكر همة)</option>
                <option value="student">الطالبات (إنجازي)</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">من تاريخ</label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">إلى تاريخ</label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
              />
            </div>
            <div className="flex items-end">
              <button
                type="button"
                disabled={converting || conversionPreview.length === 0}
                onClick={handleExecuteConversion}
                className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 disabled:bg-slate-200 disabled:text-slate-400 text-emerald-950 font-bold rounded-xl transition-colors"
              >
                {converting ? 'جاري التحويل...' : `اعتماد التحويل (${conversionPreview.length})`}
              </button>
            </div>
          </div>

          {conversionPreview.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              لا توجد إنجازات يومية مسجلة في هذه الفترة لإجراء تحويل النقاط.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 font-bold text-slate-700">
                  <tr>
                    <th className="p-3">الاسم</th>
                    <th className="p-3">الرقم التعريفي</th>
                    <th className="p-3 text-center">الأيام المسجلة</th>
                    <th className="p-3 text-center">النقاط المستحقة للتحويل</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {conversionPreview.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50">
                      <td className="p-3 font-bold text-slate-900">{row.name}</td>
                      <td className="p-3 font-mono text-emerald-800">{row.number}</td>
                      <td className="p-3 text-center font-mono tabular-nums">{row.daysLogged}</td>
                      <td className="p-3 text-center font-mono font-bold text-amber-800 tabular-nums">
                        +{row.earned} نقطة
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
