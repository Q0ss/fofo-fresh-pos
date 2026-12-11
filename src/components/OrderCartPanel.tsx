import React from 'react';
import {
  CartItem,
  IRAQI_BILLS,
  MENU_PRODUCTS,
  ProductId,
  formatIQD,
  formatNumber,
} from '../utils/salesLogic';

interface OrderCartPanelProps {
  cart: CartItem[];
  selectedBill: number | null;
  onSelectBill: (amount: number | null) => void;
  onUpdateQty: (productId: ProductId, delta: number) => void;
  onClearCart: () => void;
  onConfirmOrder: () => void;
  isDrawer?: boolean;
  onCloseDrawer?: () => void;
}

export const OrderCartPanel: React.FC<OrderCartPanelProps> = ({
  cart,
  selectedBill,
  onSelectBill,
  onUpdateQty,
  onClearCart,
  onConfirmOrder,
  isDrawer = false,
  onCloseDrawer,
}) => {
  const totalQty = cart.reduce((sum, entry) => sum + entry.quantity, 0);
  const totalPrice = cart.reduce(
    (sum, entry) => sum + MENU_PRODUCTS[entry.productId].price * entry.quantity,
    0
  );

  const effectivePaid = selectedBill !== null ? selectedBill : totalPrice;
  const changeDiff = selectedBill !== null ? selectedBill - totalPrice : 0;

  return (
    <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl shadow-sm overflow-hidden flex flex-col">
      {/* Header */}
      <div className="px-4 py-3.5 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <h2 className="text-base sm:text-lg font-extrabold text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
            طلب الزبون
          </h2>
          <span
            data-testid="cart-count-badge"
            className="px-2.5 py-0.5 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container text-xs font-bold tabular-nums shrink-0"
          >
            {formatNumber(totalQty)} أصناف
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {cart.length > 0 && (
            <button
              type="button"
              onClick={onClearCart}
              aria-label="مسح جميع أصناف السلة"
              className="min-h-[40px] px-2.5 py-1.5 rounded-xl text-light-error dark:text-dark-error hover:bg-light-error-container dark:hover:bg-dark-error-container text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                delete_outline
              </span>
              <span>مسح</span>
            </button>
          )}

          {isDrawer && onCloseDrawer && (
            <button
              type="button"
              onClick={onCloseDrawer}
              aria-label="إغلاق سلة الطلب"
              className="min-h-[44px] min-w-[44px] rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface flex items-center justify-center hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                close
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Cart Items List */}
      <div
        className={`cart-scroll overflow-y-auto divide-y divide-light-outline-variant/70 dark:divide-dark-outline-variant px-4 ${
          isDrawer ? 'max-h-[34vh]' : 'max-h-[310px]'
        }`}
      >
        {cart.length === 0 ? (
          <div
            data-testid="cart-empty-state"
            className="py-10 text-center flex flex-col items-center justify-center gap-2"
          >
            <div className="w-12 h-12 rounded-2xl bg-light-surface-container dark:bg-dark-surface-container flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                shopping_bag
              </span>
            </div>
            <p className="text-sm font-bold text-light-on-surface dark:text-dark-on-surface">
              السلة فارغة حالياً
            </p>
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-[230px] leading-relaxed">
              اضغط على أي عصير أو حلوى من القائمة لإضافته وحساب مجموع الزبون تلقائياً.
            </p>
          </div>
        ) : (
          cart.map((entry) => {
            const product = MENU_PRODUCTS[entry.productId];
            const lineTotal = product.price * entry.quantity;
            return (
              <div
                key={entry.productId}
                data-testid={`cart-row-${entry.productId}`}
                className="py-3 flex items-center justify-between gap-2.5"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-11 h-11 rounded-xl object-cover shrink-0 border border-light-outline-variant dark:border-dark-outline-variant"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold text-light-on-surface dark:text-dark-on-surface truncate">
                      {product.name}
                    </p>
                    <p className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      {formatIQD(product.price)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div
                    role="group"
                    aria-label={`التحكم بكمية ${product.name}`}
                    className="inline-flex items-center gap-1 bg-light-surface-container dark:bg-dark-surface-container rounded-xl p-1 border border-light-outline-variant dark:border-dark-outline-variant"
                  >
                    <button
                      type="button"
                      onClick={() => onUpdateQty(entry.productId, -1)}
                      aria-label={`إنقاص كمية ${product.name}`}
                      className="w-8 h-8 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface flex items-center justify-center hover:bg-light-primary-container dark:hover:bg-dark-primary-container active:scale-[0.94] transition-transform cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        remove
                      </span>
                    </button>
                    <span className="text-sm font-extrabold text-light-on-surface dark:text-dark-on-surface tabular-nums min-w-[22px] text-center">
                      {formatNumber(entry.quantity)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(entry.productId, 1)}
                      aria-label={`زيادة كمية ${product.name}`}
                      className="w-8 h-8 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface flex items-center justify-center hover:bg-light-primary-container dark:hover:bg-dark-primary-container active:scale-[0.94] transition-transform cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        add
                      </span>
                    </button>
                  </div>

                  <span className="text-xs sm:text-sm font-extrabold text-light-on-surface dark:text-dark-on-surface tabular-nums min-w-[70px] text-left">
                    {formatIQD(lineTotal)}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Quick Iraqi Dinar Cash & Change Calculator */}
      <div className="p-4 border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            المبلغ المدفوع (حساب الباقي السريع)
          </span>
          {selectedBill !== null && (
            <button
              type="button"
              onClick={() => onSelectBill(null)}
              className="text-xs font-bold text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
            >
              المبلغ المضبوط
            </button>
          )}
        </div>

        <div className="grid grid-cols-4 gap-1.5" role="group" aria-label="فئات الدينار العراقي">
          {IRAQI_BILLS.map((bill) => {
            const isSelected = selectedBill === bill;
            return (
              <button
                key={bill}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectBill(isSelected ? null : bill)}
                className={`min-h-[44px] px-1.5 py-2 rounded-xl text-xs sm:text-sm font-bold tabular-nums transition-all duration-100 cursor-pointer active:scale-[0.97] ${
                  isSelected
                    ? 'bg-gradient-to-l from-tangerine-start to-tangerine-end dark:from-dark-primary dark:to-dark-primary text-white dark:text-dark-on-primary shadow-xs'
                    : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-tangerine-start dark:hover:border-dark-primary'
                }`}
              >
                {formatNumber(bill)}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between pt-1">
          <span className="text-xs sm:text-sm font-bold text-light-on-surface dark:text-dark-on-surface">
            {totalPrice === 0
              ? 'الباقي للزبون:'
              : selectedBill === null
                ? 'الدفع بالمبلغ المضبوط:'
                : changeDiff >= 0
                  ? 'الباقي للزبون:'
                  : 'المتبقي على الزبون:'}
          </span>

          {totalPrice === 0 ? (
            <span className="text-sm font-extrabold text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              0 د.ع
            </span>
          ) : selectedBill === null ? (
            <span className="text-sm font-extrabold text-light-tertiary dark:text-dark-tertiary tabular-nums flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px] icon-filled" aria-hidden="true">
                check_circle
              </span>
              <span>{formatIQD(effectivePaid)}</span>
            </span>
          ) : changeDiff >= 0 ? (
            <span
              data-testid="cart-change-amount"
              className="text-base font-extrabold text-light-tertiary dark:text-dark-tertiary tabular-nums flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-[18px] icon-filled" aria-hidden="true">
                payments
              </span>
              <span>{formatIQD(changeDiff)}</span>
            </span>
          ) : (
            <span
              data-testid="cart-change-amount"
              className="text-base font-extrabold text-light-error dark:text-dark-error tabular-nums flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-[18px] icon-filled" aria-hidden="true">
                warning
              </span>
              <span>ينقص {formatIQD(Math.abs(changeDiff))}</span>
            </span>
          )}
        </div>
      </div>

      {/* Total & Primary Confirm CTA */}
      <div className="p-4 border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest flex flex-col gap-3">
        <div className="flex items-baseline justify-between">
          <span className="text-sm font-bold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            المجموع الكلي
          </span>
          <span
            data-testid="cart-total-display"
            className="text-2xl sm:text-3xl font-black text-light-on-surface dark:text-dark-on-surface tabular-nums"
          >
            {formatIQD(totalPrice)}
          </span>
        </div>

        <button
          type="button"
          onClick={onConfirmOrder}
          disabled={cart.length === 0}
          data-testid="confirm-order-btn"
          className={`w-full min-h-[52px] px-4 py-3 rounded-xl font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 transition-all duration-100 ${
            cart.length > 0
              ? 'bg-gradient-to-l from-tangerine-start to-pomegranate-crimson dark:from-dark-primary dark:to-dark-primary text-white dark:text-dark-on-primary shadow-md hover:brightness-105 active:scale-[0.98] cursor-pointer'
              : 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant/60 dark:text-dark-on-surface-variant/50 cursor-not-allowed'
          }`}
        >
          <span className="material-symbols-outlined text-[20px] icon-filled" aria-hidden="true">
            check_circle
          </span>
          <span className="tabular-nums">
            {totalPrice > 0
              ? `تأكيد وتسجيل الطلب (${formatIQD(totalPrice)})`
              : 'تأكيد وتسجيل الطلب'}
          </span>
        </button>
      </div>
    </div>
  );
};
