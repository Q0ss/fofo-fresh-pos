export type JuiceId = 'banana' | 'orange' | 'strawberry';

export interface JuiceProduct {
  id: JuiceId;
  name: string;
  shortName: string;
  price: number; // in IQD
  description: string;
  unitLabel: string;
  accentColor: string;
  surfaceTint: string;
  borderTint: string;
  buttonBg: string;
  buttonHover: string;
  textAccent: string;
}

export interface ActivityLogEntry {
  id: string;
  productId: JuiceId;
  productName: string;
  type: 'sale' | 'decrement';
  amount: number; // positive for sale, negative for decrement
  unitPrice: number;
  timestamp: string; // ISO string
  formattedTime: string; // e.g., "08:35 مساءً"
}

export interface SalesState {
  counts: Record<JuiceId, number>;
  logs: ActivityLogEntry[];
  shiftStartedAt: string;
}

export interface ProductStat {
  product: JuiceProduct;
  count: number;
  subtotal: number;
  revenueShare: number; // 0 to 100
  cupsShare: number; // 0 to 100
}

export interface DailySummary {
  totalRevenue: number;
  totalCups: number;
  byProduct: Record<JuiceId, ProductStat>;
  productList: ProductStat[];
}

export const JUICE_PRODUCTS: Record<JuiceId, JuiceProduct> = {
  banana: {
    id: 'banana',
    name: 'عصير موز طبيعي',
    shortName: 'عصير موز',
    price: 2000,
    description: 'موز طازج بالحليب الطبيعي البارد',
    unitLabel: 'كأس',
    accentColor: '#D97706',
    surfaceTint: 'bg-amber-50/80 dark:bg-amber-950/40',
    borderTint: 'border-amber-200/90 dark:border-amber-800/50',
    buttonBg: 'bg-amber-500',
    buttonHover: 'hover:bg-amber-600 active:bg-amber-700',
    textAccent: 'text-amber-800 dark:text-amber-400',
  },
  orange: {
    id: 'orange',
    name: 'عصير برتقال طبيعي',
    shortName: 'عصير برتقال',
    price: 2500,
    description: 'برتقال طازج معصور ١٠٠٪ بدون إضافات',
    unitLabel: 'كأس',
    accentColor: '#EA580C',
    surfaceTint: 'bg-orange-50/80 dark:bg-orange-950/40',
    borderTint: 'border-orange-200/90 dark:border-orange-800/50',
    buttonBg: 'bg-orange-600',
    buttonHover: 'hover:bg-orange-700 active:bg-orange-800',
    textAccent: 'text-orange-800 dark:text-orange-400',
  },
  strawberry: {
    id: 'strawberry',
    name: 'عصير فراولة طبيعي',
    shortName: 'عصير فراولة',
    price: 3000,
    description: 'فراولة طبيعية طازجة ومبردة',
    unitLabel: 'كأس',
    accentColor: '#E11D48',
    surfaceTint: 'bg-rose-50/80 dark:bg-rose-950/40',
    borderTint: 'border-rose-200/90 dark:border-rose-800/50',
    buttonBg: 'bg-rose-600',
    buttonHover: 'hover:bg-rose-700 active:bg-rose-800',
    textAccent: 'text-rose-800 dark:text-rose-400',
  },
};

export const JUICE_ORDER: JuiceId[] = ['banana', 'orange', 'strawberry'];

export const STORAGE_KEY = 'fofo_fresh_daily_sales_v1';

/**
 * Formats an integer amount with comma separators (e.g., "45,000").
 */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0,
  }).format(value);
}

/**
 * Formats an integer amount in Iraqi Dinar (e.g., "45,000 د.ع").
 */
export function formatIQD(amount: number): string {
  const prefix = amount < 0 ? '-' : '';
  return `${prefix}${formatNumber(Math.abs(amount))} د.ع`;
}

/**
 * Formats a Date or ISO timestamp into clear Arabic 12-hour time (e.g., "08:35 مساءً").
 */
export function formatArabicTime(dateInput: Date | string): string {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) {
    return '--:--';
  }
  const hours24 = date.getHours();
  const minutes = date.getMinutes();
  const period = hours24 >= 12 ? 'مساءً' : 'صباحاً';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const paddedHours = String(hours12).padStart(2, '0');
  const paddedMinutes = String(minutes).padStart(2, '0');
  return `${paddedHours}:${paddedMinutes} ${period}`;
}

export function formatArabicDate(dateInput: Date | string): string {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  try {
    return new Intl.DateTimeFormat('ar-IQ', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date);
  } catch {
    return date.toLocaleDateString('ar');
  }
}

export function createInitialSalesState(now: Date = new Date()): SalesState {
  return {
    counts: {
      banana: 0,
      orange: 0,
      strawberry: 0,
    },
    logs: [],
    shiftStartedAt: now.toISOString(),
  };
}

