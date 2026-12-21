/**
 * Missione 16:40 — componenti visuali e aggiornamento DOM.
 */

import { TOOLS, PROFILES, MAIN_EVENTS } from './scenarios.js';
import {
  formatClock,
  timePressureLevel,
  GAME_CONFIG,
  computeScore,
} from './scoring.js';

const REDUCED_MOTION = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const TOOL_ICONS = {
  phone: 'fa-phone',
  chat: 'fa-comments',
  docs: 'fa-folder-open',
  excel: 'fa-file-excel',
  photos: 'fa-camera',
  gestionale: 'fa-table-cells',
  admin: 'fa-building-columns',
  email: 'fa-envelope',
  staff: 'fa-users',
};

const EVENT_ILLUSTRATIONS = {
  rapporto_mancante: `<svg viewBox="0 0 220 160" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="m1640-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#eaf3ff"/>
        <stop offset="100%" stop-color="#f4f8fd"/>
      </linearGradient>
    </defs>
    <rect width="220" height="160" fill="url(#m1640-sky)" rx="12"/>
    <rect x="0" y="118" width="220" height="42" fill="#dce7f5"/>
    <path d="M0 118 Q55 108 110 118 T220 118" fill="none" stroke="#c5d4e8" stroke-width="1.5"/>
    <rect x="28" y="72" width="14" height="38" fill="#c8d8ea" rx="1"/>
    <rect x="46" y="58" width="16" height="52" fill="#b8cce4" rx="1"/>
    <rect x="66" y="65" width="12" height="45" fill="#c8d8ea" rx="1"/>
    <rect x="148" y="55" width="18" height="55" fill="#b8cce4" rx="1"/>
    <rect x="170" y="68" width="14" height="42" fill="#c8d8ea" rx="1"/>
    <rect x="188" y="60" width="16" height="50" fill="#b8cce4" rx="1"/>
    <g transform="translate(72,78)">
      <rect x="0" y="18" width="72" height="28" rx="5" fill="#fff" stroke="#0062E6" stroke-width="1.5"/>
      <path d="M72 28 L88 22 L88 44 L72 46 Z" fill="#fff4e8" stroke="#f59a3c" stroke-width="1.5"/>
      <rect x="8" y="24" width="18" height="14" rx="2" fill="#eaf3ff" stroke="#0062E6" stroke-width="1"/>
      <circle cx="18" cy="50" r="7" fill="#162a4d"/>
      <circle cx="58" cy="50" r="7" fill="#162a4d"/>
      <rect x="4" y="14" width="8" height="6" rx="1" fill="#f59a3c"/>
    </g>
    <g transform="translate(138,52)">
      <rect x="0" y="0" width="52" height="62" rx="4" fill="#fff" stroke="#0062E6" stroke-width="1.5"/>
      <rect x="6" y="8" width="40" height="6" rx="2" fill="#0062E6" opacity="0.15"/>
      <path d="M10 22h32M10 32h24M10 42h28" stroke="#dce7f5" stroke-width="2" stroke-linecap="round"/>
      <circle cx="26" cy="54" r="10" fill="#0062E6" opacity="0.12"/>
      <text x="26" y="58" text-anchor="middle" font-size="14" font-weight="800" fill="#0062E6">?</text>
    </g>
  </svg>`,
  materiale_non_riconciliato: `<svg viewBox="0 0 120 100" aria-hidden="true"><rect x="15" y="25" width="35" height="35" rx="4" fill="#eaf3ff" stroke="#2678f3"/><rect x="55" y="25" width="35" height="35" rx="4" fill="#fff4e8" stroke="#f59a3c"/><path d="M32 42h20M72 42h20" stroke="#6f809f" stroke-width="2"/><text x="60" y="85" text-anchor="middle" fill="#e9564a" font-size="11" font-weight="600">-18%</text></svg>`,
  foto_senza_riferimento: `<svg viewBox="0 0 120 100" aria-hidden="true"><rect x="20" y="20" width="80" height="55" rx="6" fill="#eaf3ff" stroke="#2678f3"/><circle cx="45" cy="42" r="10" fill="#30bff3" opacity="0.5"/><path d="M25 68l20-18 15 12 25-22 15 28H25z" fill="#2678f3" opacity="0.25"/><text x="60" y="92" text-anchor="middle" fill="#6f809f" font-size="10">23 foto</text></svg>`,
  mezzo_non_registrato: `<svg viewBox="0 0 120 100" aria-hidden="true"><rect x="15" y="45" width="70" height="30" rx="6" fill="#eaf3ff" stroke="#2678f3"/><circle cx="30" cy="78" r="8" fill="#162a4d"/><circle cx="70" cy="78" r="8" fill="#162a4d"/><rect x="85" y="30" width="22" height="28" rx="3" fill="#fff4e8" stroke="#f59a3c"/><path d="M90 42h12" stroke="#f59a3c" stroke-width="2"/></svg>`,
  contabilizzazione_incompleta: `<svg viewBox="0 0 120 100" aria-hidden="true"><rect x="20" y="20" width="80" height="60" rx="6" fill="#eaf3ff" stroke="#2678f3"/><path d="M35 40h50M35 52h35M35 64h45" stroke="#6f809f" stroke-width="2" stroke-linecap="round"/><text x="60" y="92" text-anchor="middle" fill="#2678f3" font-size="12" font-weight="700">€ ?</text></svg>`,
  default: `<svg viewBox="0 0 120 100" aria-hidden="true"><circle cx="60" cy="50" r="35" fill="#eaf3ff" stroke="#2678f3" stroke-width="1.5"/><path d="M60 35v30M45 50h30" stroke="#2678f3" stroke-width="2" stroke-linecap="round"/></svg>`,
};

