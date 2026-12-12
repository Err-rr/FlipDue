/*
 * Gentle "time's up" feedback: a soft two-note chime and, if allowed,
 * a system notification so it is noticed even when the tab is hidden.
 */

let audio: AudioContext | null = null;

export function playChime() {
  try {
    audio ??= new AudioContext();
    const ctx = audio;
    const start = ctx.currentTime + 0.02;
    // Two soft sine notes, a fifth apart, played twice.
    [0, 0.9].forEach((offset) => {
      [659.25, 987.77].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = start + offset + i * 0.18;
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(0.18, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 1.2);
      });
    });
  } catch {
    // Audio unavailable; the visual state still changes.
  }
}

/** Ask for notification permission. Call from a click so browsers allow the prompt. */
export async function ensureNotificationPermission() {
  if (!("Notification" in window) || Notification.permission !== "default") return;
  try {
    await Notification.requestPermission();
  } catch {
    // Older Safari uses a callback form; ignore.
  }
}

export function notify(title: string, body: string) {
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  try {
    new Notification(title, { body, tag: "flipdue-timer", silent: true });
  } catch {
    // Android Chrome only allows notifications from a service worker.
  }
}

export function timeUp(title: string, body: string) {
  playChime();
  notify(title, body);
}
