/* Grill Theory - offline logic QA for Java 8 Nashorn (ES5.1).
   Run from the project root:
   java "-Dfile.encoding=UTF-8" -cp "C:\Program Files\Java\jre-1.8\lib\ext\nashorn.jar" jdk.nashorn.tools.Shell tools/qa-nashorn.js
   Covers pricing, constructor limits, cart merging and persistence. */

var root = String(java.lang.System.getProperty('user.dir'));
var window = this;
var globalThis = this;

/* --- ES5 polyfills used by core.js --- */
if (!Object.assign) {
  Object.assign = function (target) {
    for (var i = 1; i < arguments.length; i++) {
      var source = arguments[i];
      if (!source) continue;
      for (var key in source) {
        if (Object.prototype.hasOwnProperty.call(source, key)) target[key] = source[key];
      }
    }
    return target;
  };
}
if (!Array.prototype.find) {
  Array.prototype.find = function (predicate) {
    for (var i = 0; i < this.length; i++) if (predicate(this[i], i, this)) return this[i];
    return undefined;
  };
}
if (!Array.prototype.findIndex) {
  Array.prototype.findIndex = function (predicate) {
    for (var i = 0; i < this.length; i++) if (predicate(this[i], i, this)) return i;
    return -1;
  };
}
if (!Array.from) {
  Array.from = function (value) {
    if (value && typeof value.toArray === 'function') return value.toArray();
    var result = [];
    for (var i = 0; i < value.length; i++) result.push(value[i]);
    return result;
  };
}
if (!Math.trunc) Math.trunc = function (value) { return value < 0 ? Math.ceil(value) : Math.floor(value); };
if (!Number.isFinite) Number.isFinite = function (value) { return typeof value === 'number' && isFinite(value); };
if (!Number.isInteger) {
  Number.isInteger = function (value) { return Number.isFinite(value) && Math.floor(value) === value; };
}
function SimpleMap() { this.keys = []; this.values = []; }
SimpleMap.prototype.set = function (key, value) {
  var index = this.keys.indexOf(key);
  if (index === -1) { this.keys.push(key); this.values.push(value); }
  else this.values[index] = value;
  return this;
};
SimpleMap.prototype.get = function (key) {
  var index = this.keys.indexOf(key);
  return index === -1 ? undefined : this.values[index];
};
SimpleMap.prototype.has = function (key) { return this.keys.indexOf(key) !== -1; };
SimpleMap.prototype.forEach = function (callback) {
  for (var i = 0; i < this.keys.length; i++) callback(this.values[i], this.keys[i]);
};
function SimpleSet(items) {
  this.items = [];
  if (items) for (var i = 0; i < items.length; i++) this.add(items[i]);
}
SimpleSet.prototype.add = function (value) { if (!this.has(value)) this.items.push(value); return this; };
SimpleSet.prototype.has = function (value) { return this.items.indexOf(value) !== -1; };
SimpleSet.prototype.toArray = function () { return this.items.slice(); };
this.Map = SimpleMap;
this.Set = SimpleSet;

/* --- load production scripts --- */
load('js/menu-data.js');
load('js/core.js');

var data = window.GrillTheoryData;
var core = window.GrillTheoryCore;
var total = 0;
var passed = 0;
var failed = 0;

function check(name, condition, detail) {
  total++;
  if (condition) {
    passed++;
    print('PASS ' + name);
  } else {
    failed++;
    print('FAIL ' + name + (detail ? ' :: ' + detail : ''));
  }
}
function eq(name, actual, expected) {
  check(name, actual === expected, 'expected ' + expected + ', got ' + actual);
}
function fileExists(relativePath) {
  return new java.io.File(root, relativePath).exists();
}

/* --- syntax checks (parse only) --- */
['js/menu-data.js', 'js/core.js', 'js/app.js'].forEach(function (path) {
  var bytes = java.nio.file.Files.readAllBytes(new java.io.File(root, path).toPath());
  var source = new java.lang.String(bytes, 'UTF-8');
  try {
    new Function(source);
    check('syntax: ' + path, true);
  } catch (error) {
    check('syntax: ' + path, false, error);
  }
});

