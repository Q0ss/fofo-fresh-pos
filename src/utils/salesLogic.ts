export type ProductCategory = 'juices' | 'desserts';

export type JuiceProductId =
  | 'pomegranate'
  | 'orange'
  | 'banana'
  | 'strawberry'
  | 'lemon'
  | 'kiwi'
  | 'mango';

export type DessertProductId =
  | 'cookies'
  | 'brownie'
  | 'matilda'
  | 'cake'
  | 'basbousa';

export type ProductId = JuiceProductId | DessertProductId;

export interface MenuProduct {
  id: ProductId;
  name: string;
  category: ProductCategory;
  price: number; // in IQD
  unitLabel: string; // 'كأس' or 'قطعة'
  image: string;
  accentColor: string;
}

export interface CartItem {
  productId: ProductId;
  quantity: number;
}

export interface OrderItemSnapshot {
  productId: ProductId;
  productName: string;
  category: ProductCategory;
  unitLabel: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

export type ActivityLogType = 'order' | 'instant' | 'decrement';

export interface ActivityLogEntry {
  id: string;
  orderNumber?: number;
  type: ActivityLogType;
  items: OrderItemSnapshot[];
  totalAmount: number; // positive for order/instant, negative for decrement
  totalUnits: number; // positive for order/instant, negative for decrement
  paidAmount?: number;
  changeAmount?: number;
  timestamp: string; // ISO
  formattedTime: string;
}

export interface SalesState {
  counts: Record<ProductId, number>;
  logs: ActivityLogEntry[];
  shiftStartedAt: string;
  orderSequence: number;
}

export interface ProductStat {
  product: MenuProduct;
  count: number;
  subtotal: number;
  revenueShare: number; // 0-100
  unitsShare: number; // 0-100
}

export interface DailySummary {
  totalRevenue: number;
  totalUnits: number;
  juicesCount: number;
  juicesRevenue: number;
  juicesRevenueShare: number;
  dessertsCount: number;
  dessertsRevenue: number;
  dessertsRevenueShare: number;
  ordersCount: number;
  topSeller: ProductStat | null;
  byProduct: Record<ProductId, ProductStat>;
  productList: ProductStat[];
  juicesList: ProductStat[];
  dessertsList: ProductStat[];
}

export interface ShiftArchiveEntry {
  id: string;
  shiftStartedAt: string;
  shiftEndedAt: string;
  totalRevenue: number;
  totalUnits: number;
  juicesCount: number;
  juicesRevenue: number;
  dessertsCount: number;
  dessertsRevenue: number;
  ordersCount: number;
  counts: Record<ProductId, number>;
}

export const MENU_PRODUCTS: Record<ProductId, MenuProduct> = {
  pomegranate: {
    id: 'pomegranate',
    name: 'رمان',
    category: 'juices',
    price: 3000,
    unitLabel: 'كأس',
    image: '/images/pomegranate.jpg',
    accentColor: '#C8103D',
  },
  orange: {
    id: 'orange',
    name: 'برتقال',
    category: 'juices',
    price: 2000,
    unitLabel: 'كأس',
    image: '/images/orange.jpg',
    accentColor: '#EA580C',
  },
  banana: {
    id: 'banana',
    name: 'موز',
    category: 'juices',
    price: 2000,
    unitLabel: 'كأس',
    image: '/images/banana.jpg',
    accentColor: '#D97706',
  },
  strawberry: {
    id: 'strawberry',
    name: 'فراولة',
    category: 'juices',
    price: 3000,
    unitLabel: 'كأس',
    image: '/images/strawberry.jpg',
    accentColor: '#E11D48',
  },
  lemon: {
    id: 'lemon',
    name: 'ليمون',
    category: 'juices',
    price: 2000,
    unitLabel: 'كأس',
    image: '/images/lemon.jpg',
    accentColor: '#65A30D',
  },
  kiwi: {
    id: 'kiwi',
    name: 'كيوي',
    category: 'juices',
    price: 2000,
    unitLabel: 'كأس',
    image: '/images/kiwi.jpg',
    accentColor: '#16A34A',
  },
  mango: {
    id: 'mango',
    name: 'منكا',
    category: 'juices',
    price: 3000,
    unitLabel: 'كأس',
    image: '/images/mango.jpg',
    accentColor: '#F59E0B',
  },
  cookies: {
    id: 'cookies',
    name: 'كوكيز',
    category: 'desserts',
    price: 3000,
    unitLabel: 'قطعة',
    image: '/images/cookies.jpg',
    accentColor: '#92400E',
  },
  brownie: {
    id: 'brownie',
    name: 'براوني',
    category: 'desserts',
    price: 3000,
    unitLabel: 'قطعة',
    image: '/images/brownie.jpg',
    accentColor: '#573628',
  },
  matilda: {
    id: 'matilda',
    name: 'ماتيلدا',
    category: 'desserts',
    price: 3000,
    unitLabel: 'قطعة',
    image: '/images/matilda.jpg',
    accentColor: '#451A03',
  },
  cake: {
    id: 'cake',
    name: 'كيك',
    category: 'desserts',
    price: 2000,
    unitLabel: 'قطعة',
    image: '/images/cake.jpg',
    accentColor: '#B45309',
  },
  basbousa: {
    id: 'basbousa',
    name: 'بسبوسة',
    category: 'desserts',
    price: 1500,
    unitLabel: 'قطعة',
    image: '/images/basbousa.jpg',
    accentColor: '#CA8A04',
  },
};

export const JUICE_IDS: JuiceProductId[] = [
  'pomegranate',
  'orange',
  'banana',
  'strawberry',
  'lemon',
  'kiwi',
  'mango',
];

export const DESSERT_IDS: DessertProductId[] = [
  'cookies',
  'brownie',
  'matilda',
  'cake',
  'basbousa',
];

export const ALL_PRODUCT_IDS: ProductId[] = [...JUICE_IDS, ...DESSERT_IDS];

export const IRAQI_BILLS = [5000, 10000, 25000, 50000] as const;

export const STORAGE_KEY = 'fofo_fresh_daily_sales_v2';
export const ARCHIVE_STORAGE_KEY = 'fofo_fresh_shift_archive_v1';
export const SOUND_PREF_KEY = 'fofo_fresh_sound_enabled';
export const DARK_MODE_PREF_KEY = 'fofo_fresh_dark_mode';

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatIQD(amount: number): string {
  const prefix = amount < 0 ? '-' : '';
  return `${prefix}${formatNumber(Math.abs(amount))} د.ع`;
}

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

export function createZeroCounts(): Record<ProductId, number> {
  return {
    pomegranate: 0,
    orange: 0,
    banana: 0,
    strawberry: 0,
    lemon: 0,
    kiwi: 0,
    mango: 0,
    cookies: 0,
    brownie: 0,
    matilda: 0,
    cake: 0,
    basbousa: 0,
  };
}

export function createInitialSalesState(now: Date = new Date()): SalesState {
  return {
    counts: createZeroCounts(),
    logs: [],
    shiftStartedAt: now.toISOString(),
    orderSequence: 0,
  };
}

/**
 * Records a multi-item (or single-item) confirmed order from the active customer cart.
 */
export function recordOrder(
  state: SalesState,
  cartItems: CartItem[],
  paidAmount?: number,
  now: Date = new Date()
): SalesState {
  const validItems = cartItems.filter(
    (entry) => entry.quantity > 0 && Boolean(MENU_PRODUCTS[entry.productId])
  );
  if (validItems.length === 0) {
    return state;
  }

  const nextCounts = { ...state.counts };
  const snapshots: OrderItemSnapshot[] = [];
  let totalAmount = 0;
  let totalUnits = 0;

  for (const entry of validItems) {
    const product = MENU_PRODUCTS[entry.productId];
    const subtotal = product.price * entry.quantity;
    nextCounts[entry.productId] = (nextCounts[entry.productId] ?? 0) + entry.quantity;
    totalAmount += subtotal;
    totalUnits += entry.quantity;
    snapshots.push({
      productId: product.id,
      productName: product.name,
      category: product.category,
      unitLabel: product.unitLabel,
      unitPrice: product.price,
      quantity: entry.quantity,
      subtotal,
    });
  }

  const nextOrderNumber = state.orderSequence + 1;
  const resolvedPaid =
    typeof paidAmount === 'number' && paidAmount > 0 ? paidAmount : undefined;
  const resolvedChange =
    resolvedPaid !== undefined ? resolvedPaid - totalAmount : undefined;

  const logEntry: ActivityLogEntry = {
    id: `${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
    orderNumber: nextOrderNumber,
    type: 'order',
    items: snapshots,
    totalAmount,
    totalUnits,
    paidAmount: resolvedPaid,
    changeAmount: resolvedChange,
    timestamp: now.toISOString(),
    formattedTime: formatArabicTime(now),
  };

  return {
    ...state,
    counts: nextCounts,
    logs: [logEntry, ...state.logs],
    orderSequence: nextOrderNumber,
  };
}

/**
 * Records a single-tap instant sale for 1 unit of a product.
 */
export function recordInstantSale(
  state: SalesState,
  productId: ProductId,
  now: Date = new Date()
): SalesState {
  const product = MENU_PRODUCTS[productId];
  if (!product) return state;

  const nextOrderNumber = state.orderSequence + 1;
  const snapshot: OrderItemSnapshot = {
    productId: product.id,
    productName: product.name,
    category: product.category,
    unitLabel: product.unitLabel,
    unitPrice: product.price,
    quantity: 1,
    subtotal: product.price,
  };

  const logEntry: ActivityLogEntry = {
    id: `${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
    orderNumber: nextOrderNumber,
    type: 'instant',
    items: [snapshot],
    totalAmount: product.price,
    totalUnits: 1,
    timestamp: now.toISOString(),
    formattedTime: formatArabicTime(now),
  };

  return {
    ...state,
    counts: {
      ...state.counts,
      [productId]: (state.counts[productId] ?? 0) + 1,
    },
    logs: [logEntry, ...state.logs],
    orderSequence: nextOrderNumber,
  };
}

/**
 * Decrements 1 unit of a product (cashier mistake correction).
 */
export function decrementProduct(
  state: SalesState,
  productId: ProductId,
  now: Date = new Date()
): SalesState {
  const product = MENU_PRODUCTS[productId];
  const currentCount = state.counts[productId] ?? 0;
  if (!product || currentCount <= 0) {
    return state;
  }

  const snapshot: OrderItemSnapshot = {
    productId: product.id,
    productName: product.name,
    category: product.category,
    unitLabel: product.unitLabel,
    unitPrice: product.price,
    quantity: 1,
    subtotal: -product.price,
  };

  const logEntry: ActivityLogEntry = {
    id: `${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
    type: 'decrement',
    items: [snapshot],
    totalAmount: -product.price,
    totalUnits: -1,
    timestamp: now.toISOString(),
    formattedTime: formatArabicTime(now),
  };

  return {
    ...state,
    counts: {
      ...state.counts,
      [productId]: currentCount - 1,
    },
    logs: [logEntry, ...state.logs],
  };
}

/**
 * Reverts the most recent log entry (order, instant sale, or decrement).
 */
export function undoLastEntry(state: SalesState): SalesState {
  if (state.logs.length === 0) {
    return state;
  }

  const [latest, ...remainingLogs] = state.logs;
  const nextCounts = { ...state.counts };

  for (const item of latest.items) {
    const current = nextCounts[item.productId] ?? 0;
    if (latest.type === 'decrement') {
      nextCounts[item.productId] = current + item.quantity;
    } else {
      nextCounts[item.productId] = Math.max(0, current - item.quantity);
    }
  }

  return {
    ...state,
    counts: nextCounts,
    logs: remainingLogs,
    orderSequence:
      latest.type === 'decrement'
        ? state.orderSequence
        : Math.max(0, state.orderSequence - 1),
  };
}

/**
 * Computes full daily dashboard analytics from SalesState (or archived counts).
 */
export function calculateSummaryFromCounts(
  counts: Record<ProductId, number>,
  ordersCount: number = 0
): DailySummary {
  let totalRevenue = 0;
  let totalUnits = 0;
  let juicesCount = 0;
  let juicesRevenue = 0;
  let dessertsCount = 0;
  let dessertsRevenue = 0;

  for (const id of ALL_PRODUCT_IDS) {
    const product = MENU_PRODUCTS[id];
    const count = Math.max(0, counts[id] ?? 0);
    const subtotal = count * product.price;
    totalUnits += count;
    totalRevenue += subtotal;
    if (product.category === 'juices') {
      juicesCount += count;
      juicesRevenue += subtotal;
    } else {
      dessertsCount += count;
      dessertsRevenue += subtotal;
    }
  }

  const byProduct = {} as Record<ProductId, ProductStat>;
  const productList: ProductStat[] = [];
  const juicesList: ProductStat[] = [];
  const dessertsList: ProductStat[] = [];
  let topSeller: ProductStat | null = null;

  for (const id of ALL_PRODUCT_IDS) {
    const product = MENU_PRODUCTS[id];
    const count = Math.max(0, counts[id] ?? 0);
    const subtotal = count * product.price;
    const revenueShare =
      totalRevenue > 0 ? Math.round((subtotal / totalRevenue) * 100) : 0;
    const unitsShare =
      totalUnits > 0 ? Math.round((count / totalUnits) * 100) : 0;

    const stat: ProductStat = {
      product,
      count,
      subtotal,
      revenueShare,
      unitsShare,
    };

    byProduct[id] = stat;
    productList.push(stat);
    if (product.category === 'juices') {
      juicesList.push(stat);
    } else {
      dessertsList.push(stat);
    }

    if (
      count > 0 &&
      (!topSeller ||
        count > topSeller.count ||
        (count === topSeller.count && subtotal > topSeller.subtotal))
    ) {
      topSeller = stat;
    }
  }

  const juicesRevenueShare =
    totalRevenue > 0 ? Math.round((juicesRevenue / totalRevenue) * 100) : 0;
  const dessertsRevenueShare =
    totalRevenue > 0 ? 100 - juicesRevenueShare : 0;

  return {
    totalRevenue,
    totalUnits,
    juicesCount,
    juicesRevenue,
    juicesRevenueShare,
    dessertsCount,
    dessertsRevenue,
    dessertsRevenueShare,
    ordersCount,
    topSeller,
    byProduct,
    productList,
    juicesList,
    dessertsList,
  };
}

export function calculateSummary(state: SalesState): DailySummary {
  const ordersCount = state.logs.filter((l) => l.type !== 'decrement').length;
  return calculateSummaryFromCounts(state.counts, ordersCount);
}

/**
 * Generates a clean, WhatsApp/Telegram-ready Arabic text inventory report.
 */
export function generateInventoryReportText(
  summary: DailySummary,
  shiftStartedAt: string,
  shiftEndedAt?: string
): string {
  const lines: string[] = [
    'تقرير جرد مبيعات فوفو فريش',
    `التاريخ: ${formatArabicDate(shiftStartedAt)}`,
    `بداية الوردية: ${formatArabicTime(shiftStartedAt)}`,
  ];

  if (shiftEndedAt) {
    lines.push(`إغلاق الوردية: ${formatArabicTime(shiftEndedAt)}`);
  }

  lines.push('--------------------------------');
  lines.push(`العصائر الطبيعية (${formatNumber(summary.juicesCount)} كأس | ${formatIQD(summary.juicesRevenue)}):`);

  const soldJuices = summary.juicesList.filter((s) => s.count > 0);
  if (soldJuices.length === 0) {
    lines.push('- لا توجد مبيعات عصائر');
  } else {
    for (const stat of soldJuices) {
      lines.push(
        `- ${stat.product.name}: ${formatNumber(stat.count)} ${stat.product.unitLabel} (${formatIQD(stat.subtotal)})`
      );
    }
  }

  lines.push('--------------------------------');
  lines.push(`الحلويات الطازجة (${formatNumber(summary.dessertsCount)} قطعة | ${formatIQD(summary.dessertsRevenue)}):`);

  const soldDesserts = summary.dessertsList.filter((s) => s.count > 0);
  if (soldDesserts.length === 0) {
    lines.push('- لا توجد مبيعات حلويات');
  } else {
    for (const stat of soldDesserts) {
      lines.push(
        `- ${stat.product.name}: ${formatNumber(stat.count)} ${stat.product.unitLabel} (${formatIQD(stat.subtotal)})`
      );
    }
  }

  lines.push('--------------------------------');
  lines.push(`إجمالي القطع والكاسات: ${formatNumber(summary.totalUnits)}`);
  lines.push(`إجمالي الدخل اليومي: ${formatIQD(summary.totalRevenue)}`);

  return lines.join('\n');
}

export function loadSalesState(): SalesState {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createInitialSalesState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createInitialSalesState();
    }
    const parsed = JSON.parse(raw) as Partial<SalesState>;
    if (!parsed || typeof parsed !== 'object' || !parsed.counts) {
      return createInitialSalesState();
    }

    const counts = createZeroCounts();
    for (const id of ALL_PRODUCT_IDS) {
      const value = Number((parsed.counts as Record<string, unknown>)[id]);
      counts[id] = Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
    }

    const logs = Array.isArray(parsed.logs) ? parsed.logs : [];
    const shiftStartedAt =
      typeof parsed.shiftStartedAt === 'string'
        ? parsed.shiftStartedAt
        : new Date().toISOString();
    const orderSequence =
      typeof parsed.orderSequence === 'number' && parsed.orderSequence >= 0
        ? Math.floor(parsed.orderSequence)
        : logs.filter((l) => l.type !== 'decrement').length;

    return {
      counts,
      logs,
      shiftStartedAt,
      orderSequence,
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

export function loadShiftArchive(): ShiftArchiveEntry[] {
  if (typeof window === 'undefined' || !window.localStorage) {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(ARCHIVE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ShiftArchiveEntry[]) : [];
  } catch {
    return [];
  }
}

export function saveShiftArchive(entries: ShiftArchiveEntry[]): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  try {
    window.localStorage.setItem(ARCHIVE_STORAGE_KEY, JSON.stringify(entries.slice(0, 30)));
  } catch {
    // Ignore storage quota errors
  }
}

export function createShiftArchiveEntry(
  state: SalesState,
  endedAt: Date = new Date()
): ShiftArchiveEntry {
  const summary = calculateSummary(state);
  return {
    id: `shift-${endedAt.getTime()}`,
    shiftStartedAt: state.shiftStartedAt,
    shiftEndedAt: endedAt.toISOString(),
    totalRevenue: summary.totalRevenue,
    totalUnits: summary.totalUnits,
    juicesCount: summary.juicesCount,
    juicesRevenue: summary.juicesRevenue,
    dessertsCount: summary.dessertsCount,
    dessertsRevenue: summary.dessertsRevenue,
    ordersCount: summary.ordersCount,
    counts: { ...state.counts },
  };
}