/**
 * Adds 1 cup (or custom quantity) of a juice product to today's sales.
 */
export function addSale(
  state: SalesState,
  productId: JuiceId,
  now: Date = new Date(),
  quantity: number = 1
): SalesState {
  const product = JUICE_PRODUCTS[productId];
  if (!product || quantity <= 0) {
    return state;
  }

  const nextCount = (state.counts[productId] ?? 0) + quantity;
  const amount = product.price * quantity;
  const logEntry: ActivityLogEntry = {
    id: `${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
    productId,
    productName: product.shortName,
    type: 'sale',
    amount,
    unitPrice: product.price,
    timestamp: now.toISOString(),
    formattedTime: formatArabicTime(now),
  };

  return {
    ...state,
    counts: {
      ...state.counts,
      [productId]: nextCount,
    },
    logs: [logEntry, ...state.logs],
  };
}

/**
 * Decrements 1 cup of a juice product in case the cashier tapped by mistake.
 * Does nothing if the count for that product is already 0.
 */
export function decrementSale(
  state: SalesState,
  productId: JuiceId,
  now: Date = new Date()
): SalesState {
  const product = JUICE_PRODUCTS[productId];
  const currentCount = state.counts[productId] ?? 0;
  if (!product || currentCount <= 0) {
    return state;
  }

  const nextCount = currentCount - 1;
  const logEntry: ActivityLogEntry = {
    id: `${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
    productId,
    productName: product.shortName,
    type: 'decrement',
    amount: -product.price,
    unitPrice: product.price,
    timestamp: now.toISOString(),
    formattedTime: formatArabicTime(now),
  };

  return {
    ...state,
    counts: {
      ...state.counts,
      [productId]: nextCount,
    },
    logs: [logEntry, ...state.logs],
  };
}

/**
 * Reverts the very last log entry (whether it was a sale or a decrement) if possible.
 */
export function undoLastEntry(state: SalesState): SalesState {
  if (state.logs.length === 0) {
    return state;
  }

  const [latest, ...remainingLogs] = state.logs;
  const currentCount = state.counts[latest.productId] ?? 0;

  let restoredCount = currentCount;
  if (latest.type === 'sale') {
    const cupsInSale = Math.max(1, Math.round(latest.amount / latest.unitPrice));
    restoredCount = Math.max(0, currentCount - cupsInSale);
  } else if (latest.type === 'decrement') {
    restoredCount = currentCount + 1;
  }

  return {
    ...state,
    counts: {
      ...state.counts,
      [latest.productId]: restoredCount,
    },
    logs: remainingLogs,
  };
}

/**
 * Computes the complete daily dashboard summary from the current SalesState.
 */
export function calculateSummary(state: SalesState): DailySummary {
  let totalRevenue = 0;
  let totalCups = 0;

  for (const id of JUICE_ORDER) {
    const count = Math.max(0, state.counts[id] ?? 0);
    const price = JUICE_PRODUCTS[id].price;
    totalCups += count;
    totalRevenue += count * price;
  }

  const byProduct = {} as Record<JuiceId, ProductStat>;
  const productList: ProductStat[] = [];

  for (const id of JUICE_ORDER) {
    const product = JUICE_PRODUCTS[id];
    const count = Math.max(0, state.counts[id] ?? 0);
    const subtotal = count * product.price;
    const revenueShare = totalRevenue > 0 ? Math.round((subtotal / totalRevenue) * 100) : 0;
    const cupsShare = totalCups > 0 ? Math.round((count / totalCups) * 100) : 0;

    const stat: ProductStat = {
      product,
      count,
      subtotal,
      revenueShare,
      cupsShare,
    };
    byProduct[id] = stat;
    productList.push(stat);
  }

  return {
    totalRevenue,
    totalCups,
    byProduct,
    productList,
  };
}

/**
 * Validates and loads persisted sales state from localStorage.
 */
export function loadSalesState(): SalesState {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createInitialSalesState();
  }
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ||
      window.localStorage.getItem('shahd_juices_daily_sales_v1');
    if (!raw) {
      return createInitialSalesState();
    }
    const parsed = JSON.parse(raw) as Partial<SalesState>;
    if (!parsed || typeof parsed !== 'object' || !parsed.counts) {
      return createInitialSalesState();
    }

    const banana = Math.max(0, Number(parsed.counts.banana) || 0);
    const orange = Math.max(0, Number(parsed.counts.orange) || 0);
    const strawberry = Math.max(0, Number(parsed.counts.strawberry) || 0);
    const logs = Array.isArray(parsed.logs) ? parsed.logs : [];
    const shiftStartedAt =
      typeof parsed.shiftStartedAt === 'string'
        ? parsed.shiftStartedAt
        : new Date().toISOString();

    return {
      counts: { banana, orange, strawberry },
      logs,
      shiftStartedAt,
    };
  } catch {
    return createInitialSalesState();
  }
}

export function saveSalesState(state: SalesState): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}
