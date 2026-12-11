import React, { useState } from 'react';
import { PlusIcon, MinusIcon } from './Icons';
import {
  JUICE_ORDER,
  JUICE_PRODUCTS,
  JuiceId,
  DailySummary,
  formatIQD,
  formatNumber,
} from '../utils/salesLogic';
import { JuiceIllustration } from './JuiceIllustrations';

interface QuickOrderPadProps {
  summary: DailySummary;
  onAddSale: (productId: JuiceId) => void;
  onDecrementSale: (productId: JuiceId) => void;
}

export const QuickOrderPad: React.FC<QuickOrderPadProps> = ({
  summary,
  onAddSale,
  onDecrementSale,
}) => {
  const [lastTapped, setLastTapped] = useState<JuiceId | null>(null);

  const handleAdd = (id: JuiceId) => {
    setLastTapped(id);
    onAddSale(id);
    window.setTimeout(() => {
      setLastTapped((prev) => (prev === id ? null : prev));
    }, 180);
  };

  return (
    <section aria-labelledby="quick-order-heading" className="mb-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
        <div>
          <h2
            id="quick-order-heading"
            className="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100 tracking-tight"
          >
            تسجيل الطلبات السريع (كاشير اللمس)
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400">
            اضغط على زر البيع لإضافة كأس فوراً إلى مبيعات اليوم، أو استخدم زر الإنقاص لتصحيح الخطأ
          </p>
        </div>
        <div className="text-xs text-stone-500 dark:text-stone-400">
          <span>الأسعار الرسمية المعتمدة</span>
          <span aria-hidden="true" className="mx-1.5">·</span>
          <span>تحديث تلقائي وفوري</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {JUICE_ORDER.map((id) => {
          const product = JUICE_PRODUCTS[id];
          const stat = summary.byProduct[id];
          const isPressed = lastTapped === id;

          return (
            <div
              key={id}
              className={`flex flex-col justify-between rounded-2xl bg-white dark:bg-[#1E1916] border ${product.borderTint} p-4 transition-all duration-150 ${
                isPressed ? 'scale-[0.985]' : ''
              }`}
            >
              {/* Top product details & live counter */}
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-16 h-16 sm:w-18 sm:h-18 rounded-2xl ${product.surfaceTint} flex items-center justify-center shrink-0`}>
                    <JuiceIllustration juiceId={id} className="w-13 h-13 sm:w-15 sm:h-15" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base sm:text-lg font-extrabold text-stone-900 dark:text-white leading-snug whitespace-nowrap">
                      {product.shortName}
                    </h3>
                    <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5 leading-relaxed line-clamp-1">
                      {product.description}
                    </p>
                    <div className="mt-1.5 flex items-baseline gap-1.5 whitespace-nowrap">
                      <span className={`text-lg sm:text-xl font-extrabold font-num tabular-nums whitespace-nowrap ${product.textAccent}`}>
                        {formatIQD(product.price)}
                      </span>
                      <span className="text-xs text-stone-500 dark:text-stone-400 whitespace-nowrap">/ للكأس</span>
                    </div>
                  </div>
                </div>

                {/* Unboxed clean counter display */}
                <div className="text-left shrink-0 whitespace-nowrap">
                  <span className="block text-[11px] text-stone-500 dark:text-stone-400">مبيعات اليوم</span>
                  <div className="flex items-baseline justify-end gap-1">
                    <span
                      data-testid={`quick-count-${id}`}
                      className="text-2xl font-extrabold font-num tabular-nums text-stone-900 dark:text-white"
                    >
                      {formatNumber(stat.count)}
                    </span>
                    <span className="text-xs text-stone-500 dark:text-stone-400">كأس</span>
                  </div>
                </div>
              </div>

              {/* Action buttons: Giant Quick Add + Touch-Friendly Decrement */}
              <div className="flex items-stretch gap-2.5 pt-2 border-t border-stone-100 dark:border-stone-800">
                <button
                  type="button"
                  onClick={() => handleAdd(id)}
                  aria-label={`بيع ${product.shortName} بسعر ${formatIQD(product.price)}`}
                  className={`flex-1 min-h-[56px] px-4 py-3 rounded-xl text-white font-bold text-base flex items-center justify-center gap-2 ${product.buttonBg} ${product.buttonHover} transition-all duration-150 cursor-pointer active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900 dark:focus-visible:outline-amber-400 whitespace-nowrap shrink-0`}
                >
                  <PlusIcon className="w-5 h-5" />
                  <span>بيع {product.shortName}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onDecrementSale(id)}
                  disabled={stat.count === 0}
                  aria-label={`إنقاص كأس ${product.shortName}`}
                  title="إنقاص كأس واحد (تصحيح خطأ)"
                  className={`min-h-[56px] min-w-[56px] px-3.5 rounded-xl border font-bold text-sm flex items-center justify-center gap-1 transition-colors duration-150 whitespace-nowrap shrink-0 ${
                    stat.count > 0
                      ? 'border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-800 dark:text-stone-200 hover:bg-rose-50 dark:hover:bg-rose-950/60 hover:border-rose-300 dark:hover:border-rose-700 hover:text-rose-700 dark:hover:text-rose-300 active:scale-[0.97] cursor-pointer'
                      : 'border-stone-200 dark:border-stone-800 bg-stone-100 dark:bg-stone-800/40 text-stone-300 dark:text-stone-600 cursor-not-allowed'
                  }`}
                >
                  <MinusIcon className="w-5 h-5" />
                  <span className="text-xs font-semibold">إنقاص</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
