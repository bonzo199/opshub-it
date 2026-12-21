/**
 * Missione 16:40 — motore decisioni e flusso di gioco.
 */

import { MAIN_EVENTS, SURPRISE_EVENTS } from './scenarios.js';
import { applyEffects, saveSession } from './state.js';
import { computeScore, computeProfile, updateDerivedMetrics, GAME_CONFIG } from './scoring.js';
import { trackEvent } from './analytics.js';

/**
 * @param {import('./state.js').GameState} state
 * @returns {import('./scenarios.js').GameEvent|null}
 */
export function getCurrentEvent(state) {
  if (state.eventIndex >= MAIN_EVENTS.length) return null;
  return MAIN_EVENTS[state.eventIndex];
}

/**
 * @param {import('./state.js').GameState} state
 */
export function shouldTriggerSurprise(state) {
  return !state.surpriseTriggered && state.eventIndex === 2;
}

/**
 * @param {import('./state.js').GameState} state
 */
export function pickSurpriseEvent(state) {
  const idx = Math.floor(Math.random() * SURPRISE_EVENTS.length);
  const surprise = SURPRISE_EVENTS[idx];
  state.surpriseId = surprise.id;
  state.surpriseTriggered = true;
  applyEffects(state, surprise.effects);
  updateDerivedMetrics(state);
  saveSession(state);
  return surprise;
}

/**
 * @param {import('./state.js').GameState} state
 * @param {string} choiceId
 * @returns {{ feedback: string, overtime: boolean }}
 */
export function selectChoice(state, choiceId) {
  const event = getCurrentEvent(state);
  if (!event) return { feedback: '', overtime: false };

  const choice = event.choices.find((c) => c.id === choiceId);
  if (!choice) return { feedback: '', overtime: false };

  applyEffects(state, choice.effects, event.closesAnomaly);
  state.decisionLog.push(`${event.id}:${choiceId}`);
  updateDerivedMetrics(state);

  trackEvent('decision_selected', {
    event_id: event.id,
    choice_id: choiceId,
    minutes: state.minutesConsumed,
    reliability: state.reliability,
  });

  state.eventIndex += 1;
  saveSession(state);

  const overtime = state.minutesConsumed > GAME_CONFIG.deadlineMinutes;
  const feedback = buildFeedback(choice, state);
  return { feedback, overtime };
}

/**
 * @param {import('./state.js').GameState} state
 */
export function finalizeGame(state) {
  state.score = computeScore(state);
  state.profileId = computeProfile(state);
  state.phase = 'report';
  saveSession(state);

  trackEvent('game_completed', {
    score: state.score,
    minutes: state.minutesConsumed,
    profile: state.profileId,
  });
  trackEvent('profile_generated', { profile: state.profileId, score: state.score });
}

/**
 * @param {import('./scenarios.js').Choice} choice
 * @param {import('./state.js').GameState} state
 */
function buildFeedback(choice, state) {
  const parts = [];
  if (choice.effects.minutes > 0) parts.push(`+${choice.effects.minutes} min`);
  if (choice.effects.reliability > 0) parts.push(`+${choice.effects.reliability}% dati verificati`);
  if (choice.effects.reliability < 0) parts.push(`${choice.effects.reliability}% affidabilità`);
  if (choice.effects.people > 0) parts.push(`${choice.effects.people} persona/e interrotta/e`);
  if (choice.effects.adminRisk > 10) parts.push('rischio amministrativo in aumento');
  if (state.minutesConsumed > GAME_CONFIG.deadlineMinutes) {
    parts.push('oltre le 17:00');
  }
  return parts.length ? parts.join(' · ') : 'Nessun tempo consumato';
}

export { MAIN_EVENTS, SURPRISE_EVENTS, GAME_CONFIG };