/** @type {Record<string, HTMLElement>} */
const els = {};

/** @type {{ reliability: number, cost: number, anomalies: number } | null} */
let prevMetrics = null;

export function cacheElements(root) {
  els.root = root;
  els.intro = root.querySelector('#m1640-intro');
  els.game = root.querySelector('#m1640-game');
  els.report = root.querySelector('#m1640-report');
  els.opshub = root.querySelector('#m1640-opshub');
  els.cta = root.querySelector('#m1640-cta');
  els.clock = root.querySelector('[data-m1640-clock]');
  els.progress = root.querySelector('[data-m1640-progress]');
  els.reliability = root.querySelector('[data-m1640-reliability]');
  els.people = root.querySelector('[data-m1640-people]');
  els.cost = root.querySelector('[data-m1640-cost]');
  els.control = root.querySelector('[data-m1640-control]');
  els.anomalies = root.querySelector('[data-m1640-anomalies]');
  els.adminRisk = root.querySelector('[data-m1640-admin-risk]');
  els.eventArea = root.querySelector('[data-m1640-event-area]');
  els.notifications = root.querySelector('[data-m1640-notifications]');
  els.toolsBar = root.querySelector('[data-m1640-tools]');
  els.feedback = root.querySelector('[data-m1640-feedback]');
  els.surpriseModal = root.querySelector('#m1640-surprise');
  els.soundToggle = root.querySelector('[data-m1640-sound]');
  els.remaining = root.querySelector('[data-m1640-remaining]');
  els.stepTrack = root.querySelector('[data-m1640-step-track]');
  els.situationLabel = root.querySelector('[data-m1640-situation-label]');
  els.progressPct = root.querySelector('[data-m1640-progress-pct]');
  els.clockRing = root.querySelector('[data-m1640-clock-ring]');
  els.reliabilityDelta = root.querySelector('[data-m1640-reliability-delta]');
  els.costDelta = root.querySelector('[data-m1640-cost-delta]');
  els.anomaliesDelta = root.querySelector('[data-m1640-anomalies-delta]');
}

export function renderToolsBar(state) {
  if (!els.toolsBar) return;
  els.toolsBar.innerHTML = TOOLS.map((t) => {
    const active = state.toolsUsed.has(t.id);
    return `
      <div class="m1640-tool ${active ? 'm1640-tool--active' : ''}" data-tool="${t.id}" title="${t.label}">
        <i class="fa-solid ${t.icon}" aria-hidden="true"></i>
        <span>${t.label}</span>
      </div>`;
  }).join('');
}

