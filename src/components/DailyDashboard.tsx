import React, { useState } from 'react';
import {
  DailySummary,
  ProductId,
  formatArabicDate,
  formatArabicTime,
  formatIQD,
  formatNumber,
} from '../utils/salesLogic';

interface DailyDashboardProps {
  summary: DailySummary;
  shiftStartedAt: string;
  lastSaleTime: string | null;
  onInstantSale: (productId: ProductId) => void;
  onDecrementSale: (productId: ProductId) => void;
  onGoToCashier: () => void;
}

type BreakdownFilter = 'all' | 'sold' | 'juices' | 'desserts';

export const DailyDashboard: React.FC<DailyDashboardProps> = ({
  summary,
  shiftStartedAt,
  lastSaleTime,
  onInstantSale,
  onDecrementSale,
  onGoToCashier,
}) => {
  const [filter, setFilter] = useState<BreakdownFilter>('all');

  const filteredStats = summary.productList.filter((stat) => {
    if (filter === 'sold') return stat.count > 0;
    if (filter === 'juices') return stat.product.category === 'juices';
    if (filter === 'desserts') return stat.product.category === 'desserts';
    return true;
  });

  const avgOrderValue =
    summary.ordersCount > 0
      ? Math.round(summary.totalRevenue / summary.ordersCount)
      : 0;

  return (
    <section aria-labelledby="daily-dashboard-heading" className="flex flex-col gap-5">
      {/* Main Hero Revenue Banner (Warm Espresso Surface) */}
      <div className="rounded-2xl bg-cocoa-espresso dark:bg-dark-surface-container-lowest text-white p-5 sm:p-6 border border-dark-outline-variant shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-dark-on-surface-variant mb-2">
              <span id="daily-dashboard-heading" className="font-bold text-dark-primary">
                إحصائيات مبيعات فوفو فريش اليومية
              </span>
              <span aria-hidden="true">·</span>
              <span>{formatArabicDate(shiftStartedAt)}</span>
              <span aria-hidden="true">·</span>
              <span>بدء الوردية: {formatArabicTime(shiftStartedAt)}</span>
            </div>

            <div className="flex flex-wrap items-baseline gap-3">
              <span className="text-sm text-dark-on-surface-variant font-semibold">
                إجمالي الدخل اليومي:
              </span>
              <p
                data-testid="total-daily-revenue"
                className="text-3xl sm:text-4xl font-black tabular-nums tracking-tight text-white"
              >
                {formatIQD(summary.totalRevenue)}
              </p>
            </div>
          </div>

          {/* Right-side summary metrics */}
          <div className="grid grid-cols-3 gap-4 sm:gap-6 pt-4 lg:pt-0 border-t lg:border-t-0 border-dark-outline-variant">
            <div>
              <span className="block text-xs text-dark-on-surface-variant">إجمالي المبيعات</span>
              <p
                data-testid="hero-total-units"
                className="text-xl sm:text-2xl font-extrabold tabular-nums text-dark-tertiary mt-0.5"
              >
                {formatNumber(summary.totalUnits)}
              </p>
              <span className="text-[11px] text-dark-on-surface-variant">
                {formatNumber(summary.juicesCount)} كأس · {formatNumber(summary.dessertsCount)} قطعة
              </span>
            </div>

            <div>
              <span className="block text-xs text-dark-on-surface-variant">متوسط الطلب</span>
              <p className="text-lg sm:text-xl font-extrabold tabular-nums text-white mt-0.5">
                {formatIQD(avgOrderValue)}
              </p>
              <span className="text-[11px] text-dark-on-surface-variant tabular-nums">
                {formatNumber(summary.ordersCount)} عملية بيع
              </span>
            </div>

            <div>
              <span className="block text-xs text-dark-on-surface-variant">آخر حركة</span>
              <p className="text-sm sm:text-base font-bold tabular-nums text-dark-primary mt-1.5">
                {lastSaleTime ?? 'لا توجد بعد'}
              </p>
            </div>
          </div>
        </div>

        {/* Category Split Proportion Bar (Juices vs Desserts) */}
        {summary.totalRevenue > 0 && (
          <div className="mt-5 pt-4 border-t border-dark-outline-variant">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-dark-on-surface-variant mb-2">
              <span className="font-bold text-white">توزيع الدخل بين العصائر والحلويات</span>
              <div className="flex items-center gap-4 tabular-nums font-bold">
                <span className="flex items-center gap-1.5 text-white">
                  <span className="w-2.5 h-2.5 rounded-full bg-pomegranate-crimson" aria-hidden="true" />
                  العصائر: {summary.juicesRevenueShare}% ({formatIQD(summary.juicesRevenue)})
                </span>
                <span className="flex items-center gap-1.5 text-white">
                  <span className="w-2.5 h-2.5 rounded-full bg-dark-primary" aria-hidden="true" />
                  الحلويات: {summary.dessertsRevenueShare}% ({formatIQD(summary.dessertsRevenue)})
                </span>
              </div>
            </div>
            <div className="w-full h-2.5 rounded-full bg-dark-surface-container-high overflow-hidden flex">
              <div
                style={{ width: `${summary.juicesRevenueShare}%` }}
                className="bg-pomegranate-crimson h-full transition-all duration-200"
                title={`العصائر: ${summary.juicesRevenueShare}%`}
              />
              <div
                style={{ width: `${summary.dessertsRevenueShare}%` }}
                className="bg-dark-primary h-full transition-all duration-200"
                title={`الحلويات: ${summary.dessertsRevenueShare}%`}
              />
            </div>
          </div>
        )}
      </div>

      {/* 3 Category & Top-Seller Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Juices KPI */}
        <div className="rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-extrabold text-light-on-surface dark:text-dark-on-surface flex items-center gap-2">
              <span className="material-symbols-outlined text-pomegranate-crimson dark:text-dark-secondary icon-filled" aria-hidden="true">
                local_drink
              </span>
              العصائر الطبيعية
            </span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container tabular-nums">
              {summary.juicesRevenueShare}% من الدخل
            </span>
          </div>
          <div className="flex items-baseline justify-between">
            <div>
              <span className="text-3xl font-black text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {formatNumber(summary.juicesCount)}
              </span>
              <span className="text-xs font-bold text-light-on-surface-variant dark:text-dark-on-surface-variant mr-1.5">
                كأس مباع
              </span>
            </div>
            <span className="text-lg font-extrabold text-light-secondary dark:text-dark-secondary tabular-nums">
              {formatIQD(summary.juicesRevenue)}
            </span>
          </div>
        </div>

        {/* Desserts KPI */}
        <div className="rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-extrabold text-light-on-surface dark:text-dark-on-surface flex items-center gap-2">
              <span className="material-symbols-outlined text-tangerine-start dark:text-dark-primary icon-filled" aria-hidden="true">
                cookie
              </span>
              الحلويات الطازجة
            </span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container tabular-nums">
              {summary.dessertsRevenueShare}% من الدخل
            </span>
          </div>
          <div className="flex items-baseline justify-between">
            <div>
              <span className="text-3xl font-black text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {formatNumber(summary.dessertsCount)}
              </span>
              <span className="text-xs font-bold text-light-on-surface-variant dark:text-dark-on-surface-variant mr-1.5">
                قطعة مباعة
              </span>
            </div>
            <span className="text-lg font-extrabold text-light-primary dark:text-dark-primary tabular-nums">
              {formatIQD(summary.dessertsRevenue)}
            </span>
          </div>
        </div>

        {/* Top Seller Card */}
        <div className="rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-extrabold text-light-on-surface dark:text-dark-on-surface flex items-center gap-2">
              <span className="material-symbols-outlined text-light-tertiary dark:text-dark-tertiary icon-filled" aria-hidden="true">
                trending_up
              </span>
              الأكثر مبيعاً اليوم
            </span>
            {summary.topSeller && (
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container tabular-nums">
                {summary.topSeller.revenueShare}% من الدخل
              </span>
            )}
          </div>

          {summary.topSeller ? (
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={summary.topSeller.product.image}
                  alt={summary.topSeller.product.name}
                  className="w-12 h-12 rounded-xl object-cover border border-light-outline-variant dark:border-dark-outline-variant shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-base font-extrabold text-light-on-surface dark:text-dark-on-surface truncate">
                    {summary.topSeller.product.name}
                  </p>
                  <p className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {formatNumber(summary.topSeller.count)} {summary.topSeller.product.unitLabel}
                  </p>
                </div>
              </div>
              <span className="text-base font-extrabold text-light-tertiary dark:text-dark-tertiary tabular-nums shrink-0">
                {formatIQD(summary.topSeller.subtotal)}
              </span>
            </div>
          ) : (
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              سيظهر الصنف الأكثر طلباً تلقائياً بمجرد تسجيل أول عملية بيع.
            </p>
          )}
        </div>
      </div>

      {/* Compact Per-Item Breakdown Table/List (12 Items) */}
      <div className="rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-light-outline-variant dark:border-dark-outline-variant">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-light-on-surface dark:text-dark-on-surface">
              تفاصيل المبيعات حسب الصنف
            </h3>
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
              جرد فوري لجميع الأصناف مع إمكانية التعديل المباشر (+ / -)
            </p>
          </div>

          <div
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar"
            role="group"
            aria-label="تصفية تفاصيل الأصناف"
          >
            {(
              [
                { id: 'all', label: 'الكل (12)' },
                { id: 'sold', label: 'المباع فقط' },
                { id: 'juices', label: 'العصائر' },
                { id: 'desserts', label: 'الحلويات' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={filter === opt.id}
                onClick={() => setFilter(opt.id)}
                className={`min-h-[38px] px-3 py-1.5 rounded-full text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === opt.id
                    ? 'bg-gradient-to-l from-tangerine-start to-tangerine-end dark:from-dark-primary dark:to-dark-primary text-white dark:text-dark-on-primary'
                    : 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {filteredStats.length === 0 ? (
          <div className="py-10 text-center flex flex-col items-center gap-2.5">
            <span className="material-symbols-outlined text-3xl text-light-on-surface-variant dark:text-dark-on-surface-variant" aria-hidden="true">
              inventory_2
            </span>
            <p className="text-sm font-bold text-light-on-surface dark:text-dark-on-surface">
              لا توجد مبيعات مسجلة ضمن هذا التصنيف بعد
            </p>
            <button
              type="button"
              onClick={onGoToCashier}
              className="mt-1 min-h-[44px] px-4 py-2 rounded-xl bg-gradient-to-l from-tangerine-start to-tangerine-end dark:from-dark-primary dark:to-dark-primary text-white dark:text-dark-on-primary text-xs font-bold cursor-pointer"
            >
              العودة إلى الكاشير لتسجيل طلب
            </button>
          </div>
        ) : (
          <div className="divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant mt-1">
            {filteredStats.map((stat) => {
              const { product } = stat;
              return (
                <div
                  key={product.id}
                  className="py-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-11 h-11 rounded-xl object-cover border border-light-outline-variant dark:border-dark-outline-variant shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-extrabold text-light-on-surface dark:text-dark-on-surface truncate">
                          {product.name}
                        </span>
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {product.category === 'juices' ? 'عصير' : 'حلوى'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="w-24 sm:w-32 h-1.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">
                          <div
                            style={{ width: `${stat.revenueShare}%` }}
                            className={`h-full rounded-full transition-all duration-200 ${
                              product.category === 'juices'
                                ? 'bg-pomegranate-crimson'
                                : 'bg-tangerine-start dark:bg-dark-primary'
                            }`}
                          />
                        </div>
                        <span className="text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                          {formatIQD(product.price)} / {product.unitLabel}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 mr-auto sm:mr-0">
                    <div className="text-left min-w-[82px]">
                      <div className="text-sm font-extrabold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        {formatIQD(stat.subtotal)}
                      </div>
                      <div className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        {formatNumber(stat.count)} {product.unitLabel}
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onDecrementSale(product.id)}
                        disabled={stat.count === 0}
                        aria-label={`إنقاص ${product.name}`}
                        className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-colors ${
                          stat.count > 0
                            ? 'border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:bg-light-error-container dark:hover:bg-dark-error-container cursor-pointer'
                            : 'border-light-outline-variant/50 dark:border-dark-outline-variant/40 text-light-outline/40 dark:text-dark-outline/30 cursor-not-allowed'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          remove
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onInstantSale(product.id)}
                        aria-label={`زيادة بيع ${product.name}`}
                        className="w-9 h-9 rounded-lg bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container hover:bg-tangerine-start hover:text-white dark:hover:bg-dark-primary dark:hover:text-dark-on-primary flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          add
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
