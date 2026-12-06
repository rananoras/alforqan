import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  BookOpen,
  LogOut,
  LogIn,
  Shield,
  Menu,
  X,
} from 'lucide-react';

export type MainRoute = 'home' | 'admin' | 'teacher' | 'thursday' | 'student';

interface NavbarProps {
  currentRoute: MainRoute;
  onNavigateRoute: (route: MainRoute) => void;
  onToggleSidebar?: () => void;
  pendingCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentRoute,
  onNavigateRoute,
  onToggleSidebar,
  pendingCount = 0,
}) => {
  const { currentUser, signInWithGoogle, logout, loading } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollToSection = (sectionId: string) => {
    if (currentRoute !== 'home') {
      onNavigateRoute('home');
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } else {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
    setMobileMenuOpen(false);
  };

  const navLinkClass = (active: boolean) =>
    `px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
      active
        ? 'bg-emerald-800/90 text-amber-300'
        : 'text-emerald-100 hover:text-amber-300 hover:bg-emerald-900/60'
    }`;

  return (
    <>
      <header className="bg-emerald-950 text-white sticky top-0 z-40 shadow-md border-b border-emerald-800/90 w-full">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16 gap-2 sm:gap-3">
            {/* Zone 1: Brand */}
            <div className="flex items-center gap-2 shrink-0 min-w-0">
              {currentRoute === 'admin' && onToggleSidebar && (
                <button
                  onClick={onToggleSidebar}
                  className="lg:hidden p-2 rounded-lg text-emerald-200 hover:text-white hover:bg-emerald-800 transition-colors shrink-0"
                  title="قائمة الإدارة"
                  aria-label="قائمة الإدارة"
                >
                  <Menu className="w-5 h-5" />
                </button>
              )}

              <button
                onClick={() => {
                  onNavigateRoute('home');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex items-center gap-2 text-right group shrink-0"
              >
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-amber-400 flex items-center justify-center shadow-xs shrink-0">
                  <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-950" />
                </div>
                <span className="font-bold text-sm sm:text-lg text-amber-300 font-quran whitespace-nowrap">
                  جامع سعيد الجابي
                </span>
              </button>
            </div>

            {/* Zone 2: Concise Navigation Links (Single Row Desktop) */}
            <nav className="hidden md:flex items-center gap-1">
              <button
                onClick={() => {
                  onNavigateRoute('home');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={navLinkClass(currentRoute === 'home')}
              >
                الرئيسية
              </button>

              <button
                onClick={() => onNavigateRoute('teacher')}
                className={navLinkClass(currentRoute === 'teacher')}
              >
                صفحة الآنسات
              </button>

              <button
                onClick={() => onNavigateRoute('thursday')}
                className={navLinkClass(currentRoute === 'thursday')}
              >
                واجهة يوم الخميس
              </button>

              <button
                onClick={() => onNavigateRoute('student')}
                className={navLinkClass(currentRoute === 'student')}
              >
                بوابة الطالبات
              </button>

              <button
                onClick={() => scrollToSection('register-section')}
                className={navLinkClass(false)}
              >
                تسجيل الحساب
              </button>
            </nav>

            {/* Zone 3: Primary CTA & Auth */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                onClick={() => onNavigateRoute('admin')}
                className={`px-2.5 sm:px-3.5 py-1.5 sm:py-2 font-bold text-[11px] sm:text-xs rounded-xl shadow-sm transition-colors flex items-center gap-1 sm:gap-1.5 whitespace-nowrap shrink-0 ${
                  currentRoute === 'admin'
                    ? 'bg-amber-400 text-emerald-950'
                    : 'bg-amber-500 hover:bg-amber-400 text-emerald-950'
                }`}
              >
                <Shield className="w-3.5 h-3.5 shrink-0" />
                <span className="sm:hidden">الإدارة</span>
                <span className="hidden sm:inline">لوحة الإدارة</span>
                {pendingCount > 0 && (
                  <span className="bg-emerald-950 text-amber-300 text-[10px] px-1.5 py-0.5 rounded-md font-mono tabular-nums">
                    {pendingCount}
                  </span>
                )}
              </button>

              {currentUser ? (
                <button
                  onClick={() => logout()}
                  className="hidden sm:flex p-2 rounded-xl text-emerald-200 hover:text-white hover:bg-emerald-800 transition-colors"
                  title="تسجيل الخروج"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={() => signInWithGoogle()}
                  disabled={loading}
                  className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 bg-emerald-900/70 hover:bg-emerald-800 text-emerald-100 rounded-xl text-xs font-medium border border-emerald-800 transition-colors whitespace-nowrap shrink-0"
                  title="دخول المشرفين"
                >
                  <LogIn className="w-3.5 h-3.5 text-amber-300" />
                  <span>دخول</span>
                </button>
              )}

              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 rounded-xl text-emerald-200 hover:text-white hover:bg-emerald-800 transition-colors shrink-0"
                aria-label="القائمة"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-emerald-950 border-t border-emerald-800 px-3 pt-3 pb-4 space-y-1 text-xs">
            <button
              onClick={() => {
                onNavigateRoute('home');
                setMobileMenuOpen(false);
              }}
              className="w-full text-right py-2.5 px-3 rounded-lg font-bold text-white hover:bg-emerald-900"
            >
              الرئيسية
            </button>
            <button
              onClick={() => {
                onNavigateRoute('teacher');
                setMobileMenuOpen(false);
              }}
              className="w-full text-right py-2.5 px-3 rounded-lg font-bold text-emerald-100 hover:bg-emerald-900"
            >
              صفحة الآنسات (الدوام والتسميع والدروس)
            </button>
            <button
              onClick={() => {
                onNavigateRoute('thursday');
                setMobileMenuOpen(false);
              }}
              className="w-full text-right py-2.5 px-3 rounded-lg font-bold text-amber-300 hover:bg-emerald-900"
            >
              واجهة يوم الخميس (الحصاد الخمسة والبحث بالرقم)
            </button>
            <button
              onClick={() => {
                onNavigateRoute('student');
                setMobileMenuOpen(false);
              }}
              className="w-full text-right py-2.5 px-3 rounded-lg font-bold text-emerald-100 hover:bg-emerald-900"
            >
              بوابة الطالبات
            </button>
            <button
              onClick={() => scrollToSection('register-section')}
              className="w-full text-right py-2.5 px-3 rounded-lg font-bold text-emerald-100 hover:bg-emerald-900"
            >
              تسجيل الحساب
            </button>

            <div className="pt-2 mt-2 border-t border-emerald-800/80">
              {currentUser ? (
                <button
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-right py-2.5 px-3 rounded-lg font-bold text-rose-300 hover:bg-emerald-900 flex items-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  <span>تسجيل الخروج</span>
                </button>
              ) : (
                <button
                  onClick={() => {
                    signInWithGoogle();
                    setMobileMenuOpen(false);
                  }}
                  disabled={loading}
                  className="w-full text-right py-2.5 px-3 rounded-lg font-bold text-amber-300 hover:bg-emerald-900 flex items-center gap-2"
                >
                  <LogIn className="w-4 h-4" />
                  <span>دخول المشرفين</span>
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Non-sticky Mobile Quick Navigation Bar */}
      <nav
        aria-label="التنقل السريع"
        className="md:hidden bg-emerald-900 text-white border-b border-emerald-800 px-3 py-2 flex items-center gap-1.5 overflow-x-auto text-xs"
      >
        <button
          onClick={() => onNavigateRoute('home')}
          className={navLinkClass(currentRoute === 'home')}
        >
          الرئيسية
        </button>
        <button
          onClick={() => onNavigateRoute('teacher')}
          className={navLinkClass(currentRoute === 'teacher')}
        >
          صفحة الآنسات
        </button>
        <button
          onClick={() => onNavigateRoute('thursday')}
          className={navLinkClass(currentRoute === 'thursday')}
        >
          يوم الخميس
        </button>
        <button
          onClick={() => onNavigateRoute('student')}
          className={navLinkClass(currentRoute === 'student')}
        >
          بوابة الطالبات
        </button>
        <button
          onClick={() => scrollToSection('register-section')}
          className={navLinkClass(false)}
        >
          تسجيل الحساب
        </button>
      </nav>
    </>
  );
};