/* --- data integrity --- */
eq('menu has six burgers', data.menu.length, 6);
eq('menu has three combos', data.combos.length, 3);
data.menu.concat(data.combos).forEach(function (item) {
  check('local photo exists: ' + item.id, /^assets\/images\/[a-z0-9-]+\.jpg$/.test(item.image) && fileExists(item.image), item.image);
  check('positive base price: ' + item.id, Number.isInteger(item.basePrice) && item.basePrice > 0);
});
check('no remote image dependencies', data.menu.concat(data.combos).every(function (item) {
  return item.image.indexOf('http') !== 0;
}));

/* --- constructor pricing --- */
var classic = core.getProduct('theory-classic');
var base = core.createConfiguration(classic);
eq('classic base price', core.calculateUnitPrice(classic, base), 690);

var bacon = core.incrementExtra(classic, base, 'bacon');
eq('bacon adds 90', core.calculateUnitPrice(classic, bacon), 780);
var tripleBacon = bacon;
for (var b = 0; b < 5; b++) tripleBacon = core.incrementExtra(classic, tripleBacon, 'bacon');
eq('bacon capped at three', tripleBacon.extras.bacon, 3);
eq('three bacon price', core.calculateUnitPrice(classic, tripleBacon), 960);

var patty = core.incrementExtra(classic, base, 'patty');
eq('extra patty adds 160', core.calculateUnitPrice(classic, patty), 850);
var doublePatty = core.incrementExtra(classic, patty, 'patty');
var triplePatty = core.incrementExtra(classic, doublePatty, 'patty');
eq('patty capped at two', triplePatty.extras.patty, 2);
eq('two extra patties price', core.calculateUnitPrice(classic, triplePatty), 1010);

var noOnion = core.toggleBaseIngredient(classic, base, 'onion');
check('onion removed', noOnion.removed.indexOf('onion') !== -1);
eq('removing onion does not change price', core.calculateUnitPrice(classic, noOnion), 690);
var composition = core.buildComposition(classic, noOnion);
check('composition excludes onion', !composition.base.some(function (entry) { return entry.id === 'onion'; }));
check('composition lists removed onion', composition.removed.some(function (entry) { return entry.id === 'onion'; }));

var chicken = core.getProduct('chicken-crunch');
var chickenPatty = core.incrementExtra(chicken, core.createConfiguration(chicken), 'patty');
eq('chicken extra patty uses chicken price', core.calculateUnitPrice(chicken, chickenPatty), 790);

/* --- cart behaviour --- */
var cart = core.addProduct([], 'theory-classic', base, 1);
eq('one line after first add', cart.length, 1);
eq('cart count', core.getCartCount(cart), 1);
eq('cart total', core.getCartTotal(cart), 690);

cart = core.addProduct(cart, 'theory-classic', base, 2);
eq('identical configuration merges', cart.length, 1);
eq('merged quantity', cart[0].quantity, 3);
eq('merged total', core.getCartTotal(cart), 2070);

cart = core.addProduct(cart, 'theory-classic', bacon, 1);
eq('different configuration stays separate', cart.length, 2);
eq('mixed total', core.getCartTotal(cart), 2850);

var baconKey = cart[1].key;
cart = core.changeQuantity(cart, baconKey, 1);
eq('change quantity', cart[1].quantity, 2);
eq('total after quantity change', core.getCartTotal(cart), 3630);

cart = core.setQuantity(cart, baconKey, 0);
eq('zero quantity removes line', cart.length, 1);
eq('total after removal', core.getCartTotal(cart), 2070);

var serialized = core.serializeCart(cart);
var restored = core.parseCart(serialized);
eq('persistence restores line count', restored.length, 1);
eq('persistence restores quantity', restored[0].quantity, 3);
eq('persistence recalculates total', core.getCartTotal(restored), 2070);
eq('corrupt storage returns empty cart', core.parseCart('{not json').length, 0);
eq('unknown product is ignored', core.parseCart('{"version":1,"lines":[{"productId":"ghost","quantity":1}]}').length, 0);

