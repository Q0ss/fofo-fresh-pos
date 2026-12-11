import React from 'react';
import { AlertTriangleIcon, CloseIcon, TrashIcon } from './Icons';
import { DailySummary, formatIQD, formatNumber } from '../utils/salesLogic';

interface ResetConfirmModalProps {
  isOpen: boolean;
  summary: DailySummary;
  onCancel: () => void;
  onConfirmReset: () => void;
}

export const ResetConfirmModal: React.FC<ResetConfirmModalProps> = ({
  isOpen,
  summary,
  onCancel,
  onConfirmReset,
}) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-modal-title"
      aria-describedby="reset-modal-description"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 dark:bg-black/75 backdrop-blur-xs"
    >
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#1E1916] border border-stone-200 dark:border-stone-800 p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0">
              <AlertTriangleIcon className="w-6 h-6" />
            </div>
            <div>
              <h3
                id="reset-modal-title"
                className="text-lg font-extrabold text-stone-900 dark:text-white"
              >
                هل أنت متأكد من تصفير مبيعات اليوم؟
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                إجراء بدء يوم جديد وتصفير العدادات الحالية
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="إغلاق نافذة التأكيد"
            className="min-h-[40px] min-w-[40px] rounded-lg text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 flex items-center justify-center transition-colors cursor-pointer"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        <p
          id="reset-modal-description"
          className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed mb-4"
        >
          سيؤدي هذا الإجراء إلى مسح جميع المبيعات المسجلة لليوم الحالي وتصفير
          العدادات وسجل الحركات للبدء بيوم عمل جديد. لا يمكن التراجع بعد التأكيد.
        </p>

        {/* Summary of what is about to be cleared */}
        <div className="rounded-xl bg-stone-50 dark:bg-stone-900/80 border border-stone-200 dark:border-stone-700 p-4 mb-6">
          <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400 mb-2">
            <span>ملخص الحساب الحالي الذي سيتم تصفيره:</span>
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <div>
              <span className="text-xs text-stone-500 dark:text-stone-400">إجمالي الدخل: </span>
              <span className="text-base font-extrabold font-num tabular-nums text-stone-900 dark:text-white">
                {formatIQD(summary.totalRevenue)}
              </span>
            </div>
            <div>
              <span className="text-xs text-stone-500 dark:text-stone-400">إجمالي الكاسات: </span>
              <span className="text-base font-extrabold font-num tabular-nums text-stone-900 dark:text-white">
                {formatNumber(summary.totalCups)} كأس
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-800 dark:text-stone-200 font-bold text-sm hover:bg-stone-50 dark:hover:bg-stone-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            إلغاء الأمر
          </button>
          <button
            type="button"
            onClick={onConfirmReset}
            data-testid="confirm-reset-btn"
            className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl bg-rose-600 text-white font-bold text-sm hover:bg-rose-700 active:bg-rose-800 flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <TrashIcon className="w-4 h-4" />
            <span>نعم، تصفير الحساب</span>
          </button>
        </div>
      </div>
    </div>
  );
};
