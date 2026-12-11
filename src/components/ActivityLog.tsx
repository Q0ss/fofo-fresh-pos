import React, { useState } from 'react';
import { RotateCcwIcon, ClockIcon, PlusCircleIcon } from './Icons';
import {
  ActivityLogEntry,
  JuiceId,
  JUICE_PRODUCTS,
  formatIQD,
} from '../utils/salesLogic';

interface ActivityLogProps {
  logs: ActivityLogEntry[];
  onUndoLast: () => void;
  onQuickFirstSale: (productId: JuiceId) => void;
}

type FilterOption = 'all' | JuiceId;

export const ActivityLog: React.FC<ActivityLogProps> = ({
  logs,
  onUndoLast,
  onQuickFirstSale,
}) => {
  const [filter, setFilter] = useState<FilterOption>('all');

  const filteredLogs =
    filter === 'all' ? logs : logs.filter((entry) => entry.productId === filter);

  return (
    <section
      aria-labelledby="activity-log-heading"
      className="rounded-2xl bg-white dark:bg-[#1E1916] border border-stone-200 dark:border-stone-800 p-5 md:p-6 transition-colors"
    >
      {/* Header & Filter Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-stone-100 dark:border-stone-800">
        <div>
          <div className="flex items-center gap-2">
            <h2
              id="activity-log-heading"
              className="text-lg font-bold text-stone-900 dark:text-white"
            >
              سجل الحركات الأخير
            </h2>
            <span className="text-xs text-stone-500 dark:text-stone-400 font-num tabular-nums">
              ({logs.length} حركة مسجلة)
            </span>
          </div>
          <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
            توثيق زمني دقيق لكل عملية بيع أو تعديل خلال اليوم لضمان الشفافية
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Interactive Filter Tabs */}
          <div
            role="group"
            aria-label="تصفية سجل الحركات حسب الصنف"
            className="flex items-center gap-1 p-1 bg-stone-100 dark:bg-stone-800/80 rounded-xl"
          >
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[36px] ${
                filter === 'all'
                  ? 'bg-white dark:bg-[#1E1916] text-stone-900 dark:text-white shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
              }`}
            >
              الكل ({logs.length})
            </button>
            {(['banana', 'orange', 'strawberry'] as JuiceId[]).map((id) => {
              const product = JUICE_PRODUCTS[id];
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setFilter(id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[36px] ${
                    filter === id
                      ? 'bg-white dark:bg-[#1E1916] text-stone-900 dark:text-white shadow-xs'
                      : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
                  }`}
                >
                  {product.shortName}
                </button>
              );
            })}
          </div>

          {/* Undo Last Entry Button */}
          <button
            type="button"
            onClick={onUndoLast}
            disabled={logs.length === 0}
            aria-label="تراجع عن آخر حركة مسجلة"
            className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              logs.length > 0
                ? 'border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-200 hover:bg-stone-50 dark:hover:bg-stone-700 active:scale-[0.98] cursor-pointer'
                : 'border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/40 text-stone-300 dark:text-stone-600 cursor-not-allowed'
            }`}
          >
            <RotateCcwIcon className="w-4 h-4" />
            <span>تراجع عن آخر حركة</span>
          </button>
        </div>
      </div>

      {/* Log List or Empty State */}
      {filteredLogs.length === 0 ? (
        <div
          data-testid="activity-empty-state"
          className="py-10 text-center flex flex-col items-center justify-center"
        >
          <ClockIcon className="w-9 h-9 text-stone-300 dark:text-stone-600 mb-2.5" />
          <p className="text-sm font-bold text-stone-700 dark:text-stone-200">
            {logs.length === 0
              ? 'لم يتم تسجيل أي مبيعات لهذا اليوم حتى الآن'
              : 'لا توجد حركات مسجلة لهذا الصنف'}
          </p>
          <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 max-w-md">
            {logs.length === 0
              ? 'اضغط على أي زر من أزرار العصائر في الأعلى لتسجيل أول طلب وسيظهر هنا فوراً بالوقت والسعر.'
              : 'اختر "الكل" لعرض جميع الحركات المسجلة للأصناف الأخرى.'}
          </p>
          {logs.length === 0 && (
            <button
              type="button"
              onClick={() => onQuickFirstSale('orange')}
              className="mt-4 min-h-[44px] px-4 py-2 rounded-xl bg-stone-900 dark:bg-amber-500 text-white dark:text-stone-950 text-xs font-bold flex items-center gap-1.5 hover:bg-stone-800 dark:hover:bg-amber-400 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <PlusCircleIcon className="w-4 h-4" />
              <span>تسجيل بيع تجريبي (عصير برتقال - 2,500 د.ع)</span>
            </button>
          )}
        </div>
      ) : (
        <div className="divide-y divide-stone-100 dark:divide-stone-800 max-h-[380px] overflow-y-auto">
          {filteredLogs.map((entry, idx) => {
            const isSale = entry.type === 'sale';
            const product = JUICE_PRODUCTS[entry.productId];
            return (
              <div
                key={entry.id}
                data-testid={`activity-row-${idx}`}
                className="py-3.5 px-2 flex items-center justify-between gap-4 hover:bg-stone-50/80 dark:hover:bg-stone-800/50 transition-colors rounded-lg"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-xs font-num tabular-nums text-stone-400 dark:text-stone-500 w-7 shrink-0">
                    #{logs.length - logs.indexOf(entry)}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-stone-900 dark:text-stone-100 truncate">
                      {isSale
                        ? `تم بيع ${entry.productName}`
                        : `إنقاص / تصحيح ${entry.productName}`}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                      <span>{isSale ? 'عملية بيع' : 'تعديل بالإنقاص'}</span>
                      <span aria-hidden="true">·</span>
                      <span>سعر الكأس {formatIQD(product.price)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 sm:gap-4 shrink-0 text-left">
                  <span
                    className={`text-sm font-extrabold font-num tabular-nums whitespace-nowrap ${
                      isSale
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {isSale ? `+${formatIQD(entry.amount)}` : formatIQD(entry.amount)}
                  </span>
                  <span aria-hidden="true" className="text-stone-300 dark:text-stone-600">
                    -
                  </span>
                  <span className="text-xs font-semibold font-num tabular-nums text-stone-600 dark:text-stone-400 min-w-[74px] text-left whitespace-nowrap">
                    {entry.formattedTime}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