/**
 * @param {import('./state.js').GameState} state
 */
export function updateHUD(state) {
  const clock = formatClock(GAME_CONFIG.startClock, state.minutesConsumed);
  const remaining = GAME_CONFIG.deadlineMinutes - state.minutesConsumed;
  const pressure = timePressureLevel(state.minutesConsumed);
  const step = Math.min(state.eventIndex + 1, 5);
  const progressPct = Math.min(100, (step / 5) * 100);

  if (els.clock) {
    els.clock.textContent = clock;
    els.clock.dataset.pressure = pressure;
    els.clock.setAttribute('aria-label', `Orario operativo ${clock}`);
  }
  if (els.progress) {
    els.progress.style.width = `${progressPct}%`;
    els.progress.parentElement?.setAttribute('aria-valuenow', String(Math.round(progressPct)));
  }
  if (els.progressPct) {
    els.progressPct.textContent = `${Math.round(progressPct)}%`;
  }
  if (els.situationLabel) {
    els.situationLabel.textContent = `Situazione ${step} di 5`;
  }
  if (els.remaining) {
    const mins = Math.max(0, remaining);
    els.remaining.textContent = mins === 1 ? '1 MINUTO' : `${mins} MINUTI`;
  }
  if (els.clockRing) {
    const remainingFrac = Math.max(0, remaining) / GAME_CONFIG.deadlineMinutes;
    els.clockRing.style.setProperty('--clock-remaining', String(remainingFrac));
  }
  if (els.stepTrack) {
    els.stepTrack.querySelectorAll('.m1640-steps__item').forEach((dot, i) => {
      dot.classList.remove('m1640-steps__item--done', 'm1640-steps__item--current');
      if (i < state.eventIndex) dot.classList.add('m1640-steps__item--done');
      else if (i === state.eventIndex) dot.classList.add('m1640-steps__item--current');
    });
  }

  const rel = Math.round(state.reliability);
  const cost = Math.round(state.costEstimate);
  const anom = state.anomaliesOpen;

  setMetric(els.reliability, `${rel}%`, 'Affidabilità dati');
  setMetric(els.people, String(state.peopleInterrupted), 'Persone interrotte');
  setMetric(els.cost, formatEuro(cost), 'Costo stimato');
  setMetric(els.control, `${Math.round(state.controlLevel)}%`, 'Controllo commessa');
  setMetric(els.anomalies, String(anom), 'Anomalie aperte');

  const risk = riskLabel(state.adminRisk);
  setMetric(els.adminRisk, risk, 'Rischio amministrativo');
  if (els.adminRisk) {
    els.adminRisk.classList.toggle('m1640-metric__value--ok', risk === 'Basso');
  }

  if (prevMetrics) {
    const relDelta = rel - prevMetrics.reliability;
    updateDelta(els.reliabilityDelta, relDelta, '%', relDelta >= 0 ? 'up' : 'down');
    const costPct = prevMetrics.cost > 0
      ? Math.round(((cost - prevMetrics.cost) / prevMetrics.cost) * 100)
      : 0;
    updateDelta(els.costDelta, costPct, '%', costPct > 0 ? 'down' : 'up', true);
    updateDelta(els.anomaliesDelta, anom - prevMetrics.anomalies, '', 'warn', false, true);
  }
  prevMetrics = { reliability: rel, cost, anomalies: anom };

  els.game?.classList.toggle('m1640-game--overtime', remaining < 0);
  renderToolsBar(state);
}

/**
 * @param {import('./scenarios.js').GameEvent} event
 * @param {number} index
 */
