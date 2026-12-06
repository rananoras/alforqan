import React, { useState, useEffect } from 'react';
import {
  collection,
  doc,
  onSnapshot,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { AuthProvider, useAuth } from './context/AuthContext';
import {
  Student,
  Teacher,
  Circle,
  Registration,
  MemorizationRecord,
  AttendanceRecord,
  TeacherAttendanceRecord,
  PostCircleLesson,
  ThursdayHarvestRecord,
  PointRecord,
  StudentFile,
  SystemSetting,
  AuditLog,
  RecitationCategory,
  IbadatField,
  DailyIbadatLog,
  MosqueCourse,
  CourseEnrollment,
  VolunteerRequest,
  RedeemOpportunity,
  RedeemRequest,
  TeacherPointRecord,
} from './types';
import {
  seedTeachersIfEmpty,
  seedFurqanModulesIfEmpty,
  createTeacher,
  updateTeacher,
  createStudent,
  updateStudent,
  archiveStudent,
  createCircle,
  updateCircle,
  submitRegistration,
  reviewRegistration,
  recordMemorization,
  recordAttendanceEntry,
  recordTeacherAttendance,
  recordPostCircleLesson,
  recordThursdayHarvest,
  awardPointsManual,
  uploadStudentFileRecord,
  toggleArchiveFile,
  deleteStudentFile,
  updateSystemSettings,
  createIbadatField,
  toggleIbadatFieldActive,
  saveDailyIbadatLog,
  createMosqueCourse,
  toggleCourseStatus,
  enrollInCourse,
  cancelCourseEnrollment,
  createVolunteerRequest,
  joinVolunteerTask,
  updateVolunteerRequestStatus,
  createRedeemOpportunity,
  toggleRedeemOpportunityActive,
  redeemPointsOpportunity,
  awardTeacherPoints,
} from './services/dbService';

import { Navbar, MainRoute } from './components/layout/Navbar';
import { Sidebar, NavTab } from './components/layout/Sidebar';
import { DashboardView } from './components/dashboard/DashboardView';
import { StudentsView } from './components/students/StudentsView';
import { TeachersView } from './components/teachers/TeachersView';
import { StudentProfileModal } from './components/students/StudentProfileModal';
import { AddEditStudentModal } from './components/students/AddEditStudentModal';
import { RegistrationsView } from './components/registrations/RegistrationsView';
import { NewRegistrationModal } from './components/registrations/NewRegistrationModal';
import { MemorizationView } from './components/memorization/MemorizationView';
import { AddMemorizationModal } from './components/memorization/AddMemorizationModal';
import { AttendanceView } from './components/attendance/AttendanceView';
import { ThursdayView } from './components/thursday/ThursdayView';
import { PointsView } from './components/points/PointsView';
import { AwardPointsModal } from './components/points/AwardPointsModal';
import { FilesView } from './components/files/FilesView';
import { UploadFileModal } from './components/files/UploadFileModal';
import { CirclesView } from './components/circles/CirclesView';
import { SettingsView } from './components/settings/SettingsView';
import { ReportsView } from './components/reports/ReportsView';
import { PrintableModal } from './components/print/PrintableModal';

import { PublicRegistrationHome } from './components/public/PublicRegistrationHome';
import { StudentPortalView } from './components/portals/StudentPortalView';
import { TeacherPortalView } from './components/portals/TeacherPortalView';
import { AdminIbadatFieldsView } from './components/furqan/AdminIbadatFieldsView';
import { AdminCoursesVolunteerView } from './components/furqan/AdminCoursesVolunteerView';
import { AdminRedeemConvertView } from './components/furqan/AdminRedeemConvertView';
import { Shield } from 'lucide-react';

const REGISTRATIONS_CACHE_KEY = 'saeed_aljabi_registrations_cache_v2';

function MainApp() {
  const { activeRole, setActiveRole } = useAuth();

  const [currentRoute, setCurrentRoute] = useState<MainRoute>('home');
  const [selectedTeacherParam, setSelectedTeacherParam] = useState<string>('');
  const [adminTab, setAdminTab] = useState<NavTab>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Firestore Real-Time Data Collections
  const [students, setStudents] = useState<Student[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [circles, setCircles] = useState<Circle[]>([]);
  const [registrations, setRegistrations] = useState<Registration[]>(() => {
    try {
      const cached = localStorage.getItem(REGISTRATIONS_CACHE_KEY);
      if (cached) return JSON.parse(cached);
    } catch {}
    return [];
  });
  const [memorizationRecords, setMemorizationRecords] = useState<MemorizationRecord[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [teacherAttendanceRecords, setTeacherAttendanceRecords] = useState<TeacherAttendanceRecord[]>([]);
  const [postCircleLessons, setPostCircleLessons] = useState<PostCircleLesson[]>([]);
  const [thursdayHarvests, setThursdayHarvests] = useState<ThursdayHarvestRecord[]>([]);
  const [pointsLedger, setPointsLedger] = useState<PointRecord[]>([]);
  const [studentFiles, setStudentFiles] = useState<StudentFile[]>([]);
  const [settings, setSettings] = useState<SystemSetting | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [ibadatFields, setIbadatFields] = useState<IbadatField[]>([]);
  const [dailyIbadatLogs, setDailyIbadatLogs] = useState<DailyIbadatLog[]>([]);
  const [courses, setCourses] = useState<MosqueCourse[]>([]);
  const [courseEnrollments, setCourseEnrollments] = useState<CourseEnrollment[]>([]);
  const [volunteerRequests, setVolunteerRequests] = useState<VolunteerRequest[]>([]);
  const [redeemOpportunities, setRedeemOpportunities] = useState<RedeemOpportunity[]>([]);
  const [redeemRequests, setRedeemRequests] = useState<RedeemRequest[]>([]);
  const [teacherPointsLedger, setTeacherPointsLedger] = useState<TeacherPointRecord[]>([]);

  // Modals
  const [addStudentOpen, setAddStudentOpen] = useState(false);
  const [studentToEdit, setStudentToEdit] = useState<Student | null>(null);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [selectedStudentForProfile, setSelectedStudentForProfile] = useState<Student | null>(null);
  const [newRegModalOpen, setNewRegModalOpen] = useState(false);
  const [addMemModalOpen, setAddMemModalOpen] = useState(false);
  const [selectedStudentForMem, setSelectedStudentForMem] = useState<Student | null>(null);
  const [memDefaultCategory, setMemDefaultCategory] = useState<RecitationCategory>('quran');
  const [memTeacherCtx, setMemTeacherCtx] = useState<Teacher | null>(null);
  const [awardPointsModalOpen, setAwardPointsModalOpen] = useState(false);
  const [selectedStudentForPoints, setSelectedStudentForPoints] = useState<Student | null>(null);
  const [uploadFileModalOpen, setUploadFileModalOpen] = useState(false);
  const [selectedStudentForFile, setSelectedStudentForFile] = useState<Student | null>(null);

  // Printable Modal
  const [printableOpen, setPrintableOpen] = useState(false);
  const [printableMode, setPrintableMode] = useState<'card' | 'receipt' | 'certificate'>('card');
  const [printableStudent, setPrintableStudent] = useState<Student | null>(null);
  const [printableCertDetails, setPrintableCertDetails] = useState<any>(null);

  // Sync route with window.location.hash and pathname
  useEffect(() => {
    const parseCurrentRoute = () => {
      const hash = window.location.hash;
      const hashLower = hash.toLowerCase();
      const pathLower = window.location.pathname.toLowerCase();
      const searchParams = new URLSearchParams(window.location.search);
      const queryParam = (searchParams.get('p') || '').toLowerCase();
      const combined = `${hashLower} ${pathLower} ${queryParam}`;

      if (combined.includes('admin')) {
        setCurrentRoute('admin');
      } else if (combined.includes('thursday')) {
        setCurrentRoute('thursday');
      } else if (combined.includes('teacher')) {
        setCurrentRoute('teacher');
        // Extract optional teacher number/id after /teacher/
        const match = hash.match(/teacher\/([^/?#]+)/i);
        if (match && match[1]) {
          setSelectedTeacherParam(decodeURIComponent(match[1]));
        }
      } else if (combined.includes('student')) {
        setCurrentRoute('student');
      } else {
        setCurrentRoute('home');
      }
    };

    parseCurrentRoute();
    window.addEventListener('hashchange', parseCurrentRoute);
    window.addEventListener('popstate', parseCurrentRoute);
    return () => {
      window.removeEventListener('hashchange', parseCurrentRoute);
      window.removeEventListener('popstate', parseCurrentRoute);
    };
  }, []);

  const navigateToRoute = (route: MainRoute, subParam?: string) => {
    setCurrentRoute(route);
    if (route === 'home') {
      window.location.hash = '#/';
    } else if (route === 'teacher' && subParam) {
      setSelectedTeacherParam(subParam);
      window.location.hash = `#/teacher/${subParam}`;
    } else {
      window.location.hash = `#/${route}`;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Seed initial teachers & Al-Furqan modules once on mount
  useEffect(() => {
    seedTeachersIfEmpty();
    seedFurqanModulesIfEmpty();
  }, []);

  // Subscriptions to Cloud Firestore
  useEffect(() => {
    const unsubStudents = onSnapshot(
      collection(db, 'students'),
      (snap) => {
        const list: Student[] = [];
        snap.forEach((d) => list.push({ ...d.data(), id: d.id } as Student));
        setStudents(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'students')
    );

    const unsubTeachers = onSnapshot(
      collection(db, 'teachers'),
      (snap) => {
        const list: Teacher[] = [];
        snap.forEach((d) => list.push({ ...d.data(), id: d.id } as Teacher));
        list.sort((a, b) => a.teacherNumber.localeCompare(b.teacherNumber));
        setTeachers(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'teachers')
    );

    const unsubCircles = onSnapshot(
      collection(db, 'circles'),
      (snap) => {
        const list: Circle[] = [];
        snap.forEach((d) => list.push({ ...d.data(), id: d.id } as Circle));
        setCircles(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'circles')
    );

    const unsubRegs = onSnapshot(
      collection(db, 'registrations'),
      (snap) => {
        const firestoreList: Registration[] = [];
        snap.forEach((d) => firestoreList.push({ ...d.data(), id: d.id } as Registration));

        setRegistrations((prev) => {
          const map = new Map<string, Registration>();
          prev.forEach((r) => map.set(r.id, r));
          firestoreList.forEach((r) => map.set(r.id, r));
          const merged = Array.from(map.values()).sort(
            (a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
          );
          try {
            localStorage.setItem(REGISTRATIONS_CACHE_KEY, JSON.stringify(merged));
          } catch {}
          return merged;
        });
      },
      (err) => {
        console.warn('Registrations snapshot listener notice:', err);
      }
    );

    const unsubMem = onSnapshot(
      collection(db, 'memorization_records'),
      (snap) => {
        const list: MemorizationRecord[] = [];
        snap.forEach((d) => list.push({ ...d.data(), id: d.id } as MemorizationRecord));
        list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setMemorizationRecords(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'memorization_records')
    );

    const unsubAtt = onSnapshot(
      collection(db, 'attendance_records'),
      (snap) => {
        const list: AttendanceRecord[] = [];
        snap.forEach((d) => list.push({ ...d.data(), id: d.id } as AttendanceRecord));
        setAttendanceRecords(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'attendance_records')
    );

    const unsubTeacherAtt = onSnapshot(
      collection(db, 'teacher_attendance'),
      (snap) => {
        const list: TeacherAttendanceRecord[] = [];
        snap.forEach((d) => list.push({ ...d.data(), id: d.id } as TeacherAttendanceRecord));
        setTeacherAttendanceRecords(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'teacher_attendance')
    );

    const unsubLessons = onSnapshot(
      collection(db, 'post_circle_lessons'),
      (snap) => {
        const list: PostCircleLesson[] = [];
        snap.forEach((d) => list.push({ ...d.data(), id: d.id } as PostCircleLesson));
        setPostCircleLessons(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'post_circle_lessons')
    );

    const unsubThursday = onSnapshot(
      collection(db, 'thursday_harvests'),
      (snap) => {
        const list: ThursdayHarvestRecord[] = [];
        snap.forEach((d) => list.push({ ...d.data(), id: d.id } as ThursdayHarvestRecord));
        setThursdayHarvests(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'thursday_harvests')
    );

    const unsubPts = onSnapshot(
      collection(db, 'points_ledger'),
      (snap) => {
        const list: PointRecord[] = [];
        snap.forEach((d) => list.push({ ...d.data(), id: d.id } as PointRecord));
        setPointsLedger(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'points_ledger')
    );

    const unsubFiles = onSnapshot(
      collection(db, 'student_files'),
      (snap) => {
        const list: StudentFile[] = [];
        snap.forEach((d) => list.push({ ...d.data(), id: d.id } as StudentFile));
        setStudentFiles(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'student_files')
    );

    const unsubSettings = onSnapshot(
      doc(db, 'settings', 'general'),
      (snap) => {
        if (snap.exists()) {
          setSettings({ ...snap.data(), id: snap.id } as SystemSetting);
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, 'settings/general')
    );

    const unsubAudit = onSnapshot(
      collection(db, 'audit_logs'),
      (snap) => {
        const list: AuditLog[] = [];
        snap.forEach((d) => list.push({ ...d.data(), id: d.id } as AuditLog));
        list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setAuditLogs(list);
      },
      () => {}
    );

    const unsubIbadatFields = onSnapshot(
      collection(db, 'ibadat_fields'),
      (snap) => {
        const list: IbadatField[] = [];
        snap.forEach((d) => list.push({ ...d.data(), id: d.id } as IbadatField));
        setIbadatFields(list);
      },
      () => {}
    );

    const unsubDailyIbadat = onSnapshot(
      collection(db, 'daily_ibadat_logs'),
      (snap) => {
        const list: DailyIbadatLog[] = [];
        snap.forEach((d) => list.push({ ...d.data(), id: d.id } as DailyIbadatLog));
        setDailyIbadatLogs(list);
      },
      () => {}
    );

    const unsubCourses = onSnapshot(
      collection(db, 'courses'),
      (snap) => {
        const list: MosqueCourse[] = [];
        snap.forEach((d) => list.push({ ...d.data(), id: d.id } as MosqueCourse));
        list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setCourses(list);
      },
      () => {}
    );

    const unsubEnrollments = onSnapshot(
      collection(db, 'course_enrollments'),
      (snap) => {
        const list: CourseEnrollment[] = [];
        snap.forEach((d) => list.push({ ...d.data(), id: d.id } as CourseEnrollment));
        setCourseEnrollments(list);
      },
      () => {}
    );

    const unsubVolunteer = onSnapshot(
      collection(db, 'volunteer_requests'),
      (snap) => {
        const list: VolunteerRequest[] = [];
        snap.forEach((d) => list.push({ ...d.data(), id: d.id } as VolunteerRequest));
        list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setVolunteerRequests(list);
      },
      () => {}
    );

    const unsubRedeemOpps = onSnapshot(
      collection(db, 'redeem_opportunities'),
      (snap) => {
        const list: RedeemOpportunity[] = [];
        snap.forEach((d) => list.push({ ...d.data(), id: d.id } as RedeemOpportunity));
        list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setRedeemOpportunities(list);
      },
      () => {}
    );

    const unsubRedeemReqs = onSnapshot(
      collection(db, 'redeem_requests'),
      (snap) => {
        const list: RedeemRequest[] = [];
        snap.forEach((d) => list.push({ ...d.data(), id: d.id } as RedeemRequest));
        list.sort((a, b) => new Date(b.redeemedAt).getTime() - new Date(a.redeemedAt).getTime());
        setRedeemRequests(list);
      },
      () => {}
    );

    const unsubTeacherPts = onSnapshot(
      collection(db, 'teacher_points_ledger'),
      (snap) => {
        const list: TeacherPointRecord[] = [];
        snap.forEach((d) => list.push({ ...d.data(), id: d.id } as TeacherPointRecord));
        setTeacherPointsLedger(list);
      },
      () => {}
    );

    return () => {
      unsubStudents();
      unsubTeachers();
      unsubCircles();
      unsubRegs();
      unsubMem();
      unsubAtt();
      unsubTeacherAtt();
      unsubLessons();
      unsubThursday();
      unsubPts();
      unsubFiles();
      unsubSettings();
      unsubAudit();
      unsubIbadatFields();
      unsubDailyIbadat();
      unsubCourses();
      unsubEnrollments();
      unsubVolunteer();
      unsubRedeemOpps();
      unsubRedeemReqs();
      unsubTeacherPts();
    };
  }, []);

  const handlePrintCard = (student: Student) => {
    setPrintableStudent(student);
    setPrintableMode('card');
    setPrintableOpen(true);
  };

  const handlePrintCertificate = (
    student: Student,
    details: { surahOrJuz: string; grade: string; date: string }
  ) => {
    setPrintableStudent(student);
    setPrintableCertDetails(details);
    setPrintableMode('certificate');
    setPrintableOpen(true);
  };

  const handleRegisterStudent = async (data: any) => {
    const regId = await submitRegistration(data);
    const newReg: Registration = {
      id: regId || `local-${Date.now()}`,
      studentFullName: data.studentFullName,
      studentAge: data.studentAge || '',
      adminRegistrationCode: data.adminRegistrationCode || '',
      phone: data.phone || '',
      guardianName: '',
      guardianPhone: data.phone || '',
      guardianRelation: '',
      guardianEmail: '',
      guardianJob: '',
      program: 'حفظ عام وتجويد',
      academicGrade: data.studentAge ? `${data.studentAge} سنوات` : 'غير محدد',
      nationalId: '',
      address: 'حي جامع سعيد الجابي',
      status: 'pending',
      submittedAt: new Date().toISOString(),
    };

    setRegistrations((prev) => {
      const updated = [newReg, ...prev.filter((r) => r.id !== newReg.id)];
      try {
        localStorage.setItem(REGISTRATIONS_CACHE_KEY, JSON.stringify(updated));
      } catch {}
      return updated;
    });

    return regId;
  };

  const handleReviewRegistration = async (
    regId: string,
    status: 'approved' | 'rejected' | 'waitlist',
    decisionNotes: string,
    circleId?: string,
    circleName?: string
  ) => {
    await reviewRegistration(regId, status, decisionNotes, circleId, circleName);

    setRegistrations((prev) => {
      const updated = prev.map((r) => {
        if (r.id === regId) {
          const generatedCode =
            status === 'approved' && !r.generatedStudentCode
              ? `SJ-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`
              : r.generatedStudentCode;
          return {
            ...r,
            status,
            decisionNotes,
            generatedStudentCode: generatedCode,
            decidedAt: new Date().toISOString(),
          };
        }
        return r;
      });
      try {
        localStorage.setItem(REGISTRATIONS_CACHE_KEY, JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const pendingRegsCount = registrations.filter((r) => r.status === 'pending').length;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans overflow-x-clip w-full">
      <Navbar
        currentRoute={currentRoute}
        onNavigateRoute={(r) => navigateToRoute(r)}
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        pendingCount={pendingRegsCount}
      />

      {/* VIEW 1: HOMEPAGE */}
      {currentRoute === 'home' && (
        <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-6 lg:p-8 min-w-0">
          <PublicRegistrationHome
            circles={circles}
            registrations={registrations}
            students={students}
            teachers={teachers}
            memorizationRecords={memorizationRecords}
            thursdayHarvests={thursdayHarvests}
            adminRegistrationCode={settings?.adminRegistrationCode || 'JABY-2026'}
            onSubmitRegistration={handleRegisterStudent}
            onNavigateToAdmin={() => navigateToRoute('admin')}
            onNavigateToTeacher={(teacherId) => navigateToRoute('teacher', teacherId)}
            onNavigateToThursday={() => navigateToRoute('thursday')}
            onNavigateToStudent={() => navigateToRoute('student')}
          />
        </main>
      )}

      {/* VIEW 2: DEDICATED PER-TEACHER PAGES (صفحة الآنسات) */}
      {currentRoute === 'teacher' && (
        <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-6 lg:p-8 min-w-0">
          <TeacherPortalView
            teachers={teachers}
            circles={circles}
            students={students}
            memorizationRecords={memorizationRecords}
            attendanceRecords={attendanceRecords}
            teacherAttendanceRecords={teacherAttendanceRecords}
            postCircleLessons={postCircleLessons}
            selectedTeacherParam={selectedTeacherParam}
            onSelectTeacherRoute={(teacherNumber) => navigateToRoute('teacher', teacherNumber)}
            onSaveTeacherAttendance={recordTeacherAttendance}
            onSaveStudentAttendance={recordAttendanceEntry}
            onSavePostCircleLesson={recordPostCircleLesson}
            onOpenAddMemorization={(st, cat = 'quran', teacher) => {
              setSelectedStudentForMem(st || null);
              setMemDefaultCategory(cat);
              setMemTeacherCtx(teacher || null);
              setAddMemModalOpen(true);
            }}
            onOpenAwardPoints={(st) => {
              setSelectedStudentForPoints(st || null);
              setAwardPointsModalOpen(true);
            }}
            onViewStudent={(st) => {
              setSelectedStudentForProfile(st);
              setProfileModalOpen(true);
            }}
            onNavigateToThursday={() => navigateToRoute('thursday')}
            ibadatFields={ibadatFields}
            dailyIbadatLogs={dailyIbadatLogs}
            courses={courses}
            courseEnrollments={courseEnrollments}
            volunteerRequests={volunteerRequests}
            redeemOpportunities={redeemOpportunities}
            redeemRequests={redeemRequests}
            teacherPointsLedger={teacherPointsLedger}
            onSaveDailyIbadatLog={saveDailyIbadatLog}
            onEnrollCourse={enrollInCourse}
            onCancelCourse={cancelCourseEnrollment}
            onJoinVolunteer={joinVolunteerTask}
            onSubmitVolunteerRequest={createVolunteerRequest}
            onRedeemOpportunity={redeemPointsOpportunity}
          />
        </main>
      )}

      {/* VIEW 3: DEDICATED THURSDAY HARVESTS INTERFACE (واجهة يوم الخميس) */}
      {currentRoute === 'thursday' && (
        <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-6 lg:p-8 min-w-0">
          <ThursdayView
            students={students}
            teachers={teachers}
            thursdayHarvests={thursdayHarvests}
            attendanceRecords={attendanceRecords}
            teacherAttendanceRecords={teacherAttendanceRecords}
            onRecordHarvest={recordThursdayHarvest}
            onUpdateStudentThursdayNumber={async (stId, num) => {
              await updateStudent(stId, { thursdayExamNumber: num });
            }}
            onOpenTeacherPage={(teacherId) => navigateToRoute('teacher', teacherId)}
            ibadatFields={ibadatFields}
            dailyIbadatLogs={dailyIbadatLogs}
          />
        </main>
      )}

      {/* VIEW 4: STUDENT PORTAL */}
      {currentRoute === 'student' && (
        <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-6 lg:p-8 min-w-0">
          <StudentPortalView
            students={students}
            memorizationRecords={memorizationRecords}
            attendanceRecords={attendanceRecords}
            pointsLedger={pointsLedger}
            studentFiles={studentFiles}
            onPrintCard={handlePrintCard}
            ibadatFields={ibadatFields}
            dailyIbadatLogs={dailyIbadatLogs}
            courses={courses}
            courseEnrollments={courseEnrollments}
            volunteerRequests={volunteerRequests}
            redeemOpportunities={redeemOpportunities}
            redeemRequests={redeemRequests}
            onSaveDailyIbadatLog={saveDailyIbadatLog}
            onEnrollCourse={enrollInCourse}
            onCancelCourse={cancelCourseEnrollment}
            onJoinVolunteer={joinVolunteerTask}
            onSubmitVolunteerRequest={createVolunteerRequest}
            onRedeemOpportunity={redeemPointsOpportunity}
          />
        </main>
      )}

      {/* VIEW 5: ADMIN CONTROL PANEL (/admin) */}
      {currentRoute === 'admin' && (
        <div className="flex-1 flex max-w-7xl w-full mx-auto min-w-0">
          <Sidebar
            currentTab={adminTab}
            onSelectTab={setAdminTab}
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
            pendingRegistrationsCount={pendingRegsCount}
          />

          <main className="flex-1 p-3 sm:p-6 lg:p-8 min-w-0 overflow-y-auto">
            {activeRole !== 'admin' && (
              <div className="mb-5 p-3.5 bg-amber-50 border border-amber-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs text-amber-900">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>
                    أنت تتصفح لوحة الإدارة بصلاحية «{activeRole}». يمكنك تفعيل دور المدير العام لمعاينة كامل الإعدادات.
                  </span>
                </div>
                <button
                  onClick={() => setActiveRole('admin')}
                  className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-emerald-950 font-bold rounded-lg shrink-0 transition-colors self-start sm:self-center"
                >
                  التبديل إلى دور المدير
                </button>
              </div>
            )}

            {adminTab === 'dashboard' && (
              <DashboardView
                students={students}
                circles={circles}
                memorizationRecords={memorizationRecords}
                attendanceRecords={attendanceRecords}
                pointsLedger={pointsLedger}
                registrations={registrations}
                onNavigate={setAdminTab}
                onOpenAddStudent={() => {
                  setStudentToEdit(null);
                  setAddStudentOpen(true);
                }}
                onOpenAddMemorization={() => {
                  setSelectedStudentForMem(null);
                  setMemDefaultCategory('quran');
                  setMemTeacherCtx(null);
                  setAddMemModalOpen(true);
                }}
                onOpenAddAttendance={() => setAdminTab('attendance')}
                onOpenAwardPoints={() => {
                  setSelectedStudentForPoints(null);
                  setAwardPointsModalOpen(true);
                }}
              />
            )}

            {adminTab === 'students' && (
              <StudentsView
                students={students}
                circles={circles}
                onOpenAddStudent={() => {
                  setStudentToEdit(null);
                  setAddStudentOpen(true);
                }}
                onOpenEditStudent={(st) => {
                  setStudentToEdit(st);
                  setAddStudentOpen(true);
                }}
                onViewStudent={(st) => {
                  setSelectedStudentForProfile(st);
                  setProfileModalOpen(true);
                }}
                onToggleArchive={archiveStudent}
                onPrintCard={handlePrintCard}
              />
            )}

            {adminTab === 'teachers' && (
              <TeachersView
                teachers={teachers}
                circles={circles}
                onAddTeacher={createTeacher}
                onUpdateTeacher={updateTeacher}
                onOpenTeacherPage={(teacherNumber) => navigateToRoute('teacher', teacherNumber)}
              />
            )}

            {adminTab === 'registrations' && (
              <RegistrationsView
                registrations={registrations}
                circles={circles}
                onReviewRegistration={handleReviewRegistration}
                onOpenNewRegistration={() => setNewRegModalOpen(true)}
              />
            )}

            {adminTab === 'circles' && (
              <CirclesView
                circles={circles}
                students={students}
                onAddCircle={createCircle}
                onUpdateCircle={updateCircle}
              />
            )}

            {adminTab === 'memorization' && (
              <MemorizationView
                memorizationRecords={memorizationRecords}
                students={students}
                onOpenAddModal={() => {
                  setSelectedStudentForMem(null);
                  setMemDefaultCategory('quran');
                  setMemTeacherCtx(null);
                  setAddMemModalOpen(true);
                }}
              />
            )}

            {adminTab === 'attendance' && (
              <AttendanceView
                circles={circles}
                students={students}
                teachers={teachers}
                attendanceRecords={attendanceRecords}
                teacherAttendanceRecords={teacherAttendanceRecords}
                onSaveAttendanceEntry={async (data) => {
                  await recordAttendanceEntry(data);
                }}
                onSaveTeacherAttendance={recordTeacherAttendance}
              />
            )}

            {adminTab === 'thursday' && (
              <ThursdayView
                students={students}
                teachers={teachers}
                thursdayHarvests={thursdayHarvests}
                attendanceRecords={attendanceRecords}
                teacherAttendanceRecords={teacherAttendanceRecords}
                onRecordHarvest={recordThursdayHarvest}
                onUpdateStudentThursdayNumber={async (stId, num) => {
                  await updateStudent(stId, { thursdayExamNumber: num });
                }}
                onOpenTeacherPage={(teacherId) => navigateToRoute('teacher', teacherId)}
                ibadatFields={ibadatFields}
                dailyIbadatLogs={dailyIbadatLogs}
              />
            )}

            {adminTab === 'ibadat_fields' && (
              <AdminIbadatFieldsView
                fields={ibadatFields}
                onCreateField={createIbadatField}
                onToggleActive={toggleIbadatFieldActive}
              />
            )}

            {adminTab === 'courses_volunteer' && (
              <AdminCoursesVolunteerView
                courses={courses}
                enrollments={courseEnrollments}
                volunteerRequests={volunteerRequests}
                onCreateCourse={createMosqueCourse}
                onToggleCourseStatus={toggleCourseStatus}
                onCreateVolunteerRequest={createVolunteerRequest}
                onUpdateVolunteerStatus={updateVolunteerRequestStatus}
              />
            )}

            {adminTab === 'redeem_convert' && (
              <AdminRedeemConvertView
                opportunities={redeemOpportunities}
                redeemRequests={redeemRequests}
                fields={ibadatFields}
                dailyLogs={dailyIbadatLogs}
                teachers={teachers}
                students={students}
                onCreateOpportunity={createRedeemOpportunity}
                onToggleOpportunity={toggleRedeemOpportunityActive}
                onAwardTeacherPoints={awardTeacherPoints}
                onAwardStudentPoints={awardPointsManual}
              />
            )}

            {adminTab === 'points' && (
              <PointsView
                pointsLedger={pointsLedger}
                students={students}
                onOpenAwardModal={() => {
                  setSelectedStudentForPoints(null);
                  setAwardPointsModalOpen(true);
                }}
              />
            )}

            {adminTab === 'files' && (
              <FilesView
                studentFiles={studentFiles}
                students={students}
                onOpenUploadModal={() => {
                  setSelectedStudentForFile(null);
                  setUploadFileModalOpen(true);
                }}
                onToggleArchive={toggleArchiveFile}
                onDeleteFile={deleteStudentFile}
              />
            )}

            {adminTab === 'reports' && (
              <ReportsView
                students={students}
                circles={circles}
                memorizationRecords={memorizationRecords}
                attendanceRecords={attendanceRecords}
                onPrintCard={handlePrintCard}
                onPrintCertificate={handlePrintCertificate}
              />
            )}

            {adminTab === 'settings' && (
              <SettingsView
                settings={settings}
                auditLogs={auditLogs}
                onUpdateSettings={updateSystemSettings}
              />
            )}
          </main>
        </div>
      )}

      {/* MODALS */}
      <AddEditStudentModal
        isOpen={addStudentOpen}
        onClose={() => {
          setAddStudentOpen(false);
          setStudentToEdit(null);
        }}
        studentToEdit={studentToEdit}
        circles={circles}
        onSubmit={async (data) => {
          if (studentToEdit) {
            await updateStudent(studentToEdit.id, data);
          } else {
            await createStudent(data);
          }
        }}
      />

      <StudentProfileModal
        isOpen={profileModalOpen}
        onClose={() => {
          setProfileModalOpen(false);
          setSelectedStudentForProfile(null);
        }}
        student={selectedStudentForProfile}
        memorizationRecords={memorizationRecords}
        attendanceRecords={attendanceRecords}
        pointsLedger={pointsLedger}
        studentFiles={studentFiles}
        onPrintCard={handlePrintCard}
        onOpenAwardPoints={(st) => {
          setSelectedStudentForPoints(st);
          setAwardPointsModalOpen(true);
        }}
        onOpenAddMemorization={(st) => {
          setSelectedStudentForMem(st);
          setMemDefaultCategory('quran');
          setAddMemModalOpen(true);
        }}
      />

      <NewRegistrationModal
        isOpen={newRegModalOpen}
        onClose={() => setNewRegModalOpen(false)}
        onSubmit={async (data) => {
          await handleRegisterStudent(data);
        }}
        circles={circles}
        defaultAdminCode={settings?.adminRegistrationCode || 'JABY-2026'}
      />

      <AddMemorizationModal
        isOpen={addMemModalOpen}
        onClose={() => {
          setAddMemModalOpen(false);
          setSelectedStudentForMem(null);
          setMemTeacherCtx(null);
        }}
        students={students.filter((s) => s.status === 'active')}
        preselectedStudent={selectedStudentForMem}
        defaultCategory={memDefaultCategory}
        defaultTeacherName={memTeacherCtx?.fullName}
        defaultTeacherNumber={memTeacherCtx?.teacherNumber}
        onSubmit={async (data) => {
          await recordMemorization(data);
        }}
      />

      <AwardPointsModal
        isOpen={awardPointsModalOpen}
        onClose={() => {
          setAwardPointsModalOpen(false);
          setSelectedStudentForPoints(null);
        }}
        students={students.filter((s) => s.status === 'active')}
        preselectedStudent={selectedStudentForPoints}
        onSubmit={async (data) => {
          await awardPointsManual(
            data.studentId,
            data.studentName,
            data.type,
            data.points,
            data.reason,
            data.eventKey,
            data.ruleId
          );
        }}
      />

      <UploadFileModal
        isOpen={uploadFileModalOpen}
        onClose={() => {
          setUploadFileModalOpen(false);
          setSelectedStudentForFile(null);
        }}
        students={students}
        preselectedStudent={selectedStudentForFile}
        onSubmit={async (...args) => {
          await uploadStudentFileRecord(...args);
        }}
      />

      <PrintableModal
        isOpen={printableOpen}
        onClose={() => setPrintableOpen(false)}
        mode={printableMode}
        student={printableStudent}
        payment={null}
        certificateData={printableCertDetails}
        mosqueName={settings?.mosqueName}
      />
    </div>
  );
}

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error('Application boundary caught error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-center" dir="rtl">
          <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900 mb-2">حدث خطأ غير متوقع</h2>
            <p className="text-sm text-slate-600 mb-6">
              يرجى تحديث الصفحة للمتابعة في نظام جامع سعيد الجابي.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-sm font-bold transition-colors"
            >
              تحديث الصفحة
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <AppErrorBoundary>
      <AuthProvider>
        <MainApp />
      </AuthProvider>
    </AppErrorBoundary>
  );
}
