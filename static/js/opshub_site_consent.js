/**
 * Consenso cookie sito pubblico OpsHub — analytics e marketing indipendenti.
 */
(function (global) {
  'use strict';

  var COOKIE_CONSENT = 'cookie_consent';
  var COOKIE_ANALYTICS = 'cookie_analytics';
  var COOKIE_MARKETING = 'cookie_marketing';
  var COOKIE_VERSION = 'cookie_consent_version';
  var CONSENT_VERSION = '2026-08-23-v1';
  var SHARED_ANALYTICS_COOKIE = 'opshub_analytics_consent';
  var SHARED_VERSION = 'v1';
  var lastSharedValue = null;

  function readCookie(name) {
    var value = '; ' + document.cookie;
    var parts = value.split('; ' + name + '=');
    if (parts.length === 2) return parts.pop().split(';').shift();
    return null;
  }

  function canShareAnalytics() {
    var location = global.location;
    return !!location && location.protocol === 'https:' &&
      ['opshub.it', 'www.opshub.it', 'app.opshub.it'].indexOf(location.hostname.toLowerCase()) !== -1;
  }

  function localChoiceIsValid() {
    return !!readCookie(COOKIE_CONSENT) && readCookie(COOKIE_VERSION) === CONSENT_VERSION;
  }

  // Distinct cookie name avoids ambiguity with existing host-only preferences.
  function writeSharedAnalytics(allowed, migrated) {
    if (!canShareAnalytics()) return;
    var value = SHARED_VERSION + (migrated ? '-migrated-' : '-') + (allowed ? 'granted' : 'denied');
    document.cookie = SHARED_ANALYTICS_COOKIE + '=' + value +
      ';max-age=' + (180 * 24 * 60 * 60) + ';domain=opshub.it;path=/;SameSite=Lax;Secure';
    lastSharedValue = readCookie(SHARED_ANALYTICS_COOKIE);
  }

  function analyticsPreference() {
    var local = localChoiceIsValid() ? readCookie(COOKIE_ANALYTICS) : null;
    if (local !== 'true' && local !== 'false') local = null;
    if (!canShareAnalytics()) return local;

    var shared = readCookie(SHARED_ANALYTICS_COOKIE);
    if (shared === SHARED_VERSION + '-granted') return 'true';
    if (shared === SHARED_VERSION + '-denied' || shared === SHARED_VERSION + '-migrated-denied') return 'false';
    if (shared === SHARED_VERSION + '-migrated-granted') {
      // When two pre-existing choices conflict, refusal wins until a fresh choice.
      if (local === 'false') {
        writeSharedAnalytics(false, true);
        return 'false';
      }
      return 'true';
    }
    if (local !== null) writeSharedAnalytics(local === 'true', true);
    return local;
  }

  function getCookie(name) {
    return name === COOKIE_ANALYTICS ? analyticsPreference() : readCookie(name);
  }

  function setCookie(name, value, days) {
    var date = new Date();
    date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
    var secure = global.location && global.location.protocol === 'https:' ? ';Secure' : '';
    document.cookie = name + '=' + value + ';expires=' + date.toUTCString() + ';path=/;SameSite=Lax' + secure;
  }

  function toBool(value) {
    return value === true || value === 'true' || value === 1 || value === '1';
  }

  function applyConsent(options) {
    var opts = options || {};
    var analyticsEnabled = toBool(opts.analytics);
    var marketingEnabled = toBool(opts.marketing);
    var anyOptional = analyticsEnabled || marketingEnabled;

    setCookie(COOKIE_CONSENT, anyOptional ? 'accepted' : 'rejected', 180);
    setCookie(COOKIE_ANALYTICS, analyticsEnabled ? 'true' : 'false', 180);
    setCookie(COOKIE_MARKETING, marketingEnabled ? 'true' : 'false', 180);
    setCookie(COOKIE_VERSION, CONSENT_VERSION, 180);
    writeSharedAnalytics(analyticsEnabled, false);

    if (typeof global.updateSiteConsent === 'function') {
      global.updateSiteConsent({
        analytics: analyticsEnabled,
        marketing: marketingEnabled
      });
    }
    if (typeof global.CustomEvent === 'function') {
      global.dispatchEvent(new global.CustomEvent('opshub:consent-updated', {
        detail: { analytics: analyticsEnabled, marketing: marketingEnabled }
      }));
    }
  }

  function readConsentFromCookies() {
    var localValid = localChoiceIsValid();
    var analytics = analyticsPreference();
    if (!localValid && analytics === null) return null;
    return {
      analytics: analytics === 'true',
      marketing: localValid && readCookie(COOKIE_MARKETING) === 'true'
    };
  }

  function syncConsentFromCookies() {
    var state = readConsentFromCookies();
    if (!state || typeof global.updateSiteConsent !== 'function') return;
    global.updateSiteConsent(state);
    lastSharedValue = readCookie(SHARED_ANALYTICS_COOKIE);
  }

  // Returning to a previously opened tab must adopt changes on the other host.
  function syncSharedAnalytics() {
    if (!canShareAnalytics() || lastSharedValue === readCookie(SHARED_ANALYTICS_COOKIE)) return;
    var state = readConsentFromCookies() || {analytics: false, marketing: false};
    lastSharedValue = readCookie(SHARED_ANALYTICS_COOKIE);
    if (typeof global.updateSiteConsent === 'function') global.updateSiteConsent(state);
    if (typeof global.CustomEvent === 'function') {
      // A passive analytics sync is distinct from a new marketing choice.
      global.dispatchEvent(new global.CustomEvent('opshub:analytics-consent-synced', {detail: state}));
    }
  }
  global.addEventListener('focus', syncSharedAnalytics);
  global.addEventListener('pageshow', syncSharedAnalytics);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) syncSharedAnalytics();
  });

  global.OpsHubSiteConsent = {
    COOKIE_CONSENT: COOKIE_CONSENT,
    COOKIE_ANALYTICS: COOKIE_ANALYTICS,
    COOKIE_MARKETING: COOKIE_MARKETING,
    COOKIE_VERSION: COOKIE_VERSION,
    CONSENT_VERSION: CONSENT_VERSION,
    getCookie: getCookie,
    setCookie: setCookie,
    applyConsent: applyConsent,
    readConsentFromCookies: readConsentFromCookies,
    syncConsentFromCookies: syncConsentFromCookies
  };
})(window);