export function renderEvent(event, index) {
  if (!els.eventArea) return;

  const illus = EVENT_ILLUSTRATIONS[event.id] || EVENT_ILLUSTRATIONS.default;
  const priority = index < 2 ? 'PRIORITÀ ALTA' : index < 4 ? 'PRIORITÀ MEDIA' : 'PRIORITÀ CRITICA';

  els.eventArea.innerHTML = `
    <article class="m1640-event" aria-labelledby="m1640-event-title">
      <div class="m1640-event__header">
        <span class="m1640-event__badge">SITUAZIONE ${index + 1} / 5</span>
        <span class="m1640-event__tag">Commessa #2847 · Zona Nord</span>
        <span class="m1640-event__priority">${priority}</span>
      </div>
      <div class="m1640-event__hero">
        <div class="m1640-event__content">
          <h2 class="m1640-event__title" id="m1640-event-title">${event.title}</h2>
          <p class="m1640-event__narrative">${event.narrative}</p>
        </div>
        <div class="m1640-event__illus">${illus}</div>
      </div>
      <div class="m1640-choices" role="group" aria-label="Azioni disponibili">
        ${event.choices
          .map((c, i) => {
            const toolKey = c.tool || (c.effects && c.effects.tools && c.effects.tools[0]) || '';
            const icon = TOOL_ICONS[toolKey] || 'fa-database';
            return `
        <button type="button" class="m1640-choice" data-choice="${c.id}" style="--delay:${i * 60}ms">
          <span class="m1640-choice__icon"><i class="fa-solid ${icon}" aria-hidden="true"></i></span>
          <span class="m1640-choice__text">
            <span class="m1640-choice__label">${c.label}</span>
            <span class="m1640-choice__desc">${c.description}</span>
          </span>
          <span class="m1640-choice__arrow" aria-hidden="true"><i class="fa-solid fa-chevron-right"></i></span>
        </button>`;
          })
          .join('')}
      </div>
    </article>
  `;
}

/**
 * @param {string} text
 * @param {'info'|'warn'|'urgent'} [tone]
 */
export function showFeedback(text, tone = 'info') {
  if (!els.feedback) return;
  const iconMap = { info: 'fa-circle-check', warn: 'fa-triangle-exclamation', urgent: 'fa-clock' };
  els.feedback.dataset.tone = tone;
  els.feedback.innerHTML = `
    <span class="m1640-feedback__icon"><i class="fa-solid ${iconMap[tone] || iconMap.info}" aria-hidden="true"></i></span>
    <span class="m1640-feedback__text">${text}</span>
  `;
  els.feedback.classList.add('m1640-feedback--visible');
  clearTimeout(showFeedback._t);
  showFeedback._t = setTimeout(() => {
    els.feedback?.classList.remove('m1640-feedback--visible');
  }, 3200);
}

/**
 * @param {{ title: string, narrative: string, notification: string }} surprise
 * @param {() => void} onDismiss
 */
export function showSurpriseModal(surprise, onDismiss) {
  if (!els.surpriseModal) return;
  pushNotification(surprise.notification, 'urgent');
  els.surpriseModal.innerHTML = `
    <div class="m1640-surprise__backdrop" data-dismiss></div>
    <div class="m1640-surprise__panel" role="alertdialog" aria-labelledby="m1640-surprise-title" aria-modal="true">
      <span class="m1640-surprise__pulse" aria-hidden="true"></span>
      <div class="m1640-surprise__icon"><i class="fa-solid fa-bolt" aria-hidden="true"></i></div>
      <p class="m1640-surprise__eyebrow">Evento imprevisto</p>
      <h3 id="m1640-surprise-title">${surprise.title}</h3>
      <p>${surprise.narrative}</p>
      <button type="button" class="m1640-btn m1640-btn--primary" data-dismiss>Gestisci e continua</button>
    </div>
  `;
  els.surpriseModal.hidden = false;
  els.surpriseModal.querySelector('[data-dismiss]')?.focus();

  els.surpriseModal.querySelectorAll('[data-dismiss]').forEach((el) => {
    el.addEventListener('click', () => {
      els.surpriseModal.hidden = true;
      onDismiss();
    });
  });
}

/**
 * @param {string} text
 * @param {'info'|'warn'|'urgent'} [tone]
 * @param {string} [timeLabel]
 */
