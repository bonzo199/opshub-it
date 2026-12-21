/**
 * Missione 16:40 — modalità OpsHub replay (30–45 sec).
 */

import { OPSHUB_RESOLVED } from './scenarios.js';
import { trackEvent } from './analytics.js';

/**
 * @param {HTMLElement} container
 * @param {() => void} onComplete
 */
export function runOpsHubReplay(container, onComplete) {
  trackEvent('opshub_replay_started');

  container.innerHTML = `
    <div class="m1640-opshub">
      <header class="m1640-opshub__header">
        <div class="m1640-opshub__compare">
          <div class="m1640-opshub__compare-col m1640-opshub__compare-col--before">
            <span>Dopo il lavoro</span>
            <p>Ricostruzione manuale · strumenti separati</p>
          </div>
          <div class="m1640-opshub__compare-arrow" aria-hidden="true"><i class="fa-solid fa-arrow-right"></i></div>
          <div class="m1640-opshub__compare-col m1640-opshub__compare-col--after">
            <span>Durante il processo</span>
            <p>Informazioni collegate · flusso guidato</p>
          </div>
        </div>
        <div class="m1640-opshub__badge">Processo connesso</div>
        <h2 class="m1640-opshub__title">Stessi problemi. Informazioni già collegate.</h2>
        <p class="m1640-opshub__sub">OpsHub guida il flusso operativo e integra gli strumenti che usi già.</p>
      </header>
      <div class="m1640-opshub__grid" role="list"></div>
      <div class="m1640-opshub__progress" aria-hidden="true"><span></span></div>
      <p class="m1640-opshub__conclusion m1640-opshub__conclusion--hidden" aria-live="polite">
        Non hai lavorato più velocemente.<br>
        <strong>Hai eliminato la necessità di ricostruire.</strong>
      </p>
      <button type="button" class="m1640-btn m1640-btn--cta m1640-opshub__cta m1640-opshub__cta--hidden">
        PORTACI UNA GIORNATA COMPLICATA
      </button>
    </div>
  `;

  const grid = container.querySelector('.m1640-opshub__grid');
  const progressBar = container.querySelector('.m1640-opshub__progress span');
  const conclusion = container.querySelector('.m1640-opshub__conclusion');
  const cta = container.querySelector('.m1640-opshub__cta');

  OPSHUB_RESOLVED.forEach((item, i) => {
    const card = document.createElement('article');
    card.className = 'm1640-opshub-card m1640-opshub-card--pending';
    card.setAttribute('role', 'listitem');
    card.innerHTML = `
      <div class="m1640-opshub-card__icon"><i class="fa-solid ${item.icon}" aria-hidden="true"></i></div>
      <div class="m1640-opshub-card__body">
        <span class="m1640-opshub-card__label">${item.label}</span>
        <span class="m1640-opshub-card__value">${item.value}</span>
      </div>
      <span class="m1640-opshub-card__status" aria-label="In attesa"></span>
    `;
    grid.appendChild(card);

    setTimeout(() => {
      card.classList.remove('m1640-opshub-card--pending');
      card.classList.add(`m1640-opshub-card--${item.status}`);
      const statusEl = card.querySelector('.m1640-opshub-card__status');
      if (statusEl) {
        statusEl.setAttribute('aria-label', item.status === 'ok' ? 'Verificato' : 'Attenzione');
      }
      if (progressBar) {
        progressBar.style.width = `${((i + 1) / OPSHUB_RESOLVED.length) * 100}%`;
      }
    }, 400 + i * 420);
  });

  const totalMs = 400 + OPSHUB_RESOLVED.length * 420 + 800;

  setTimeout(() => {
    conclusion?.classList.remove('m1640-opshub__conclusion--hidden');
    cta?.classList.remove('m1640-opshub__cta--hidden');
    trackEvent('opshub_replay_completed');
  }, totalMs);

  cta?.addEventListener('click', () => {
    trackEvent('cta_clicked', { source: 'opshub_replay' });
    onComplete();
  });
}
