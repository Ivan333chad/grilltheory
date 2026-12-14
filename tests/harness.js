/* Tiny zero-dependency test harness for the Grill Theory logic suite. */
(function () {
  'use strict';

  const suites = [];
  let currentSuite = null;
  let started = false;

  function describe(name, fn) {
    currentSuite = { name: name, tests: [] };
    suites.push(currentSuite);
    fn();
    currentSuite = null;
  }

  function test(name, fn) {
    if (!currentSuite) throw new Error('test() must be called inside describe()');
    currentSuite.tests.push({ name: name, fn: fn });
  }

  function fail(message) {
    throw new Error(message);
  }

  function ok(value, message) {
    if (!value) fail(message || 'Expected a truthy value');
  }

  function equal(actual, expected, message) {
    if (!Object.is(actual, expected)) {
      fail((message || 'Values are not equal') + ' — expected ' + String(expected) + ', received ' + String(actual));
    }
  }

  function notEqual(actual, expected, message) {
    if (Object.is(actual, expected)) {
      fail((message || 'Values should differ') + ' — both are ' + String(actual));
    }
  }

  function deepEqual(actual, expected, message) {
    if (!same(actual, expected)) {
      fail((message || 'Objects are not deeply equal') + ' — expected ' + stringify(expected) + ', received ' + stringify(actual));
    }
  }

  function same(a, b) {
    if (Object.is(a, b)) return true;
    if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
    const aKeys = Object.keys(a).sort();
    const bKeys = Object.keys(b).sort();
    if (aKeys.length !== bKeys.length) return false;
    for (let i = 0; i < aKeys.length; i += 1) {
      if (aKeys[i] !== bKeys[i] || !same(a[aKeys[i]], b[bKeys[i]])) return false;
    }
    return true;
  }

  function stringify(value) {
    try { return JSON.stringify(value); } catch (error) { return String(value); }
  }

  function throws(fn, message) {
    let didThrow = false;
    try { fn(); } catch (error) { didThrow = true; }
    if (!didThrow) fail(message || 'Expected the function to throw');
  }

  function render(report) {
    const root = document.getElementById('test-results');
    if (!root) return;
    root.textContent = '';

    const summary = document.createElement('section');
    summary.className = 'summary ' + (report.failed === 0 ? 'is-pass' : 'is-fail');
    const title = document.createElement('h2');
    title.textContent = report.failed === 0 ? 'All systems go' : 'Attention required';
    const line = document.createElement('p');
    line.textContent = report.passed + ' passed / ' + report.failed + ' failed / ' + report.total + ' total · ' + report.durationMs + ' ms';
    summary.append(title, line);
    root.append(summary);

    report.suites.forEach(function (suite) {
      const section = document.createElement('section');
      section.className = 'suite';
      const heading = document.createElement('h3');
      heading.textContent = suite.name;
      section.append(heading);

      suite.tests.forEach(function (item) {
        const row = document.createElement('div');
        row.className = 'test ' + (item.passed ? 'is-pass' : 'is-fail');
        const mark = document.createElement('span');
        mark.className = 'mark';
        mark.textContent = item.passed ? 'PASS' : 'FAIL';
        const label = document.createElement('span');
        label.className = 'label';
        label.textContent = item.name;
        row.append(mark, label);
        if (!item.passed) {
          const detail = document.createElement('pre');
          detail.className = 'detail';
          detail.textContent = item.error;
          row.append(detail);
        }
        section.append(row);
      });

      root.append(section);
    });
  }

  function run() {
    if (started) return;
    started = true;

    const startedAt = performance.now();
    const report = { suites: [], total: 0, passed: 0, failed: 0, durationMs: 0 };

    let data = null;
    let core = null;
    try {
      data = window.GrillTheoryData;
      core = window.GrillTheoryCore;
    } catch (error) {
      /* handled below */
    }

    if (!data || !core) {
      const setupError = document.createElement('section');
      setupError.className = 'summary is-fail';
      const title = document.createElement('h2');
      title.textContent = 'Test bootstrap failed';
      const message = document.createElement('p');
      const missing = [];
      if (!data) missing.push('GrillTheoryData');
      if (!core) missing.push('GrillTheoryCore');
      message.textContent = 'Missing global module(s): ' + missing.join(', ') + '. Load menu-data.js and core.js before the test suite.';
      setupError.append(title, message);
      const root = document.getElementById('test-results');
      if (root) { root.textContent = ''; root.append(setupError); }
      window.__TEST_RESULTS__ = { total: 0, passed: 0, failed: 1, durationMs: 0, bootstrapError: missing };
      return;
    }

    suites.forEach(function (suite) {
      const suiteReport = { name: suite.name, tests: [] };
      suite.tests.forEach(function (item) {
        const testReport = { name: item.name, passed: true, error: null };
        try {
          item.fn({ data: data, core: core });
        } catch (error) {
          testReport.passed = false;
          testReport.error = error && error.message ? error.message : String(error);
        }
        if (testReport.passed) report.passed += 1;
        else report.failed += 1;
        report.total += 1;
        suiteReport.tests.push(testReport);
      });
      report.suites.push(suiteReport);
    });

    report.durationMs = Math.round((performance.now() - startedAt) * 100) / 100;
    window.__TEST_RESULTS__ = report;
    render(report);
  }

  window.describe = describe;
  window.test = test;
  window.assert = { ok: ok, equal: equal, notEqual: notEqual, deepEqual: deepEqual, throws: throws };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
})();
