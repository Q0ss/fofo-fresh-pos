/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import {
  VolumeOnIcon,
  VolumeOffIcon,
  RotateCcwIcon,
  FileTextIcon,
  MoonIcon,
  SunIcon,
} from './components/Icons';
import {
  SalesState,
  JuiceId,
  loadSalesState,
  saveSalesState,
  createInitialSalesState,
  addSale,
  decrementSale,
  undoLastEntry,
  calculateSummary,
} from './utils/salesLogic';
import {
  playSaleClickSound,
  playDecrementSound,
  playResetSound,
} from './utils/sound';
import { QuickOrderPad } from './components/QuickOrderPad';
import { DailyDashboard } from './components/DailyDashboard';
import { ActivityLog } from './components/ActivityLog';
import { ResetConfirmModal } from './components/ResetConfirmModal';
import { DailySummaryModal } from './components/DailySummaryModal';

const SOUND_PREF_KEY = 'fofo_fresh_sound_enabled';
const DARK_MODE_PREF_KEY = 'fofo_fresh_dark_mode';

export default function App() {
  const [salesState, setSalesState] = useState<SalesState>(() => loadSalesState());
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.localStorage) return true;
    const saved =
      window.localStorage.getItem(SOUND_PREF_KEY) ??
      window.localStorage.getItem('shahd_juices_sound_enabled');
    return saved === null ? true : saved === 'true';
  });
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    const saved =
      window.localStorage.getItem(DARK_MODE_PREF_KEY) ??
      window.localStorage.getItem('shahd_juices_dark_mode');
    return saved === 'true';
  });
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [isSummaryModalOpen, setIsSummaryModalOpen] = useState(false);

  // Automatic localStorage persistence whenever salesState updates
  useEffect(() => {
    saveSalesState(salesState);
  }, [salesState]);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(SOUND_PREF_KEY, String(soundEnabled));
    }
  }, [soundEnabled]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      document.documentElement.classList.toggle('dark', darkMode);
      document.documentElement.classList.toggle('light', !darkMode);
      if (window.localStorage) {
        window.localStorage.setItem(DARK_MODE_PREF_KEY, String(darkMode));
      }
    }
  }, [darkMode]);

  const summary = calculateSummary(salesState);
  const lastSaleTime =
    salesState.logs.length > 0 ? salesState.logs[0].formattedTime : null;

  const handleAddSale = (productId: JuiceId) => {
    playSaleClickSound(soundEnabled);
    setSalesState((prev) => addSale(prev, productId));
  };

  const handleDecrementSale = (productId: JuiceId) => {
    if ((salesState.counts[productId] ?? 0) <= 0) return;
    playDecrementSound(soundEnabled);
    setSalesState((prev) => decrementSale(prev, productId));
  };

  const handleUndoLast = () => {
    if (salesState.logs.length === 0) return;
    playDecrementSound(soundEnabled);
    setSalesState((prev) => undoLastEntry(prev));
  };

  const handleConfirmReset = () => {
    playResetSound(soundEnabled);
    const freshState = createInitialSalesState(new Date());
    setSalesState(freshState);
    saveSalesState(freshState);
    setIsResetModalOpen(false);
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden flex flex-col bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background transition-colors duration-200">
      {/* Top Bar following strict 3-zone contract */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#1E1916]/95 backdrop-blur-md border-b border-stone-200 dark:border-stone-800 transition-colors duration-200">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-8 px-3.5 sm:px-6 py-3">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#top"
            className="text-base sm:text-xl font-extrabold tracking-tight text-stone-900 dark:text-white whitespace-nowrap shrink-0"
          >
            فوفو للعصائر الطبيعية
          </a>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label="التنقل السريع"
            className="hidden md:flex items-center gap-6 text-sm font-semibold text-stone-600 dark:text-stone-300"
          >
            <a
              href="#quick-order-heading"
              className="hover:text-stone-900 dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              تسجيل الطلبات
            </a>
            <a
              href="#daily-dashboard-heading"
              className="hover:text-stone-900 dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              لوحة الإحصائيات
            </a>
            <a
              href="#activity-log-heading"
              className="hover:text-stone-900 dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              سجل الحركات
            </a>
            <a
              href="#shift-closing"
              className="hover:text-stone-900 dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              إغلاق اليوم
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setIsResetModalOpen(true)}
              data-testid="header-reset-btn"
              className="min-h-[44px] px-3 sm:px-4 py-2 text-xs sm:text-sm font-bold text-white bg-rose-600 rounded-xl hover:bg-rose-700 active:bg-rose-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              بدء يوم جديد / تصفير
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main id="top" className="flex-1 max-w-7xl w-full mx-auto px-3.5 sm:px-6 py-4 md:py-5">
        {/* Workspace Toolbar below header (Dark Mode toggle, Sound toggle & Quick Summary Sheet) */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 mb-4 pb-3 border-b border-stone-200/80 dark:border-stone-800">
          <div className="flex items-center gap-2 text-xs text-stone-600 dark:text-stone-400">
            <span className="font-bold text-stone-800 dark:text-stone-200">لوحة الكاشير الداخلية</span>
            <span aria-hidden="true">·</span>
            <span>حفظ تلقائي فوري على هذا الجهاز</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Dark Mode Toggle Switch */}
            <button
              type="button"
              role="switch"
              aria-checked={darkMode}
              aria-label={darkMode ? 'تبديل إلى الوضع النهاري' : 'تفعيل الوضع الليلي'}
              data-testid="dark-mode-toggle"
              onClick={() => setDarkMode((prev) => !prev)}
              className="min-h-[44px] px-3 py-1.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-[#1E1916] text-stone-700 dark:text-stone-200 hover:bg-stone-50 dark:hover:bg-stone-800 text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {darkMode ? (
                <>
                  <SunIcon className="w-4 h-4 text-amber-400" />
                  <span>الوضع الليلي: مفعل</span>
                </>
              ) : (
                <>
                  <MoonIcon className="w-4 h-4 text-stone-600" />
                  <span>الوضع الليلي</span>
                </>
              )}
              <span
                aria-hidden="true"
                className={`w-8 h-4.5 rounded-full p-0.5 flex items-center transition-colors ${
                  darkMode ? 'bg-amber-500 justify-start' : 'bg-stone-300 justify-end'
                }`}
              >
                <span className="w-3.5 h-3.5 rounded-full bg-white shadow-xs" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSoundEnabled((prev) => !prev)}
              aria-label={soundEnabled ? 'كتم صوت النقرات' : 'تفعيل صوت النقرات'}
              className="min-h-[44px] px-3 py-1.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-[#1E1916] text-stone-700 dark:text-stone-200 hover:bg-stone-50 dark:hover:bg-stone-800 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {soundEnabled ? (
                <>
                  <VolumeOnIcon className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span>الصوت: مفعل</span>
                </>
              ) : (
                <>
                  <VolumeOffIcon className="w-4 h-4 text-stone-400 dark:text-stone-500" />
                  <span>الصوت: صامت</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsSummaryModalOpen(true)}
              data-testid="summary-report-btn"
              className="min-h-[44px] px-3 py-1.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-[#1E1916] text-stone-800 dark:text-stone-200 hover:bg-stone-50 dark:hover:bg-stone-800 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <FileTextIcon className="w-4 h-4 text-stone-600 dark:text-stone-400" />
              <span>ملخص جرد اليوم</span>
            </button>
          </div>
        </div>

        {/* 1. Quick Add Order Buttons */}
        <QuickOrderPad
          summary={summary}
          onAddSale={handleAddSale}
          onDecrementSale={handleDecrementSale}
        />

        {/* 2. Daily Statistics & Net Sales Dashboard */}
        <DailyDashboard
          summary={summary}
          shiftStartedAt={salesState.shiftStartedAt}
          lastSaleTime={lastSaleTime}
        />

        {/* 3. Recent Activity Log */}
        <ActivityLog
          logs={salesState.logs}
          onUndoLast={handleUndoLast}
          onQuickFirstSale={handleAddSale}
        />

        {/* 4. Prominent Bottom Reset / Start New Day Section */}
        <section
          id="shift-closing"
          aria-labelledby="reset-section-heading"
          className="mt-8 rounded-2xl bg-white dark:bg-[#1E1916] border border-rose-200 dark:border-rose-900/60 p-5 md:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors"
        >
          <div>
            <h2
              id="reset-section-heading"
              className="text-base font-extrabold text-stone-900 dark:text-white"
            >
              إنهاء الوردية وبدء يوم عمل جديد
            </h2>
            <p className="text-xs text-stone-600 dark:text-stone-400 mt-1">
              عند انتهاء العمل اليومي وتدوين صافي المبيعات، اضغط على زر التصفير لبدء حساب يوم جديد من الصفر.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsResetModalOpen(true)}
              data-testid="footer-reset-btn"
              className="w-full sm:w-auto min-h-[48px] px-5 py-3 rounded-xl bg-rose-600 text-white font-bold text-sm hover:bg-rose-700 active:bg-rose-800 flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcwIcon className="w-4 h-4" />
              <span>بدء يوم جديد / تصفير الحساب</span>
            </button>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-stone-200 dark:border-stone-800 bg-white dark:bg-[#1E1916] py-4 mt-8 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500 dark:text-stone-400">
          <span>نظام كاشير ومبيعات محل فوفو للعصائر الطبيعية</span>
          <span>جميع البيانات محفوظة محلياً على المتصفح</span>
        </div>
      </footer>

      {/* Confirmation Modal for Reset */}
      <ResetConfirmModal
        isOpen={isResetModalOpen}
        summary={summary}
        onCancel={() => setIsResetModalOpen(false)}
        onConfirmReset={handleConfirmReset}
      />

      {/* Daily Summary Copyable Report Modal */}
      <DailySummaryModal
        isOpen={isSummaryModalOpen}
        summary={summary}
        shiftStartedAt={salesState.shiftStartedAt}
        onClose={() => setIsSummaryModalOpen(false)}
      />
    </div>
  );
}
