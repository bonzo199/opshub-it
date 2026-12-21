/**
 * Effetti sonori discreti — disattivati di default.
 * Attivati con body.m1640-sound-on
 */

let ctx = null;

function getCtx() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return null;
    }
  }
  return ctx;
}

function isEnabled() {
  return document.body.classList.contains('m1640-sound-on');
}

/**
 * @param {number} freq
 * @param {number} duration
 * @param {number} [vol]
 */
export function playTone(freq, duration, vol = 0.04) {
  if (!isEnabled()) return;
  const ac = getCtx();
  if (!ac) return;
  if (ac.state === 'suspended') ac.resume();

  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = 'sine';
  osc.frequency.value = freq;
  gain.gain.value = vol;
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + duration);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + duration);
}

export function playClick() {
  playTone(520, 0.06, 0.03);
}

export function playNotify() {
  playTone(440, 0.08, 0.035);
  setTimeout(() => playTone(330, 0.1, 0.025), 80);
}

export function playUrgent() {
  playTone(220, 0.12, 0.04);
}
