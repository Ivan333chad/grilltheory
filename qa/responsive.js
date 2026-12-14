/* GRILL THEORY — real responsive QA harness.
   Loads the site in an iframe at each target viewport and measures layout,
   modal, cart, image and touch-target behaviour. Results land on
   window.__RESPONSIVE_RESULTS__. */
(function () {
  'use strict';

  var DEVICES = [
    { name: 'phone 320x568', w: 320, h: 568 },
    { name: 'phone 360x800', w: 360, h: 800 },
    { name: 'phone 375x667', w: 375, h: 667 },
    { name: 'phone 390x844', w: 390, h: 844 },
    { name: 'phone 414x896', w: 414, h: 896 },
    { name: 'phone 430x932', w: 430, h: 932 },
    { name: 'landscape 667x375', w: 667, h: 375 },
    { name: 'tablet 768x1024', w: 768, h: 1024 },
    { name: 'tablet 820x1180', w: 820, h: 1180 },
    { name: 'landscape 844x390', w: 844, h: 390 },
    { name: 'desktop 1024x768', w: 1024, h: 768 },
    { name: 'desktop 1280x800', w: 1280, h: 800 },
    { name: 'desktop 1440x900', w: 1440, h: 900 },
    { name: 'desktop 1920x1080', w: 1920, h: 1080 }
  ];

  var stage = document.getElementById('stage');
  var status = document.getElementById('status');
  var resultsRoot = document.getElementById('results');
  var preview = document.getElementById('preview');

  function sleep(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  function waitFor(predicate, timeout, interval) {
    var started = Date.now();
    return new Promise(function (resolve) {
      function tick() {
        var value = false;
        try { value = predicate(); } catch (error) { value = false; }
        if (value) return resolve(true);
        if (Date.now() - started >= (timeout || 3000)) return resolve(false);
        setTimeout(tick, interval || 60);
      }
      tick();
    });
  }

  function waitForImages(win, timeout) {
    return waitFor(function () {
      var images = win.document.images;
      for (var i = 0; i < images.length; i += 1) {
        if (!images[i].complete) return false;
      }
      return true;
    }, timeout || 10000, 100);
  }

  function waitForSettledTransform(win, selector, timeout) {
    return waitFor(function () {
      var node = win.document.querySelector(selector);
      if (!node) return false;
      var transform = win.getComputedStyle(node).transform;
      return transform === 'none' || transform === 'matrix(1, 0, 0, 1, 0, 0)';
    }, timeout || 4000, 60);
  }

  function setStatus(text) {
    window.__RESPONSIVE_STATUS__ = text;
    if (status) status.textContent = text;
  }

  function rectInfo(rect) {
    return {
      left: Math.round(rect.left),
      top: Math.round(rect.top),
      right: Math.round(rect.right),
      bottom: Math.round(rect.bottom),
      width: Math.round(rect.width),
      height: Math.round(rect.height)
    };
  }

  function label(node) {
    var text = (node.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 48);
    var cls = typeof node.className === 'string' ? node.className.split(' ')[0] : '';
    return (node.tagName ? node.tagName.toLowerCase() : '?') + (cls ? '.' + cls : '') + (text ? ' «' + text + '»' : '');
  }

  function isHiddenByAria(node) {
    for (var current = node; current && current.nodeType === 1; current = current.parentElement) {
      if (current.getAttribute('aria-hidden') === 'true') return true;
    }
    return false;
  }

  function isVisible(node, win) {
    var style = win.getComputedStyle(node);
    if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') return false;
    var rect = node.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  function isInsideScroller(node, win) {
    for (var current = node.parentElement; current && current.nodeType === 1; current = current.parentElement) {
      if (current.classList && (current.classList.contains('reviews-track') || current.classList.contains('menu-tabs'))) return true;
      var overflow = win.getComputedStyle(current).overflowX;
      if (overflow === 'auto' || overflow === 'scroll') return true;
    }
    return false;
  }

  function collectLayout(frame) {
    var win = frame.contentWindow;
    var doc = frame.contentDocument;
    var width = win.innerWidth;
    var height = win.innerHeight;
    var outside = [];
    var clipped = [];
    var smallText = [];
    var touch = [];
    var textSelector = 'h1,h2,h3,h4,p,li,strong,span,a,button,label,blockquote,figcaption';

    var docScroll = Math.max(
      doc.documentElement.scrollWidth,
      doc.body ? doc.body.scrollWidth : 0
    );
    var overflowX = Math.max(0, docScroll - width);

    Array.prototype.forEach.call(doc.querySelectorAll(textSelector), function (node) {
      if (isHiddenByAria(node) || !isVisible(node, win)) return;
      if (node.closest('.marquee, .site-footer__wordmark, .hero__stamp')) return;
      var rect = node.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) return;
      var hasText = (node.textContent || '').trim().length > 0;
      if (!hasText) return;

      if (!isInsideScroller(node, win) && (rect.left < -1 || rect.right > width + 1)) {
        if (outside.length < 12) outside.push(label(node) + ' [' + Math.round(rect.left) + '..' + Math.round(rect.right) + ']');
      }

      var style = win.getComputedStyle(node);
      var clips = style.overflowX !== 'visible' || style.textOverflow === 'ellipsis';
      var isMedia = node.classList.contains('menu-card__media') || node.classList.contains('combo-card__media');
      if (!isMedia && clips && node.scrollWidth > node.clientWidth + 2 && rect.width > 0) {
        if (clipped.length < 12) clipped.push(label(node) + ' ' + node.clientWidth + '→' + node.scrollWidth);
      }

      var fontSize = parseFloat(style.fontSize);
      if (fontSize && fontSize < 11 && node.children.length === 0) {
        if (smallText.length < 12) smallText.push(label(node) + ' ' + fontSize.toFixed(1) + 'px');
      }
    });

    var buttonControls = [];
    Array.prototype.forEach.call(doc.querySelectorAll('button, a[href], [role="switch"], input, select, textarea'), function (node) {
      if (isHiddenByAria(node) || !isVisible(node, win)) return;
      var style = win.getComputedStyle(node);
      if (style.display === 'inline') return;
      if (node.classList.contains('site-footer__credit')) return;
      var rect = node.getBoundingClientRect();
      if (rect.width < 44 || rect.height < 44) {
        var described = label(node) + ' ' + Math.round(rect.width) + 'x' + Math.round(rect.height);
        if (touch.length < 24) touch.push(described);
        if (node.tagName === 'BUTTON' && buttonControls.length < 16) buttonControls.push(described);
      }
    });

    var brokenImages = [];
    Array.prototype.forEach.call(doc.images, function (image) {
      if (!image.complete || image.naturalWidth === 0) brokenImages.push(image.getAttribute('src'));
    });

    var grid = doc.querySelector('.menu-grid');
    var gridColumns = grid ? win.getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length : 0;

    var logo = doc.querySelector('.site-header .logo');
    var actions = doc.querySelector('.site-header .header-actions');
    var headerOverlap = false;
    if (logo && actions) {
      var a = logo.getBoundingClientRect();
      var b = actions.getBoundingClientRect();
      headerOverlap = a.right > b.left + 1 && a.left < b.right - 1;
    }

    return {
      width: width,
      height: height,
      overflowX: overflowX,
      outside: outside,
      clipped: clipped,
      smallText: smallText,
      touch: touch,
      buttonControls: buttonControls,
      brokenImages: brokenImages,
      gridColumns: gridColumns,
      headerOverlap: headerOverlap
    };
  }

  async function measureModal(frame) {
    var win = frame.contentWindow;
    var doc = frame.contentDocument;
    var api = win.GrillTheoryApp;
    if (!api) return { error: 'GrillTheoryApp missing' };

    var trigger = doc.querySelector('.menu-card__media');
    api.openDish('smoke-theory', trigger);
    await waitForSettledTransform(win, '#dish-modal .modal__dialog', 5000);
    await sleep(120);

    var dialog = doc.querySelector('#dish-modal .modal__dialog');
    var body = doc.querySelector('#dish-modal-body');
    var add = doc.querySelector('#add-dish');
    var close = doc.querySelector('#dish-modal .modal__close');
    if (!dialog || !add) {
      api.closeDish(false);
      return { error: 'modal markup missing' };
    }

    var d = dialog.getBoundingClientRect();
    var a = add.getBoundingClientRect();
    var c = close ? close.getBoundingClientRect() : null;
    var modalSmallTargets = [];
    Array.prototype.forEach.call(doc.querySelectorAll('#dish-modal button'), function (node) {
      var r = node.getBoundingClientRect();
      if (r.width > 0 && r.height > 0 && (r.width < 44 || r.height < 44)) {
        var text = (node.textContent || '').trim().slice(0, 24) || node.getAttribute('aria-label') || node.className;
        if (modalSmallTargets.length < 12) modalSmallTargets.push(text + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
      }
    });
    var result = {
      dialog: rectInfo(d),
      fitsWidth: d.left >= -1 && d.right <= win.innerWidth + 1,
      fitsHeight: d.top >= -1 && d.bottom <= win.innerHeight + 1,
      addVisible: a.top >= -1 && a.bottom <= win.innerHeight + 1 && a.left >= -1 && a.right <= win.innerWidth + 1,
      addSize: Math.round(a.width) + 'x' + Math.round(a.height),
      closeSize: c ? Math.round(c.width) + 'x' + Math.round(c.height) : 'none',
      bodyScrollable: body ? body.scrollHeight > body.clientHeight : false,
      smallTargets: modalSmallTargets,
      locked: doc.body.classList.contains('is-locked')
    };

    api.closeDish(false);
    await sleep(450);
    return result;
  }

  async function measureCart(frame) {
    var win = frame.contentWindow;
    var doc = frame.contentDocument;
    var api = win.GrillTheoryApp;
    if (!api) return { error: 'GrillTheoryApp missing' };

    var key = 'grilltheory.cart.v1';
    var previous = null;
    try { previous = win.localStorage.getItem(key); } catch (error) { /* ignore */ }

    api.clearCart();
    api.addProduct('theory-classic', null, 2);
    api.openCart();
    await waitForSettledTransform(win, '.cart-drawer__panel', 5000);
    await sleep(120);

    var panel = doc.querySelector('.cart-drawer__panel');
    var checkout = doc.querySelector('#cart-checkout');
    var close = doc.querySelector('.cart-drawer__header .round-button');
    var lines = doc.querySelectorAll('.cart-line');
    var total = doc.querySelector('#cart-total');
    if (!panel || !checkout) {
      api.closeCart(false);
      return { error: 'cart markup missing' };
    }

    var p = panel.getBoundingClientRect();
    var ch = checkout.getBoundingClientRect();
    var c = close ? close.getBoundingClientRect() : null;
    var cartSmallTargets = [];
    Array.prototype.forEach.call(doc.querySelectorAll('#cart-drawer button, #cart-drawer a[href]'), function (node) {
      var r = node.getBoundingClientRect();
      if (r.width > 0 && r.height > 0 && (r.width < 44 || r.height < 44)) {
        var text = (node.textContent || '').trim().slice(0, 24) || node.getAttribute('aria-label') || node.className;
        if (cartSmallTargets.length < 12) cartSmallTargets.push(text + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
      }
    });
    var result = {
      panel: rectInfo(p),
      fitsWidth: p.left >= -1 && p.right <= win.innerWidth + 1,
      lines: lines.length,
      total: total ? total.textContent.trim() : '',
      checkoutVisible: ch.top >= -1 && ch.bottom <= win.innerHeight + 1,
      checkoutHref: (checkout.getAttribute('href') || '').slice(0, 30),
      closeSize: c ? Math.round(c.width) + 'x' + Math.round(c.height) : 'none',
      smallTargets: cartSmallTargets,
      locked: doc.body.classList.contains('is-locked')
    };

    api.closeCart(false);
    await sleep(450);
    api.clearCart();
    try {
      if (previous === null) win.localStorage.removeItem(key);
      else win.localStorage.setItem(key, previous);
    } catch (error) { /* ignore */ }
    return result;
  }

  async function measureReviews(frame) {
    var win = frame.contentWindow;
    var doc = frame.contentDocument;
    var track = doc.querySelector('.reviews-track');
    var cards = doc.querySelectorAll('.review-card');
    if (!track || !cards.length) return { error: 'reviews markup missing' };

    var previousTransition = track.style.transition;
    track.style.transition = 'none';

    var last = cards[cards.length - 1];
    var clicks = 0;
    var lastVisible = false;

    for (var attempt = 0; attempt < 8; attempt += 1) {
      var rect = last.getBoundingClientRect();
      if (rect.left >= -1 && rect.right <= win.innerWidth + 1) {
        lastVisible = true;
        break;
      }
      var next = doc.querySelector('[data-reviews-next]');
      if (!next) break;
      next.click();
      clicks += 1;
      await sleep(30);
    }

    var finalRect = last.getBoundingClientRect();
    if (finalRect.left >= -1 && finalRect.right <= win.innerWidth + 1) lastVisible = true;

    track.style.transition = previousTransition;

    return {
      cards: cards.length,
      clicks: clicks,
      lastVisible: lastVisible,
      lastRect: rectInfo(finalRect),
      cardWidth: Math.round(cards[0].getBoundingClientRect().width),
      viewport: win.innerWidth
    };
  }

  function loadFrame(frame, device) {
    return new Promise(function (resolve) {
      frame.style.width = device.w + 'px';
      frame.style.height = device.h + 'px';
      var onLoad = function () {
        frame.removeEventListener('load', onLoad);
        resolve();
      };
      frame.addEventListener('load', onLoad);
      frame.src = '/index.html?qa=' + device.w + 'x' + device.h + '&t=' + Date.now();
    });
  }

  function describeIssues(result) {
    var issues = [];
    if (result.layout.overflowX > 1) issues.push('overflow-x ' + result.layout.overflowX + 'px');
    if (result.layout.outside.length) issues.push('outside: ' + result.layout.outside.length);
    if (result.layout.clipped.length) issues.push('clipped: ' + result.layout.clipped.length);
    if (result.layout.brokenImages.length) issues.push('images broken');
    if (result.layout.headerOverlap) issues.push('header overlap');
    if (result.modal.error) issues.push('modal: ' + result.modal.error);
    else {
      if (!result.modal.fitsWidth) issues.push('modal width');
      if (!result.modal.fitsHeight) issues.push('modal height');
      if (!result.modal.addVisible) issues.push('modal add button');
    }
    if (result.cart.error) issues.push('cart: ' + result.cart.error);
    else {
      if (!result.cart.fitsWidth) issues.push('cart width');
      if (!result.cart.checkoutVisible) issues.push('cart checkout');
      if (result.cart.lines !== 1) issues.push('cart lines ' + result.cart.lines);
    }
    if (result.reviews && !result.reviews.lastVisible) issues.push('reviews last card unreachable');
    return issues;
  }

  function runDevice(frame, device) {
    return loadFrame(frame, device).then(function () {
      var win = frame.contentWindow;
      var doc = frame.contentDocument;
      return Promise.resolve(doc.fonts && doc.fonts.ready ? doc.fonts.ready : null)
        .then(function () { return sleep(120); })
        .then(function () {
          /* Lazy loading uses the iframe viewport; force eager so every image is measured. */
          Array.prototype.forEach.call(doc.images, function (image) {
            image.loading = 'eager';
          });
          win.scrollTo(0, doc.documentElement.scrollHeight);
          return waitForImages(win, 12000).then(function () { return sleep(120); });
        })
        .then(function () {
          win.scrollTo(0, 0);
          return sleep(180);
        })
        .then(async function () {
          var layout = collectLayout(frame);
          var modal = await measureModal(frame);
          var cart = await measureCart(frame);
          var reviews = await measureReviews(frame);
          var result = { device: device, layout: layout, modal: modal, cart: cart, reviews: reviews };
          result.issues = describeIssues(result);
          result.pass = result.issues.length === 0;
          return result;
        });
    });
  }

  function renderTable(results) {
    var html = '<table><thead><tr><th>Viewport</th><th>Status</th><th>Grid</th><th>Touch &lt;44</th><th>Small text</th><th>Issues / details</th></tr></thead><tbody>';
    results.forEach(function (result) {
      var statusCell = result.pass ? '<span class="pass">PASS</span>' : '<span class="fail">FAIL</span>';
      var details = result.issues.slice();
      if (!details.length) details.push('layout, modal and cart fit');
      if (result.layout.smallText.length) details.push('small: ' + result.layout.smallText.join('; '));
      if (result.layout.touch.length) details.push('touch: ' + result.layout.touch.join('; '));
      html += '<tr>' +
        '<td>' + result.device.name + '</td>' +
        '<td>' + statusCell + '</td>' +
        '<td>' + result.layout.gridColumns + '</td>' +
        '<td>' + result.layout.touch.length + '</td>' +
        '<td>' + result.layout.smallText.length + '</td>' +
        '<td>' + details.join('<br>') + '</td>' +
        '</tr>';
    });
    html += '</tbody></table>';
    resultsRoot.innerHTML = html;
  }

  function runSuite() {
    var frame = document.createElement('iframe');
    frame.setAttribute('title', 'Responsive test frame');
    frame.style.border = '0';
    frame.style.display = 'block';
    stage.appendChild(frame);

    var results = [];
    var chain = Promise.resolve();

    DEVICES.forEach(function (device, index) {
      chain = chain.then(function () {
        setStatus('testing ' + (index + 1) + '/' + DEVICES.length + ' — ' + device.name);
        return runDevice(frame, device);
      }).then(function (result) {
        results.push(result);
        renderTable(results);
      });
    });

    chain.then(function () {
      window.__RESPONSIVE_RESULTS__ = results;
      setStatus('done');
      frame.remove();
    }).catch(function (error) {
      setStatus('error: ' + (error && error.message ? error.message : error));
      window.__RESPONSIVE_RESULTS__ = results;
    });
  }

  function runPreview(params) {
    var width = Math.max(320, parseInt(params.get('w'), 10) || 375);
    var height = Math.max(480, parseInt(params.get('h'), 10) || 800);
    var scale = Math.min(1, 1300 / width);
    preview.classList.add('is-on');
    preview.style.width = Math.round(width * scale) + 'px';
    preview.style.height = Math.round(height * scale) + 'px';
    preview.style.transformOrigin = 'top left';
    preview.src = '/index.html?qa=preview&t=' + Date.now();
    preview.addEventListener('load', function () {
      var inner = preview.contentDocument;
      if (!inner) return;
      inner.documentElement.style.zoom = String(scale);
      setStatus('preview ' + width + 'x' + height + (scale < 1 ? ' @' + scale.toFixed(2) : ''));
    });
    window.__PREVIEW__ = { width: width, height: height, scale: scale };
  }

  function runSingle(params) {
    var width = Math.max(320, parseInt(params.get('w'), 10) || 375);
    var height = Math.max(320, parseInt(params.get('h'), 10) || 800);
    var device = { name: 'single ' + width + 'x' + height, w: width, h: height };

    preview.classList.add('is-on');
    preview.style.width = width + 'px';
    preview.style.height = height + 'px';

    setStatus('testing single ' + device.name);
    runDevice(preview, device).then(function (result) {
      window.__RESPONSIVE_RESULTS__ = [result];
      renderTable([result]);
      setStatus('done');
    }).catch(function (error) {
      setStatus('error: ' + (error && error.message ? error.message : error));
    });
  }

  var params = new URLSearchParams(window.location.search);
  if (params.get('single') === '1') {
    runSingle(params);
  } else if (params.get('preview') === '1' || params.get('w')) {
    runPreview(params);
  } else {
    runSuite();
  }
})();
