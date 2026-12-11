import React, { useState } from 'react';
import {
  ActivityLogEntry,
  ShiftArchiveEntry,
  calculateSummaryFromCounts,
  formatArabicDate,
  formatArabicTime,
  formatIQD,
  formatNumber,
  generateInventoryReportText,
} from '../utils/salesLogic';

interface ActivityLogProps {
  logs: ActivityLogEntry[];
  archive: ShiftArchiveEntry[];
  onUndoLast: () => void;
  onDeleteArchiveEntry: (id: string) => void;
  onGoToCashier: () => void;
  onNotify: (msg: string) => void;
}

type LogSubTab = 'today' | 'archive';
type LogFilter = 'all' | 'order' | 'instant' | 'decrement';

export const ActivityLog: React.FC<ActivityLogProps> = ({
  logs,
  archive,
  onUndoLast,
  onDeleteArchiveEntry,
  onGoToCashier,
  onNotify,
}) => {
  const [subTab, setSubTab] = useState<LogSubTab>('today');
  const [filter, setFilter] = useState<LogFilter>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredLogs =
    filter === 'all' ? logs : logs.filter((entry) => entry.type === filter);

  const handleCopyArchive = async (entry: ShiftArchiveEntry) => {
    const summary = calculateSummaryFromCounts(entry.counts, entry.ordersCount);
    const report = generateInventoryReportText(
      summary,
      entry.shiftStartedAt,
      entry.shiftEndedAt
    );
    try {
      await navigator.clipboard.writeText(report);
      setCopiedId(entry.id);
      onNotify('تم نسخ تقرير الوردية السابقة بنجاح');
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === entry.id ? null : prev));
      }, 2000);
    } catch {
      onNotify('تعذر النسخ التلقائي. تأكد من صلاحية الحافظة.');
    }
  };

  return (
    <section
      aria-labelledby="activity-log-heading"
      className="rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-4 sm:p-6 shadow-xs overflow-x-hidden"
    >
      {/* Top Sub-Tab Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div>
          <h2
            id="activity-log-heading"
            className="text-lg sm:text-xl font-extrabold text-light-on-surface dark:text-dark-on-surface"
          >
            سجل الحركات وأرشيف الأيام
          </h2>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            توثيق زمني لكل طلب وعملية بيع فورية أو تعديل، مع حفظ تلقائي لملخصات الأيام السابقة
          </p>
        </div>

        <div
          className="inline-flex items-center bg-light-surface-container dark:bg-dark-surface-container rounded-full p-1 border border-light-outline-variant dark:border-dark-outline-variant self-start"
          role="tablist"
          aria-label="التبديل بين سجل اليوم والأرشيف"
        >
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'today'}
            onClick={() => setSubTab('today')}
            className={`min-h-[40px] px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
              subTab === 'today'
                ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-highest text-light-on-surface dark:text-dark-on-surface shadow-xs'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            حركات اليوم ({formatNumber(logs.length)})
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'archive'}
            onClick={() => setSubTab('archive')}
            className={`min-h-[40px] px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
              subTab === 'archive'
                ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-highest text-light-on-surface dark:text-dark-on-surface shadow-xs'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            أرشيف الأيام ({formatNumber(archive.length)})
          </button>
        </div>
      </div>

      {subTab === 'today' ? (
        <div className="pt-4">
          {/* Filters & Undo Action */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div
              className="flex items-center gap-1.5 overflow-x-auto no-scrollbar"
              role="group"
              aria-label="تصفية حركات اليوم"
            >
              {(
                [
                  { id: 'all', label: `الكل (${logs.length})` },
                  { id: 'order', label: 'طلبات السلة' },
                  { id: 'instant', label: 'بيع فوري' },
                  { id: 'decrement', label: 'تعديلات الإنقاص' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={filter === opt.id}
                  onClick={() => setFilter(opt.id)}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filter === opt.id
                      ? 'bg-gradient-to-l from-tangerine-start to-tangerine-end dark:from-dark-primary dark:to-dark-primary text-white dark:text-dark-on-primary'
                      : 'bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onUndoLast}
              disabled={logs.length === 0}
              data-testid="undo-last-btn"
              className={`min-h-[44px] px-4 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                logs.length > 0
                  ? 'border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:bg-light-error-container dark:hover:bg-dark-error-container hover:text-light-on-error-container dark:hover:text-dark-on-error-container active:scale-[0.98] cursor-pointer'
                  : 'border-light-outline-variant/60 dark:border-dark-outline-variant/50 text-light-outline/50 dark:text-dark-outline/40 cursor-not-allowed'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                undo
              </span>
              <span>تراجع عن آخر حركة</span>
            </button>
          </div>

          {filteredLogs.length === 0 ? (
            <div
              data-testid="activity-empty-state"
              className="py-12 text-center flex flex-col items-center justify-center gap-2.5"
            >
              <div className="w-12 h-12 rounded-2xl bg-light-surface-container dark:bg-dark-surface-container flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                  history
                </span>
              </div>
              <p className="text-sm font-extrabold text-light-on-surface dark:text-dark-on-surface">
                {logs.length === 0
                  ? 'لم يتم تسجيل أي مبيعات اليوم بعد'
                  : 'لا توجد حركات مطابقة لهذا التصنيف'}
              </p>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-md">
                {logs.length === 0
                  ? 'ابدأ بإضافة أصناف إلى سلة الطلب أو استخدم البيع الفوري من شاشة الكاشير لتظهر العمليات هنا بالوقت والتفاصيل.'
                  : 'اختر "الكل" لعرض جميع حركات الوردية الحالية.'}
              </p>
              {logs.length === 0 && (
                <button
                  type="button"
                  onClick={onGoToCashier}
                  className="mt-2 min-h-[44px] px-4 py-2 rounded-xl bg-gradient-to-l from-tangerine-start to-tangerine-end dark:from-dark-primary dark:to-dark-primary text-white dark:text-dark-on-primary text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    point_of_sale
                  </span>
                  <span>الانتقال إلى الكاشير</span>
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant max-h-[520px] overflow-y-auto cart-scroll">
              {filteredLogs.map((entry, idx) => {
                const isDecrement = entry.type === 'decrement';
                const isOrder = entry.type === 'order';
                const itemsSummary = entry.items
                  .map((item) =>
                    item.quantity > 1
                      ? `${item.productName} ×${item.quantity}`
                      : item.productName
                  )
                  .join('، ');

                return (
                  <div
                    key={entry.id}
                    data-testid={`activity-row-${idx}`}
                    className="py-3.5 px-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors rounded-xl"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          isDecrement
                            ? 'bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container'
                            : isOrder
                              ? 'bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container'
                              : 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[20px] icon-filled" aria-hidden="true">
                          {isDecrement
                            ? 'remove_circle'
                            : isOrder
                              ? 'receipt_long'
                              : 'bolt'}
                        </span>
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-extrabold text-light-on-surface dark:text-dark-on-surface">
                            {isDecrement
                              ? `إنقاص: ${itemsSummary}`
                              : isOrder
                                ? `طلب #${entry.orderNumber}: ${itemsSummary}`
                                : `بيع فوري #${entry.orderNumber}: ${itemsSummary}`}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5 tabular-nums">
                          <span>
                            {isDecrement
                              ? 'تصحيح بالإنقاص'
                              : isOrder
                                ? `سلة طلب (${formatNumber(entry.totalUnits)} أصناف)`
                                : 'بيع فوري مباشر'}
                          </span>
                          {entry.paidAmount !== undefined &&
                            entry.changeAmount !== undefined &&
                            entry.changeAmount >= 0 && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>
                                  المدفوع {formatIQD(entry.paidAmount)} (الباقي{' '}
                                  {formatIQD(entry.changeAmount)})
                                </span>
                              </>
                            )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 pr-13 sm:pr-0">
                      <span
                        className={`text-sm font-extrabold tabular-nums ${
                          isDecrement
                            ? 'text-light-error dark:text-dark-error'
                            : 'text-light-tertiary dark:text-dark-tertiary'
                        }`}
                      >
                        {isDecrement
                          ? formatIQD(entry.totalAmount)
                          : `+${formatIQD(entry.totalAmount)}`}
                      </span>
                      <span className="text-xs font-bold tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant min-w-[78px] text-left">
                        {entry.formattedTime}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* Past Shifts Archive Tab */
        <div className="pt-4">
          {archive.length === 0 ? (
            <div className="py-12 text-center flex flex-col items-center justify-center gap-2">
              <div className="w-12 h-12 rounded-2xl bg-light-surface-container dark:bg-dark-surface-container flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                  inventory
                </span>
              </div>
              <p className="text-sm font-extrabold text-light-on-surface dark:text-dark-on-surface">
                لا توجد ورديات مؤرشفة بعد
              </p>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-md">
                عند إنهاء اليوم والضغط على زر «يوم جديد»، سيتم حفظ ملخص مبيعات اليوم تلقائياً هنا للرجوع إليه لاحقاً.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {archive.map((entry) => (
                <article
                  key={entry.id}
                  className="rounded-2xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-extrabold text-light-on-surface dark:text-dark-on-surface">
                        {formatArabicDate(entry.shiftStartedAt)}
                      </h3>
                      <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums mt-0.5">
                        من {formatArabicTime(entry.shiftStartedAt)} إلى{' '}
                        {formatArabicTime(entry.shiftEndedAt)}
                      </p>
                    </div>
                    <span className="text-base font-black text-light-tertiary dark:text-dark-tertiary tabular-nums">
                      {formatIQD(entry.totalRevenue)}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container p-2.5 border border-light-outline-variant/70 dark:border-dark-outline-variant">
                      <span className="block text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        العصائر
                      </span>
                      <span className="font-extrabold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        {formatNumber(entry.juicesCount)} كأس ({formatIQD(entry.juicesRevenue)})
                      </span>
                    </div>
                    <div className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container p-2.5 border border-light-outline-variant/70 dark:border-dark-outline-variant">
                      <span className="block text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        الحلويات
                      </span>
                      <span className="font-extrabold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        {formatNumber(entry.dessertsCount)} قطعة ({formatIQD(entry.dessertsRevenue)})
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleCopyArchive(entry)}
                      className="flex-1 min-h-[42px] px-3 py-2 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface text-xs font-bold flex items-center justify-center gap-1.5 hover:border-tangerine-start dark:hover:border-dark-primary transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                        {copiedId === entry.id ? 'check' : 'content_copy'}
                      </span>
                      <span>
                        {copiedId === entry.id ? 'تم النسخ' : 'نسخ تقرير الوردية'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteArchiveEntry(entry.id)}
                      aria-label="حذف هذا السجل من الأرشيف"
                      className="min-h-[42px] min-w-[42px] rounded-xl border border-light-outline-variant dark:border-dark-outline-variant text-light-error dark:text-dark-error hover:bg-light-error-container dark:hover:bg-dark-error-container flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        delete_outline
                      </span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
