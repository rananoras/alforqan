export type UserRole = 'admin' | 'staff' | 'teacher' | 'accountant' | 'parent' | 'student';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  phone?: string;
  assignedCircleId?: string;
  linkedStudentId?: string;
  createdAt: string;
  updatedAt?: string;
}

export type Gender = 'male' | 'female';
export type StudentStatus = 'active' | 'archived' | 'suspended';

export interface Student {
  id: string; // Firestore document ID
  studentNumber: string; // Fixed unique ID: SJ-2026-0001
  thursdayExamNumber?: string; // رقم خاص للطالبة ليوم الخميس والاختبارات: THU-2026-0001
  fullName: string;
  age?: number | string;
  gender: Gender;
  birthDate: string;
  academicGrade: string; // المرحلة الدراسية (ابتدائي، متوسط، ثانوي، جامعي)
  nationalId?: string;
  phone?: string;
  address?: string;
  circleId?: string;
  circleName?: string;
  program: string; // حفظ عام، مكثف، إتقان وتجويد، براعم القرآن، تأهيل مسابقات
  guardianName: string;
  guardianPhone: string;
  guardianRelation: string; // أب، أم، أخ، ولي أمر
  guardianEmail?: string;
  guardianJob?: string;
  status: StudentStatus;
  totalPoints: number;
  currentSurah?: string;
  completedJuz: number; // 0 - 30
  feeBalance: number;
  notes?: string;
  avatarUrl?: string;
  registeredAt: string;
  updatedAt?: string;
}

export interface Teacher {
  id: string;
  teacherNumber: string; // الرقم التعريفي للآنسة: TCH-2026-0001
  fullName: string; // اسم الآنسة
  phone?: string;
  circleId?: string;
  circleName?: string;
  specialty?: string; // تحفيظ القرآن، حديث ٤٠، رياض الصالحين، ختمة الضبط
  status: 'active' | 'inactive';
  pointsBalance?: number;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Circle {
  id: string;
  name: string; // اسم الحلقة
  teacherId?: string;
  teacherNumber?: string;
  teacherName: string;
  program: string;
  timing: string; // العصر، المغرب، العشاء، الفجر
  location: string;
  capacity: number;
  studentCount: number;
  days: string;
  status: 'active' | 'inactive';
  createdAt: string;
}

export type RegistrationStatus = 'pending' | 'approved' | 'rejected' | 'waitlist';

export interface Registration {
  id: string;
  studentFullName: string;
  studentAge?: number | string; // عمر الطالبة
  adminRegistrationCode?: string; // الرقم التعريفي المخصص من قبل الإدارة
  generatedStudentCode?: string; // الكود الخاص بالطالبة الذي يتم توليده عند قبول الإدارة
  generatedThursdayCode?: string; // رقم يوم الخميس المولد عند القبول
  birthDate?: string;
  academicGrade?: string;
  nationalId?: string;
  phone?: string;
  address?: string;
  program: string;
  preferredCircleId?: string;
  guardianName?: string;
  guardianPhone?: string;
  guardianRelation?: string;
  guardianEmail?: string;
  guardianJob?: string;
  status: RegistrationStatus;
  decisionNotes?: string;
  submittedAt: string;
  decidedAt?: string;
  decidedBy?: string;
  studentIdCreated?: string; // Set when approved
}

export type RecitationCategory = 'quran' | 'hadith';
export type RecitationType = 'new_memorization' | 'near_review' | 'far_review' | 'recitation';
export type PerformanceGrade = 'excellent' | 'very_good' | 'good' | 'acceptable' | 'needs_repeat';

export interface MemorizationRecord {
  id: string;
  studentId: string;
  studentName: string;
  studentNumber?: string;
  circleId?: string;
  date: string; // YYYY-MM-DD
  category?: RecitationCategory; // قرآن أو حديث (الافتراضي قرآن)
  type: RecitationType;
  surahName: string; // اسم السورة أو اسم الكتاب الحديثي للعرض الموحد
  surahNumber: number;
  fromAyah: number;
  toAyah: number;
  pagesCount: number;
  hadithBook?: string; // الأربعون النووية، رياض الصالحين، حصاد سعيد جابي
  hadithNumberOrTitle?: string; // رقم أو عنوان الحديث المسمّع
  masteryScore: number; // 1 to 5
  tajweedScore: number; // 1 to 5
  grade: PerformanceGrade;
  teacherId?: string;
  teacherNumber?: string;
  teacherName: string;
  teacherNotes?: string;
  nextAssignment?: string;
  pointsAwarded: number;
  createdAt: string;
}

export type AttendanceStatus = 'early_present' | 'present' | 'absent' | 'late' | 'excused';

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentNumber?: string;
  thursdayExamNumber?: string;
  studentName: string;
  circleId?: string;
  circleName?: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  earlyCheckInTime?: string; // وقت الحضور باكراً
  stayedUntilEnd?: boolean; // حضور لآخر الدوام
  checkOutTime?: string; // وقت الانصراف آخر الدوام
  lateMinutes?: number;
  excuseReason?: string;
  markedBy?: string;
  createdAt: string;
}

