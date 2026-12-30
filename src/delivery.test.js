import assert from 'node:assert/strict';
import { nextDelivery } from './delivery.js';
// 2026-12-13 es domingo
const cases = [[13, 17, false], [14, 17, false], [15, 17, true], [16, 17, true], [17, 24, false], [18, 24, false], [19, 24, false]];
for (const [d, exp, open] of cases) {
  const r = nextDelivery(new Date(2026, 11, d));
  assert.equal(r.date.getDate(), exp, `día ${d}`);
  assert.equal(r.date.getDay(), 4);
  assert.equal(r.ordersOpen, open);
}
console.log('delivery ok');
