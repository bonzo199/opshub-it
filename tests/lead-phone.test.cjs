// Run with node --test --test-isolation=none tests/lead-phone.test.cjs. All HTTP calls are stubbed.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = file => fs.readFileSync(path.resolve(__dirname, '..', file), 'utf8');
const endpoint = 'https://bot.ops-on.site/landing/contatti_submit';
const valid = ['123456', '012345678901234', '  +39 02 1234-5678  ', '(+39) 333.1234567'];
const invalid = ['', '  ', '12345', '0123456789012345', '12+3456', '++123456',
  '１２３４５６', '123456a', 'ABC123456', '123/456', '123456' + ' '.repeat(27)];

function checkField(html) {
  const field = html.match(/<input\b[^>]*name="phone"[^>]*>/)[0];
  for (const attr of ['required', 'maxlength="32"', 'autocomplete="tel"', 'type="tel"', 'data-clarity-mask="true"']) {
    assert.ok(field.includes(attr), attr);
  }
  const pattern = field.match(/pattern="([^"]+)"/)[1];
  for (const flags of ['u', 'v']) {
    const regex = new RegExp('^(?:' + pattern + ')$', flags);
    for (const value of valid) assert.ok(regex.test(value), value);
    for (const value of invalid) assert.ok(value.length > 32 || !regex.test(value), value);
  }
}

function capture(calls) {
  return async (url, options) => {
    calls.push({url, method: options.method, phone: JSON.parse(options.body).phone});
    return {ok: true, json: async () => ({ok: true})};
  };
}

for (const page of ['contatti', 'il_problema', 'landing']) {
  test(page + ' blocks invalid numbers and sends the trimmed phone', async () => {
    const html = read(page + '/index.html');
    checkField(html);
    assert.match(html, /for="leadPhone">Telefono \(obbligatorio\)/);
    assert.match(html, /src="\/static\/js\/opshub-lead-phone\.js\?v=/);
    const calls = [];
    const listeners = {};
    const phone = {
      addEventListener(name, fn) { listeners[name] = fn; },
      setCustomValidity(message) { this.error = message; },
      reportValidity() { this.reported = true; },
    };
    const form = {elements: {phone}, querySelector: () => ({}), reset() {}};
    const context = vm.createContext({
      window: {dataLayer: []}, form, fetch: capture(calls), showLeadSuccessOverlay() {},
      document: {getElementById: id => id === 'leadPhone' ? phone : {value: 'Test'}},
    });
    vm.runInContext(read('static/js/opshub-lead-phone.js'), context);
    const handler = html.match(/^([ \t]*).*?\.addEventListener\('submit', (async function\(e\) \{[\s\S]*?^\1\})\);/m)[2];
    const submit = vm.runInContext('(' + handler + ')', context);
    listeners.invalid();
    assert.match(phone.error, /telefono/);
    for (const value of [...invalid, ...valid]) {
      phone.value = value;
      listeners.input();
      assert.equal(phone.error, '');
      await submit.call(form, {preventDefault() {}});
      if (invalid.includes(value)) {
        assert.ok(phone.reported);
        assert.match(phone.error, /telefono/);
        assert.equal(calls.length, 0);
      } else {
        assert.deepEqual(calls.shift(), {url: endpoint, method: 'POST', phone: value.trim()});
      }
    }
  });
}

test('Missione validates the novalidate form before submit, including in demo mode', async t => {
  const calls = [];
  t.mock.method(globalThis, 'fetch', capture(calls));
  globalThis.document = {readyState: 'loading', addEventListener() {}};
  t.after(() => { delete globalThis.document; delete globalThis.window; });
  await import('../static/js/missione-1640/main.js');
  const ui = await import('../static/js/missione-1640/ui.js?v=20261221-tel');
  const {bindLeadForm} = await import('../static/js/missione-1640/form.js?v=20261221-tel');
  ui.els.cta = {};
  ui.renderCtaForm();
  checkField(ui.els.cta.innerHTML);
  const fields = {name: 'Test', email: 'test@example.invalid', company: 'Test'};
  const listeners = {};
  const form = {addEventListener(name, fn) { listeners[name] = fn; }, querySelector: () => null};
  const nativeFormData = globalThis.FormData;
  globalThis.FormData = class { get(name) { return fields[name]; } };
  t.after(() => { globalThis.FormData = nativeFormData; });
  let result;
  bindLeadForm(form, outcome => { result = outcome; });
  for (const value of [...invalid, ...valid]) {
    fields.phone = value;
    await listeners.submit({preventDefault() {}});
    if (invalid.includes(value)) {
      assert.equal(result.ok, false);
      assert.match(result.error, /telefono/);
      assert.equal(calls.length, 0);
    } else {
      assert.ok(result.ok);
      assert.deepEqual(calls.shift(), {url: endpoint, method: 'POST', phone: value.trim()});
    }
  }
  globalThis.window = {M1640_FORM_DEMO: true};
  fields.phone = '';
  await listeners.submit({preventDefault() {}});
  assert.equal(result.ok, false);
  assert.match(result.error, /telefono/);
  assert.equal(calls.length, 0);
});
