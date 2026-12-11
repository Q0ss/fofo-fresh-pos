/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CartItem,
  DARK_MODE_PREF_KEY,
  MENU_PRODUCTS,
  ProductId,
  SOUND_PREF_KEY,
  SalesState,
  ShiftArchiveEntry,
  calculateSummary,
  createInitialSalesState,
  createShiftArchiveEntry,
  decrementProduct,
  formatIQD,
  formatNumber,
  loadSalesState,
  loadShiftArchive,
  recordInstantSale,
  recordOrder,
  saveSalesState,
  saveShiftArchive,
  undoLastEntry,
} from './utils/salesLogic';
import {
  playAddToCartSound,
  playDecrementSound,
  playOrderConfirmSound,
  playResetSound,
  playSaleClickSound,
} from './utils/sound';
import { CategoryFilter, MenuCatalog, SaleMode } from './components/MenuCatalog';
import { OrderCartPanel } from './components/OrderCartPanel';
import { DailyDashboard } from './components/DailyDashboard';
import { ActivityLog } from './components/ActivityLog';
import { DailySummaryModal } from './components/DailySummaryModal';
import { ResetConfirmModal } from './components/ResetConfirmModal';

type AppTab = 'pos' | 'analytics' | 'log';

export default function App() {
  const [salesState, setSalesState] = useState<SalesState>(() => loadSalesState());
  const [shiftArchive, setShiftArchive] = useState<ShiftArchiveEntry[]>(() =>
    loadShiftArchive()
  );
  const [activeTab, setActiveTab] = useState<AppTab>('pos');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [saleMode, setSaleMode] = useState<SaleMode>('cart');

  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedBill, setSelectedBill] = useState<number | null>(null);
  const [isMobileCartOpen, setIsMobileCartOpen] = useState(false);

  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.localStorage) return true;
    const saved = window.localStorage.getItem(SOUND_PREF_KEY);
    return saved === null ? true : saved === 'true';
  });

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    return window.localStorage.getItem(DARK_MODE_PREF_KEY) === 'true';
  });

  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [isSummaryModalOpen, setIsSummaryModalOpen] = useState(false);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2400);
  };

  useEffect(() => {
    saveSalesState(salesState);
  }, [salesState]);

  useEffect(() => {
    saveShiftArchive(shiftArchive);
  }, [shiftArchive]);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(SOUND_PREF_KEY, String(soundEnabled));
    }
  }, [soundEnabled]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      document.documentElement.classList.toggle('dark', darkMode);
      document.documentElement.classList.toggle('light', !darkMode);
      if (window.localStorage) {
        window.localStorage.setItem(DARK_MODE_PREF_KEY, String(darkMode));
      }
    }
  }, [darkMode]);

  useEffect(() => {
    if (!isMobileCartOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMobileCartOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileCartOpen]);

  const summary = useMemo(() => calculateSummary(salesState), [salesState]);
  const lastSaleTime =
    salesState.logs.length > 0 ? salesState.logs[0].formattedTime : null;

  const cartQuantities = useMemo(() => {
    const map: Partial<Record<ProductId, number>> = {};
    for (const item of cart) {
      map[item.productId] = item.quantity;
    }
    return map;
  }, [cart]);

  const cartTotalUnits = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.quantity, 0),
    [cart]
  );

  const cartTotalPrice = useMemo(
    () =>
      cart.reduce(
        (sum, entry) =>
          sum + MENU_PRODUCTS[entry.productId].price * entry.quantity,
        0
      ),
    [cart]
  );

  const handleAddToCart = (productId: ProductId) => {
    playAddToCartSound(soundEnabled);
    setCart((prev) => {
      const idx = prev.findIndex((c) => c.productId === productId);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        return next;
      }
      return [...prev, { productId, quantity: 1 }];
    });
  };

  const handleUpdateCartQty = (productId: ProductId, delta: number) => {
    if (delta > 0) {
      playAddToCartSound(soundEnabled);
    } else {
      playDecrementSound(soundEnabled);
    }
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleClearCart = () => {
    playDecrementSound(soundEnabled);
    setCart([]);
    setSelectedBill(null);
  };

  const handleConfirmOrder = () => {
    if (cart.length === 0) return;
    const orderTotal = cartTotalPrice;
    const paid = selectedBill !== null ? selectedBill : undefined;
    playOrderConfirmSound(soundEnabled);
    setSalesState((prev) => recordOrder(prev, cart, paid));
    setCart([]);
    setSelectedBill(null);
    setIsMobileCartOpen(false);
    showToast(`تم تسجيل الطلب بنجاح: ${formatIQD(orderTotal)}`);
  };

  const handleInstantSale = (productId: ProductId) => {
    const product = MENU_PRODUCTS[productId];
    playSaleClickSound(soundEnabled);
    setSalesState((prev) => recordInstantSale(prev, productId));
    showToast(`بيع فوري: ${product.name} (${formatIQD(product.price)})`);
  };

  const handleDecrementSale = (productId: ProductId) => {
    if ((salesState.counts[productId] ?? 0) <= 0) return;
    const product = MENU_PRODUCTS[productId];
    playDecrementSound(soundEnabled);
    setSalesState((prev) => decrementProduct(prev, productId));
    showToast(`تم إنقاص ${product.unitLabel} من ${product.name}`);
  };

  const handleUndoLast = () => {
    if (salesState.logs.length === 0) return;
    playDecrementSound(soundEnabled);
    setSalesState((prev) => undoLastEntry(prev));
    showToast('تم التراجع عن آخر حركة بنجاح');
  };

  const handleConfirmReset = () => {
    playResetSound(soundEnabled);
    const now = new Date();
    if (summary.totalUnits > 0 || summary.totalRevenue > 0) {
      const archived = createShiftArchiveEntry(salesState, now);
      setShiftArchive((prev) => [archived, ...prev].slice(0, 30));
    }
    const fresh = createInitialSalesState(now);
    setSalesState(fresh);
    saveSalesState(fresh);
    setCart([]);
    setSelectedBill(null);
    setIsResetModalOpen(false);
    setActiveTab('pos');
    showToast('تم حفظ اليوم في الأرشيف وبدء وردية جديدة');
  };

  const handleDeleteArchiveEntry = (id: string) => {
    setShiftArchive((prev) => prev.filter((item) => item.id !== id));
    showToast('تم حذف السجل من الأرشيف');
  };

  return (
    <div className="min-h-[100dvh] w-full flex flex-col bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background transition-colors duration-200">
      {/* STICKY COMPACT POS HEADER (Adapts cleanly across iPad, Desktop, and Mobile) */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest/96 dark:bg-dark-surface-container-lowest/96 backdrop-blur-xs border-b border-light-outline-variant dark:border-dark-outline-variant shadow-xs">
        <div className="max-w-[1440px] mx-auto px-2 sm:px-4 lg:px-5 py-2 sm:py-2.5 flex items-center justify-between gap-1 sm:gap-2.5">
          {/* Brand Identity */}
          <button
            type="button"
            onClick={() => setActiveTab('pos')}
            className="flex items-center gap-1.5 sm:gap-2 shrink-0 text-right cursor-pointer rounded-xl"
          >
            <img
              src="/images/logo.jpeg"
              alt="شعار فوفو فريش"
              className="w-9 h-9 sm:w-11 sm:h-11 rounded-full object-cover bg-white ring-1 ring-light-outline-variant dark:ring-dark-outline-variant shadow-xs shrink-0"
            />
            <div className="flex flex-col leading-tight">
              <h1 className="text-[13px] sm:text-lg lg:text-xl font-black text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                فوفو فريش
              </h1>
              <span className="hidden xl:inline text-[11px] font-bold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                كاشير العصائر والحلويات
              </span>
            </div>
          </button>

          {/* Center: Live Daily Stats Pill (Compact single-line on mobile/iPad, full breakdown on xl+) */}
          <button
            type="button"
            onClick={() => setActiveTab('analytics')}
            aria-label="عرض لوحة الإحصائيات اليومية"
            className="flex items-center gap-1.5 bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-full px-1 sm:px-1.5 py-0.5 sm:py-1 hover:border-tangerine-start dark:hover:border-dark-primary transition-colors cursor-pointer shrink-0"
          >
            <span className="flex items-center gap-1 bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container rounded-full px-2 sm:px-3 py-1 text-[11px] sm:text-xs font-extrabold tabular-nums whitespace-nowrap">
              <span className="material-symbols-outlined text-[14px] sm:text-[16px] icon-filled shrink-0" aria-hidden="true">
                payments
              </span>
              <span data-testid="header-daily-revenue">
                <span className="hidden 2xl:inline">إجمالي اليوم: </span>
                {formatIQD(summary.totalRevenue)}
              </span>
            </span>

            <span className="hidden xl:flex items-center gap-1 px-2 text-xs font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums whitespace-nowrap">
              <span className="material-symbols-outlined text-[16px] text-pomegranate-crimson dark:text-dark-secondary icon-filled" aria-hidden="true">
                local_drink
              </span>
              <span>العصائر: {formatNumber(summary.juicesCount)} كأس</span>
            </span>

            <span
              className="hidden xl:block w-px h-4 bg-light-outline-variant dark:bg-dark-outline-variant"
              aria-hidden="true"
            />

            <span className="hidden xl:flex items-center gap-1 px-2 text-xs font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums whitespace-nowrap">
              <span className="material-symbols-outlined text-[16px] text-tangerine-start dark:text-dark-primary icon-filled" aria-hidden="true">
                cookie
              </span>
              <span>الحلويات: {formatNumber(summary.dessertsCount)} قطعة</span>
            </span>
          </button>

          {/* Left: Navigation & Utility Actions */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {/* Desktop/iPad View Tabs */}
            <nav
              aria-label="أقسام النظام"
              className="hidden lg:flex items-center gap-1 bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-xl p-1"
            >
              {(
                [
                  { id: 'pos', label: 'الكاشير', icon: 'point_of_sale' },
                  { id: 'analytics', label: 'الإحصائيات', icon: 'bar_chart' },
                  { id: 'log', label: 'السجل', icon: 'history' },
                ] as const
              ).map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => setActiveTab(tab.id)}
                    className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'bg-gradient-to-l from-tangerine-start to-tangerine-end dark:from-dark-primary dark:to-dark-primary text-white dark:text-dark-on-primary shadow-xs'
                        : 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      {tab.icon}
                    </span>
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Daily Report Button */}
            <button
              type="button"
              onClick={() => setIsSummaryModalOpen(true)}
              aria-label="ملخص جرد اليوم"
              title="ملخص جرد اليوم للواتساب"
              data-testid="open-summary-btn"
              className="min-h-[44px] w-10 sm:w-auto sm:min-w-[44px] sm:px-2.5 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container flex items-center justify-center gap-1.5 text-xs font-bold transition-colors cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined text-[20px] text-light-primary dark:text-dark-primary" aria-hidden="true">
                receipt_long
              </span>
              <span className="hidden xl:inline">ملخص الجرد</span>
            </button>

            {/* Sound Toggle */}
            <button
              type="button"
              onClick={() => {
                setSoundEnabled((prev) => {
                  const next = !prev;
                  showToast(next ? 'تم تفعيل صوت الكاشير' : 'تم كتم صوت الكاشير');
                  return next;
                });
              }}
              aria-label={soundEnabled ? 'كتم صوت النقرات' : 'تفعيل صوت النقرات'}
              title={soundEnabled ? 'الصوت مفعل' : 'الصوت صامت'}
              className="hidden sm:flex min-h-[44px] min-w-[44px] rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <span
                className={`material-symbols-outlined text-[20px] ${
                  soundEnabled
                    ? 'text-light-tertiary dark:text-dark-tertiary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
                aria-hidden="true"
              >
                {soundEnabled ? 'volume_up' : 'volume_off'}
              </span>
            </button>

            {/* Dark Mode Toggle */}
            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              aria-label={darkMode ? 'التبديل إلى الوضع النهاري' : 'التبديل إلى الوضع الليلي'}
              title={darkMode ? 'الوضع النهاري' : 'الوضع الليلي'}
              data-testid="dark-mode-toggle"
              className="min-h-[44px] w-10 sm:min-w-[44px] rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <span
                className={`material-symbols-outlined text-[20px] ${
                  darkMode ? 'text-dark-primary' : 'text-light-on-surface'
                }`}
                aria-hidden="true"
              >
                {darkMode ? 'light_mode' : 'dark_mode'}
              </span>
            </button>

            {/* Reset / New Day Button */}
            <button
              type="button"
              onClick={() => setIsResetModalOpen(true)}
              data-testid="header-reset-btn"
              aria-label="بدء يوم جديد وتصفير العدادات"
              className="min-h-[44px] w-10 sm:w-auto sm:px-3 rounded-xl bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container hover:brightness-95 active:scale-[0.97] text-xs font-extrabold flex items-center justify-center gap-1 transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                restart_alt
              </span>
              <span className="hidden sm:inline">يوم جديد</span>
            </button>
          </div>
        </div>
      </header>

      {/* MAIN WORKSPACE */}
      <main
        className={`flex-1 w-full max-w-[1440px] mx-auto px-3.5 sm:px-5 py-4 sm:py-5 ${
          activeTab === 'pos' ? 'pb-44 lg:pb-10' : 'pb-24 lg:pb-10'
        }`}
      >
        {activeTab === 'pos' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* RIGHT 8 COLS (~67%): TOUCH MENU CATALOG */}
            <div className="lg:col-span-8">
              <MenuCatalog
                summary={summary}
                categoryFilter={categoryFilter}
                onCategoryChange={setCategoryFilter}
                saleMode={saleMode}
                onSaleModeChange={setSaleMode}
                cartQuantities={cartQuantities}
                onAddToCart={handleAddToCart}
                onInstantSale={handleInstantSale}
                onDecrementSale={handleDecrementSale}
              />
            </div>

            {/* LEFT 4 COLS (~33%): STICKY CUSTOMER ORDER PANEL (Desktop / iPad Landscape) */}
            <aside
              aria-label="سلة الطلب الحالية"
              className="hidden lg:block lg:col-span-4 lg:sticky lg:top-[84px]"
            >
              <OrderCartPanel
                cart={cart}
                selectedBill={selectedBill}
                onSelectBill={setSelectedBill}
                onUpdateQty={handleUpdateCartQty}
                onClearCart={handleClearCart}
                onConfirmOrder={handleConfirmOrder}
              />
            </aside>
          </div>
        )}

        {activeTab === 'analytics' && (
          <DailyDashboard
            summary={summary}
            shiftStartedAt={salesState.shiftStartedAt}
            lastSaleTime={lastSaleTime}
            onInstantSale={handleInstantSale}
            onDecrementSale={handleDecrementSale}
            onGoToCashier={() => setActiveTab('pos')}
          />
        )}

        {activeTab === 'log' && (
          <ActivityLog
            logs={salesState.logs}
            archive={shiftArchive}
            onUndoLast={handleUndoLast}
            onDeleteArchiveEntry={handleDeleteArchiveEntry}
            onGoToCashier={() => setActiveTab('pos')}
            onNotify={showToast}
          />
        )}
      </main>

      {/* MOBILE / PORTRAIT-TABLET FLOATING STICKY CHECKOUT BAR (above bottom nav) */}
      {activeTab === 'pos' && (
        <div className="lg:hidden fixed bottom-[72px] inset-x-0 z-30 px-3.5 pointer-events-none">
          <div className="pointer-events-auto max-w-xl mx-auto bg-cocoa-espresso dark:bg-dark-surface-container-highest text-white rounded-2xl p-2.5 shadow-lg border border-dark-outline-variant/60 flex items-center justify-between gap-3">
            <div className="flex flex-col px-1.5 min-w-0">
              <span className="text-[11px] font-bold text-dark-primary">
                طلب الزبون الحالي
              </span>
              <span
                data-testid="mobile-bar-summary"
                className="text-sm sm:text-base font-extrabold tabular-nums truncate"
              >
                {cartTotalUnits > 0
                  ? `${formatNumber(cartTotalUnits)} أصناف · ${formatIQD(cartTotalPrice)}`
                  : 'السلة فارغة · اختر صنفاً'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setIsMobileCartOpen(true)}
              data-testid="mobile-open-cart-btn"
              className="min-h-[46px] px-4 py-2 rounded-full bg-gradient-to-l from-tangerine-start to-pomegranate-crimson dark:from-dark-primary dark:to-dark-primary text-white dark:text-dark-on-primary font-extrabold text-xs sm:text-sm shadow-xs active:scale-[0.97] transition-transform flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <span>{cartTotalUnits > 0 ? 'إتمام الطلب' : 'عرض السلة'}</span>
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                shopping_bag
              </span>
            </button>
          </div>
        </div>
      )}

      {/* MOBILE / PORTRAIT-TABLET BOTTOM NAVIGATION BAR (3 Tabs) */}
      <nav
        aria-label="التنقل الرئيسي"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-t border-light-outline-variant dark:border-dark-outline-variant pb-safe"
      >
        <div className="grid grid-cols-3 h-[64px]">
          {(
            [
              { id: 'pos', label: 'الكاشير', icon: 'point_of_sale' },
              { id: 'analytics', label: 'الإحصائيات', icon: 'bar_chart' },
              { id: 'log', label: 'السجل', icon: 'history' },
            ] as const
          ).map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-light-primary dark:text-dark-primary font-extrabold'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant font-semibold'
                }`}
              >
                <span
                  className={`material-symbols-outlined text-[22px] ${
                    isActive ? 'icon-filled' : ''
                  }`}
                  aria-hidden="true"
                >
                  {tab.icon}
                </span>
                <span className="text-[11px]">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* MOBILE BOTTOM-SHEET CART & CHANGE CALCULATOR DRAWER */}
      {isMobileCartOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="سلة طلب الزبون وحاسبة الباقي"
          onClick={() => setIsMobileCartOpen(false)}
          className="lg:hidden fixed inset-0 z-50 bg-cocoa-espresso/65 dark:bg-black/75 flex items-end justify-center p-2 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg pb-safe"
          >
            <OrderCartPanel
              cart={cart}
              selectedBill={selectedBill}
              onSelectBill={setSelectedBill}
              onUpdateQty={handleUpdateCartQty}
              onClearCart={handleClearCart}
              onConfirmOrder={handleConfirmOrder}
              isDrawer
              onCloseDrawer={() => setIsMobileCartOpen(false)}
            />
          </div>
        </div>
      )}

      {/* LIVE TOAST FEEDBACK */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          data-testid="pos-toast"
          className="fixed top-20 left-4 right-4 sm:right-auto sm:left-6 sm:bottom-6 sm:top-auto z-50 flex items-center justify-center sm:justify-start gap-2 px-4 py-3 rounded-xl bg-light-tertiary dark:bg-dark-tertiary text-light-on-tertiary dark:text-dark-on-tertiary shadow-lg font-bold text-xs sm:text-sm"
        >
          <span className="material-symbols-outlined text-[20px] icon-filled shrink-0" aria-hidden="true">
            verified
          </span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* MODALS */}
      <DailySummaryModal
        isOpen={isSummaryModalOpen}
        summary={summary}
        shiftStartedAt={salesState.shiftStartedAt}
        onClose={() => setIsSummaryModalOpen(false)}
      />

      <ResetConfirmModal
        isOpen={isResetModalOpen}
        summary={summary}
        onCancel={() => setIsResetModalOpen(false)}
        onConfirmReset={handleConfirmReset}
      />
    </div>
  );
}
