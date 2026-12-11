import React, { useState } from 'react';
import { CloseIcon, CopyIcon, CheckIcon, FileTextIcon } from './Icons';
import {
  DailySummary,
  JUICE_ORDER,
  formatIQD,
  formatNumber,
  formatArabicDate,
  formatArabicTime,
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

  if (!isOpen) return null;

  const generateReportText = () => {
    const lines = [
      '📊 تقرير مبيعات محل فوفو للعصائر الطبيعية',
      `التاريخ: ${formatArabicDate(shiftStartedAt)}`,
      `بداية الوردية: ${formatArabicTime(shiftStartedAt)}`,
      '----------------------------------------',
      `🍌 عصير موز: ${summary.byProduct.banana.count} كأس (${formatIQD(summary.byProduct.banana.subtotal)})`,
      `🍊 عصير برتقال: ${summary.byProduct.orange.count} كأس (${formatIQD(summary.byProduct.orange.subtotal)})`,
      `🍓 عصير فراولة: ${summary.byProduct.strawberry.count} كأس (${formatIQD(summary.byProduct.strawberry.subtotal)})`,
      '----------------------------------------',
      `إجمالي الكاسات المباعة: ${summary.totalCups} كأس`,
      `إجمالي الدخل اليومي الكلي: ${formatIQD(summary.totalRevenue)}`,
    ];
    return lines.join('\n');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generateReportText());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="summary-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 dark:bg-black/75 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#1E1916] border border-stone-200 dark:border-stone-800 p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-stone-100 dark:border-stone-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 flex items-center justify-center text-amber-700 dark:text-amber-400 shrink-0">
              <FileTextIcon className="w-5 h-5" />
            </div>
            <div>
              <h3
                id="summary-modal-title"
                className="text-lg font-extrabold text-stone-900 dark:text-white"
              >
                ملخص جرد المبيعات اليومية
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                جاهز للنسخ والإرسال للمالك عبر واتساب أو تيليجرام قبل تصفير اليوم
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة التقرير"
            className="min-h-[40px] min-w-[40px] rounded-lg text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 flex items-center justify-center transition-colors cursor-pointer"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="my-5 rounded-xl bg-stone-50 dark:bg-stone-900/80 border border-stone-200 dark:border-stone-700 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400 pb-2 border-b border-stone-200 dark:border-stone-700">
            <span>{formatArabicDate(shiftStartedAt)}</span>
            <span>وقت البدء: {formatArabicTime(shiftStartedAt)}</span>
          </div>

          {JUICE_ORDER.map((id) => {
            const stat = summary.byProduct[id];
            return (
              <div
                key={id}
                className="flex items-center justify-between text-sm py-1"
              >
                <span className="font-bold text-stone-800 dark:text-stone-200">
                  {stat.product.shortName} ({formatNumber(stat.count)} كأس)
                </span>
                <span className="font-bold font-num tabular-nums text-stone-900 dark:text-white">
                  {formatIQD(stat.subtotal)}
                </span>
              </div>
            );
          })}

          <div className="pt-3 border-t border-stone-200 dark:border-stone-700 flex items-baseline justify-between">
            <span className="text-sm font-bold text-stone-700 dark:text-stone-200">
              إجمالي الكاسات ({formatNumber(summary.totalCups)} كأس)
            </span>
            <span className="text-xl font-extrabold font-num tabular-nums text-emerald-700 dark:text-emerald-400">
              {formatIQD(summary.totalRevenue)}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[46px] px-4 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-200 font-bold text-sm hover:bg-stone-50 dark:hover:bg-stone-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            إغلاق
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="flex-1 min-h-[46px] px-4 py-2 rounded-xl bg-stone-900 dark:bg-amber-500 text-white dark:text-stone-950 font-bold text-sm hover:bg-stone-800 dark:hover:bg-amber-400 flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <CheckIcon className="w-4 h-4 text-emerald-400 dark:text-stone-950" />
                <span>تم نسخ التقرير بنجاح</span>
              </>
            ) : (
              <>
                <CopyIcon className="w-4 h-4" />
                <span>نسخ التقرير النصي</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
