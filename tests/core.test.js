/* Grill Theory — logic test suite (TDD, written before the implementation). */
(function () {
  'use strict';

  const { deepEqual, equal, notEqual, ok, throws } = window.assert;

  function setup(ctx) {
    const core = ctx.core;
    const classic = core.getProduct('theory-classic');
    const chicken = core.getProduct('chicken-crunch');
    ok(classic, 'Theory Classic must exist in menu data');
    ok(chicken, 'Chicken Crunch must exist in menu data');
    return { core: core, classic: classic, chicken: chicken };
  }

  describe('Menu data integrity', function () {
    test('contains unique product ids', function (ctx) {
      const ids = ctx.data.menu.concat(ctx.data.combos).map(function (item) { return item.id; });
      equal(new Set(ids).size, ids.length, 'Duplicate product ids found');
    });

    test('every product has a valid price, copy and image', function (ctx) {
      ctx.data.menu.concat(ctx.data.combos).forEach(function (item) {
        ok(typeof item.name === 'string' && item.name.length > 1, item.id + ': name is missing');
        ok(typeof item.description === 'string' && item.description.length > 20, item.id + ': description is too short');
        ok(Number.isInteger(item.basePrice) && item.basePrice > 0, item.id + ': price must be a positive integer');
        ok(/^assets\/images\/[a-z0-9-]+\.(svg|jpe?g|png|webp)$/i.test(item.image), item.id + ': image should point to a local asset');
        ok(!/^https?:/i.test(item.image), item.id + ': image must not depend on a remote host');
      });
    });

    test('every base ingredient resolves to the ingredient library', function (ctx) {
      ctx.data.menu.forEach(function (item) {
        ok(item.baseIngredients.length > 0, item.id + ': base composition is empty');
        item.baseIngredients.forEach(function (entry) {
          ok(ctx.data.ingredients[entry.id], item.id + ': unknown ingredient ' + entry.id);
          ok(Number.isInteger(entry.qty) && entry.qty > 0, item.id + ': invalid base quantity for ' + entry.id);
        });
      });
    });

    test('required constructor ingredients are available somewhere in the menu', function (ctx) {
      const required = ['onion', 'patty', 'bacon', 'cheddar', 'tomato', 'pickles', 'sauce'];
      const available = new Set();
      ctx.data.menu.forEach(function (item) {
        ctx.core.getExtraOptions(item).forEach(function (option) { available.add(option.id); });
      });
      required.forEach(function (id) {
        ok(available.has(id), 'Required extra ingredient is missing: ' + id);
      });
    });

    test('combos include a composed meal and a higher-than-zero price', function (ctx) {
      ok(ctx.data.combos.length >= 3, 'At least three combos are expected');
      ctx.data.combos.forEach(function (combo) {
        ok(Array.isArray(combo.composition) && combo.composition.length >= 3, combo.id + ': combo composition is incomplete');
        ok(combo.basePrice > 0, combo.id + ': combo price must be positive');
      });
    });

    test('reviews contain ratings from 1 to 5', function (ctx) {
      ok(ctx.data.reviews.length >= 4, 'At least four reviews are expected');
      ctx.data.reviews.forEach(function (review) {
        ok(review.rating >= 1 && review.rating <= 5, 'Review rating out of range');
        ok(review.text.length > 40, 'Review text is too short');
      });
    });
  });

  describe('Burger constructor — pricing', function () {
    test('new configuration starts empty and costs base price', function (ctx) {
      const { core, classic } = setup(ctx);
      const config = core.createConfiguration(classic);
      deepEqual(config, { extras: {}, removed: [] });
      equal(core.calculateUnitPrice(classic, config), classic.basePrice);
    });

    test('single paid extra increases the price by its own price', function (ctx) {
      const { core, classic } = setup(ctx);
      const bacon = core.getExtraOptions(classic).find(function (option) { return option.id === 'bacon'; });
      ok(bacon && bacon.price > 0, 'Bacon option must be priced');
      const config = core.incrementExtra(classic, core.createConfiguration(classic), 'bacon');
      equal(core.calculateUnitPrice(classic, config), classic.basePrice + bacon.price);
      equal(config.extras.bacon, 1);
    });

    test('multiple units of the same extra are priced correctly', function (ctx) {
      const { core, classic } = setup(ctx);
      const patty = core.getExtraOptions(classic).find(function (option) { return option.id === 'patty'; });
      let config = core.createConfiguration(classic);
      config = core.incrementExtra(classic, config, 'patty');
      config = core.incrementExtra(classic, config, 'patty');
      equal(config.extras.patty, 2);
      equal(core.calculateUnitPrice(classic, config), classic.basePrice + patty.price * 2);
    });

    test('mixed extras are summed exactly', function (ctx) {
      const { core, classic } = setup(ctx);
      const options = core.getExtraOptions(classic);
      const byId = Object.fromEntries(options.map(function (option) { return [option.id, option]; }));
      let config = core.createConfiguration(classic);
      config = core.setExtraQuantity(classic, config, 'bacon', 1);
      config = core.setExtraQuantity(classic, config, 'cheddar', 2);
      config = core.setExtraQuantity(classic, config, 'sauce', 1);
      const expected = classic.basePrice + byId.bacon.price + byId.cheddar.price * 2 + byId.sauce.price;
      equal(core.calculateUnitPrice(classic, config), expected);
    });

    test('quantity is clamped to the configured maximum', function (ctx) {
      const { core, classic } = setup(ctx);
      const patty = core.getExtraOptions(classic).find(function (option) { return option.id === 'patty'; });
      const config = core.setExtraQuantity(classic, core.createConfiguration(classic), 'patty', 999);
      equal(config.extras.patty, patty.maxAdditions);
      equal(core.calculateUnitPrice(classic, config), classic.basePrice + patty.price * patty.maxAdditions);
    });

    test('negative and zero quantities remove the extra', function (ctx) {
      const { core, classic } = setup(ctx);
      let config = core.incrementExtra(classic, core.createConfiguration(classic), 'bacon');
      config = core.setExtraQuantity(classic, config, 'bacon', -3);
      equal(config.extras.bacon, undefined);
      config = core.incrementExtra(classic, config, 'bacon');
      config = core.setExtraQuantity(classic, config, 'bacon', 0);
      equal(config.extras.bacon, undefined);
      equal(core.calculateUnitPrice(classic, config), classic.basePrice);
    });

    test('removing a base ingredient does not reduce the base price', function (ctx) {
      const { core, classic } = setup(ctx);
      const pickles = classic.baseIngredients.find(function (entry) { return entry.id === 'pickles'; });
      ok(pickles, 'Classic must contain pickles');
      const config = core.toggleBaseIngredient(classic, core.createConfiguration(classic), 'pickles');
      ok(config.removed.includes('pickles'), 'Removed pickles should be recorded');
      equal(core.calculateUnitPrice(classic, config), classic.basePrice);
    });

    test('base ingredient removal is reversible and idempotent', function (ctx) {
      const { core, classic } = setup(ctx);
      let config = core.toggleBaseIngredient(classic, core.createConfiguration(classic), 'onion');
      config = core.toggleBaseIngredient(classic, config, 'onion');
      deepEqual(config.removed, []);
      config = core.toggleBaseIngredient(classic, core.createConfiguration(classic), 'onion');
      const again = core.toggleBaseIngredient(classic, config, 'onion');
      deepEqual(again.removed, []);
    });

    test('non-removable bun cannot be removed', function (ctx) {
      const { core, classic } = setup(ctx);
      const config = core.toggleBaseIngredient(classic, core.createConfiguration(classic), 'bun');
      deepEqual(config.removed, []);
      equal(core.calculateUnitPrice(classic, config), classic.basePrice);
    });

    test('unknown extras are ignored instead of corrupting the price', function (ctx) {
      const { core, classic } = setup(ctx);
      const config = core.setExtraQuantity(classic, core.createConfiguration(classic), 'dragon-sauce', 5);
      equal(config.extras['dragon-sauce'], undefined);
      equal(core.calculateUnitPrice(classic, config), classic.basePrice);
    });

    test('constructor methods do not mutate the previous configuration', function (ctx) {
      const { core, classic } = setup(ctx);
      const original = core.createConfiguration(classic);
      const updated = core.incrementExtra(classic, original, 'bacon');
      deepEqual(original, { extras: {}, removed: [] });
      notEqual(original, updated);
      equal(original.extras.bacon, undefined);
    });

    test('extra price is resolved per product for a premium patty', function (ctx) {
      const { core, classic, chicken } = setup(ctx);
      const classicPatty = core.getExtraOptions(classic).find(function (option) { return option.id === 'patty'; });
      const chickenPatty = core.getExtraOptions(chicken).find(function (option) { return option.id === 'patty'; });
      ok(classicPatty.price > chickenPatty.price, 'Beef patty should cost more than chicken patty');
    });

    test('prices remain integer rubles with no floating point drift', function (ctx) {
      const { core, classic } = setup(ctx);
      let config = core.createConfiguration(classic);
      config = core.setExtraQuantity(classic, config, 'bacon', 2);
      config = core.setExtraQuantity(classic, config, 'sauce', 2);
      const price = core.calculateUnitPrice(classic, config);
      ok(Number.isInteger(price), 'Price must be an integer');
      equal(price, classic.basePrice + 90 * 2 + 30 * 2);
    });
  });

  describe('Burger constructor — composition', function () {
    test('composition reports included, removed and added ingredients', function (ctx) {
      const { core, classic } = setup(ctx);
      let config = core.createConfiguration(classic);
      config = core.toggleBaseIngredient(classic, config, 'pickles');
      config = core.incrementExtra(classic, config, 'bacon');
      config = core.setExtraQuantity(classic, config, 'patty', 2);
      const composition = core.buildComposition(classic, config);
      ok(composition.removed.some(function (entry) { return entry.id === 'pickles'; }), 'Removed pickles should be reported');
      ok(composition.base.every(function (entry) { return entry.id !== 'pickles'; }), 'Removed item must not be in the base list');
      const bacon = composition.extras.find(function (entry) { return entry.id === 'bacon'; });
      const patty = composition.extras.find(function (entry) { return entry.id === 'patty'; });
      equal(bacon.qty, 1);
      equal(patty.qty, 2);
    });

    test('base composition quantities are preserved', function (ctx) {
      const { core, classic } = setup(ctx);
      const composition = core.buildComposition(classic, core.createConfiguration(classic));
      const patty = composition.base.find(function (entry) { return entry.id === 'beefPatty'; });
      ok(patty, 'Beef patty should be present in base composition');
      equal(patty.qty, 2);
    });

    test('combo composition is fixed and readable', function (ctx) {
      const { core } = setup(ctx);
      const combo = core.getProduct('combo-fire');
      const composition = core.buildComposition(combo, core.createConfiguration(combo));
      ok(composition.fixed === true, 'Combo composition should be marked fixed');
      ok(composition.base.length >= 3, 'Combo must list its components');
      equal(core.calculateUnitPrice(combo, core.createConfiguration(combo)), combo.basePrice);
    });
  });

  describe('Cart operations', function () {
    test('adding a product creates a priced line', function (ctx) {
      const { core, classic } = setup(ctx);
      let cart = [];
      cart = core.addProduct(cart, classic.id, core.createConfiguration(classic), 1);
      equal(cart.length, 1);
      equal(cart[0].quantity, 1);
      equal(cart[0].unitPrice, classic.basePrice);
      equal(core.getCartCount(cart), 1);
      equal(core.getCartTotal(cart), classic.basePrice);
    });

    test('identical configurations merge into one line with increased quantity', function (ctx) {
      const { core, classic } = setup(ctx);
      let config = core.createConfiguration(classic);
      config = core.incrementExtra(classic, config, 'bacon');
      let cart = core.addProduct([], classic.id, config, 1);
      cart = core.addProduct(cart, classic.id, config, 2);
      equal(cart.length, 1);
      equal(cart[0].quantity, 3);
      equal(core.getCartCount(cart), 3);
      equal(core.getCartTotal(cart), cart[0].unitPrice * 3);
    });

    test('different configurations create separate cart lines', function (ctx) {
      const { core, classic } = setup(ctx);
      const plain = core.createConfiguration(classic);
      const withBacon = core.incrementExtra(classic, plain, 'bacon');
      const withoutPickles = core.toggleBaseIngredient(classic, plain, 'pickles');
      let cart = [];
      cart = core.addProduct(cart, classic.id, plain, 1);
      cart = core.addProduct(cart, classic.id, withBacon, 1);
      cart = core.addProduct(cart, classic.id, withoutPickles, 1);
      equal(cart.length, 3, 'Three distinct configurations must stay separate');
      equal(new Set(cart.map(function (line) { return line.key; })).size, 3);
    });

    test('same extras in different insertion order produce the same key', function (ctx) {
      const { core, classic } = setup(ctx);
      let a = core.createConfiguration(classic);
      a = core.setExtraQuantity(classic, a, 'bacon', 1);
      a = core.setExtraQuantity(classic, a, 'cheddar', 2);
      let b = core.createConfiguration(classic);
      b = core.setExtraQuantity(classic, b, 'cheddar', 2);
      b = core.setExtraQuantity(classic, b, 'bacon', 1);
      equal(core.getConfigurationKey(classic, a), core.getConfigurationKey(classic, b));
      let cart = core.addProduct([], classic.id, a, 1);
      cart = core.addProduct(cart, classic.id, b, 1);
      equal(cart.length, 1);
      equal(cart[0].quantity, 2);
    });

    test('removed ingredient order does not affect the line key', function (ctx) {
      const { core, classic } = setup(ctx);
      const a = { extras: {}, removed: ['onion', 'pickles'] };
      const b = { extras: {}, removed: ['pickles', 'onion'] };
      equal(core.getConfigurationKey(classic, a), core.getConfigurationKey(classic, b));
    });

    test('quantity changes recalculate count and total', function (ctx) {
      const { core, classic } = setup(ctx);
      let cart = core.addProduct([], classic.id, core.createConfiguration(classic), 1);
      const key = cart[0].key;
      cart = core.changeQuantity(cart, key, 2);
      equal(cart[0].quantity, 3);
      equal(core.getCartCount(cart), 3);
      equal(core.getCartTotal(cart), classic.basePrice * 3);
      cart = core.changeQuantity(cart, key, -1);
      equal(cart[0].quantity, 2);
      equal(core.getCartTotal(cart), classic.basePrice * 2);
    });

    test('setting quantity to zero removes the line', function (ctx) {
      const { core, classic } = setup(ctx);
      let cart = core.addProduct([], classic.id, core.createConfiguration(classic), 2);
      cart = core.setQuantity(cart, cart[0].key, 0);
      deepEqual(cart, []);
      equal(core.getCartTotal(cart), 0);
      equal(core.getCartCount(cart), 0);
    });

    test('quantity cannot drop below one with the minus operation', function (ctx) {
      const { core, classic } = setup(ctx);
      let cart = core.addProduct([], classic.id, core.createConfiguration(classic), 1);
      cart = core.changeQuantity(cart, cart[0].key, -5);
      deepEqual(cart, [], 'Minus at one should remove the line');
    });

    test('explicit removeLine deletes only the requested line', function (ctx) {
      const { core, classic } = setup(ctx);
      const bacon = core.incrementExtra(classic, core.createConfiguration(classic), 'bacon');
      let cart = core.addProduct([], classic.id, core.createConfiguration(classic), 1);
      cart = core.addProduct(cart, classic.id, bacon, 1);
      equal(cart.length, 2);
      const removedKey = cart[0].key;
      cart = core.removeLine(cart, removedKey);
      equal(cart.length, 1);
      notEqual(cart[0].key, removedKey);
    });

    test('adding an unknown product is a safe no-op', function (ctx) {
      const { core } = setup(ctx);
      const cart = core.addProduct([], 'missing-product', { extras: {}, removed: [] }, 1);
      deepEqual(cart, []);
    });

    test('empty cart has zero count and zero total', function (ctx) {
      const { core } = setup(ctx);
      equal(core.getCartCount([]), 0);
      equal(core.getCartTotal([]), 0);
      deepEqual(core.parseCart(null), []);
    });

    test('cart line exposes a readable composition snapshot', function (ctx) {
      const { core, classic } = setup(ctx);
      let config = core.createConfiguration(classic);
      config = core.incrementExtra(classic, config, 'bacon');
      config = core.toggleBaseIngredient(classic, config, 'pickles');
      const cart = core.addProduct([], classic.id, config, 1);
      const composition = core.buildComposition(classic, cart[0]);
      ok(composition.extras.some(function (entry) { return entry.name === 'Бекон' && entry.qty === 1; }), 'Bacon should appear in the line composition');
      ok(composition.removed.some(function (entry) { return entry.id === 'pickles'; }), 'Removed pickles should be tracked on the line');
    });
  });

  describe('Persistence and safety', function () {
    test('serialize → parse round trip keeps all lines and totals', function (ctx) {
      const { core, classic } = setup(ctx);
      let config = core.createConfiguration(classic);
      config = core.setExtraQuantity(classic, config, 'bacon', 2);
      config = core.toggleBaseIngredient(classic, config, 'tomato');
      let cart = core.addProduct([], classic.id, config, 2);
      cart = core.addProduct(cart, 'combo-fire', core.createConfiguration(core.getProduct('combo-fire')), 1);
      const raw = core.serializeCart(cart);
      ok(typeof raw === 'string' && raw.length > 0, 'Serialized cart must be a non-empty string');
      const restored = core.parseCart(raw);
      equal(restored.length, cart.length);
      equal(core.getCartTotal(restored), core.getCartTotal(cart));
      equal(core.getCartCount(restored), core.getCartCount(cart));
      deepEqual(
        restored.map(function (line) { return line.key; }),
        cart.map(function (line) { return line.key; })
      );
    });

    test('malformed JSON produces an empty cart instead of throwing', function (ctx) {
      const { core } = setup(ctx);
      deepEqual(core.parseCart('{ definitely not json'), []);
      deepEqual(core.parseCart('null'), []);
      deepEqual(core.parseCart(42), []);
      deepEqual(core.parseCart(undefined), []);
    });

    test('stored manipulated prices are ignored and recalculated', function (ctx) {
      const { core, classic } = setup(ctx);
      const raw = JSON.stringify({
        version: 1,
        lines: [{ productId: classic.id, extras: { bacon: 1 }, removed: [], quantity: 2, unitPrice: 1 }]
      });
      const cart = core.parseCart(raw);
      equal(cart.length, 1);
      const expected = classic.basePrice + core.getExtraOptions(classic).find(function (option) { return option.id === 'bacon'; }).price;
      equal(cart[0].unitPrice, expected);
      equal(core.getCartTotal(cart), expected * 2);
    });

    test('stored unknown products and extras are discarded safely', function (ctx) {
      const { core, classic } = setup(ctx);
      const raw = JSON.stringify({
        version: 1,
        lines: [
          { productId: 'not-on-the-menu', extras: {}, removed: [], quantity: 3 },
          { productId: classic.id, extras: { bacon: 1, 'evil-sauce': 12 }, removed: ['pickles', 'bun'], quantity: 1 }
        ]
      });
      const cart = core.parseCart(raw);
      equal(cart.length, 1);
      equal(cart[0].extras.bacon, 1);
      equal(cart[0].extras['evil-sauce'], undefined);
      deepEqual(cart[0].removed, ['pickles'], 'Only removable base ingredients can be stored');
    });

    test('stored quantities are clamped to a safe range', function (ctx) {
      const { core, classic } = setup(ctx);
      const raw = JSON.stringify({
        version: 1,
        lines: [
          { productId: classic.id, extras: {}, removed: [], quantity: 999 },
          { productId: 'chicken-crunch', extras: {}, removed: [], quantity: -4 }
        ]
      });
      const cart = core.parseCart(raw);
      equal(cart.length, 1);
      equal(cart[0].quantity, 20, 'Quantity should be capped at 20');
    });

    test('parseCart accepts a cart object with a lines array', function (ctx) {
      const { core, classic } = setup(ctx);
      const parsed = core.parseCart({ version: 1, lines: [{ productId: classic.id, extras: {}, removed: [], quantity: 1 }] });
      equal(parsed.length, 1);
      equal(parsed[0].productId, classic.id);
    });
  });

  describe('Formatting and order handoff', function () {
    test('prices are formatted with spaces and the ruble sign', function (ctx) {
      const { core } = setup(ctx);
      equal(core.formatPrice(0), '0 ₽');
      equal(core.formatPrice(1290), '1 290 ₽');
      equal(core.formatPrice(125000), '125 000 ₽');
      equal(core.formatPrice(-10), '0 ₽');
    });

    test('order message lists every line, composition and the total', function (ctx) {
      const { core, classic } = setup(ctx);
      let config = core.createConfiguration(classic);
      config = core.incrementExtra(classic, config, 'bacon');
      config = core.toggleBaseIngredient(classic, config, 'pickles');
      const cart = core.addProduct([], classic.id, config, 2);
      const message = core.buildOrderMessage(cart);
      ok(message.includes('GRILL THEORY'), 'Message must contain the brand');
      ok(message.includes(classic.name), 'Message must contain the product name');
      ok(message.includes('2 ×'), 'Message must contain the quantity');
      ok(message.includes('Бекон'), 'Message must contain added extras');
      ok(message.includes('без'), 'Message must mention removed ingredients');
      ok(message.includes(core.formatPrice(core.getCartTotal(cart))), 'Message must contain the total');
    });

    test('empty order message is still human readable', function (ctx) {
      const { core } = setup(ctx);
      const message = core.buildOrderMessage([]);
      ok(message.includes('GRILL THEORY'), 'Brand should still be present');
      ok(message.length > 20, 'Message should not be empty');
    });
  });
  describe('Cart boundaries and storage hardening', function () {
    test('adding above the line limit clamps to 20', function (ctx) {
      const { core, classic } = setup(ctx);
      const cart = core.addProduct([], classic.id, core.createConfiguration(classic), 999);
      equal(cart[0].quantity, core.MAX_LINE_QUANTITY);
    });

    test('merging two adds cannot exceed the line limit', function (ctx) {
      const { core, classic } = setup(ctx);
      let cart = core.addProduct([], classic.id, core.createConfiguration(classic), 19);
      cart = core.addProduct(cart, classic.id, core.createConfiguration(classic), 5);
      equal(cart.length, 1);
      equal(cart[0].quantity, core.MAX_LINE_QUANTITY);
    });

    test('unknown products and non-numeric quantities are safe no-ops', function (ctx) {
      const { core, classic } = setup(ctx);
      deepEqual(core.addProduct([], 'ghost-product', core.createConfiguration(classic), 1), []);
      deepEqual(core.addProduct([], classic.id, core.createConfiguration(classic), 'abc'), []);
    });

    test('parseCart rejects a non-array lines field and future versions', function (ctx) {
      const { core } = setup(ctx);
      deepEqual(core.parseCart({ version: 1, lines: 'nope' }), []);
      deepEqual(core.parseCart({ version: 99, lines: [{ productId: 'theory-classic', quantity: 1 }] }), []);
    });

    test('parseCart drops invalid extras, removed entries and non-removable buns', function (ctx) {
      const { core } = setup(ctx);
      const cart = core.parseCart({
        version: 1,
        lines: [{
          productId: 'theory-classic',
          extras: 'bacon',
          removed: ['bun', 7, 'onion'],
          quantity: '2'
        }]
      });
      equal(cart.length, 1);
      deepEqual(cart[0].extras, {});
      deepEqual(cart[0].removed, ['onion']);
      equal(cart[0].quantity, 2, 'Numeric strings should be accepted');
    });

    test('duplicate stored lines merge and stay capped', function (ctx) {
      const { core } = setup(ctx);
      const cart = core.parseCart({
        version: 1,
        lines: [
          { productId: 'theory-classic', extras: {}, removed: [], quantity: 15 },
          { productId: 'theory-classic', extras: {}, removed: [], quantity: 15 }
        ]
      });
      equal(cart.length, 1);
      equal(cart[0].quantity, core.MAX_LINE_QUANTITY);
    });

    test('stored extra price fields never influence the total', function (ctx) {
      const { core, classic } = setup(ctx);
      const cart = core.parseCart({
        version: 1,
        lines: [{ productId: classic.id, extras: {}, removed: [], quantity: 2, unitPrice: 1 }]
      });
      equal(core.getCartTotal(cart), classic.basePrice * 2);
      ok(core.serializeCart(cart).indexOf('unitPrice') === -1, 'Computed prices must not be serialized');
    });

    test('__proto__ payloads do not pollute objects', function (ctx) {
      const { core } = setup(ctx);
      const hostileExtras = JSON.parse('{"__proto__":{"polluted":true}}');
      const cart = core.parseCart({
        version: 1,
        lines: [{ productId: 'theory-classic', extras: hostileExtras, removed: [], quantity: 1 }]
      });
      equal(cart.length, 1);
      equal({}.polluted, undefined);
      equal(cart[0].extras.__proto__, Object.prototype);
    });

    test('unknown extra keys are discarded and never serialized', function (ctx) {
      const { core } = setup(ctx);
      const cart = core.parseCart({
        version: 1,
        lines: [{
          productId: 'theory-classic',
          extras: { onion: 2, evil: 5, bacon: 'abc' },
          removed: [],
          quantity: 1
        }]
      });
      deepEqual(cart[0].extras, { onion: 2 });
      ok(core.serializeCart(cart).indexOf('evil') === -1, 'Unknown keys must not be persisted');
    });

    test('formatPrice clamps NaN and negative values to zero', function (ctx) {
      const { core } = setup(ctx);
      equal(core.formatPrice(NaN), '0 ₽');
      equal(core.formatPrice(-99), '0 ₽');
    });

    test('setQuantity clamps instead of accepting huge values', function (ctx) {
      const { core, classic } = setup(ctx);
      let cart = core.addProduct([], classic.id, core.createConfiguration(classic), 1);
      cart = core.setQuantity(cart, cart[0].key, 500);
      equal(cart[0].quantity, core.MAX_LINE_QUANTITY);
    });
  });
})();
