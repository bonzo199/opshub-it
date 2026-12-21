/**
 * Missione 16:40 — form lead (adapter contatti landing).
 *
 * Endpoint: POST /landing/contatti_submit
 * Demo mode: impostare window.M1640_FORM_DEMO = true per simulare invio.
 */

import { trackEvent } from './analytics.js';

const SUBMIT_URL = 'https://bot.ops-on.site/landing/contatti_submit';

/**
 * @param {{ name: string, company: string, email: string, phone: string, role: string, description: string }} data
 * @returns {Promise<{ ok: boolean, error?: string, demo?: boolean }>}
 */
export async function submitLeadForm(data) {
  const payload = {
    name: data.name.trim(),
    company: data.company.trim(),
    email: data.email.trim(),
    phone: typeof data.phone === 'string' ? data.phone.trim() : '',
    need: `Missione 16:40 — ${data.role.trim() || 'Lead campagna'}`,
    note: [
      'Origine: Missione 16:40',
      data.role ? `Ruolo: ${data.role.trim()}` : '',
      data.description ? `Processo/giornata: ${data.description.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n'),
  };

  if (!payload.name || !payload.company || !payload.email) {
    return { ok: false, error: 'Compila nome, azienda ed email aziendale.' };
  }
  if (!payload.email.includes('@') || !payload.email.includes('.')) {
    return { ok: false, error: 'Inserisci un indirizzo email valido.' };
  }

  if (!payload.phone || data.phone.length > 32 || !/^\+?[0-9]{6,15}$/.test(payload.phone.replace(/[ ().-]/g, ''))) {
    return { ok: false, error: 'Inserisci un telefono valido con un numero di cifre da 6 a 15.' };
  }

  if (typeof window !== 'undefined' && window.M1640_FORM_DEMO) {
    await delay(600);
    trackEvent('lead_form_submitted', { demo: true });
    return { ok: true, demo: true };
  }

  try {
    const res = await fetch(SUBMIT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || !json.ok) {
      return { ok: false, error: json.error || 'Invio non riuscito. Riprova o scrivi a info@opshub.it.' };
    }
    trackEvent('lead_form_submitted', { demo: false });
    return { ok: true };
  } catch {
    return { ok: false, error: 'Connessione non disponibile. Riprova tra poco.' };
  }
}

function delay(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

/**
 * @param {HTMLFormElement} form
 * @param {(result: { ok: boolean, error?: string, demo?: boolean }) => void} onDone
 */
export function bindLeadForm(form, onDone) {
  let started = false;

  form.addEventListener('focusin', () => {
    if (!started) {
      started = true;
      trackEvent('lead_form_started');
    }
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const btn = form.querySelector('[type="submit"]');
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Invio in corso…';
    }

    const result = await submitLeadForm({
      name: String(fd.get('name') || ''),
      company: String(fd.get('company') || ''),
      email: String(fd.get('email') || ''),
      phone: String(fd.get('phone') || ''),
      role: String(fd.get('role') || ''),
      description: String(fd.get('description') || ''),
    });

    if (btn) {
      btn.disabled = false;
      btn.textContent = 'INVIA RICHIESTA';
    }
    onDone(result);
  });
}
