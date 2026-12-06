import React, { useState } from 'react';
import {
  Circle,
  Student,
  Teacher,
  AttendanceRecord,
  TeacherAttendanceRecord,
  AttendanceStatus,
} from '../../types';
import {
  CalendarCheck,
  Check,
  Save,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';

interface AttendanceViewProps {
  circles: Circle[];
  students: Student[];
  teachers?: Teacher[];
  attendanceRecords: AttendanceRecord[];
  teacherAttendanceRecords?: TeacherAttendanceRecord[];
  onSaveAttendanceEntry: (data: Omit<AttendanceRecord, 'id' | 'createdAt'>) => Promise<void>;
  onSaveTeacherAttendance?: (data: Omit<TeacherAttendanceRecord, 'id' | 'createdAt'>) => Promise<any>;
}

export const AttendanceView: React.FC<AttendanceViewProps> = ({
  circles,
  students,
  teachers = [],
  attendanceRecords,
  teacherAttendanceRecords = [],
  onSaveAttendanceEntry,
  onSaveTeacherAttendance,
}) => {
  const [mode, setMode] = useState<'students' | 'teachers'>('students');
  const [selectedCircleId, setSelectedCircleId] = useState(circles[0]?.id || 'all');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const circleStudents = students.filter((s) => {
    if (s.status === 'archived') return false;
    if (selectedCircleId === 'all') return true;
    return s.circleId === selectedCircleId;
  });

  // Students state
  const [attendanceState, setAttendanceState] = useState<
    Record<
      string,
      {
        status: AttendanceStatus;
        earlyCheckInTime: string;
        stayedUntilEnd: boolean;
        checkOutTime: string;
        excuseReason?: string;
      }
    >
  >({});

  // Teachers state
  const [teacherAttState, setTeacherAttState] = useState<
    Record<
      string,
      {
        status: AttendanceStatus;
        earlyCheckInTime: string;
        stayedUntilEnd: boolean;
        checkOutTime: string;
        notes?: string;
      }
    >
  >({});

  React.useEffect(() => {
    const existingForDate: Record<string, any> = {};
    attendanceRecords.forEach((rec) => {
      if (rec.date === selectedDate) {
        existingForDate[rec.studentId] = {
          status: rec.status,
          earlyCheckInTime: rec.earlyCheckInTime || '07:40',
          stayedUntilEnd: rec.stayedUntilEnd ?? true,
          checkOutTime: rec.checkOutTime || '11:30',
          excuseReason: rec.excuseReason,
        };
      }
    });
    setAttendanceState(existingForDate);

    const existingTeachers: Record<string, any> = {};
    teacherAttendanceRecords.forEach((rec) => {
      if (rec.date === selectedDate) {
        existingTeachers[rec.teacherId] = {
          status: rec.status,
          earlyCheckInTime: rec.earlyCheckInTime || '07:30',
          stayedUntilEnd: rec.stayedUntilEnd ?? true,
          checkOutTime: rec.checkOutTime || '11:30',
          notes: rec.notes || '',
        };
      }
    });
    setTeacherAttState(existingTeachers);
  }, [selectedDate, attendanceRecords, teacherAttendanceRecords]);

  const updateStudentField = (studentId: string, patch: any) => {
    setAttendanceState((prev) => {
      const curr = prev[studentId] || {
        status: 'early_present' as AttendanceStatus,
        earlyCheckInTime: '07:40',
        stayedUntilEnd: true,
        checkOutTime: '11:30',
      };
      return { ...prev, [studentId]: { ...curr, ...patch } };
    });
  };

  const updateTeacherField = (teacherId: string, patch: any) => {
    setTeacherAttState((prev) => {
      const curr = prev[teacherId] || {
        status: 'early_present' as AttendanceStatus,
        earlyCheckInTime: '07:30',
        stayedUntilEnd: true,
        checkOutTime: '11:30',
        notes: '',
      };
      return { ...prev, [teacherId]: { ...curr, ...patch } };
    });
  };

  const handleMarkAllPresent = () => {
    if (mode === 'students') {
      const updated = { ...attendanceState };
      circleStudents.forEach((st) => {
        updated[st.id] = {
          status: 'early_present',
          earlyCheckInTime: '07:40',
          stayedUntilEnd: true,
          checkOutTime: '11:30',
        };
      });
      setAttendanceState(updated);
    } else {
      const updated = { ...teacherAttState };
      teachers.forEach((t) => {
        updated[t.id] = {
          status: 'early_present',
          earlyCheckInTime: '07:30',
          stayedUntilEnd: true,
          checkOutTime: '11:30',
        };
      });
      setTeacherAttState(updated);
    }
  };

  const handleSaveAttendance = async () => {
    try {
      setSubmitting(true);
      setSuccessMessage('');

      if (mode === 'students') {
        for (const st of circleStudents) {
          const entry = attendanceState[st.id] || {
            status: 'early_present' as AttendanceStatus,
            earlyCheckInTime: '07:40',
            stayedUntilEnd: true,
            checkOutTime: '11:30',
          };
          await onSaveAttendanceEntry({
            studentId: st.id,
            studentNumber: st.studentNumber,
            thursdayExamNumber: st.thursdayExamNumber || '',
            studentName: st.fullName,
            circleId: st.circleId || '',
            circleName: st.circleName || '',
            date: selectedDate,
            status: entry.status,
            earlyCheckInTime: entry.earlyCheckInTime,
            stayedUntilEnd: entry.stayedUntilEnd,
            checkOutTime: entry.stayedUntilEnd ? entry.checkOutTime : '',
            excuseReason: entry.excuseReason,
            markedBy: 'إدارة الجامع',
          });
        }
        setSuccessMessage('تم حفظ دوام الطالبات (باكراً ولآخر الدوام) بنجاح!');
      } else if (onSaveTeacherAttendance) {
        for (const t of teachers) {
          const entry = teacherAttState[t.id] || {
            status: 'early_present' as AttendanceStatus,
            earlyCheckInTime: '07:30',
            stayedUntilEnd: true,
            checkOutTime: '11:30',
            notes: '',
          };
          await onSaveTeacherAttendance({
            teacherId: t.id,
            teacherNumber: t.teacherNumber,
            teacherName: t.fullName,
            circleId: t.circleId || '',
            circleName: t.circleName || '',
            date: selectedDate,
            status: entry.status,
            earlyCheckInTime: entry.earlyCheckInTime,
            stayedUntilEnd: entry.stayedUntilEnd,
            checkOutTime: entry.stayedUntilEnd ? entry.checkOutTime : '',
            notes: entry.notes || '',
          });
        }
        setSuccessMessage('تم حفظ دوام الآنسات (باكراً ولآخر الدوام) بنجاح!');
      }

      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err: any) {
      alert(err.message || 'حدث خطأ أثناء حفظ الدوام');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl shadow-xs border border-slate-200">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-800 font-quran flex items-center gap-2">
            <CalendarCheck className="w-5 h-5 text-emerald-800" />
            <span>سجل الدوام والحضور (باكراً - لآخر الدوام)</span>
          </h2>
          <p className="text-xs text-slate-500">
            متابعة الحضور الباكر والبقاء لآخر الدوام للآنسات والطالبات
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleMarkAllPresent}
            className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold rounded-lg border border-emerald-200 transition-colors flex items-center gap-1 whitespace-nowrap"
          >
            <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>تحضير الكل باكراً لآخر الدوام</span>
          </button>

          <button
            onClick={handleSaveAttendance}
            disabled={submitting}
            className="px-4 py-1.5 bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-sm transition-colors flex items-center gap-1.5 whitespace-nowrap"
          >
            <Save className="w-4 h-4 text-amber-300 shrink-0" />
            <span>{submitting ? 'جارٍ الحفظ...' : 'حفظ دوام اليوم'}</span>
          </button>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-2 sm:inline-flex items-center gap-2 bg-white p-1.5 rounded-xl border border-slate-200 text-xs w-full sm:w-fit">
        <button
          onClick={() => setMode('students')}
          className={`px-3 sm:px-4 py-2 rounded-lg font-bold flex items-center justify-center gap-1.5 whitespace-nowrap ${
            mode === 'students' ? 'bg-emerald-800 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Users className="w-4 h-4 shrink-0" />
          <span>دوام الطالبات ({circleStudents.length})</span>
        </button>
        <button
          onClick={() => setMode('teachers')}
          className={`px-3 sm:px-4 py-2 rounded-lg font-bold flex items-center justify-center gap-1.5 whitespace-nowrap ${
            mode === 'teachers' ? 'bg-emerald-800 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <UserCheck className="w-4 h-4 shrink-0" />
          <span>دوام الآنسات ({teachers.length})</span>
        </button>
      </div>

      {successMessage && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl text-xs font-semibold flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-600" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Selectors */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white p-3.5 rounded-xl shadow-xs border border-slate-200 text-xs">
        {mode === 'students' && (
          <div>
            <label className="block text-slate-700 font-bold mb-1">الحلقة:</label>
            <select
              value={selectedCircleId}
              onChange={(e) => setSelectedCircleId(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg font-medium"
            >
              <option value="all">جميع الحلقات ({students.filter((s) => s.status !== 'archived').length})</option>
              {circles.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} — {c.teacherName}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className="block text-slate-700 font-bold mb-1">تاريخ الدوام:</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono font-bold"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-xs border border-slate-200 overflow-hidden">
        {mode === 'students' ? (
          circleStudents.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs">
              لا توجد طالبات مسجلات في هذه الحلقة حالياً.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="p-3.5">الرقم التعريفي</th>
                    <th className="p-3.5">اسم الطالبة</th>
                    <th className="p-3.5">الحالة</th>
                    <th className="p-3.5">حضور باكراً</th>
                    <th className="p-3.5 text-center">لآخر الدوام</th>
                    <th className="p-3.5">وقت الانصراف</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {circleStudents.map((st) => {
                    const entry = attendanceState[st.id] || {
                      status: 'early_present' as AttendanceStatus,
                      earlyCheckInTime: '07:40',
                      stayedUntilEnd: true,
                      checkOutTime: '11:30',
                    };
                    return (
                      <tr key={st.id} className="hover:bg-slate-50">
                        <td className="p-3.5 font-mono font-bold text-emerald-900 whitespace-nowrap">
                          {st.studentNumber}
                        </td>
                        <td className="p-3.5 font-bold text-slate-800 whitespace-nowrap">
                          {st.fullName}
                        </td>
                        <td className="p-3.5">
                          <select
                            value={entry.status}
                            onChange={(e) =>
                              updateStudentField(st.id, {
                                status: e.target.value,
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
                        <td className="p-3.5">
                          <input
                            type="time"
                            value={entry.earlyCheckInTime}
                            onChange={(e) =>
                              updateStudentField(st.id, { earlyCheckInTime: e.target.value })
                            }
                            disabled={entry.status === 'absent'}
                            className="px-2 py-1 border border-slate-300 rounded-lg font-mono"
                          />
                        </td>
                        <td className="p-3.5 text-center">
                          <input
                            type="checkbox"
                            checked={entry.stayedUntilEnd}
                            disabled={entry.status === 'absent'}
                            onChange={(e) =>
                              updateStudentField(st.id, { stayedUntilEnd: e.target.checked })
                            }
                            className="w-4 h-4 accent-emerald-700"
                          />
                        </td>
                        <td className="p-3.5">
                          <input
                            type="time"
                            value={entry.checkOutTime}
                            onChange={(e) =>
                              updateStudentField(st.id, { checkOutTime: e.target.value })
                            }
                            disabled={!entry.stayedUntilEnd || entry.status === 'absent'}
                            className="px-2 py-1 border border-slate-300 rounded-lg font-mono"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )
        ) : teachers.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-xs">
            لا توجد آنسات مسجلات حالياً.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                <tr>
                  <th className="p-3.5">الرقم التعريفي للآنسة</th>
                  <th className="p-3.5">اسم الآنسة</th>
                  <th className="p-3.5">الحالة</th>
                  <th className="p-3.5">حضور باكراً</th>
                  <th className="p-3.5 text-center">لآخر الدوام</th>
                  <th className="p-3.5">وقت الانصراف</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {teachers.map((t) => {
                  const entry = teacherAttState[t.id] || {
                    status: 'early_present' as AttendanceStatus,
                    earlyCheckInTime: '07:30',
                    stayedUntilEnd: true,
                    checkOutTime: '11:30',
                  };
                  return (
                    <tr key={t.id} className="hover:bg-slate-50">
                      <td className="p-3.5 font-mono font-bold text-emerald-900 whitespace-nowrap">
                        {t.teacherNumber}
                      </td>
                      <td className="p-3.5 font-bold text-slate-800 whitespace-nowrap">
                        {t.fullName}
                      </td>
                      <td className="p-3.5">
                        <select
                          value={entry.status}
                          onChange={(e) =>
                            updateTeacherField(t.id, {
                              status: e.target.value,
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
                      <td className="p-3.5">
                        <input
                          type="time"
                          value={entry.earlyCheckInTime}
                          onChange={(e) =>
                            updateTeacherField(t.id, { earlyCheckInTime: e.target.value })
                          }
                          disabled={entry.status === 'absent'}
                          className="px-2 py-1 border border-slate-300 rounded-lg font-mono"
                        />
                      </td>
                      <td className="p-3.5 text-center">
                        <input
                          type="checkbox"
                          checked={entry.stayedUntilEnd}
                          disabled={entry.status === 'absent'}
                          onChange={(e) =>
                            updateTeacherField(t.id, { stayedUntilEnd: e.target.checked })
                          }
                          className="w-4 h-4 accent-emerald-700"
                        />
                      </td>
                      <td className="p-3.5">
                        <input
                          type="time"
                          value={entry.checkOutTime}
                          onChange={(e) =>
                            updateTeacherField(t.id, { checkOutTime: e.target.value })
                          }
                          disabled={!entry.stayedUntilEnd || entry.status === 'absent'}
                          className="px-2 py-1 border border-slate-300 rounded-lg font-mono"
                        />
                      </td>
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