/* --- combos, formatting, order text --- */
var combo = core.getProduct('combo-fire');
eq('combo price is fixed', core.calculateUnitPrice(combo, core.createConfiguration(combo)), 1690);
eq('combo composition is fixed', core.buildComposition(combo, core.createConfiguration(combo)).base.length, 3);
var formatted = core.formatPrice(1690).replace(/\s+/g, ' ');
check('price formatting groups thousands', formatted === '1 690 \u20BD', formatted);
var message = core.buildOrderMessage(cart);
var normalizedMessage = message.replace(/\s+/g, ' ');
check('order message names the dish', normalizedMessage.indexOf('Theory Classic') !== -1);
check('order message contains total', normalizedMessage.indexOf('2 070') !== -1);
check('order message contains positions', normalizedMessage.indexOf('3') !== -1);

/* --- boundary and malformed-input cases --- */
eq('add clamps quantity to 20', core.addProduct([], 'theory-classic', base, 999)[0].quantity, 20);
var almostFull = core.addProduct([], 'theory-classic', base, 19);
var overflow = core.addProduct(almostFull, 'theory-classic', base, 5);
eq('merge clamps combined quantity to 20', overflow[0].quantity, 20);
eq('setQuantity clamps to 20', core.setQuantity(almostFull, almostFull[0].key, 999)[0].quantity, 20);
eq('unknown product add is a no-op', core.addProduct([], 'ghost-product', base, 1).length, 0);
eq('non-numeric quantity add is a no-op', core.addProduct([], 'theory-classic', base, 'abc').length, 0);

eq('parseCart rejects lines that are not an array', core.parseCart({ version: 1, lines: 'nope' }).length, 0);
eq('parseCart rejects a future cart version', core.parseCart({ version: 99, lines: [{ productId: 'theory-classic', quantity: 1 }] }).length, 0);
eq('parseCart ignores non-object extras', core.parseCart({ version: 1, lines: [{ productId: 'theory-classic', extras: 'bacon', removed: [], quantity: 1 }] })[0].extras.bacon, undefined);
eq('parseCart ignores non-array removed', core.parseCart({ version: 1, lines: [{ productId: 'theory-classic', extras: {}, removed: 'onion', quantity: 1 }] })[0].removed.length, 0);
eq('parseCart drops non-removable bun', core.parseCart({ version: 1, lines: [{ productId: 'theory-classic', extras: {}, removed: ['bun'], quantity: 1 }] })[0].removed.length, 0);
eq('parseCart accepts numeric strings', core.parseCart({ version: 1, lines: [{ productId: 'theory-classic', extras: {}, removed: [], quantity: '4' }] })[0].quantity, 4);
var tampered = core.parseCart({ version: 1, lines: [{ productId: 'theory-classic', extras: {}, removed: [], quantity: 2, unitPrice: 1 }] });
eq('stored unitPrice is ignored', core.getCartTotal(tampered), 1380);
var duplicateStored = core.parseCart({ version: 1, lines: [
  { productId: 'theory-classic', extras: {}, removed: [], quantity: 15 },
  { productId: 'theory-classic', extras: {}, removed: [], quantity: 15 }
] });
eq('duplicate stored lines merge', duplicateStored.length, 1);
eq('duplicate stored lines stay capped', duplicateStored[0].quantity, 20);

var protoPayload = core.parseCart({ version: 1, lines: [{ productId: 'theory-classic', extras: JSON.parse('{"__proto__":{"polluted":true}}'), removed: [], quantity: 1 }] });
check('prototype pollution is not applied', protoPayload.length === 1 && ({}).polluted === undefined);

var sanitized = core.parseCart({ version: 1, lines: [{ productId: 'theory-classic', extras: { onion: 2, evil: 5, bacon: 'abc' }, removed: [], quantity: 1 }] });
check('unknown extra keys are discarded', Object.keys(sanitized[0].extras).join(',') === 'onion' && sanitized[0].extras.onion === 2);
check('sanitized serialization has no unknown keys', core.serializeCart(sanitized).indexOf('evil') === -1);
check('serialize omits computed prices', core.serializeCart(duplicateStored).indexOf('unitPrice') === -1);
eq('formatPrice clamps NaN', core.formatPrice(NaN), '0 \u20BD');
eq('formatPrice clamps negative', core.formatPrice(-99), '0 \u20BD');
check('empty order message is readable', core.buildOrderMessage([]).indexOf('\u041a\u043e\u0440\u0437\u0438\u043d\u0430 \u043f\u0443\u0441\u0442\u0430') !== -1);

print('');
print('RESULT total=' + total + ' passed=' + passed + ' failed=' + failed);
if (failed > 0) quit(1);
