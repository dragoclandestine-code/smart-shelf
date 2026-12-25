import assert from 'node:assert/strict';
import { test } from 'node:test';
import { catalog, replay, validate } from '../lib/shelf.ts';

function scenario() {
  const events = [];
  let state = replay(catalog, events);
  return {
    get state() { return state; },
    run(action, id = null) {
      const product = catalog.find(p => p.id === id);
      assert.equal(validate(action, product, state), null);
      events.push({ seq: events.length + 1, action, productId: id, timestamp: events.length + 1 });
      state = replay(catalog, events);
    },
  };
}

test('matching scan adds a removed product to cart and decrements stock', () => {
  const s = scenario();
  s.run('scan', 'water');
  s.run('remove', 'water');
  assert.equal(s.state.inventory.water, 11);
  assert.equal(s.state.cart.water, 1);
  assert.equal(s.state.pending, null);
});

test('return restores inventory and removes the cart item', () => {
  const s = scenario();
  s.run('scan', 'water'); s.run('remove', 'water'); s.run('return', 'water');
  assert.equal(s.state.inventory.water, 12);
  assert.equal(s.state.cart.water, 0);
});

test('unmatched removal produces discrepancy, not a cart charge', () => {
  const s = scenario();
  s.run('unscanned', 'chips');
  assert.equal(s.state.inventory.chips, 7);
  assert.equal(s.state.missing.chips, 1);
  assert.equal(s.state.cart.chips, undefined);
  s.run('return', 'chips');
  assert.equal(s.state.missing.chips, 0);
  assert.equal(s.state.inventory.chips, 8);
});

test('checkout records only matched cart value and clears cart', () => {
  const s = scenario();
  s.run('restock', 'nuts'); s.run('scan', 'nuts'); s.run('remove', 'nuts'); s.run('checkout');
  assert.equal(s.state.revenue, 275);
  assert.equal(s.state.checkouts, 1);
  assert.deepEqual(s.state.cart, {});
});

test('rejects empty shelf removals and invalid returns', () => {
  const s = scenario();
  assert.ok(validate('remove', catalog.find(p => p.id === 'nuts'), s.state));
  assert.ok(validate('return', catalog.find(p => p.id === 'water'), s.state));
});

test('checkout is blocked when a discrepancy is unresolved', () => {
  const s = scenario();
  s.run('scan', 'water'); s.run('remove', 'water'); s.run('unscanned', 'chips');
  assert.match(validate('checkout', undefined, s.state), /unmatched removals/);
});

test('reset restores demo stock and totals while advancing event sequence', () => {
  const s = scenario();
  s.run('restock', 'nuts'); s.run('scan', 'nuts'); s.run('remove', 'nuts'); s.run('checkout'); s.run('reset');
  assert.equal(s.state.inventory.nuts, 0);
  assert.equal(s.state.revenue, 0);
  assert.equal(s.state.logs.length, 0);
  assert.equal(s.state.version, 5);
});
