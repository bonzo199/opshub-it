/**
 * Missione 16:40 — stato partita e persistenza locale.
 */

import { GAME_CONFIG } from './scoring.js';

const STORAGE_KEY = 'm1640_session_v1';

/**
 * @typedef {Object} GameState
 * @property {number} minutesConsumed
 * @property {number} reliability
 * @property {number} peopleInterrupted
 * @property {Set<string>} toolsUsed
 * @property {number} costEstimate
 * @property {number} anomaliesOpen
 * @property {number} adminRisk
 * @property {number} controlLevel
 * @property {number} eventIndex
 * @property {boolean} surpriseTriggered
 * @property {string|null} surpriseId
 * @property {'intro'|'playing'|'surprise'|'report'|'opshub'|'cta'} phase
 * @property {string[]} decisionLog
 * @property {number} score
 * @property {string|null} profileId
 */

export function createInitialState() {
  /** @type {GameState} */
  const state = {
    minutesConsumed: GAME_CONFIG.startMinutes,
    reliability: 12,
    peopleInterrupted: 0,
    toolsUsed: new Set(),
    costEstimate: GAME_CONFIG.baseCost,
    anomaliesOpen: GAME_CONFIG.totalAnomalies,
    adminRisk: 18,
    controlLevel: 15,
    eventIndex: 0,
    surpriseTriggered: false,
    surpriseId: null,
    phase: 'intro',
    decisionLog: [],
    score: 0,
    profileId: null,
  };
  return state;
}

/**
 * @param {GameState} state
 * @param {import('./scoring.js').ChoiceEffects} effects
 * @param {boolean} [closesAnomaly]
 */
export function applyEffects(state, effects, closesAnomaly = false) {
  state.minutesConsumed += effects.minutes || 0;
  state.reliability = clamp(state.reliability + (effects.reliability || 0), 0, 100);
  state.peopleInterrupted += effects.people || 0;
  state.adminRisk = clamp(state.adminRisk + (effects.adminRisk || 0), 0, 100);
  (effects.tools || []).forEach((t) => state.toolsUsed.add(t));
  if (closesAnomaly && state.anomaliesOpen > 0) {
    state.anomaliesOpen -= 1;
  }
}

/**
 * @param {GameState} state
 */
export function serializeState(state) {
  return {
    minutesConsumed: state.minutesConsumed,
    reliability: state.reliability,
    peopleInterrupted: state.peopleInterrupted,
    toolsUsed: [...state.toolsUsed],
    costEstimate: state.costEstimate,
    anomaliesOpen: state.anomaliesOpen,
    adminRisk: state.adminRisk,
    controlLevel: state.controlLevel,
    eventIndex: state.eventIndex,
    surpriseTriggered: state.surpriseTriggered,
    surpriseId: state.surpriseId,
    phase: state.phase === 'intro' ? 'playing' : state.phase,
    decisionLog: state.decisionLog,
  };
}

/**
 * @returns {boolean}
 */
export function shouldResumeSession(saved) {
  if (!saved || !saved.phase) return false;
  if (saved.phase === 'report' || saved.phase === 'cta' || saved.phase === 'intro') return false;
  if (typeof saved.eventIndex === 'number' && saved.eventIndex >= 5) return false;
  const decisions = Array.isArray(saved.decisionLog) ? saved.decisionLog.length : 0;
  const minutes = typeof saved.minutesConsumed === 'number' ? saved.minutesConsumed : 0;
  const idx = typeof saved.eventIndex === 'number' ? saved.eventIndex : 0;
  return decisions > 0 || idx > 0 || minutes > 0;
}

/**
 * @returns {Partial<GameState>|null}
 */
export function loadSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object') return null;
    return data;
  } catch {
    return null;
  }
}

/**
 * @param {GameState} state
 */
export function saveSession(state) {
  if (state.phase === 'intro' || state.phase === 'cta') {
    localStorage.removeItem(STORAGE_KEY);
    return;
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(serializeState(state)));
  } catch {
    /* quota exceeded — ignore */
  }
}

export function clearSession() {
  localStorage.removeItem(STORAGE_KEY);
}

/**
 * @param {Partial<GameState>} saved
 * @returns {GameState}
 */
export function hydrateState(saved) {
  const state = createInitialState();
  if (!saved) return state;
  Object.assign(state, saved);
  state.toolsUsed = new Set(saved.toolsUsed || []);
  state.phase = saved.phase || 'playing';
  return state;
}

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}