export interface TeacherAttendanceRecord {
  id: string;
  teacherId: string;
  teacherNumber: string;
  teacherName: string;
  circleId?: string;
  circleName?: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  earlyCheckInTime?: string; // حضور الآنسة باكراً
  stayedUntilEnd: boolean; // حضور لآخر الدوام
  checkOutTime?: string;
  notes?: string;
  createdAt: string;
}

export interface PostCircleLesson {
  id: string;
  teacherId: string;
  teacherNumber: string;
  teacherName: string;
  circleId?: string;
  circleName?: string;
  date: string; // YYYY-MM-DD
  lessonTitle: string; // عنوان الدرس بعد الحلقة
  category: string; // عقيدة / فقه / سيرة / أخلاق وتزكية / آداب
  summary: string; // محاور الدرس
  attendeesCount: number;
  studentFollowUpNotes?: string; // متابعة الطالبات في الدرس
  createdAt: string;
}

export type ThursdayHarvestType =
  | 'saeed_aljabi'
  | 'hadith_40'
  | 'riyad_salihin'
  | 'khatmat_dabt'
  | 'quran';

export interface ThursdayHarvestRecord {
  id: string;
  studentId: string;
  studentNumber: string;
  thursdayExamNumber: string;
  studentName: string;
  circleId?: string;
  circleName?: string;
  date: string; // YYYY-MM-DD
  harvestType: ThursdayHarvestType;
  harvestLabel: string;
  testedContent: string;
  score: number; // 0 - 100
  grade: PerformanceGrade;
  examinerId?: string;
  examinerNumber?: string;
  examinerName: string;
  notes?: string;
  createdAt: string;
}

export type PaymentType =
  | 'registration_fee'
  | 'monthly_tuition'
  | 'semester_tuition'
  | 'books_supplies'
  | 'activity_fee'
  | 'donation'
  | 'other';

export type PaymentMethod = 'cash' | 'bank_transfer' | 'card' | 'mada' | 'other';

export interface PaymentRecord {
  id: string;
  studentId: string;
  studentNumber: string;
  studentName: string;
  receiptNumber: string; // Fixed format REC-2026-0001
  type: PaymentType;
  totalAmount: number;
  discountAmount: number;
  discountReason?: string;
  paidAmount: number;
  remainingBalance: number;
  paymentMethod: PaymentMethod;
  notes?: string;
  collectedBy: string;
  createdAt: string;
}

export interface PointRule {
  id: string;
  name: string;
  type: 'add' | 'deduct';
  defaultPoints: number;
  description: string;
  category: 'memorization' | 'review' | 'attendance' | 'morals' | 'discipline' | 'competition';
}

export interface PointRecord {
  id: string;
  studentId: string;
  studentName: string;
  type: 'add' | 'deduct';
  points: number;
  ruleId?: string;
  reason: string;
  eventKey: string; // Unique string hash to prevent duplicate awarding: e.g., "mem-{recordId}" or "att-{studentId}-{date}"
  awardedBy: string;
  createdAt: string;
}

export type FileCategory =
  | 'certificate'
  | 'id_document'
  | 'medical'
  | 'pledge_agreement'
  | 'exam_sheet'
  | 'photo'
  | 'other';

