import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialSalesState,
  addSale,
  decrementSale,
  undoLastEntry,
  calculateSummary,
  formatIQD,
  formatArabicTime,
} from './salesLogic';

test('initial sales state starts with zero counts and empty log', () => {
  const state = createInitialSalesState(new Date('2026-10-24T08:00:00Z'));
  const summary = calculateSummary(state);

  assert.equal(summary.totalRevenue, 0);
  assert.equal(summary.totalCups, 0);
  assert.equal(summary.byProduct.banana.count, 0);
  assert.equal(summary.byProduct.orange.count, 0);
  assert.equal(summary.byProduct.strawberry.count, 0);
  assert.equal(state.logs.length, 0);
});

test('addSale increments product counts, calculates IQD subtotals, and logs activity', () => {
  let state = createInitialSalesState(new Date('2026-10-24T10:00:00Z'));
  state = addSale(state, 'banana', new Date('2026-10-24T10:05:00Z')); // 2,000
  state = addSale(state, 'orange', new Date('2026-10-24T10:06:00Z')); // 2,500
  state = addSale(state, 'strawberry', new Date('2026-10-24T10:07:00Z')); // 3,000
  state = addSale(state, 'strawberry', new Date('2026-10-24T10:08:00Z')); // 3,000

  const summary = calculateSummary(state);

  assert.equal(summary.totalCups, 4);
  assert.equal(summary.totalRevenue, 10500);
  assert.equal(summary.byProduct.banana.count, 1);
  assert.equal(summary.byProduct.banana.subtotal, 2000);
  assert.equal(summary.byProduct.orange.count, 1);
  assert.equal(summary.byProduct.orange.subtotal, 2500);
  assert.equal(summary.byProduct.strawberry.count, 2);
  assert.equal(summary.byProduct.strawberry.subtotal, 6000);
  assert.equal(state.logs.length, 4);
  assert.equal(state.logs[0].productId, 'strawberry');
  assert.equal(state.logs[0].type, 'sale');
  assert.equal(state.logs[0].amount, 3000);
});

test('decrementSale reduces count safely and never goes below zero', () => {
  let state = createInitialSalesState();
  const unchanged = decrementSale(state, 'banana');
  assert.equal(unchanged.counts.banana, 0);
  assert.equal(unchanged.logs.length, 0);

  state = addSale(state, 'orange');
  state = addSale(state, 'orange');
  state = decrementSale(state, 'orange');

  const summary = calculateSummary(state);
  assert.equal(summary.byProduct.orange.count, 1);
  assert.equal(summary.byProduct.orange.subtotal, 2500);
  assert.equal(summary.totalRevenue, 2500);
  assert.equal(state.logs[0].type, 'decrement');
  assert.equal(state.logs[0].amount, -2500);
});

test('undoLastEntry reverts both sales and decrements accurately', () => {
  let state = createInitialSalesState();
  state = addSale(state, 'banana');
  state = addSale(state, 'strawberry');
  assert.equal(calculateSummary(state).totalRevenue, 5000);

  state = undoLastEntry(state);
  assert.equal(state.counts.strawberry, 0);
  assert.equal(calculateSummary(state).totalRevenue, 2000);
  assert.equal(state.logs.length, 1);

  state = decrementSale(state, 'banana');
  assert.equal(state.counts.banana, 0);
  state = undoLastEntry(state);
  assert.equal(state.counts.banana, 1);
  assert.equal(calculateSummary(state).totalRevenue, 2000);
});

test('formatIQD and formatArabicTime format values properly', () => {
  assert.equal(formatIQD(45000), '45,000 د.ع');
  assert.equal(formatIQD(2500), '2,500 د.ع');
  assert.equal(formatIQD(0), '0 د.ع');

  const eveningDate = new Date(2026, 9, 24, 20, 35, 0);
  assert.equal(formatArabicTime(eveningDate), '08:35 مساءً');

  const morningDate = new Date(2026, 9, 24, 9, 5, 0);
  assert.equal(formatArabicTime(morningDate), '09:05 صباحاً');
});