export function pushNotification(text, tone = 'info', timeLabel) {
  if (!els.notifications) return;
  const item = document.createElement('div');
  item.className = `m1640-notif m1640-notif--${tone}`;
  item.setAttribute('role', 'status');
  const time = timeLabel || new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
  item.innerHTML = `<span class="m1640-notif__dot"></span><span>${text}</span><span class="m1640-notif__time">${time}</span>`;
  els.notifications.prepend(item);
  if (!REDUCED_MOTION) {
    requestAnimationFrame(() => item.classList.add('m1640-notif--in'));
  }
  while (els.notifications.children.length > 4) {
    els.notifications.lastElementChild?.remove();
  }
  setTimeout(() => item.remove(), 8000);
}

/**
 * @param {import('./state.js').GameState} state
 * @param {(action: string) => void} onAction
 */
export function renderReport(state, onAction) {
  if (!els.report) return;
  const profile = PROFILES[state.profileId || 'archeologo'];
  const closeTime = formatClock(GAME_CONFIG.startClock, state.minutesConsumed);
  const score = state.score || computeScore(state);

  const timelineItems = buildTimeline(state.decisionLog);

  els.report.innerHTML = `
    <div class="m1640-report">
      <header class="m1640-report__hero">
        <p class="m1640-report__eyebrow">Missione completata</p>
        <h2 class="m1640-report__headline">
          Il lavoro era terminato alle 16:40.<br>
          La sua ricostruzione è terminata alle <span class="m1640-report__time">${closeTime}</span>.
        </h2>
      </header>

      <div class="m1640-report__score-block">
        <div class="m1640-report__score-ring" aria-label="Punteggio ${score} su 100">
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle cx="60" cy="60" r="52" class="m1640-ring__bg"/>
            <circle cx="60" cy="60" r="52" class="m1640-ring__fg" style="--score:${score}"/>
          </svg>
          <span class="m1640-report__score-val">${score}</span>
        </div>
        <div class="m1640-report__profile">
          <span class="m1640-report__profile-title">${profile.title}</span>
          <p class="m1640-report__profile-quote">"${profile.quote}"</p>
        </div>
      </div>

      <dl class="m1640-report__stats">
        <div><dt>Tempo impiegato</dt><dd>${state.minutesConsumed} min</dd></div>
        <div><dt>Persone interrotte</dt><dd>${state.peopleInterrupted}</dd></div>
        <div><dt>Strumenti consultati</dt><dd>${state.toolsUsed.size}</dd></div>
        <div><dt>Dati verificati</dt><dd>${Math.round(state.reliability)}%</dd></div>
        <div><dt>Anomalie rimaste</dt><dd>${state.anomaliesOpen}</dd></div>
        <div><dt>Rischio amministrativo</dt><dd>${riskLabel(state.adminRisk)}</dd></div>
      </dl>

      ${timelineItems ? `
      <div class="m1640-report__timeline">
        <p class="m1640-report__timeline-title">Le tue decisioni</p>
        <ul class="m1640-report__timeline-list">${timelineItems}</ul>
      </div>` : ''}

      <p class="m1640-report__bridge">E se le informazioni fossero già parte del processo?</p>

      <div class="m1640-report__actions">
        <button type="button" class="m1640-btn m1640-btn--primary m1640-btn--glow" data-action="opshub">
          RIGIOCA CON OPSHUB
        </button>
        <button type="button" class="m1640-btn m1640-btn--ghost" data-action="replay">Rigioca senza OpsHub</button>
      </div>
    </div>
  `;

  els.report.querySelectorAll('[data-action]').forEach((btn) => {
    btn.addEventListener('click', () => onAction(btn.getAttribute('data-action') || ''));
  });
}

export function showScreen(name) {
  const map = { intro: els.intro, playing: els.game, report: els.report, opshub: els.opshub, cta: els.cta };
  Object.entries(map).forEach(([key, el]) => {
    if (!el) return;
    const active = key === name;
    el.classList.toggle('m1640-screen--active', active);
    if (active) {
      el.removeAttribute('hidden');
    } else {
      el.setAttribute('hidden', '');
    }
    if (key === 'intro') {
      el.classList.remove('m1640-intro--exit');
    }
  });
  document.body.classList.toggle('m1640-started', name !== 'intro');
  const topbar = document.querySelector('.m1640-topbar');
  if (topbar) topbar.hidden = name === 'intro';
}

