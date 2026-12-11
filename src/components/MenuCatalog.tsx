import React, { useState } from 'react';
import {
  DESSERT_IDS,
  DailySummary,
  JUICE_IDS,
  MENU_PRODUCTS,
  MenuProduct,
  ProductId,
  formatIQD,
  formatNumber,
} from '../utils/salesLogic';

export type CategoryFilter = 'all' | 'juices' | 'desserts';
export type SaleMode = 'cart' | 'instant';

interface MenuCatalogProps {
  summary: DailySummary;
  categoryFilter: CategoryFilter;
  onCategoryChange: (cat: CategoryFilter) => void;
  saleMode: SaleMode;
  onSaleModeChange: (mode: SaleMode) => void;
  cartQuantities: Partial<Record<ProductId, number>>;
  onAddToCart: (productId: ProductId) => void;
  onInstantSale: (productId: ProductId) => void;
  onDecrementSale: (productId: ProductId) => void;
}

interface ProductCardProps {
  product: MenuProduct;
  soldCount: number;
  inCartQty: number;
  saleMode: SaleMode;
  isFlashing: boolean;
  onPrimaryAction: (id: ProductId) => void;
  onInstantSale: (id: ProductId) => void;
  onDecrementSale: (id: ProductId) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({
  product,
  soldCount,
  inCartQty,
  saleMode,
  isFlashing,
  onPrimaryAction,
  onInstantSale,
  onDecrementSale,
}) => {
  const [imgError, setImgError] = useState(false);
  const isInstant = saleMode === 'instant';

  return (
    <article
      data-testid={`product-card-${product.id}`}
      className={`h-full bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border rounded-2xl overflow-hidden shadow-xs flex flex-col transition-all duration-150 ${
        inCartQty > 0
          ? 'border-tangerine-start dark:border-dark-primary ring-1 ring-tangerine-start/30 dark:ring-dark-primary/30'
          : 'border-light-outline-variant dark:border-dark-outline-variant hover:border-tangerine-start/60 dark:hover:border-dark-primary/60'
      } ${isFlashing ? 'scale-[0.98]' : ''}`}
    >
      {/* Tappable image & title area triggers primary action */}
      <button
        type="button"
        onClick={() => onPrimaryAction(product.id)}
        aria-label={
          isInstant
            ? `بيع فوري لـ ${product.name} بسعر ${formatIQD(product.price)}`
            : `إضافة ${product.name} إلى السلة بسعر ${formatIQD(product.price)}`
        }
        className="text-right flex-1 flex flex-col cursor-pointer focus-visible:outline-offset-[-2px]"
      >
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-light-surface-container dark:bg-dark-surface-container">
          {!imgError ? (
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              decoding="async"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover transition-transform duration-200 hover:scale-[1.03]"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-1 text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <span className="material-symbols-outlined text-3xl" aria-hidden="true">
                {product.category === 'juices' ? 'local_drink' : 'cookie'}
              </span>
              <span className="text-xs font-bold">{product.name}</span>
            </div>
          )}

          {/* Live today's sold badge (top-left) */}
          {soldCount > 0 && (
            <span
              data-testid={`sold-badge-${product.id}`}
              title={`مبيعات اليوم: ${soldCount} ${product.unitLabel}`}
              className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full bg-cocoa-espresso/92 text-white text-xs font-bold tabular-nums shadow-xs"
            >
              ×{formatNumber(soldCount)}
            </span>
          )}

          {/* Active in-cart quantity indicator (top-right) */}
          {inCartQty > 0 && (
            <span
              data-testid={`cart-badge-${product.id}`}
              className="absolute top-2 right-2 px-2.5 py-0.5 rounded-full bg-tangerine-start text-white text-xs font-bold tabular-nums shadow-xs"
            >
              في السلة: {formatNumber(inCartQty)}
            </span>
          )}
        </div>

        <div className="px-3 pt-2.5 pb-1.5 w-full flex-1 flex flex-col justify-between">
          <h3 className="text-[15px] sm:text-base font-extrabold text-light-on-surface dark:text-dark-on-surface leading-snug">
            {product.name}
          </h3>
          <p className="text-sm font-extrabold text-light-primary dark:text-dark-primary tabular-nums mt-1">
            {formatIQD(product.price)}{' '}
            <span className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              / {product.unitLabel}
            </span>
          </p>
        </div>
      </button>

      {/* Action Footer (all buttons >= 44px touch target) */}
      <footer className="px-2.5 pb-2.5 pt-1.5 flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPrimaryAction(product.id)}
          data-testid={`primary-btn-${product.id}`}
          className="flex-1 min-h-[44px] px-2.5 py-2 rounded-xl bg-gradient-to-l from-tangerine-start to-tangerine-end dark:from-dark-primary dark:to-dark-primary text-white dark:text-dark-on-primary font-bold text-xs sm:text-sm hover:brightness-105 active:scale-[0.97] transition-transform duration-100 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[18px] icon-filled" aria-hidden="true">
            {isInstant ? 'bolt' : 'add'}
          </span>
          <span>{isInstant ? 'بيع فوري' : 'إضافة'}</span>
        </button>

        {isInstant ? (
          <button
            type="button"
            onClick={() => onDecrementSale(product.id)}
            disabled={soldCount === 0}
            aria-label={`إنقاص ${product.unitLabel} من ${product.name}`}
            title="إنقاص واحد (تصحيح خطأ)"
            className={`min-h-[44px] min-w-[44px] rounded-xl border flex items-center justify-center transition-colors duration-100 shrink-0 ${
              soldCount > 0
                ? 'border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:bg-light-error-container dark:hover:bg-dark-error-container hover:text-light-on-error-container dark:hover:text-dark-on-error-container active:scale-[0.95] cursor-pointer'
                : 'border-light-outline-variant/60 dark:border-dark-outline-variant/60 bg-light-surface-container/50 dark:bg-dark-surface-container/40 text-light-outline/50 dark:text-dark-outline/40 cursor-not-allowed'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              remove
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onInstantSale(product.id)}
            data-testid={`instant-btn-${product.id}`}
            aria-label={`بيع فوري مباشر لـ ${product.name}`}
            title="بيع فوري بضغطة واحدة"
            className="min-h-[44px] min-w-[44px] rounded-xl bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container hover:bg-tangerine-start hover:text-white dark:hover:bg-dark-primary dark:hover:text-dark-on-primary active:scale-[0.95] transition-colors duration-100 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px] icon-filled" aria-hidden="true">
              bolt
            </span>
          </button>
        )}
      </footer>
    </article>
  );
};

export const MenuCatalog: React.FC<MenuCatalogProps> = ({
  summary,
  categoryFilter,
  onCategoryChange,
  saleMode,
  onSaleModeChange,
  cartQuantities,
  onAddToCart,
  onInstantSale,
  onDecrementSale,
}) => {
  const [flashingId, setFlashingId] = useState<ProductId | null>(null);

  const triggerFlash = (id: ProductId) => {
    setFlashingId(id);
    window.setTimeout(() => {
      setFlashingId((prev) => (prev === id ? null : prev));
    }, 150);
  };

  const handlePrimary = (id: ProductId) => {
    triggerFlash(id);
    if (saleMode === 'instant') {
      onInstantSale(id);
    } else {
      onAddToCart(id);
    }
  };

  const handleQuickInstant = (id: ProductId) => {
    triggerFlash(id);
    onInstantSale(id);
  };

  return (
    <section aria-label="قائمة الأصناف" className="flex flex-col gap-5">
      {/* Filter & Mode Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-2.5 shadow-xs">
        {/* Category Pills */}
        <div
          className="flex items-center gap-2 overflow-x-auto no-scrollbar"
          role="group"
          aria-label="تصنيف القائمة"
        >
          {(
            [
              { id: 'all', label: 'الكل (12)' },
              { id: 'juices', label: 'العصائر (7)' },
              { id: 'desserts', label: 'الحلويات (5)' },
            ] as const
          ).map((cat) => {
            const isActive = categoryFilter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => onCategoryChange(cat.id)}
                className={`min-h-[44px] px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all duration-100 whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.97] ${
                  isActive
                    ? 'bg-gradient-to-l from-tangerine-start to-tangerine-end dark:from-dark-primary dark:to-dark-primary text-white dark:text-dark-on-primary shadow-xs'
                    : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Segmented Sale Mode Toggle */}
        <div
          className="inline-flex items-center bg-light-surface-container dark:bg-dark-surface-container rounded-full p-1 border border-light-outline-variant dark:border-dark-outline-variant shrink-0"
          role="group"
          aria-label="طريقة تسجيل البيع"
        >
          <button
            type="button"
            aria-pressed={saleMode === 'cart'}
            data-testid="mode-cart-btn"
            onClick={() => onSaleModeChange('cart')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold transition-all duration-100 flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              saleMode === 'cart'
                ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-highest text-light-on-surface dark:text-dark-on-surface shadow-xs'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              shopping_bag
            </span>
            <span>سلة الطلب</span>
          </button>

          <button
            type="button"
            aria-pressed={saleMode === 'instant'}
            data-testid="mode-instant-btn"
            onClick={() => onSaleModeChange('instant')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold transition-all duration-100 flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              saleMode === 'instant'
                ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-highest text-light-primary dark:text-dark-primary shadow-xs'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[16px] icon-filled" aria-hidden="true">
              bolt
            </span>
            <span>بيع فوري</span>
          </button>
        </div>
      </div>

      {/* Mode helper banner when Instant Mode is active */}
      {saleMode === 'instant' && (
        <div className="rounded-xl px-3.5 py-2.5 bg-light-primary-container/80 dark:bg-dark-primary-container/50 border border-light-primary/20 dark:border-dark-primary/30 text-light-on-primary-container dark:text-dark-on-primary-container text-xs sm:text-sm font-semibold flex items-center gap-2">
          <span className="material-symbols-outlined text-[18px] icon-filled shrink-0" aria-hidden="true">
            bolt
          </span>
          <span>
            وضع البيع الفوري مفعل: كل ضغطة على صنف تسجل البيع فوراً في مبيعات اليوم، وزر الإنقاص يصحح أي خطأ مباشرة.
          </span>
        </div>
      )}

      {/* Section 1: Natural Juices */}
      {categoryFilter !== 'desserts' && (
        <div className="flex flex-col gap-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span
                className="w-2 h-6 rounded-full bg-pomegranate-crimson"
                aria-hidden="true"
              />
              <h2 className="text-lg sm:text-xl font-extrabold text-light-on-surface dark:text-dark-on-surface">
                العصائر الطبيعية
              </h2>
            </div>
            <span className="text-xs font-bold text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              7 أصناف · {formatNumber(summary.juicesCount)} كأس اليوم
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 items-stretch">
            {JUICE_IDS.map((id) => (
              <ProductCard
                key={id}
                product={MENU_PRODUCTS[id]}
                soldCount={summary.byProduct[id].count}
                inCartQty={cartQuantities[id] ?? 0}
                saleMode={saleMode}
                isFlashing={flashingId === id}
                onPrimaryAction={handlePrimary}
                onInstantSale={handleQuickInstant}
                onDecrementSale={onDecrementSale}
              />
            ))}
          </div>
        </div>
      )}

      {/* Section 2: Fresh Desserts */}
      {categoryFilter !== 'juices' && (
        <div className="flex flex-col gap-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span
                className="w-2 h-6 rounded-full bg-tangerine-start dark:bg-dark-primary"
                aria-hidden="true"
              />
              <h2 className="text-lg sm:text-xl font-extrabold text-light-on-surface dark:text-dark-on-surface">
                الحلويات الطازجة
              </h2>
            </div>
            <span className="text-xs font-bold text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              5 أصناف · {formatNumber(summary.dessertsCount)} قطعة اليوم
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 items-stretch">
            {DESSERT_IDS.map((id) => (
              <ProductCard
                key={id}
                product={MENU_PRODUCTS[id]}
                soldCount={summary.byProduct[id].count}
                inCartQty={cartQuantities[id] ?? 0}
                saleMode={saleMode}
                isFlashing={flashingId === id}
                onPrimaryAction={handlePrimary}
                onInstantSale={handleQuickInstant}
                onDecrementSale={onDecrementSale}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
