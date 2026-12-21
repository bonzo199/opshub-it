/**
 * Missione 16:40 — adapter analytics provider-agnostic.
 *
 * Collegamento GTM: in GTM ascoltare eventi `m1640_*` su dataLayer.
 * Collegamento API first-party: impostare window.M1640_ANALYTICS_ENDPOINT.
 */

const EVENTS = [
  'game_started',
  'event_viewed',
  'decision_selected',
  'game_completed',
  'profile_generated',
  'opshub_replay_started',
  'opshub_replay_completed',
  'cta_clicked',
  'lead_form_started',
  'lead_form_submitted',
];

/**
 * @param {string} name
 * @param {Record<string, unknown>} [payload]
 */
export function trackEvent(name, payload = {}) {
  if (!EVENTS.includes(name)) return;

  const detail = { event: `m1640_${name}`, ...payload, ts: Date.now() };

  if (typeof window !== 'undefined') {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(detail);
  }

  const endpoint = typeof window !== 'undefined' ? window.M1640_ANALYTICS_ENDPOINT : null;
  if (endpoint) {
    fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(detail),
      keepalive: true,
    }).catch(() => {});
  }

  if (typeof window !== 'undefined' && window.M1640_ANALYTICS_DEBUG) {
    console.info('[M1640 analytics]', name, payload);
  }
}
