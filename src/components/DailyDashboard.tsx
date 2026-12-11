import React from 'react';
import {
  DailySummary,
  JUICE_ORDER,
  formatIQD,
  formatNumber,
  formatArabicDate,
  formatArabicTime,
} from '../utils/salesLogic';

interface DailyDashboardProps {
  summary: DailySummary;
  shiftStartedAt: string;
  lastSaleTime: string | null;
}

export const DailyDashboard: React.FC<DailyDashboardProps> = ({
  summary,
  shiftStartedAt,
  lastSaleTime,
}) => {
  return (
    <section aria-labelledby="daily-dashboard-heading" className="mb-5">
      {/* Main Hero Net Revenue Banner */}
      <div className="rounded-2xl bg-stone-900 dark:bg-[#1E1916] text-white p-5 mb-4 border border-stone-800 dark:border-stone-700/80">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-stone-300 mb-1.5">
              <span id="daily-dashboard-heading" className="font-semibold text-amber-300">
                لوحة الإحصائيات وصافي المبيعات اليومية
              </span>
              <span aria-hidden="true">·</span>
              <span>{formatArabicDate(shiftStartedAt)}</span>
              <span aria-hidden="true">·</span>
              <span>بدء الوردية: {formatArabicTime(shiftStartedAt)}</span>
            </div>

            <div className="flex flex-wrap items-baseline gap-3">
              <span className="text-sm text-stone-300">إجمالي الدخل اليومي الكلي:</span>
              <p
                data-testid="total-daily-revenue"
                className="text-3xl sm:text-4xl font-extrabold font-num tabular-nums tracking-tight text-white whitespace-nowrap"
              >
                {formatIQD(summary.totalRevenue)}
              </p>
            </div>
          </div>

          {/* Right-side summary metrics */}
          <div className="flex flex-wrap items-center gap-5 lg:gap-7 pt-3 lg:pt-0 border-t lg:border-t-0 border-stone-800">
            <div>
              <span className="block text-xs text-stone-400">إجمالي الكاسات المباعة</span>
              <p
                data-testid="hero-total-cups"
                className="text-2xl font-extrabold font-num tabular-nums text-amber-300 mt-0.5 whitespace-nowrap"
              >
                {formatNumber(summary.totalCups)} <span className="text-sm font-normal text-stone-300">كأس</span>
              </p>
            </div>

            <div className="h-9 w-px bg-stone-800 hidden sm:block" aria-hidden="true" />

            <div>
              <span className="block text-xs text-stone-400">متوسط سعر الكأس</span>
              <p className="text-xl font-bold font-num tabular-nums text-stone-100 mt-0.5 whitespace-nowrap">
                {summary.totalCups > 0
                  ? formatIQD(Math.round(summary.totalRevenue / summary.totalCups))
                  : '0 د.ع'}
              </p>
            </div>

            <div className="h-9 w-px bg-stone-800 hidden sm:block" aria-hidden="true" />

            <div>
              <span className="block text-xs text-stone-400">آخر حركة مسجلة</span>
              <p className="text-sm sm:text-base font-semibold font-num tabular-nums text-stone-200 mt-1 whitespace-nowrap">
                {lastSaleTime ?? 'لا توجد مبيعات بعد'}
              </p>
            </div>
          </div>
        </div>

        {/* Visual revenue proportion bar when sales > 0 */}
        {summary.totalRevenue > 0 && (
          <div className="mt-4 pt-3 border-t border-stone-800/90">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-300 mb-1.5">
              <span>توزيع الدخل حسب الصنف</span>
              <div className="flex items-center gap-3 font-num tabular-nums">
                <span>موز: {summary.byProduct.banana.revenueShare}%</span>
                <span>برتقال: {summary.byProduct.orange.revenueShare}%</span>
                <span>فراولة: {summary.byProduct.strawberry.revenueShare}%</span>
              </div>
            </div>
            <div className="w-full h-2 rounded-full bg-stone-800 overflow-hidden flex">
              <div
                style={{ width: `${summary.byProduct.banana.revenueShare}%` }}
                className="bg-amber-400 h-full transition-all duration-200"
                title={`عصير موز: ${summary.byProduct.banana.revenueShare}%`}
              />
              <div
                style={{ width: `${summary.byProduct.orange.revenueShare}%` }}
                className="bg-orange-500 h-full transition-all duration-200"
                title={`عصير برتقال: ${summary.byProduct.orange.revenueShare}%`}
              />
              <div
                style={{ width: `${summary.byProduct.strawberry.revenueShare}%` }}
                className="bg-rose-500 h-full transition-all duration-200"
                title={`عصير فراولة: ${summary.byProduct.strawberry.revenueShare}%`}
              />
            </div>
          </div>
        )}
      </div>

      {/* 4 Sub-Statistical Cards (Banana, Orange, Strawberry, Total Cups) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {JUICE_ORDER.map((id) => {
          const stat = summary.byProduct[id];
          const { product } = stat;
          return (
            <div
              key={id}
              data-testid={`stat-card-${id}`}
              className="rounded-2xl bg-white dark:bg-[#1E1916] border border-stone-200 dark:border-stone-800 p-5 flex flex-col justify-between transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-stone-500 dark:text-stone-400 mb-1.5">
                  <span className="font-bold text-stone-700 dark:text-stone-200">{product.shortName}</span>
                  <span className="font-num tabular-nums">{formatIQD(product.price)} / كأس</span>
                </div>

                <div className="flex items-baseline justify-between gap-2 my-2">
                  <div>
                    <span
                      data-testid={`stat-cups-${id}`}
                      className="text-3xl font-extrabold font-num tabular-nums text-stone-900 dark:text-white"
                    >
                      {formatNumber(stat.count)}
                    </span>
                    <span className="text-xs text-stone-500 dark:text-stone-400 mr-1.5">كأس مباع</span>
                  </div>
                  <span className="text-xs text-stone-500 dark:text-stone-400 font-num tabular-nums">
                    {stat.cupsShare}% من الكاسات
                  </span>
                </div>
              </div>

              <div className="pt-3 mt-2 border-t border-stone-100 dark:border-stone-800 flex items-baseline justify-between">
                <span className="text-xs text-stone-500 dark:text-stone-400">المجموع المالي:</span>
                <span
                  data-testid={`stat-subtotal-${id}`}
                  className={`text-lg font-extrabold font-num tabular-nums ${product.textAccent}`}
                >
                  {formatIQD(stat.subtotal)}
                </span>
              </div>
            </div>
          );
        })}

        {/* Card 4: Total Cups Sold Today */}
        <div
          data-testid="stat-card-total-cups"
          className="rounded-2xl bg-white dark:bg-[#1E1916] border border-stone-200 dark:border-stone-800 p-5 flex flex-col justify-between transition-colors"
        >
          <div>
            <div className="flex items-center justify-between gap-2 text-xs text-stone-500 dark:text-stone-400 mb-1.5">
              <span className="font-bold text-stone-800 dark:text-stone-200">إجمالي الكاسات المباعة لليوم</span>
              <span>جميع الأصناف</span>
            </div>

            <div className="flex items-baseline justify-between gap-2 my-2">
              <div>
                <span
                  data-testid="stat-total-cups"
                  className="text-3xl font-extrabold font-num tabular-nums text-stone-900 dark:text-white"
                >
                  {formatNumber(summary.totalCups)}
                </span>
                <span className="text-xs text-stone-500 dark:text-stone-400 mr-1.5">كأس إجمالاً</span>
              </div>
              <span className="text-xs text-stone-500 dark:text-stone-400 font-num tabular-nums">
                ٣ أصناف
              </span>
            </div>
          </div>

          <div className="pt-3 mt-2 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between text-xs text-stone-600 dark:text-stone-400 font-num tabular-nums">
            <span>موز: {formatNumber(summary.byProduct.banana.count)}</span>
            <span aria-hidden="true">·</span>
            <span>برتقال: {formatNumber(summary.byProduct.orange.count)}</span>
            <span aria-hidden="true">·</span>
            <span>فراولة: {formatNumber(summary.byProduct.strawberry.count)}</span>
          </div>
        </div>
      </div>
    </section>
  );
};