export interface StudentFile {
  id: string;
  studentId: string;
  studentName: string;
  fileName: string;
  category: FileCategory;
  description?: string;
  fileSize: number; // in bytes
  mimeType: string;
  downloadUrl: string; // Firebase Storage URL or base64 data URL
  uploadedBy: string;
  uploaderName: string;
  isArchived: boolean;
  createdAt: string;
}

export interface SystemSetting {
  id: string;
  mosqueName: string;
  centerName: string;
  currency: string;
  phone: string;
  email: string;
  address: string;
  adminRegistrationCode?: string; // الرقم التعريفي المخصص من قبل الإدارة للتسجيل
  pointRules: string; // JSON string of PointRule[]
  feePlans: string; // JSON string of fee schedules
  academicYear: string;
  updatedAt?: string;
}

export interface AuditLog {
  id: string;
  action: string;
  category: 'auth' | 'student' | 'finance' | 'points' | 'circle' | 'file' | 'system';
  details: string;
  performedBy: string;
  userEmail?: string;
  targetId?: string;
  createdAt: string;
}

export interface QuranSurah {
  number: number;
  name: string;
  englishName: string;
  numberOfAyahs: number;
  revelationType: 'مكية' | 'مدنية';
}

// === AL-FURQAN INSPIRED FEATURES (معسكر همة / إنجازي / الدورات / الطلبات / فرص الصرف / الحصاد المخصص) ===

export type IbadatInputType =
  | 'checkbox'
  | 'evenCounter'
  | 'oddCounter'
  | 'increment'
  | 'pagesCounter'
  | 'textarea';

export interface IbadatField {
  id: string;
  groupName: string; // مثال: الصلوات والنوافل، القرآن والأذكار، المتابعة والعلم
  label: string;
  inputType: IbadatInputType;
  audience: 'teacher' | 'student' | 'both';
  pointsWeight: number;
  isActive: boolean;
  order: number;
  createdAt: string;
}

export interface DailyIbadatLog {
  id: string; // `${personType}_${personId}_${date}`
  personType: 'teacher' | 'student';
  personId: string;
  personNumber: string;
  personName: string;
  date: string; // YYYY-MM-DD
  values: Record<string, boolean | number | string>;
  updatedAt: string;
}

export interface MosqueCourse {
  id: string;
  title: string;
  instructorName: string;
  startDate: string;
  dayOfWeek: string;
  time: string;
  conditions?: string;
  targetAudience: 'all' | 'students' | 'teachers';
  allowCancel: boolean;
  maxSeats: number;
  status: 'open' | 'closed';
  createdAt: string;
}

export interface CourseEnrollment {
  id: string; // `${courseId}_${personId}`
  courseId: string;
  courseTitle: string;
  personType: 'teacher' | 'student';
  personId: string;
  personNumber: string;
  personName: string;
  enrolledAt: string;
}

export interface VolunteerRequest {
  id: string;
  title: string;
  description: string;
  requestType: 'mosque_need' | 'personal_request';
  targetAudience: 'all' | 'students' | 'teachers';
  eventDate?: string;
  pointsReward: number;
  requesterId?: string;
  requesterName?: string;
  requesterType?: 'teacher' | 'student' | 'admin';
  volunteersCount?: number;
  volunteerIds?: string[];
  status: 'open' | 'pending' | 'approved' | 'completed';
  adminNotes?: string;
  createdAt: string;
}

export interface RedeemOpportunity {
  id: string;
  title: string;
  description?: string;
  eventDate: string;
  eventTime?: string;
  pointsCost: number;
  targetAudience: 'all' | 'students' | 'teachers';
  isActive: boolean;
  redeemedCount: number;
  createdAt: string;
}

export interface RedeemRequest {
  id: string;
  opportunityId: string;
  opportunityTitle: string;
  personType: 'teacher' | 'student';
  personId: string;
  personNumber: string;
  personName: string;
  pointsCost: number;
  status: 'confirmed' | 'completed';
  redeemedAt: string;
}

export interface TeacherPointRecord {
  id: string;
  teacherId: string;
  teacherName: string;
  type: 'add' | 'deduct';
  points: number;
  reason: string;
  eventKey: string;
  awardedBy: string;
  createdAt: string;
}

export interface CustomHarvestColumn {
  id: string;
  title: string;
  fieldIds: string[];
  audience: 'teacher' | 'student';
}

