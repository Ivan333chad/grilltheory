/* GRILL THEORY — UI layer. Content comes from menu-data.js, rules from core.js. */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'grilltheory.cart.v1';
  var WHATSAPP_NUMBER = (global.GrillTheoryData && global.GrillTheoryData.brand && global.GrillTheoryData.brand.whatsapp) || '79991284567';

  var data = global.GrillTheoryData;
  var core = global.GrillTheoryCore;

  if (!data || !core) {
    if (global.console && console.error) {
      console.error('GRILL THEORY: menu data or core logic failed to load.');
    }
    return;
  }

  var state = {
    cart: [],
    category: 'all',
    activeProduct: null,
    config: null,
    reviewIndex: 0,
    lastFocused: null,
    addLocked: false,
    priceTimer: 0,
    toastTimer: 0
  };

  var el = {};

  function $(selector, context) {
    return (context || document).querySelector(selector);
  }

  function $all(selector, context) {
    return Array.prototype.slice.call((context || document).querySelectorAll(selector));
  }

  function create(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function prefersReducedMotion() {
    return Boolean(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function formatPrice(value) {
    return core.formatPrice(value);
  }

  /* Serve one of the pre-generated 600px/900px/1200px variants;
     the browser picks the smallest file that covers the rendered slot. */
  function responsivePhoto(image, src, sizes) {
    image.decoding = 'async';
    if (!/^assets\/images\/[a-z0-9-]+\.jpg$/.test(src)) {
      image.src = src;
      return;
    }
    var file = src.slice('assets/images/'.length, -4);
    /* sizes must be set before srcset, otherwise the browser picks from 100vw. */
    image.sizes = sizes;
    image.srcset = 'assets/images/responsive/' + file + '-600.jpg 600w, ' +
      'assets/images/responsive/' + file + '-900.jpg 900w, ' + src + ' 1200w';
    image.src = src;
  }

  function cartThumb(image, src) {
    image.decoding = 'async';
    image.src = src;
    if (!/^assets\/images\/[a-z0-9-]+\.jpg$/.test(src)) return;
    var file = src.slice('assets/images/'.length, -4);
    /* Fixed 72–80px thumbnail: density descriptors are more reliable than sizes. */
    image.srcset = 'assets/images/responsive/' + file + '-300.jpg 1x, ' +
      'assets/images/responsive/' + file + '-600.jpg 2x';
    image.removeAttribute('sizes');
  }

  function categoryLabel(id) {
    var found = data.categories.find(function (category) { return category.id === id; });
    return found ? found.label : 'Меню';
  }

  function productTypeLabel(product) {
    if (product.type === 'combo') return 'Комбо';
    if (product.category === 'chicken') return 'Курица';
    if (product.category === 'veg') return 'Растительное';
    return 'Говядина';
  }

  function iconArrow() {
    return '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 10h11M10 5l5 5-5 5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  function iconSliders() {
    return '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 6h7M15 6h1M4 14h1M9 14h7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="13" cy="6" r="2" stroke="currentColor" stroke-width="1.5"/><circle cx="7" cy="14" r="2" stroke="currentColor" stroke-width="1.5"/></svg>';
  }

  function iconClose() {
    return '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
  }

  function iconMinus() {
    return '<svg viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M2.5 6h7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
  }

  function iconPlus() {
    return '<svg viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M2.5 6h7M6 2.5v7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
  }

  function iconTrash() {
    return '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M5 6h10M8 6V4.5h4V6M6.5 6l.7 10h5.6l.7-10" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  function starsMarkup(rating) {
    var out = '<div class="stars" role="img" aria-label="Рейтинг ' + rating + ' из 5">';
    for (var i = 1; i <= 5; i++) {
      out += '<span class="' + (i <= rating ? 'stars__filled' : 'stars__empty') + '"></span>';
    }
    return out + '</div>';
  }

  /* ------------------------------------------------------------------------
     Storage
     ------------------------------------------------------------------------ */

  function loadCart() {
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      return raw ? core.parseCart(raw) : [];
    } catch (error) {
      return [];
    }
  }

  function saveCart() {
    try {
      global.localStorage.setItem(STORAGE_KEY, core.serializeCart(state.cart));
    } catch (error) {
      /* storage can be unavailable in private mode; the cart still works in memory */
    }
  }

  /* ------------------------------------------------------------------------
     Menu rendering
     ------------------------------------------------------------------------ */

  function renderCategories() {
    if (!el.menuTabs) return;

    el.menuTabs.innerHTML = '';
    var allCount = core.getMenu().length;

    data.categories.forEach(function (category) {
      var count = category.id === 'all'
        ? allCount
        : core.getMenu().filter(function (product) { return product.category === category.id; }).length;

      var tab = create('button', 'menu-tab');
      tab.type = 'button';
      tab.dataset.category = category.id;
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-selected', String(category.id === state.category));
      tab.innerHTML = escapeHtml(category.label) + '<span class="menu-tab__count">' + count + '</span>';
      el.menuTabs.appendChild(tab);
    });
  }

  function renderMenu() {
    if (!el.menuGrid) return;

    var products = core.getMenu().filter(function (product) {
      return state.category === 'all' || product.category === state.category;
    });

    el.menuGrid.innerHTML = '';

    if (products.length === 0) {
      var empty = create('p', 'menu-empty', 'В этой категории пока нет позиций. Загляните в «Всё меню».');
      el.menuGrid.appendChild(empty);
      return;
    }

    products.forEach(function (product, index) {
      var card = create('article', 'menu-card');
      card.dataset.productId = product.id;
      card.setAttribute('data-reveal', '');
      card.style.setProperty('--reveal-delay', (index % 3) * 0.07 + 's');

      var media = create('button', 'menu-card__media');
      media.type = 'button';
      media.setAttribute('data-open-dish', product.id);
      media.setAttribute('aria-label', 'Открыть конструктор: ' + product.name);

      var image = create('img');
      responsivePhoto(image, product.image, '(max-width: 560px) 92vw, (max-width: 1080px) 46vw, 31vw');
      image.alt = product.name + ' — состав и конструктор';
      image.width = 1200;
      image.height = 900;
      image.loading = 'lazy';
      media.appendChild(image);

      if (product.badge) {
        var badgeClass = 'menu-card__badge';
        if (product.badgeType === 'veg') badgeClass += ' menu-card__badge--veg';
        if (product.badgeType === 'chef') badgeClass += ' menu-card__badge--chef';
        if (product.badgeType === 'hot' || product.badgeType === 'spicy') badgeClass += ' menu-card__badge--hot';
        if (product.badgeType === 'new') badgeClass += ' menu-card__badge--new';
        media.appendChild(create('span', badgeClass, product.badge));
      }

      media.appendChild(create('span', 'menu-card__weight', product.weight + ' г'));

      var hover = create('span', 'menu-card__hover');
      hover.innerHTML = iconSliders() + '<span>Собрать свой</span>';
      media.appendChild(hover);

      var body = create('div', 'menu-card__body');

      var top = create('div', 'menu-card__top');
      var name = create('h3', 'menu-card__name', product.name);
      var price = create('p', 'menu-card__price', formatPrice(product.basePrice));
      top.appendChild(name);
      top.appendChild(price);

      var desc = create('p', 'menu-card__desc', product.shortDescription);

      var meta = create('div', 'menu-card__meta');
      meta.appendChild(create('span', '', product.weight + ' г'));
      meta.appendChild(create('span', '', product.calories + ' ккал'));

      var actions = create('div', 'menu-card__actions');
      var addButton = create('button', 'menu-card__add', 'В корзину');
      addButton.type = 'button';
      addButton.dataset.add = product.id;
      addButton.setAttribute('aria-label', 'Добавить в корзину: ' + product.name);

      var buildButton = create('button', 'menu-card__constructor');
      buildButton.type = 'button';
      buildButton.dataset.openDish = product.id;
      buildButton.setAttribute('aria-label', 'Собрать свой ' + product.name);
      buildButton.innerHTML = iconSliders();

      actions.appendChild(addButton);
      actions.appendChild(buildButton);

      body.appendChild(top);
      body.appendChild(desc);
      body.appendChild(meta);
      body.appendChild(actions);

      card.appendChild(media);
      card.appendChild(body);
      el.menuGrid.appendChild(card);
    });

    if (el.menuCount) el.menuCount.textContent = String(products.length);
    observeReveals();
  }

  function renderCombos() {
    if (!el.combos) return;

    el.combos.innerHTML = '';

    core.getCombos().forEach(function (combo, index) {
      var card = create('article', 'combo-card' + (combo.featured ? ' combo-card--featured' : ''));
      card.setAttribute('data-reveal', '');
      card.style.setProperty('--reveal-delay', index * 0.08 + 's');

      var media = create('div', 'combo-card__media');
      var photo = create('img', 'combo-card__photo');
      responsivePhoto(photo, combo.image, '(max-width: 768px) 92vw, (max-width: 1080px) 46vw, 31vw');
      photo.alt = combo.name + ' — ' + combo.description;
      photo.width = 1200;
      photo.height = 800;
      photo.loading = 'lazy';

      media.appendChild(photo);

      if (combo.badge) {
        var badgeClass = 'combo-card__badge';
        if (combo.badgeType === 'veg') badgeClass += ' menu-card__badge--veg';
        media.appendChild(create('span', badgeClass, combo.badge));
      }

      if (combo.note) media.appendChild(create('span', 'combo-card__note', combo.note));

      var body = create('div', 'combo-card__body');

      var head = create('div', 'combo-card__head');
      head.appendChild(create('h3', 'combo-card__name', combo.name));

      var priceBox = create('div', 'combo-card__price');
      priceBox.appendChild(create('strong', '', formatPrice(combo.basePrice)));
      if (combo.oldPrice) {
        var oldPrice = create('s', '', formatPrice(combo.oldPrice));
        oldPrice.setAttribute('aria-label', 'Обычная цена ' + formatPrice(combo.oldPrice));
        priceBox.appendChild(oldPrice);
      }
      head.appendChild(priceBox);

      var desc = create('p', 'combo-card__desc', combo.description);

      var includes = create('ul', 'combo-card__includes');
      (combo.includes || []).forEach(function (item) {
        includes.appendChild(create('li', '', item));
      });

      var add = create('button', 'btn btn--primary btn--sm combo-card__add');
      add.type = 'button';
      add.dataset.addCombo = combo.id;
      add.innerHTML = '<span class="btn__text">Добавить комбо</span><span class="btn__icon" aria-hidden="true">' + iconArrow() + '</span>';
      add.setAttribute('aria-label', 'Добавить комбо ' + combo.name + ' в корзину');

      body.appendChild(head);
      body.appendChild(desc);
      body.appendChild(includes);
      body.appendChild(add);

      card.appendChild(media);
      card.appendChild(body);
      el.combos.appendChild(card);
    });

    observeReveals();
  }

  function renderFeatures() {
    if (!el.features) return;
    el.features.innerHTML = '';

    data.features.forEach(function (feature) {
      var item = create('div', 'feature');
      item.appendChild(create('span', 'feature__number', feature.number));
      item.appendChild(create('h3', '', feature.title));
      item.appendChild(create('p', '', feature.text));
      el.features.appendChild(item);
    });
  }

  function renderReviews() {
    if (!el.reviews) return;
    el.reviews.innerHTML = '';

    data.reviews.forEach(function (review) {
      var card = create('article', 'review-card');
      card.setAttribute('data-reveal', '');
      card.setAttribute('aria-label', 'Отзыв: ' + review.name);

      var head = create('div', 'review-card__head');
      head.appendChild(create('span', 'review-card__avatar', review.initials));

      var who = create('div', 'review-card__who');
      who.appendChild(create('strong', '', review.name));
      who.appendChild(create('span', '', review.role));
      head.appendChild(who);

      var stars = document.createElement('div');
      stars.innerHTML = starsMarkup(review.rating);
      var starNode = stars.firstChild;

      var text = create('p', 'review-card__text', '«' + review.text + '»');

      var foot = create('div', 'review-card__foot');
      foot.appendChild(create('span', '', review.date));
      foot.appendChild(create('span', '', review.source));

      card.appendChild(head);
      if (starNode) card.appendChild(starNode);
      card.appendChild(text);
      card.appendChild(foot);
      el.reviews.appendChild(card);
    });

    observeReveals();
    updateReviews();
  }

  /* ------------------------------------------------------------------------
     Cart rendering
     ------------------------------------------------------------------------ */

  function describeLine(line) {
    var composition = core.getLineComposition(line);
    if (!composition) return '';

    var parts = [];
    composition.base.forEach(function (entry) {
      parts.push(entry.qty > 1 ? entry.name + ' ×' + entry.qty : entry.name);
    });
    composition.extras.forEach(function (entry) {
      parts.push('+ ' + entry.name + (entry.qty > 1 ? ' ×' + entry.qty : ''));
    });

    var text = parts.join(' · ');
    if (composition.removed.length) {
      text += ' · без ' + composition.removed.map(function (entry) { return entry.name; }).join(', ');
    }
    return text;
  }

  function cartCompositionShort(line) {
    var composition = core.getLineComposition(line);
    if (!composition) return '';
    var parts = composition.base.map(function (entry) {
      return entry.qty > 1 ? entry.name + ' ×' + entry.qty : entry.name;
    });
    composition.extras.forEach(function (entry) {
      parts.push('+ ' + entry.name);
    });
    if (composition.removed.length) {
      parts.push('без ' + composition.removed.map(function (entry) { return entry.name; }).join(', '));
    }
    return parts.join(' · ');
  }

  function renderCart() {
    var count = core.getCartCount(state.cart);
    var total = core.getCartTotal(state.cart);
    var isEmpty = state.cart.length === 0;

    if (el.cartCount) {
      el.cartCount.textContent = count > 99 ? '99+' : String(count);
      el.cartCount.classList.toggle('is-visible', count > 0);
    }

    if (el.cartButton) {
      var cartLabel = 'Открыть корзину, товаров: ' + (count > 99 ? '99+' : count);
      el.cartButton.setAttribute('aria-label', cartLabel);
    }

    if (el.cartCountLabel) el.cartCountLabel.textContent = count > 0 ? '· ' + count : '';

    if (el.cartEmpty) el.cartEmpty.hidden = !isEmpty;
    if (el.cartFooter) el.cartFooter.classList.toggle('is-hidden', isEmpty);

    if (el.cartTotal) el.cartTotal.textContent = formatPrice(total);

    if (el.cartLines) {
      el.cartLines.innerHTML = '';

      state.cart.forEach(function (line) {
        var node = create('article', 'cart-line');
        node.dataset.key = line.key;

        var thumb = create('div', 'cart-line__thumb');
        var image = create('img');
        cartThumb(image, line.image);
        image.alt = line.name;
        image.width = 120;
        image.height = 120;
        image.loading = 'lazy';
        thumb.appendChild(image);

        var body = create('div', 'cart-line__body');

        var top = create('div', 'cart-line__top');
        top.appendChild(create('h3', 'cart-line__name', line.name));

        var remove = create('button', 'cart-line__remove');
        remove.type = 'button';
        remove.dataset.removeLine = line.key;
        remove.setAttribute('aria-label', 'Удалить ' + line.name + ' из корзины');
        remove.innerHTML = iconTrash();
        top.appendChild(remove);

        var config = create('p', 'cart-line__config', cartCompositionShort(line));
        config.title = describeLine(line);

        var foot = create('div', 'cart-line__foot');

        var stepper = create('div', 'stepper stepper--sm');
        var minus = create('button');
        minus.type = 'button';
        minus.dataset.qtyDown = line.key;
        minus.setAttribute('aria-label', 'Уменьшить количество ' + line.name);
        minus.innerHTML = iconMinus();
        if (line.quantity <= 1) minus.disabled = true;

        var value = create('span', 'stepper__value', line.quantity);

        var plus = create('button');
        plus.type = 'button';
        plus.dataset.qtyUp = line.key;
        plus.setAttribute('aria-label', 'Увеличить количество ' + line.name);
        plus.innerHTML = iconPlus();
        if (line.quantity >= core.MAX_LINE_QUANTITY) plus.disabled = true;

        stepper.appendChild(minus);
        stepper.appendChild(value);
        stepper.appendChild(plus);

        var price = create('strong', 'cart-line__price', formatPrice(core.getLinePrice(line) * line.quantity));
        price.setAttribute('aria-label', 'Стоимость позиции ' + formatPrice(core.getLinePrice(line) * line.quantity));

        foot.appendChild(stepper);
        foot.appendChild(price);

        body.appendChild(top);
        body.appendChild(config);
        body.appendChild(foot);

        node.appendChild(thumb);
        node.appendChild(body);
        el.cartLines.appendChild(node);
      });
    }

    updateCheckout(total, count);
  }

  function updateCheckout(total, count) {
    if (!el.cartCheckout) return;

    if (count === 0) {
      el.cartCheckout.setAttribute('aria-disabled', 'true');
      el.cartCheckout.removeAttribute('href');
      el.cartCheckout.classList.add('is-disabled');
      return;
    }

    el.cartCheckout.classList.remove('is-disabled');
    el.cartCheckout.removeAttribute('aria-disabled');

    var message = core.buildOrderMessage(state.cart);
    el.cartCheckout.href = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(message);
    el.cartCheckout.setAttribute('aria-label', 'Оформить заказ на сумму ' + formatPrice(total) + ' в WhatsApp');
  }

  function commitCart(nextCart, options) {
    state.cart = nextCart;
    saveCart();
    renderCart();

    if (options && options.bump) {
      el.cartButton.classList.remove('is-bumping');
      void el.cartButton.offsetWidth;
      el.cartButton.classList.add('is-bumping');
    }
  }

  /* ------------------------------------------------------------------------
     Toast
     ------------------------------------------------------------------------ */

  function showToast(message) {
    if (!el.toast || !el.toastMessage) return;

    el.toastMessage.textContent = message;
    el.toast.classList.add('is-visible');

    global.clearTimeout(state.toastTimer);
    state.toastTimer = global.setTimeout(function () {
      el.toast.classList.remove('is-visible');
    }, 2800);
  }

  /* ------------------------------------------------------------------------
     Reveal + counters
     ------------------------------------------------------------------------ */

  var revealObserver = null;

  function observeReveals() {
    var nodes = $all('[data-reveal]:not(.is-revealed)');
    if (!('IntersectionObserver' in global)) {
      nodes.forEach(function (node) { node.classList.add('is-revealed'); });
      return;
    }

    if (!revealObserver) {
      revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-revealed');
          revealObserver.unobserve(entry.target);
          runCounters(entry.target);
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    }

    nodes.forEach(function (node) {
      revealObserver.observe(node);
    });
  }

  function runCounters(scope) {
    var counters = $all('[data-count]', scope);
    if (!counters.length) return;

    counters.forEach(function (counter) {
      if (counter.dataset.counted === 'true') return;
      counter.dataset.counted = 'true';

      var target = parseFloat(counter.dataset.count);
      var decimals = parseInt(counter.dataset.countDecimals || '0', 10);
      var suffix = counter.dataset.countSuffix || '';

      if (!Number.isFinite(target)) return;
      if (prefersReducedMotion()) {
        counter.textContent = target.toFixed(decimals) + suffix;
        return;
      }

      var duration = 1200;
      var start = null;

      function step(timestamp) {
        if (start === null) start = timestamp;
        var progress = Math.min((timestamp - start) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        counter.textContent = (target * eased).toFixed(decimals) + suffix;
        if (progress < 1) global.requestAnimationFrame(step);
      }

      global.requestAnimationFrame(step);
    });
  }

  /* ------------------------------------------------------------------------
     Dish constructor
     ------------------------------------------------------------------------ */

  function buildBaseIngredients(product) {
    if (!el.baseIngredients) return;
    el.baseIngredients.innerHTML = '';

    core.getBaseComposition(product).forEach(function (entry) {
      var row = create('div', 'ingredient-row');
      row.dataset.baseId = entry.id;

      var info = create('div', 'ingredient-row__info');
      info.appendChild(create('span', 'ingredient-row__name', entry.name));
      info.appendChild(create('span', 'ingredient-row__note', entry.removable ? 'Можно убрать' : 'Основа бургера'));

      var right = create('div', 'ingredient-row__right');

      if (entry.removable) {
        var toggle = create('button', 'switch');
        toggle.type = 'button';
        toggle.setAttribute('role', 'switch');
        toggle.setAttribute('aria-checked', 'true');
        toggle.dataset.baseToggle = entry.id;
        toggle.setAttribute('aria-label', 'Убрать ' + entry.name);
        right.appendChild(toggle);
      } else {
        right.appendChild(create('span', 'ingredient-row__price', 'В составе'));
      }

      row.appendChild(info);
      row.appendChild(right);
      el.baseIngredients.appendChild(row);
    });
  }

  function buildExtraIngredients(product) {
    if (!el.extraIngredients) return;
    el.extraIngredients.innerHTML = '';

    core.getExtraOptions(product).forEach(function (option) {
      var row = create('div', 'ingredient-row');
      row.dataset.extraId = option.id;

      var info = create('div', 'ingredient-row__info');
      info.appendChild(create('span', 'ingredient-row__name', option.name));
      info.appendChild(create('span', 'ingredient-row__note', 'Можно до ' + option.maxAdditions + ' порц.'));

      var right = create('div', 'ingredient-row__right');
      right.appendChild(create('span', 'ingredient-row__price', '+ ' + formatPrice(option.price)));

      var stepper = create('div', 'stepper');

      var minus = create('button');
      minus.type = 'button';
      minus.dataset.extraMinus = option.id;
      minus.setAttribute('aria-label', 'Убрать порцию: ' + option.name);
      minus.innerHTML = iconMinus();
      minus.disabled = true;

      var value = create('span', 'stepper__value', '0');

      var plus = create('button');
      plus.type = 'button';
      plus.dataset.extraPlus = option.id;
      plus.setAttribute('aria-label', 'Добавить порцию: ' + option.name);
      plus.innerHTML = iconPlus();

      stepper.appendChild(minus);
      stepper.appendChild(value);
      stepper.appendChild(plus);

      right.appendChild(stepper);
      row.appendChild(info);
      row.appendChild(right);
      el.extraIngredients.appendChild(row);
    });
  }

  function renderComposition() {
    if (!el.composition) return;
    el.composition.innerHTML = '';

    var product = state.activeProduct;
    if (!product) return;

    var config = core.normalizeConfiguration(product, state.config);
    var removedSet = new Set(config.removed);
    var hasAny = false;

    core.getBaseComposition(product).forEach(function (entry) {
      if (removedSet.has(entry.id)) return;
      var chip = create('span', 'composition-chip');
      chip.appendChild(document.createTextNode(entry.name + (entry.qty > 1 ? ' ×' + entry.qty : '')));
      el.composition.appendChild(chip);
      hasAny = true;
    });

    core.getExtraOptions(product).forEach(function (option) {
      var qty = config.extras[option.id] || 0;
      if (!qty) return;
      var chip = create('span', 'composition-chip');
      var mark = create('b', '', '+' + qty);
      chip.appendChild(mark);
      chip.appendChild(document.createTextNode(option.name));
      el.composition.appendChild(chip);
      hasAny = true;
    });

    config.removed.forEach(function (id) {
      var entry = core.getBaseComposition(product).find(function (item) { return item.id === id; });
      if (!entry) return;
      el.composition.appendChild(create('span', 'composition-chip composition-chip--removed', 'без ' + entry.name));
      hasAny = true;
    });

    if (!hasAny) {
      el.composition.appendChild(create('span', 'composition-empty', 'Верните хотя бы один ингредиент.'));
    }
  }

  function syncConstructor(animatePrice) {
    var product = state.activeProduct;
    if (!product) return;

    var config = core.normalizeConfiguration(product, state.config);

    $all('[data-base-id]', el.baseIngredients).forEach(function (row) {
      var id = row.dataset.baseId;
      var included = config.removed.indexOf(id) === -1;
      var toggle = $('[data-base-toggle]', row);
      if (!toggle) return;

      row.classList.toggle('is-off', !included);
      toggle.setAttribute('aria-checked', String(included));
      var label = $('.ingredient-row__name', row).textContent;
      toggle.setAttribute('aria-label', (included ? 'Убрать ' : 'Вернуть ') + label);
    });

    core.getExtraOptions(product).forEach(function (option) {
      var row = $('[data-extra-id="' + option.id + '"]', el.extraIngredients);
      if (!row) return;

      var qty = config.extras[option.id] || 0;
      var value = $('.stepper__value', row);
      var minus = $('[data-extra-minus]', row);
      var plus = $('[data-extra-plus]', row);

      if (value) value.textContent = qty;
      if (minus) minus.disabled = qty <= 0;
      if (plus) plus.disabled = qty >= option.maxAdditions;
      row.classList.toggle('is-off', qty === 0);
    });

    var price = core.calculateUnitPrice(product, config);
    var previous = state.lastPrice || price;
    var diff = price - previous;

    if (el.dishPrice) el.dishPrice.textContent = formatPrice(price);

    if (animatePrice && diff !== 0 && el.priceDelta) {
      el.priceDelta.textContent = (diff > 0 ? '+ ' : '− ') + formatPrice(Math.abs(diff));
      el.priceDelta.classList.add('is-visible');
      global.clearTimeout(state.priceTimer);
      state.priceTimer = global.setTimeout(function () {
        el.priceDelta.classList.remove('is-visible');
      }, 1500);
    }

    state.lastPrice = price;
    renderComposition();
  }

  function resetAddButton() {
    if (!el.addDish) return;
    el.addDish.disabled = false;
    el.addDish.classList.remove('is-confirmed');
    var text = $('.btn__text', el.addDish);
    if (text) text.textContent = 'Добавить в корзину';
  }

  function openDish(productId, trigger) {
    var product = core.getProduct(productId);
    if (!product || product.type !== 'burger') return;
    if (el.cartDrawer.classList.contains('is-open')) closeCart(false);
    if (el.mobileMenu.classList.contains('is-open')) closeMobileMenu(false);

    state.activeProduct = product;
    state.config = core.createConfiguration();
    state.lastFocused = trigger || document.activeElement;
    state.lastPrice = product.basePrice;

    if (el.dishImage) {
      responsivePhoto(el.dishImage, product.image, '(max-width: 768px) 100vw, 480px');
      el.dishImage.alt = product.name + ' — ' + product.shortDescription;
    }
    if (el.dishTitle) el.dishTitle.textContent = product.name;
    if (el.dishDescription) el.dishDescription.textContent = product.description;
    if (el.dishCategory) el.dishCategory.textContent = productTypeLabel(product);
    if (el.dishBadge) {
      el.dishBadge.textContent = product.badge || '';
      el.dishBadge.hidden = !product.badge;
    }
    if (el.dishWeight) el.dishWeight.textContent = product.weight + ' г';
    if (el.dishCalories) el.dishCalories.textContent = product.calories + ' ккал';

    buildBaseIngredients(product);
    buildExtraIngredients(product);
    resetAddButton();
    syncConstructor(false);

    el.dishModalBody.scrollTop = 0;
    openOverlay(el.dishModal);

    if (el.dishClose) {
      global.setTimeout(function () { el.dishClose.focus(); }, 60);
    }
  }

  function closeDish(restoreFocus) {
    if (!el.dishModal.classList.contains('is-open')) return;
    var shouldRestore = restoreFocus !== false && state.lastFocused && document.contains(state.lastFocused);
    if (!shouldRestore && el.dishModal.contains(document.activeElement)) {
      document.activeElement.blur();
    }
    el.dishModal.classList.remove('is-open');
    el.dishModal.setAttribute('aria-hidden', 'true');
    state.addLocked = false;
    resetAddButton();

    if (shouldRestore) {
      state.lastFocused.focus({ preventScroll: true });
    }
    syncBodyLock();
  }

  function addActiveDish() {
    if (!state.activeProduct || state.addLocked) return;
    state.addLocked = true;

    var product = state.activeProduct;
    commitCart(core.addProduct(state.cart, product.id, state.config, 1), { bump: true });

    if (el.addDish) {
      el.addDish.classList.add('is-confirmed');
      var text = $('.btn__text', el.addDish);
      if (text) text.textContent = 'Добавлено ✓';
      el.addDish.disabled = true;
    }

    flyToCart(el.dishImage);
    showToast(product.name + ' — в корзине');

    global.setTimeout(function () {
      closeDish();
    }, 640);
  }

  /* ------------------------------------------------------------------------
     Add / fly animation
     ------------------------------------------------------------------------ */

  function quickAdd(productId, source) {
    var product = core.getProduct(productId);
    if (!product) return;

    commitCart(core.addProduct(state.cart, product.id, null, 1), { bump: true });
    flyToCart(source);
    showToast(product.name + (product.type === 'combo' ? ' — комбо в корзине' : ' — в корзине'));
  }

  function flyToCart(source) {
    if (!source || !el.cartButton || prefersReducedMotion()) return;

    var image = source.tagName === 'IMG' ? source : $('img', source);
    if (!image) return;

    var from = image.getBoundingClientRect();
    var to = el.cartButton.getBoundingClientRect();
    if (!from.width || !to.width) return;

    var size = Math.min(140, Math.max(64, from.width * 0.4));
    var startX = from.left + from.width / 2 - size / 2;
    var startY = from.top + from.height / 2 - size / 2;
    var endX = to.left + to.width / 2;
    var endY = to.top + to.height / 2;

    var token = document.createElement('img');
    token.src = image.currentSrc || image.src;
    token.alt = '';
    token.className = 'fly-token';
    token.style.left = startX + 'px';
    token.style.top = startY + 'px';
    token.style.width = size + 'px';
    token.style.height = size + 'px';
    token.setAttribute('aria-hidden', 'true');
    document.body.appendChild(token);

    var dx = endX - (startX + size / 2);
    var dy = endY - (startY + size / 2);

    if (typeof token.animate !== 'function') {
      token.remove();
      return;
    }

    var animation = token.animate([
      { transform: 'translate(0, 0) scale(1)', opacity: 1 },
      { transform: 'translate(' + (dx * 0.55) + 'px, ' + (dy * 0.55 - 110) + 'px) scale(0.6)', opacity: 0.9, offset: 0.55 },
      { transform: 'translate(' + dx + 'px, ' + dy + 'px) scale(0.14)', opacity: 0 }
    ], {
      duration: 760,
      easing: 'cubic-bezier(0.3, 0.7, 0.2, 1)',
      fill: 'forwards'
    });

    animation.onfinish = function () { token.remove(); };
    animation.oncancel = function () { token.remove(); };
  }

  /* ------------------------------------------------------------------------
     Overlays
     ------------------------------------------------------------------------ */

  function syncBodyLock() {
    var locked = el.dishModal.classList.contains('is-open') ||
      el.cartDrawer.classList.contains('is-open') ||
      el.mobileMenu.classList.contains('is-open');
    document.body.classList.toggle('is-locked', locked);
  }

  function openOverlay(node) {
    node.classList.add('is-open');
    node.setAttribute('aria-hidden', 'false');
    syncBodyLock();
  }

  function closeOverlay(node) {
    node.classList.remove('is-open');
    node.setAttribute('aria-hidden', 'true');
    syncBodyLock();
  }

  function openCart(trigger) {
    if (el.dishModal.classList.contains('is-open')) closeDish(false);
    if (el.mobileMenu.classList.contains('is-open')) closeMobileMenu(false);

    state.lastFocused = trigger || document.activeElement;
    renderCart();
    openOverlay(el.cartDrawer);
    if (el.cartClose) {
      global.setTimeout(function () { el.cartClose.focus(); }, 60);
    }
  }

  function closeCart(restoreFocus) {
    if (!el.cartDrawer.classList.contains('is-open')) return;
    var shouldRestore = restoreFocus !== false && state.lastFocused && document.contains(state.lastFocused);
    if (!shouldRestore && el.cartDrawer.contains(document.activeElement)) {
      document.activeElement.blur();
    }
    closeOverlay(el.cartDrawer);
    if (shouldRestore) {
      state.lastFocused.focus({ preventScroll: true });
    }
  }

  function trapFocus(container, event) {
    var focusable = $all(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      container
    ).filter(function (node) {
      return node.offsetWidth > 0 || node.offsetHeight > 0 || node === document.activeElement;
    });

    if (!focusable.length) return;

    var first = focusable[0];
    var last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /* ------------------------------------------------------------------------
     Reviews slider
     ------------------------------------------------------------------------ */

  function reviewsPerView() {
    /* CSS switches 3 -> 2 at max-width: 1080px and 2 -> 1 at max-width: 768px,
       so the comparison must be strict to avoid a mismatch on exact widths. */
    if (global.innerWidth > 1080) return 3;
    if (global.innerWidth > 768) return 2;
    return 1;
  }

  function updateReviews() {
    if (!el.reviews || !el.reviewsTrack) return;

    var total = data.reviews.length;
    var perView = reviewsPerView();
    var maxIndex = Math.max(0, total - perView);
    if (state.reviewIndex > maxIndex) state.reviewIndex = maxIndex;
    if (state.reviewIndex < 0) state.reviewIndex = 0;

    var cards = $all('.review-card', el.reviewsTrack);
    if (!cards.length) return;

    var card = cards[0];
    var gap = parseFloat(global.getComputedStyle(el.reviewsTrack).gap) || 24;
    var step = card.getBoundingClientRect().width + gap;

    el.reviewsTrack.style.transform = 'translate3d(-' + (state.reviewIndex * step) + 'px, 0, 0)';

    if (el.reviewsProgress) {
      var bar = el.reviewsProgress;
      var width = bar.parentElement ? bar.parentElement.clientWidth : bar.clientWidth;
      var indicatorWidth = width * perView / total;
      var travel = Math.max(0, width - indicatorWidth);
      var progress = maxIndex === 0 ? 0 : state.reviewIndex / maxIndex;

      el.reviewsProgress.style.width = indicatorWidth + 'px';
      el.reviewsProgress.style.transform = 'translate3d(' + progress * travel + 'px, 0, 0)';
    }
  }

  function moveReviews(direction) {
    var total = data.reviews.length;
    var maxIndex = Math.max(0, total - reviewsPerView());

    if (direction > 0) {
      state.reviewIndex = state.reviewIndex >= maxIndex ? 0 : state.reviewIndex + 1;
    } else {
      state.reviewIndex = state.reviewIndex <= 0 ? maxIndex : state.reviewIndex - 1;
    }

    updateReviews();
  }

  /* ------------------------------------------------------------------------
     Mobile menu
     ------------------------------------------------------------------------ */

  function openMobileMenu() {
    el.mobileMenu.classList.add('is-open');
    el.mobileMenu.setAttribute('aria-hidden', 'false');
    el.menuToggle.setAttribute('aria-expanded', 'true');
    el.menuToggle.setAttribute('aria-label', 'Закрыть меню');
    syncBodyLock();
  }

  function closeMobileMenu(restoreFocus) {
    if (!el.mobileMenu.classList.contains('is-open')) return;
    var shouldRestore = restoreFocus !== false;
    if (!shouldRestore && el.mobileMenu.contains(document.activeElement)) {
      document.activeElement.blur();
    }
    el.mobileMenu.classList.remove('is-open');
    el.mobileMenu.setAttribute('aria-hidden', 'true');
    el.menuToggle.setAttribute('aria-expanded', 'false');
    el.menuToggle.setAttribute('aria-label', 'Открыть меню');
    syncBodyLock();
    if (shouldRestore) el.menuToggle.focus({ preventScroll: true });
  }

  function toggleMobileMenu() {
    if (el.mobileMenu.classList.contains('is-open')) closeMobileMenu();
    else openMobileMenu();
  }

  /* ------------------------------------------------------------------------
     Header
     ------------------------------------------------------------------------ */

  function setupHeader() {
    var raf = 0;

    function update() {
      var scrollTop = global.scrollY || document.documentElement.scrollTop;
      var height = document.documentElement.scrollHeight - global.innerHeight;
      var progress = height > 0 ? Math.min(1, Math.max(0, scrollTop / height)) : 0;

      el.header.classList.toggle('is-scrolled', scrollTop > 24);
      if (el.scrollProgress) el.scrollProgress.style.width = progress * 100 + '%';
      raf = 0;
    }

    global.addEventListener('scroll', function () {
      if (raf) return;
      raf = global.requestAnimationFrame(update);
    }, { passive: true });

    update();
  }

  function setupScrollSpy() {
    var links = $all('.desktop-nav__link');
    var sections = links
      .map(function (link) {
        var id = link.getAttribute('href');
        return id && id.charAt(0) === '#' ? document.querySelector(id) : null;
      })
      .filter(Boolean);

    if (!('IntersectionObserver' in global) || !sections.length) return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (link) {
          link.classList.toggle('is-active', link.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });

    sections.forEach(function (section) { observer.observe(section); });
  }

  /* ------------------------------------------------------------------------
     Cart actions
     ------------------------------------------------------------------------ */

  function animateRemoveLine(key) {
    var node = $('[data-key="' + key.replace(/"/g, '\\"') + '"]', el.cartLines);
    if (!node) {
      commitCart(core.removeLine(state.cart, key));
      return;
    }

    node.classList.add('is-removing');
    global.setTimeout(function () {
      commitCart(core.removeLine(state.cart, key), { bump: true });
    }, 210);
  }

  function handleCartAction(target) {
    var qtyUp = target.closest('[data-qty-up]');
    if (qtyUp) {
      commitCart(core.changeQuantity(state.cart, qtyUp.dataset.qtyUp, 1));
      return true;
    }

    var qtyDown = target.closest('[data-qty-down]');
    if (qtyDown) {
      commitCart(core.changeQuantity(state.cart, qtyDown.dataset.qtyDown, -1));
      return true;
    }

    var remove = target.closest('[data-remove-line]');
    if (remove) {
      animateRemoveLine(remove.dataset.removeLine);
      return true;
    }

    return false;
  }

  /* ------------------------------------------------------------------------
     Init
     ------------------------------------------------------------------------ */

  function cacheElements() {
    el.header = $('.site-header');
    el.scrollProgress = $('[data-scroll-progress]');
    el.menuTabs = $('[data-menu-tabs]');
    el.menuGrid = $('#menu-grid');
    el.menuCount = $('[data-menu-count]');
    el.combos = $('[data-combos]');
    el.features = $('[data-features]');
    el.reviews = $('[data-reviews]');
    el.reviewsTrack = el.reviews;
    el.reviewsProgress = $('[data-reviews-progress]');
    el.reviewsPrev = $('[data-reviews-prev]');
    el.reviewsNext = $('[data-reviews-next]');
    el.reviewsViewport = $('[data-reviews-viewport]');

    el.mobileMenu = $('#mobile-menu');
    el.menuToggle = $('[data-menu-toggle]');

    el.dishModal = $('#dish-modal');
    el.dishModalBody = $('#dish-modal-body');
    el.dishImage = $('#dish-image');
    el.dishBadge = $('#dish-badge');
    el.dishCategory = $('#dish-category');
    el.dishTitle = $('#dish-title');
    el.dishDescription = $('#dish-description');
    el.dishWeight = $('#dish-weight');
    el.dishCalories = $('#dish-calories');
    el.dishPrice = $('#dish-price');
    el.priceDelta = $('#price-delta');
    el.addDish = $('#add-dish');
    el.dishClose = $('.modal__close');
    el.baseIngredients = $('#base-ingredients');
    el.extraIngredients = $('#extra-ingredients');
    el.composition = $('#composition-preview');

    el.cartDrawer = $('#cart-drawer');
    el.cartButton = $('.cart-button');
    el.cartCount = $('[data-cart-count]');
    el.cartCountLabel = $('[data-cart-count-label]');
    el.cartEmpty = $('#cart-empty');
    el.cartLines = $('#cart-lines');
    el.cartFooter = $('#cart-footer');
    el.cartTotal = $('#cart-total');
    el.cartCheckout = $('#cart-checkout');
    el.cartClear = $('#cart-clear');
    el.cartClose = $('.cart-drawer__header .round-button');

    el.toast = $('#toast');
    el.toastMessage = $('#toast-message');
  }

  function setupEvents() {
    /* Menu tabs */
    el.menuTabs.addEventListener('click', function (event) {
      var tab = event.target.closest('[data-category]');
      if (!tab) return;
      state.category = tab.dataset.category;
      $all('.menu-tab', el.menuTabs).forEach(function (node) {
        node.setAttribute('aria-selected', String(node === tab));
      });
      renderMenu();
    });

    el.menuTabs.addEventListener('keydown', function (event) {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      var tabs = $all('.menu-tab', el.menuTabs);
      var index = tabs.indexOf(document.activeElement);
      if (index === -1) return;
      event.preventDefault();
      var next = tabs[(index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
      next.focus();
      next.click();
    });

    /* Menu + combo actions */
    el.menuGrid.addEventListener('click', function (event) {
      var add = event.target.closest('[data-add]');
      if (add) {
        quickAdd(add.dataset.add, add.closest('.menu-card').querySelector('img'));
        return;
      }

      var open = event.target.closest('[data-open-dish]');
      if (open) {
        openDish(open.dataset.openDish, open);
      }
    });

    el.combos.addEventListener('click', function (event) {
      var add = event.target.closest('[data-add-combo]');
      if (!add) return;
      quickAdd(add.dataset.addCombo, add.closest('.combo-card').querySelector('.combo-card__photo'));
    });

    /* Constructor */
    el.baseIngredients.addEventListener('click', function (event) {
      var toggle = event.target.closest('[data-base-toggle]');
      if (!toggle || !state.activeProduct) return;
      state.config = core.toggleBaseIngredient(state.activeProduct, state.config, toggle.dataset.baseToggle);
      syncConstructor(true);
    });

    el.extraIngredients.addEventListener('click', function (event) {
      if (!state.activeProduct) return;
      var plus = event.target.closest('[data-extra-plus]');
      var minus = event.target.closest('[data-extra-minus]');

      if (plus) {
        state.config = core.incrementExtra(state.activeProduct, state.config, plus.dataset.extraPlus);
        syncConstructor(true);
      } else if (minus) {
        state.config = core.decrementExtra(state.activeProduct, state.config, minus.dataset.extraMinus);
        syncConstructor(true);
      }
    });

    el.addDish.addEventListener('click', addActiveDish);

    $all('[data-close-dish]').forEach(function (node) {
      node.addEventListener('click', function () { closeDish(); });
    });

    /* Cart */
    $all('[data-open-cart]').forEach(function (node) {
      node.addEventListener('click', function () { openCart(node); });
    });

    $all('[data-close-cart]').forEach(function (node) {
      node.addEventListener('click', function () { closeCart(); });
    });

    $all('[data-go-menu]').forEach(function (node) {
      node.addEventListener('click', function () {
        closeCart(false);
        document.getElementById('menu').scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      });
    });

    el.cartLines.addEventListener('click', function (event) {
      handleCartAction(event.target);
    });

    el.cartClear.addEventListener('click', function () {
      if (!state.cart.length) return;
      commitCart([], { bump: true });
      showToast('Корзина очищена');
    });

    el.cartCheckout.addEventListener('click', function (event) {
      if (el.cartCheckout.getAttribute('aria-disabled') === 'true') {
        event.preventDefault();
      }
    });

    /* Reviews */
    el.reviewsPrev.addEventListener('click', function () { moveReviews(-1); });
    el.reviewsNext.addEventListener('click', function () { moveReviews(1); });

    var touchStartX = null;
    el.reviewsViewport.addEventListener('touchstart', function (event) {
      touchStartX = event.changedTouches[0].clientX;
    }, { passive: true });

    el.reviewsViewport.addEventListener('touchend', function (event) {
      if (touchStartX === null) return;
      var delta = event.changedTouches[0].clientX - touchStartX;
      touchStartX = null;
      if (Math.abs(delta) < 45) return;
      moveReviews(delta < 0 ? 1 : -1);
    }, { passive: true });

    /* Mobile menu */
    el.menuToggle.addEventListener('click', toggleMobileMenu);
    $all('a', el.mobileMenu).forEach(function (link) {
      link.addEventListener('click', function () { closeMobileMenu(); });
    });

    /* Global overlay keys */
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        if (el.cartDrawer.classList.contains('is-open')) {
          closeCart();
        } else if (el.dishModal.classList.contains('is-open')) {
          closeDish();
        } else if (el.mobileMenu.classList.contains('is-open')) {
          closeMobileMenu();
        }
        return;
      }

      if (event.key !== 'Tab') return;

      if (el.cartDrawer.classList.contains('is-open')) {
        trapFocus(el.cartDrawer.querySelector('.cart-drawer__panel'), event);
      } else if (el.dishModal.classList.contains('is-open')) {
        trapFocus(el.dishModal.querySelector('.modal__dialog'), event);
      } else if (el.mobileMenu.classList.contains('is-open')) {
        trapFocus(el.mobileMenu, event);
      }
    });

    var resizeTimer = 0;
    global.addEventListener('resize', function () {
      global.clearTimeout(resizeTimer);
      resizeTimer = global.setTimeout(updateReviews, 160);
    });
  }

  function init() {
    cacheElements();

    state.cart = loadCart();
    /* Re-save the normalized cart so invalid or tampered stored fields are dropped. */
    saveCart();

    var yearNode = $('[data-year]');
    if (yearNode) yearNode.textContent = String(new Date().getFullYear());

    renderCategories();
    renderMenu();
    renderCombos();
    renderFeatures();
    renderReviews();
    renderCart();

    setupHeader();
    setupScrollSpy();
    setupEvents();
    observeReveals();

    if (el.reviewsViewport && 'ResizeObserver' in global) {
      new ResizeObserver(function () { updateReviews(); }).observe(el.reviewsViewport);
    }

    updateReviews();

    global.GrillTheoryApp = {
      getCart: function () { return state.cart.slice(); },
      getTotal: function () { return core.getCartTotal(state.cart); },
      getCount: function () { return core.getCartCount(state.cart); },
      openDish: openDish,
      closeDish: closeDish,
      openCart: openCart,
      closeCart: closeCart,
      addProduct: function (productId, config, quantity) {
        commitCart(core.addProduct(state.cart, productId, config || null, quantity || 1), { bump: true });
      },
      clearCart: function () { commitCart([]); },
      refresh: renderCart
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(typeof window !== 'undefined' ? window : globalThis);

