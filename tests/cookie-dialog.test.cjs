// Run with node --test --test-isolation=none tests/cookie-dialog.test.cjs.
// The real dialog script is exercised against a local consent spy. No cookies or network.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = file => fs.readFileSync(path.resolve(__dirname, '..', file), 'utf8');
const source = read('static/js/opshub-cookie-dialog.js');
const fragment = read('_includes/cookie-banner.html');

function setup(existing = null) {
  const calls = [], timers = new Map(), nodes = {};
  function node() {
    const classes = new Set(), attrs = new Map();
    return {
      classList: {add: value => classes.add(value), remove: value => classes.delete(value),
        contains: value => classes.has(value)},
      style: {}, focus() {}, setAttribute: (key, val) => attrs.set(key, val),
      removeAttribute: key => attrs.delete(key), hasAttribute: key => attrs.has(key),
      addEventListener(type, fn) { this[type] = fn; }
    };
  }
  for (const match of fragment.matchAll(/id="([^"]+)"/g)) nodes[match[1]] = node();
  const banner = nodes.siteCookieBanner, modal = nodes.siteCookieSettingsModal;
  const panel = node(), content = node();
  panel.contains = target => target === panel;
  banner.querySelector = sel => sel === '.site-cookie-banner' ? panel : null;
  banner.contains = target => target === banner || panel.contains(target);
  modal.contains = target => target === modal;
  const document = Object.assign(node(), {
    getElementById: id => nodes[id], querySelector: () => null,
    body: {style: {overflow: 'auto'}, children: [banner, modal, content]}
  });
  const window = {
    addEventListener() {},
    setTimeout(fn, delay) { timers.set(fn, delay); return fn; },
    clearTimeout(id) { timers.delete(id); },
    OpsHubSiteConsent: {
      applyConsent: state => calls.push([state.analytics, state.marketing]),
      getCookie: () => null, readConsentFromCookies: () => existing, syncConsentFromCookies() {}
    }
  };
  vm.runInNewContext(source, {window, document, MutationObserver: class {observe() {}}});
  function tap(target) {
    let prevented = false;
    document.click({target, preventDefault() { prevented = true; }, stopImmediatePropagation() {}});
    return prevented;
  }
  return {banner, modal, panel, content, nodes, timers, calls, tap, document};
}

test('outside taps highlight both choices without choosing, repeated taps share one timeout', () => {
  const {banner, panel, content, timers, calls, tap} = setup();
  assert.equal(tap(panel), false);
  assert.equal(timers.size, 0);
  assert.equal(tap(banner), true);
  assert.ok(banner.hasAttribute('data-attention'));
  assert.equal(tap(content), true);
  assert.equal(timers.size, 1);
  const [[clear, delay]] = timers;
  assert.equal(delay, 3000);
  clear();
  assert.ok(!banner.hasAttribute('data-attention'));
  assert.ok(banner.classList.contains('is-open'));
  assert.ok(content.inert);
  assert.deepEqual(calls, []);
});

test('both explicit choices cancel the cue and release the page exactly once', () => {
  for (const [button, allowed] of [['siteCookieAccept', true], ['siteCookieReject', false]]) {
    const {banner, nodes, timers, calls, content, tap, document} = setup();
    tap(banner);
    nodes[button].click();
    assert.deepEqual(calls, [[allowed, allowed]]);
    assert.equal(timers.size, 0);
    assert.ok(!banner.hasAttribute('data-attention'));
    assert.equal(document.body.style.overflow, 'auto');
    assert.equal(tap(content), false);
  }
});

test('saved choices do not prompt again and the preferences dialog owns its own clicks', () => {
  const {nodes, banner, modal, content, timers, calls, tap} = setup({analytics:false,marketing:false});
  assert.equal(tap(content), false);
  assert.equal(timers.size, 0);
  nodes.siteCookieReopen.click();
  tap(banner);
  nodes.siteCookieSettings.click();
  assert.equal(timers.size, 0);
  assert.equal(tap(modal), false);
  assert.ok(!banner.hasAttribute('data-attention'));
  nodes.siteCookieModalCancel.click();
  assert.ok(banner.classList.contains('is-open'));
  assert.deepEqual(calls, []);
});
