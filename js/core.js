/* Grill Theory — pure domain logic. No DOM, no storage, no framework. */
(function (global) {
  'use strict';

  var MAX_LINE_QUANTITY = 20;
  var CART_VERSION = 1;
  var DEFAULT_EXTRA_IDS = ['onion', 'patty', 'bacon', 'cheddar', 'tomato', 'pickles', 'sauce'];

  function createCore(data) {
    if (!data || !Array.isArray(data.menu) || !data.ingredients) {
      throw new Error('GrillTheoryCore requires GrillTheoryData');
    }

    var ingredientLibrary = data.ingredients;
    var products = new Map();

    data.menu.forEach(function (product) {
      products.set(product.id, Object.assign({}, product, { kind: 'burger' }));
    });
    data.combos.forEach(function (combo) {
      products.set(combo.id, Object.assign({}, combo, { kind: 'combo' }));
    });

    function getProduct(productId) {
      return products.get(productId) || null;
    }

    function isBurger(product) {
      return Boolean(product && (product.kind === 'burger' || product.type === 'burger'));
    }

    function getIngredient(ingredientId) {
      return ingredientLibrary[ingredientId] || null;
    }

    function getBaseComposition(product) {
      if (!isBurger(product) || !Array.isArray(product.baseIngredients)) return [];

      return product.baseIngredients.reduce(function (list, entry) {
        var ingredient = getIngredient(entry.id);
        if (!ingredient) return list;
        list.push({
          id: entry.id,
          name: ingredient.name,
          qty: entry.qty,
          removable: Boolean(ingredient.removable)
        });
        return list;
      }, []);
    }

    function resolveExtra(product, extraId) {
      if (!isBurger(product)) return null;

      if (extraId === 'patty') {
        var patty = getIngredient(product.extraPattyId || 'beefPatty');
        if (!patty || patty.price <= 0) return null;
        return {
          id: 'patty',
          ingredientId: product.extraPattyId || 'beefPatty',
          name: patty.extraLabel || 'Дополнительная котлета',
          price: patty.price,
          maxAdditions: patty.maxAdditions
        };
      }

      var ingredient = getIngredient(extraId);
      if (!ingredient || ingredient.price <= 0) return null;

      return {
        id: extraId,
        ingredientId: extraId,
        name: ingredient.name,
        price: ingredient.price,
        maxAdditions: ingredient.maxAdditions
      };
    }

    function getExtraOptions(product) {
      if (!isBurger(product)) return [];
      var ids = Array.isArray(product.extraIds) ? product.extraIds : DEFAULT_EXTRA_IDS;

      return ids.reduce(function (options, extraId) {
        var option = resolveExtra(product, extraId);
        if (option) options.push(option);
        return options;
      }, []);
    }

    function getExtraOptionMap(product) {
      var map = new Map();
      getExtraOptions(product).forEach(function (option) {
        map.set(option.id, option);
      });
      return map;
    }

    function createConfiguration() {
      return { extras: {}, removed: [] };
    }

    function normalizeConfiguration(product, input) {
      var config = createConfiguration();
      if (!isBurger(product)) return config;

      var optionMap = getExtraOptionMap(product);
      var sourceExtras = input && typeof input.extras === 'object' && input.extras !== null ? input.extras : {};

      Object.keys(sourceExtras).forEach(function (extraId) {
        var option = optionMap.get(extraId);
        if (!option) return;

        var qty = Math.trunc(Number(sourceExtras[extraId]));
        if (!Number.isFinite(qty) || qty <= 0) return;

        config.extras[extraId] = Math.min(qty, option.maxAdditions);
      });

      var removable = new Set(
        getBaseComposition(product)
          .filter(function (entry) { return entry.removable; })
          .map(function (entry) { return entry.id; })
      );

      var sourceRemoved = input && Array.isArray(input.removed) ? input.removed : [];
      var uniqueRemoved = new Set();
      sourceRemoved.forEach(function (id) {
        if (typeof id === 'string' && removable.has(id)) uniqueRemoved.add(id);
      });
      config.removed = Array.from(uniqueRemoved).sort();

      return config;
    }

    function setExtraQuantity(product, inputConfig, extraId, quantity) {
      var config = normalizeConfiguration(product, inputConfig);
      var option = getExtraOptionMap(product).get(extraId);
      if (!option) return config;

      var qty = Math.trunc(Number(quantity));
      if (!Number.isFinite(qty) || qty <= 0) {
        delete config.extras[extraId];
        return config;
      }

      config.extras[extraId] = Math.min(qty, option.maxAdditions);
      return config;
    }

    function incrementExtra(product, inputConfig, extraId) {
      var config = normalizeConfiguration(product, inputConfig);
      if (!getExtraOptionMap(product).has(extraId)) return config;
      return setExtraQuantity(product, config, extraId, (config.extras[extraId] || 0) + 1);
    }

    function decrementExtra(product, inputConfig, extraId) {
      var config = normalizeConfiguration(product, inputConfig);
      if (!getExtraOptionMap(product).has(extraId)) return config;
      return setExtraQuantity(product, config, extraId, (config.extras[extraId] || 0) - 1);
    }

    function toggleBaseIngredient(product, inputConfig, ingredientId) {
      var config = normalizeConfiguration(product, inputConfig);
      var baseEntry = getBaseComposition(product).find(function (entry) { return entry.id === ingredientId; });
      if (!baseEntry || !baseEntry.removable) return config;

      var index = config.removed.indexOf(ingredientId);
      if (index === -1) {
        config.removed.push(ingredientId);
        config.removed.sort();
      } else {
        config.removed.splice(index, 1);
      }

      return config;
    }

    function calculateUnitPrice(product, inputConfig) {
      if (!product) return 0;
      if (!isBurger(product)) return Math.max(0, Math.round(product.basePrice));

      var config = normalizeConfiguration(product, inputConfig);
      var optionMap = getExtraOptionMap(product);
      var extrasTotal = 0;

      Object.keys(config.extras).forEach(function (extraId) {
        var option = optionMap.get(extraId);
        if (option) extrasTotal += option.price * config.extras[extraId];
      });

      return Math.max(0, Math.round(product.basePrice + extrasTotal));
    }

    function getConfigurationKey(product, inputConfig) {
      if (!product) return '';
      var config = normalizeConfiguration(product, inputConfig);
      var extrasKey = Object.keys(config.extras)
        .sort()
        .map(function (id) { return id + 'x' + config.extras[id]; })
        .join('-');

      return product.id + '|' + extrasKey + '|' + config.removed.join(',');
    }

    function buildComposition(product, inputConfig) {
      if (!product) return { base: [], extras: [], removed: [], fixed: false };

      if (!isBurger(product)) {
        var fixed = Array.isArray(product.composition) ? product.composition : [];
        return {
          fixed: true,
          base: fixed.map(function (entry, index) {
            if (typeof entry === 'string') return { id: 'combo-' + index, name: entry, qty: 1 };
            return { id: 'combo-' + index, name: entry.name, qty: entry.qty || 1 };
          }),
          extras: [],
          removed: []
        };
      }

      var config = normalizeConfiguration(product, inputConfig);
      var optionMap = getExtraOptionMap(product);

      var removedSet = new Set(config.removed);
      var base = getBaseComposition(product)
        .filter(function (entry) { return !removedSet.has(entry.id); })
        .map(function (entry) {
          return { id: entry.id, name: entry.name, qty: entry.qty };
        });

      var extras = Object.keys(config.extras)
        .map(function (extraId) {
          var option = optionMap.get(extraId);
          if (!option) return null;
          return {
            id: option.id,
            ingredientId: option.ingredientId,
            name: option.name,
            qty: config.extras[extraId],
            price: option.price,
            total: option.price * config.extras[extraId]
          };
        })
        .filter(Boolean);

      var removed = config.removed.map(function (ingredientId) {
        var entry = getBaseComposition(product).find(function (item) { return item.id === ingredientId; });
        return entry ? { id: entry.id, name: entry.name } : null;
      }).filter(Boolean);

      return { base: base, extras: extras, removed: removed, fixed: false };
    }

    function clampQuantity(quantity) {
      var qty = Math.trunc(Number(quantity));
      if (!Number.isFinite(qty) || qty <= 0) return 0;
      return Math.min(qty, MAX_LINE_QUANTITY);
    }

    function createLine(productOrId, inputConfig, quantity) {
      var product = typeof productOrId === 'string' ? getProduct(productOrId) : productOrId;
      if (!product) return null;

      var config = normalizeConfiguration(product, inputConfig);
      var qty = clampQuantity(quantity === undefined ? 1 : quantity);
      if (qty === 0) return null;

      return {
        productId: product.id,
        key: getConfigurationKey(product, config),
        name: product.name,
        image: product.image,
        type: product.type,
        basePrice: product.basePrice,
        unitPrice: calculateUnitPrice(product, config),
        quantity: qty,
        extras: config.extras,
        removed: config.removed.slice()
      };
    }

    function copyCart(cart) {
      return Array.isArray(cart) ? cart.slice() : [];
    }

    function addLine(cart, line) {
      var next = copyCart(cart);
      if (!line || typeof line.productId !== 'string') return next;

      var safeLine = createLine(line.productId, line, line.quantity);
      if (!safeLine) return next;

      var index = next.findIndex(function (entry) { return entry.key === safeLine.key; });
      if (index === -1) {
        next.push(safeLine);
        return next;
      }

      var mergedQuantity = clampQuantity(next[index].quantity + safeLine.quantity);
      next[index] = Object.assign({}, next[index], {
        quantity: mergedQuantity,
        unitPrice: safeLine.unitPrice
      });
      return next;
    }

    function addProduct(cart, productId, config, quantity) {
      return addLine(cart, createLine(productId, config, quantity));
    }

    function setQuantity(cart, key, quantity) {
      var next = copyCart(cart);
      var index = next.findIndex(function (entry) { return entry.key === key; });
      if (index === -1) return next;

      var qty = clampQuantity(quantity);
      if (qty === 0) {
        next.splice(index, 1);
        return next;
      }

      next[index] = Object.assign({}, next[index], { quantity: qty });
      return next;
    }

    function changeQuantity(cart, key, delta) {
      var line = copyCart(cart).find(function (entry) { return entry.key === key; });
      if (!line) return copyCart(cart);

      var step = Math.trunc(Number(delta));
      if (!Number.isFinite(step)) return copyCart(cart);

      return setQuantity(cart, key, line.quantity + step);
    }

    function removeLine(cart, key) {
      return copyCart(cart).filter(function (entry) { return entry.key !== key; });
    }

    function getCartCount(cart) {
      return copyCart(cart).reduce(function (sum, line) {
        var qty = Number(line.quantity);
        return sum + (Number.isFinite(qty) && qty > 0 ? Math.trunc(qty) : 0);
      }, 0);
    }

    function getLinePrice(line) {
      var product = getProduct(line && line.productId);
      if (!product) return 0;
      return calculateUnitPrice(product, line);
    }

    function getCartTotal(cart) {
      return copyCart(cart).reduce(function (sum, line) {
        var qty = Number(line.quantity);
        if (!Number.isFinite(qty) || qty <= 0) return sum;
        return sum + getLinePrice(line) * Math.trunc(qty);
      }, 0);
    }

    function serializeCart(cart) {
      var lines = copyCart(cart).map(function (line) {
        return {
          productId: line.productId,
          extras: Object.assign({}, line.extras),
          removed: Array.isArray(line.removed) ? line.removed.slice() : [],
          quantity: line.quantity
        };
      });

      return JSON.stringify({ version: CART_VERSION, lines: lines });
    }

    function parseCart(raw) {
      var payload = raw;

      if (typeof raw === 'string') {
        try {
          payload = JSON.parse(raw);
        } catch (error) {
          return [];
        }
      }

      if (Array.isArray(payload)) {
        payload = { version: CART_VERSION, lines: payload };
      }

      if (!payload || typeof payload !== 'object' || !Array.isArray(payload.lines)) return [];
      if (payload.version !== undefined && payload.version !== CART_VERSION) return [];

      var restored = [];

      payload.lines.forEach(function (line) {
        if (!line || typeof line.productId !== 'string') return;
        var product = getProduct(line.productId);
        if (!product) return;

        var qty = Number(line.quantity);
        if (!Number.isFinite(qty) || qty <= 0) return;

        restored = addLine(restored, {
          productId: product.id,
          extras: line.extras,
          removed: line.removed,
          quantity: Math.min(Math.trunc(qty), MAX_LINE_QUANTITY)
        });
      });

      return restored;
    }

    function formatPrice(value) {
      var number = Number(value);
      if (!Number.isFinite(number) || number < 0) number = 0;
      return String(Math.round(number)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽';
    }

    function buildOrderMessage(cart) {
      var lines = copyCart(cart);
      var message = ['GRILL THEORY — заказ'];

      if (lines.length === 0) {
        message.push('Корзина пуста.');
        return message.join('\n');
      }

      var total = 0;
      var positions = 0;

      lines.forEach(function (line) {
        var product = getProduct(line.productId);
        if (!product) return;

        var qty = Math.max(1, Math.trunc(Number(line.quantity) || 1));
        var composition = buildComposition(product, line);
        var parts = composition.base.map(function (entry) {
          return entry.qty > 1 ? entry.name + ' ×' + entry.qty : entry.name;
        });

        composition.extras.forEach(function (entry) {
          parts.push('+ ' + entry.name + (entry.qty > 1 ? ' ×' + entry.qty : ''));
        });

        if (composition.removed.length > 0) {
          parts.push('без ' + composition.removed.map(function (entry) { return entry.name; }).join(', '));
        }

        var lineTotal = getLinePrice(line) * qty;
        total += lineTotal;
        positions += qty;

        message.push(qty + ' × ' + product.name + ' — ' + formatPrice(lineTotal));
        message.push('  ' + parts.join(' · '));
      });

      message.push('Итого: ' + formatPrice(total) + ' · ' + positions + ' поз.');
      return message.join('\n');
    }

    function getLineComposition(line) {
      var product = getProduct(line && line.productId);
      return buildComposition(product, line);
    }

    return {
      MAX_LINE_QUANTITY: MAX_LINE_QUANTITY,
      getProduct: getProduct,
      getMenu: function () { return data.menu.slice(); },
      getCombos: function () { return data.combos.slice(); },
      getCategories: function () { return data.categories.slice(); },
      getBaseComposition: getBaseComposition,
      getExtraOptions: getExtraOptions,
      getIngredient: getIngredient,
      createConfiguration: createConfiguration,
      normalizeConfiguration: normalizeConfiguration,
      setExtraQuantity: setExtraQuantity,
      incrementExtra: incrementExtra,
      decrementExtra: decrementExtra,
      toggleBaseIngredient: toggleBaseIngredient,
      calculateUnitPrice: calculateUnitPrice,
      getConfigurationKey: getConfigurationKey,
      buildComposition: buildComposition,
      createLine: createLine,
      addLine: addLine,
      addProduct: addProduct,
      setQuantity: setQuantity,
      changeQuantity: changeQuantity,
      removeLine: removeLine,
      getCartCount: getCartCount,
      getCartTotal: getCartTotal,
      getLinePrice: getLinePrice,
      getLineComposition: getLineComposition,
      serializeCart: serializeCart,
      parseCart: parseCart,
      formatPrice: formatPrice,
      buildOrderMessage: buildOrderMessage
    };
  }

  global.GrillTheoryCoreFactory = createCore;
  if (global.GrillTheoryData) {
    global.GrillTheoryCore = createCore(global.GrillTheoryData);
  }
})(typeof window !== 'undefined' ? window : globalThis);
