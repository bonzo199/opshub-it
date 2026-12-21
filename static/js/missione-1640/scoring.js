/**
 * Missione 16:40 — calcolo punteggio e profili.
 */

import { PROFILES } from './scenarios.js';

/** @typedef {{ minutes: number, reliability: number, people: number, adminRisk: number, tools?: string[] }} ChoiceEffects */

export const GAME_CONFIG = {
  startMinutes: 0,
  deadlineMinutes: 20,
  startClock: { h: 16, m: 40 },
  totalAnomalies: 5,
  baseCost: 3800,
};

/**
 * @param {import('./state.js').GameState} state
 * @returns {number} 0–100
 */
export function computeScore(state) {
  const rel = clamp(state.reliability, 0, 100);
  const timeBonus = (Math.max(0, GAME_CONFIG.deadlineMinutes - state.minutesConsumed) / GAME_CONFIG.deadlineMinutes) * 28;
  const anomalyBonus = (Math.max(0, GAME_CONFIG.totalAnomalies - state.anomaliesOpen) / GAME_CONFIG.totalAnomalies) * 22;
  const adminBonus = (Math.max(0, 100 - state.adminRisk) / 100) * 15;
  const peoplePenalty = Math.min(25, state.peopleInterrupted * 2.8);
  const controlBonus = (state.controlLevel / 100) * 15;

  const raw = rel * 0.35 + timeBonus + anomalyBonus + adminBonus + controlBonus - peoplePenalty;
  return Math.round(clamp(raw, 0, 100));
}

/**
 * @param {import('./state.js').GameState} state
 * @returns {keyof typeof PROFILES}
 */
export function computeProfile(state) {
  const score = computeScore(state);
  const toolCount = state.toolsUsed.size;

  if (score >= 82 && state.reliability >= 78 && state.peopleInterrupted <= 3 && state.anomaliesOpen <= 1) {
    return 'centrale';
  }
  if (state.peopleInterrupted >= 5 || (state.peopleInterrupted >= 3 && state.minutesConsumed <= 10)) {
    return 'pompiere';
  }
  if (toolCount >= 5 && state.reliability < 72) {
    return 'archeologo';
  }
  if (state.adminRisk >= 45 || (state.minutesConsumed <= 14 && state.reliability < 55)) {
    return 'funambolo';
  }
  if (state.peopleInterrupted >= 4) return 'pompiere';
  if (toolCount >= 4) return 'archeologo';
  if (state.adminRisk >= 35) return 'funambolo';
  return score >= 70 ? 'funambolo' : 'archeologo';
}

/**
 * @param {import('./state.js').GameState} state
 */
export function updateDerivedMetrics(state) {
  state.controlLevel = clamp(
    state.reliability * 0.45 +
      (Math.max(0, GAME_CONFIG.totalAnomalies - state.anomaliesOpen) / GAME_CONFIG.totalAnomalies) * 30 +
      (Math.max(0, 100 - state.adminRisk) / 100) * 25 -
      state.peopleInterrupted * 1.5,
    0,
    100
  );

  const costFactor = 1 + state.anomaliesOpen * 0.04 + state.adminRisk * 0.002 + (100 - state.reliability) * 0.003;
  state.costEstimate = Math.round(GAME_CONFIG.baseCost * costFactor);
}

/**
 * @param {{ h: number, m: number }} start
 * @param {number} addMinutes
 */
export function formatClock(start, addMinutes) {
  const total = start.h * 60 + start.m + addMinutes;
  const h = Math.floor(total / 60) % 24;
  const m = total % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/**
 * @param {number} minutesConsumed
 */
export function timePressureLevel(minutesConsumed) {
  const remaining = GAME_CONFIG.deadlineMinutes - minutesConsumed;
  if (remaining <= 3) return 'critical';
  if (remaining <= 7) return 'high';
  if (remaining <= 12) return 'medium';
  return 'low';
}

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}
