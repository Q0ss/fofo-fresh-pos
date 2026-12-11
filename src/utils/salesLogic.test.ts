import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_PRODUCT_IDS,
  MENU_PRODUCTS,
  calculateSummary,
  createInitialSalesState,
  createShiftArchiveEntry,
  decrementProduct,
  formatArabicTime,
  formatIQD,
  generateInventoryReportText,
  recordInstantSale,
  recordOrder,
  undoLastEntry,
} from './salesLogic.ts';

test('all 12 Fofo Fresh products have exact required prices and units', () => {
  assert.equal(ALL_PRODUCT_IDS.length, 12);
  assert.equal(MENU_PRODUCTS.pomegranate.price, 3000);
  assert.equal(MENU_PRODUCTS.orange.price, 2000);
  assert.equal(MENU_PRODUCTS.banana.price, 2000);
  assert.equal(MENU_PRODUCTS.strawberry.price, 3000);
  assert.equal(MENU_PRODUCTS.lemon.price, 2000);
  assert.equal(MENU_PRODUCTS.kiwi.price, 2000);
  assert.equal(MENU_PRODUCTS.mango.price, 3000);

  assert.equal(MENU_PRODUCTS.cookies.price, 3000);
  assert.equal(MENU_PRODUCTS.brownie.price, 3000);
  assert.equal(MENU_PRODUCTS.matilda.price, 3000);
  assert.equal(MENU_PRODUCTS.cake.price, 2000);
  assert.equal(MENU_PRODUCTS.basbousa.price, 1500);

  assert.equal(MENU_PRODUCTS.pomegranate.unitLabel, 'كأس');
  assert.equal(MENU_PRODUCTS.cookies.unitLabel, 'قطعة');
});

test('initial sales state starts cleanly at zero across all 12 items', () => {
  const state = createInitialSalesState(new Date('2026-10-24T08:00:00Z'));
  const summary = calculateSummary(state);

  assert.equal(summary.totalRevenue, 0);
  assert.equal(summary.totalUnits, 0);
  assert.equal(summary.juicesCount, 0);
  assert.equal(summary.dessertsCount, 0);
  assert.equal(summary.topSeller, null);
  assert.equal(state.logs.length, 0);
});

test('recordOrder records multi-item cart order with change calculation and category split', () => {
  let state = createInitialSalesState(new Date('2026-10-24T10:00:00Z'));
  state = recordOrder(
    state,
    [
      { productId: 'pomegranate', quantity: 2 }, // 6,000
      { productId: 'cookies', quantity: 1 }, // 3,000
      { productId: 'basbousa', quantity: 1 }, // 1,500
    ],
    25000,
    new Date('2026-10-24T10:05:00Z')
  );

  const summary = calculateSummary(state);
  assert.equal(summary.totalRevenue, 10500);
  assert.equal(summary.totalUnits, 4);
  assert.equal(summary.juicesCount, 2);
  assert.equal(summary.juicesRevenue, 6000);
  assert.equal(summary.dessertsCount, 2);
  assert.equal(summary.dessertsRevenue, 4500);
  assert.equal(summary.ordersCount, 1);
  assert.equal(summary.topSeller?.product.id, 'pomegranate');
  assert.equal(state.logs[0].type, 'order');
  assert.equal(state.logs[0].paidAmount, 25000);
  assert.equal(state.logs[0].changeAmount, 14500);
});

test('recordInstantSale, decrementProduct, and undoLastEntry keep totals accurate', () => {
  let state = createInitialSalesState();

  // Decrementing at zero is a no-op
  const unchanged = decrementProduct(state, 'orange');
  assert.equal(unchanged.counts.orange, 0);
  assert.equal(unchanged.logs.length, 0);

  state = recordInstantSale(state, 'orange'); // 2,000
  state = recordInstantSale(state, 'matilda'); // 3,000
  assert.equal(calculateSummary(state).totalRevenue, 5000);

  // Undo matilda instant sale
  state = undoLastEntry(state);
  assert.equal(state.counts.matilda, 0);
  assert.equal(calculateSummary(state).totalRevenue, 2000);

  // Decrement orange, then undo decrement
  state = decrementProduct(state, 'orange');
  assert.equal(state.counts.orange, 0);
  state = undoLastEntry(state);
  assert.equal(state.counts.orange, 1);
  assert.equal(calculateSummary(state).totalRevenue, 2000);
});

test('shift archive and WhatsApp report text format cleanly', () => {
  let state = createInitialSalesState(new Date(2026, 9, 24, 9, 0, 0));
  state = recordInstantSale(state, 'mango', new Date(2026, 9, 24, 10, 15, 0));
  state = recordInstantSale(state, 'brownie', new Date(2026, 9, 24, 10, 20, 0));

  const archive = createShiftArchiveEntry(state, new Date(2026, 9, 24, 22, 0, 0));
  assert.equal(archive.totalRevenue, 6000);
  assert.equal(archive.juicesCount, 1);
  assert.equal(archive.dessertsCount, 1);

  const report = generateInventoryReportText(
    calculateSummary(state),
    state.shiftStartedAt
  );
  assert.match(report, /فوفو فريش/);
  assert.match(report, /منكا/);
  assert.match(report, /براوني/);
  assert.match(report, /6,000 د\.ع/);
});

test('formatIQD and formatArabicTime format values properly', () => {
  assert.equal(formatIQD(45000), '45,000 د.ع');
  assert.equal(formatIQD(1500), '1,500 د.ع');
  assert.equal(formatIQD(0), '0 د.ع');

  const eveningDate = new Date(2026, 9, 24, 20, 35, 0);
  assert.equal(formatArabicTime(eveningDate), '08:35 مساءً');

  const morningDate = new Date(2026, 9, 24, 9, 5, 0);
  assert.equal(formatArabicTime(morningDate), '09:05 صباحاً');
});