export function runIntro(onComplete) {
  if (!els.intro) {
    onComplete();
    return;
  }

  const steps = els.intro.querySelectorAll('[data-intro-step]');

  if (REDUCED_MOTION) {
    steps.forEach((s) => s.classList.add('m1640-intro-step--visible'));
  } else {
    let i = 0;
    const advance = () => {
      steps.forEach((s, idx) => s.classList.toggle('m1640-intro-step--visible', idx <= i));
      if (i >= steps.length - 1) return;
      i += 1;
      setTimeout(advance, i === 1 ? 1200 : i === 3 ? 1800 : 1400);
    };
    advance();
  }

  els.intro.querySelector('[data-intro-start]')?.addEventListener('click', () => {
    els.intro.classList.add('m1640-intro--exit');
    setTimeout(onComplete, REDUCED_MOTION ? 0 : 700);
  }, { once: true });
}

export function renderCtaForm() {
  if (!els.cta) return;
  els.cta.innerHTML = `
    <div class="m1640-cta">
      <header class="m1640-cta__header">
        <h2>PORTACI UNA GIORNATA COMPLICATA</h2>
        <p>In 20 minuti ricostruiamo insieme un tuo processo reale e individuiamo dove si disperdono tempo, informazioni e controllo.</p>
      </header>
      <form class="m1640-form" id="m1640-lead-form" novalidate>
        <label><span>Nome</span><input name="name" required autocomplete="name" /></label>
        <label><span>Azienda</span><input name="company" required autocomplete="organization" /></label>
        <label><span>Email aziendale</span><input name="email" type="email" required autocomplete="email" /></label>
        <label><span>Telefono *</span><input name="phone" type="tel" required maxlength="32" autocomplete="tel" pattern="(?:[ \\(\\).\\-]*\\+)?(?:[ \\(\\).\\-]*[0-9]){6,15}[ \\(\\).\\-]*" title="Inserisci da 6 a 15 cifre, con eventuale prefisso internazionale." data-clarity-mask="true" placeholder="+39 ..." /></label>
        <label class="m1640-form__full"><span>Ruolo</span><input name="role" autocomplete="organization-title" /></label>
        <label class="m1640-form__full"><span>Giornata o processo (facoltativo)</span><textarea name="description" rows="3"></textarea></label>
        <button type="submit" class="m1640-btn m1640-btn--cta">INVIA RICHIESTA</button>
        <p class="m1640-form__status" role="status" aria-live="polite"></p>
      </form>
      <a href="/" class="m1640-cta__home">← Torna a OpsHub</a>
    </div>
  `;
}

function setMetric(el, value, label) {
  if (!el) return;
  el.textContent = value;
  el.setAttribute('aria-label', `${label}: ${value}`);
}

function updateDelta(el, delta, suffix, toneClass, isPercent = false, isCount = false) {
  if (!el) return;
  if (delta === 0) {
    el.hidden = true;
    el.textContent = '';
    return;
  }
  el.hidden = false;
  const sign = delta > 0 ? '↑' : '↓';
  const abs = Math.abs(delta);
  if (isCount) {
    el.textContent = delta > 0 ? `+ ${abs}` : `- ${abs}`;
  } else if (isPercent) {
    el.textContent = `${sign} ${abs}${suffix}`;
  } else {
    el.textContent = `${sign} ${abs}${suffix}`;
  }
  el.className = `m1640-metric__delta m1640-metric__delta--${toneClass}`;
}

function formatEuro(n) {
  return new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n);
}

function riskLabel(n) {
  if (n >= 50) return 'Alto';
  if (n >= 30) return 'Medio';
  return 'Basso';
}

/**
 * @param {string[]} decisionLog
 */
function buildTimeline(decisionLog) {
  if (!decisionLog?.length) return '';
  return decisionLog
    .map((entry) => {
      const [eventId, choiceId] = entry.split(':');
      const event = MAIN_EVENTS.find((e) => e.id === eventId);
      const choice = event?.choices.find((c) => c.id === choiceId);
      if (!choice) return '';
      return `<li>${choice.label}</li>`;
    })
    .filter(Boolean)
    .join('');
}

export function resetHudBaseline() {
  prevMetrics = null;
}

export { els };
