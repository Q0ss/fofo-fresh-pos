import React, { useEffect } from 'react';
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
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  const hasSales = summary.totalUnits > 0 || summary.totalRevenue > 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-modal-title"
      aria-describedby="reset-modal-description"
      onClick={onCancel}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-cocoa-espresso/65 dark:bg-black/75 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-5 sm:p-6 shadow-xl"
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-2xl icon-filled" aria-hidden="true">
                restart_alt
              </span>
            </div>
            <div>
              <h3
                id="reset-modal-title"
                className="text-lg font-extrabold text-light-on-surface dark:text-dark-on-surface"
              >
                بدء يوم عمل جديد وتصفير العدادات
              </h3>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                إغلاق الوردية الحالية لمتجر فوفو فريش
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="إغلاق نافذة التأكيد"
            className="min-h-[44px] min-w-[44px] rounded-xl text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container flex items-center justify-center transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <p
          id="reset-modal-description"
          className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed mb-4"
        >
          {hasSales
            ? 'سيتم حفظ ملخص مبيعات اليوم تلقائياً في «أرشيف الأيام» قبل تصفير العدادات وسجل الحركات لبدء وردية جديدة من الصفر.'
            : 'سيتم إعادة ضبط وقت بداية الوردية وتفريغ السلة لبدء يوم جديد.'}
        </p>

        <div className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-4 mb-5 space-y-2">
          <div className="flex items-baseline justify-between">
            <span className="text-xs font-bold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              إجمالي الدخل الحالي:
            </span>
            <span className="text-lg font-black tabular-nums text-light-tertiary dark:text-dark-tertiary">
              {formatIQD(summary.totalRevenue)}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums pt-1 border-t border-light-outline-variant/60 dark:border-dark-outline-variant">
            <span>العصائر: {formatNumber(summary.juicesCount)} كأس</span>
            <span>الحلويات: {formatNumber(summary.dessertsCount)} قطعة</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-bold text-sm hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors cursor-pointer"
          >
            إلغاء
          </button>
          <button
            type="button"
            onClick={onConfirmReset}
            data-testid="confirm-reset-btn"
            className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl bg-light-error text-white font-extrabold text-sm hover:brightness-110 active:scale-[0.98] flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              restart_alt
            </span>
            <span>نعم، بدء يوم جديد</span>
          </button>
        </div>
      </div>
    </div>
  );
};
