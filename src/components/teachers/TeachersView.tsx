import React, { useState } from 'react';
import { Teacher, Circle } from '../../types';
import {
  UserCheck,
  Plus,
  Edit2,
  ExternalLink,
  Search,
  X,
  Save,
  Copy,
  Check,
} from 'lucide-react';

interface TeachersViewProps {
  teachers: Teacher[];
  circles: Circle[];
  onAddTeacher: (data: Omit<Teacher, 'id' | 'teacherNumber' | 'createdAt'>) => Promise<any>;
  onUpdateTeacher: (id: string, updates: Partial<Teacher>) => Promise<void>;
  onOpenTeacherPage: (teacherNumber: string) => void;
}

export const TeachersView: React.FC<TeachersViewProps> = ({
  teachers,
  circles,
  onAddTeacher,
  onUpdateTeacher,
  onOpenTeacherPage,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    circleId: '',
    specialty: 'تحفيظ القرآن وختمة الضبط',
    status: 'active' as 'active' | 'inactive',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const filteredTeachers = teachers.filter((t) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      t.fullName.toLowerCase().includes(q) ||
      t.teacherNumber.toLowerCase().includes(q) ||
      (t.circleName && t.circleName.toLowerCase().includes(q))
    );
  });

  const openAdd = () => {
    setEditingTeacher(null);
    setFormData({
      fullName: '',
      phone: '',
      circleId: circles[0]?.id || '',
      specialty: 'تحفيظ القرآن وختمة الضبط',
      status: 'active',
      notes: '',
    });
    setModalOpen(true);
  };

  const openEdit = (t: Teacher) => {
    setEditingTeacher(t);
    setFormData({
      fullName: t.fullName,
      phone: t.phone || '',
      circleId: t.circleId || '',
      specialty: t.specialty || 'تحفيظ القرآن وختمة الضبط',
      status: t.status,
      notes: t.notes || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName.trim()) return;
    const circle = circles.find((c) => c.id === formData.circleId);
    try {
      setSubmitting(true);
      if (editingTeacher) {
        await onUpdateTeacher(editingTeacher.id, {
          ...formData,
          circleName: circle?.name || editingTeacher.circleName || '',
        });
      } else {
        await onAddTeacher({
          ...formData,
          circleName: circle?.name || '',
        });
      }
      setModalOpen(false);
    } catch (err: any) {
      alert(err.message || 'حدث خطأ أثناء حفظ بيانات الآنسة');
    } finally {
      setSubmitting(false);
    }
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(code);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl shadow-xs border border-slate-200">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-800 font-quran flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-emerald-800" />
            <span>إدارة الآنسات والأرقام التعريفية الخاصة بهن</span>
          </h2>
          <p className="text-xs text-slate-500">
            لكل آنسة رقم تعريفي فريد (TCH-2026-XXXX) وصفحة مستقلة لدوامها الباكر وطالباتها وتسميع القرآن والحديث والدرس بعد الحلقة
          </p>
        </div>

        <button
          onClick={openAdd}
          className="px-4 py-2 bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-sm transition-colors flex items-center gap-1.5 self-start sm:self-center"
        >
          <Plus className="w-4 h-4 text-amber-300" />
          <span>إضافة آنسة وتوليد رقم تعريفي</span>
        </button>
      </div>

      {/* Search */}
      <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 absolute right-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="بحث باسم الآنسة أو الرقم التعريفي (TCH-...)..."
            className="w-full pr-9 pl-3 py-2 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {filteredTeachers.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-xs">
            لا توجد آنسات مسجلات حالياً.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                <tr>
                  <th className="p-3.5">الرقم التعريفي</th>
                  <th className="p-3.5">اسم الآنسة</th>
                  <th className="p-3.5">الحلقة المسندة</th>
                  <th className="p-3.5">التخصص</th>
                  <th className="p-3.5">الهاتف</th>
                  <th className="p-3.5 text-center">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTeachers.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50">
                    <td className="p-3.5 font-mono font-bold text-emerald-900 whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5 bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200">
                        <span>{t.teacherNumber}</span>
                        <button
                          onClick={() => copyCode(t.teacherNumber)}
                          className="text-emerald-700 hover:text-emerald-950"
                          title="نسخ الرقم التعريفي"
                        >
                          {copiedId === t.teacherNumber ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        </button>
                      </div>
                    </td>
                    <td className="p-3.5 font-bold text-slate-800 whitespace-nowrap">{t.fullName}</td>
                    <td className="p-3.5 text-emerald-900 font-medium">{t.circleName || 'عامة'}</td>
                    <td className="p-3.5 text-slate-600">{t.specialty || 'تحفيظ القرآن'}</td>
                    <td className="p-3.5 font-mono text-slate-600">{t.phone || '—'}</td>
                    <td className="p-3.5 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => onOpenTeacherPage(t.teacherNumber)}
                          className="px-3 py-1 bg-emerald-800 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs inline-flex items-center gap-1"
                        >
                          <ExternalLink className="w-3.5 h-3.5 text-amber-300" />
                          <span>فتح صفحتها</span>
                        </button>
                        <button
                          onClick={() => openEdit(t)}
                          className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg"
                          title="تعديل"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 bg-gradient-to-r from-emerald-900 to-teal-900 text-white flex items-center justify-between">
              <h3 className="font-bold text-sm font-quran">
                {editingTeacher ? `تعديل بيانات ${editingTeacher.fullName}` : 'إضافة آنسة جديدة برقم تعريفي'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-emerald-200 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-700 font-bold mb-1">اسم الآنسة</label>
                <input
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="مثال: الآنسة سارة أحمد الحلبي"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">الحلقة المسندة</label>
                <select
                  value={formData.circleId}
                  onChange={(e) => setFormData({ ...formData, circleId: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                >
                  <option value="">بدون حلقة محددة</option>
                  {circles.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">التخصص / الحصاد</label>
                <input
                  type="text"
                  value={formData.specialty}
                  onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
                  placeholder="مثال: تحفيظ القرآن وختمة الضبط"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">رقم الهاتف</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="05XXXXXXXX"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">ملاحظات</label>
                <textarea
                  rows={2}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-emerald-800 hover:bg-emerald-700 text-white font-bold rounded-lg flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4 text-amber-300" />
                  <span>{submitting ? 'جارٍ الحفظ...' : 'حفظ'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
