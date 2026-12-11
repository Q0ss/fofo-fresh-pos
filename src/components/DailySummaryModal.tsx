import React, { useEffect, useState } from 'react';
import {
  DailySummary,
  formatArabicDate,
  formatArabicTime,
  formatIQD,
  formatNumber,
  generateInventoryReportText,
} from '../utils/salesLogic';

interface DailySummaryModalProps {
  isOpen: boolean;
  summary: DailySummary;
  shiftStartedAt: string;
  onClose: () => void;
}

export const DailySummaryModal: React.FC<DailySummaryModalProps> = ({
  isOpen,
  summary,
  shiftStartedAt,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      const text = generateInventoryReportText(summary, shiftStartedAt);
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="summary-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-cocoa-espresso/65 dark:bg-black/75 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[90vh] flex flex-col rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant shadow-xl overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-2xl icon-filled" aria-hidden="true">
                receipt_long
              </span>
            </div>
            <div>
              <h3
                id="summary-modal-title"
                className="text-lg font-extrabold text-light-on-surface dark:text-dark-on-surface"
              >
                ملخص جرد فوفو فريش اليومي
              </h3>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                جاهز للنسخ والإرسال عبر واتساب أو تيليجرام قبل إغلاق اليوم
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة التقرير"
            className="min-h-[44px] min-w-[44px] rounded-xl text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container flex items-center justify-center transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {/* Scrollable Report Body */}
        <div className="p-5 overflow-y-auto cart-scroll space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant pb-2 border-b border-light-outline-variant dark:border-dark-outline-variant">
            <span>{formatArabicDate(shiftStartedAt)}</span>
            <span className="tabular-nums">بدء الوردية: {formatArabicTime(shiftStartedAt)}</span>
          </div>

          {/* Juices Group */}
          <div className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs font-extrabold pb-1.5 border-b border-light-outline-variant/70 dark:border-dark-outline-variant">
              <span className="text-light-secondary dark:text-dark-secondary">
                العصائر الطبيعية ({formatNumber(summary.juicesCount)} كأس)
              </span>
              <span className="tabular-nums text-light-on-surface dark:text-dark-on-surface">
                {formatIQD(summary.juicesRevenue)}
              </span>
            </div>
            {summary.juicesList.map((stat) => (
              <div
                key={stat.product.id}
                className={`flex items-center justify-between text-sm ${
                  stat.count === 0
                    ? 'text-light-on-surface-variant/60 dark:text-dark-on-surface-variant/50'
                    : 'text-light-on-surface dark:text-dark-on-surface font-bold'
                }`}
              >
                <span>
                  {stat.product.name} ({formatNumber(stat.count)} {stat.product.unitLabel})
                </span>
                <span className="tabular-nums">{formatIQD(stat.subtotal)}</span>
              </div>
            ))}
          </div>

          {/* Desserts Group */}
          <div className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs font-extrabold pb-1.5 border-b border-light-outline-variant/70 dark:border-dark-outline-variant">
              <span className="text-light-primary dark:text-dark-primary">
                الحلويات الطازجة ({formatNumber(summary.dessertsCount)} قطعة)
              </span>
              <span className="tabular-nums text-light-on-surface dark:text-dark-on-surface">
                {formatIQD(summary.dessertsRevenue)}
              </span>
            </div>
            {summary.dessertsList.map((stat) => (
              <div
                key={stat.product.id}
                className={`flex items-center justify-between text-sm ${
                  stat.count === 0
                    ? 'text-light-on-surface-variant/60 dark:text-dark-on-surface-variant/50'
                    : 'text-light-on-surface dark:text-dark-on-surface font-bold'
                }`}
              >
                <span>
                  {stat.product.name} ({formatNumber(stat.count)} {stat.product.unitLabel})
                </span>
                <span className="tabular-nums">{formatIQD(stat.subtotal)}</span>
              </div>
            ))}
          </div>

          {/* Grand Total */}
          <div className="rounded-xl bg-light-tertiary-container dark:bg-dark-tertiary-container p-4 flex items-baseline justify-between gap-2">
            <div>
              <span className="block text-xs font-bold text-light-on-tertiary-container dark:text-dark-on-tertiary-container">
                إجمالي الدخل اليومي الكلي
              </span>
              <span className="text-xs text-light-on-tertiary-container/80 dark:text-dark-on-tertiary-container/80 tabular-nums">
                {formatNumber(summary.totalUnits)} صنف ({formatNumber(summary.ordersCount)} عملية بيع)
              </span>
            </div>
            <span className="text-2xl font-black tabular-nums text-light-on-tertiary-container dark:text-dark-on-tertiary-container">
              {formatIQD(summary.totalRevenue)}
            </span>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[48px] px-4 py-2 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-bold text-sm hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors cursor-pointer whitespace-nowrap"
          >
            إغلاق
          </button>

          <button
            type="button"
            onClick={handleCopy}
            data-testid="copy-report-btn"
            className="flex-1 min-h-[48px] px-4 py-2 rounded-xl bg-gradient-to-l from-tangerine-start to-pomegranate-crimson dark:from-dark-primary dark:to-dark-primary text-white dark:text-dark-on-primary font-extrabold text-sm flex items-center justify-center gap-2 hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {copied ? 'check_circle' : 'content_copy'}
            </span>
            <span>{copied ? 'تم نسخ التقرير بنجاح' : 'نسخ التقرير النصي للواتساب'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
