/**
 * Deterministic lighting envelope synchronized with the 48-second seamless
 * Unreal Engine 5.8 Continental — Midnight Aftermath wallpaper.
 * Mirrors the exact storm lightning & crimson cove curves rendered in
 * homepage-environment/scripts/master_midnight_wallpaper.py.
 */

export const MIDNIGHT_LOOP_SECONDS = 48.0;

// Irregular, non-periodic storm flashes (seconds inside 48s master loop)
export const LIGHTNING_EVENTS = [
  { t: 9.4, amp: 0.92, width: 0.16 },   // Crisp distant double-flash leader
  { t: 9.72, amp: 0.62, width: 0.24 },  // Secondary echo flash
  { t: 27.6, amp: 0.78, width: 0.22 },  // Mid-sequence horizon roll
  { t: 41.2, amp: 0.44, width: 0.28 },  // Faint far-off sheet flicker
];

export function sampleMidnightLighting(videoTimeSec = 0) {
  const t = ((Number(videoTimeSec) || 0) % MIDNIGHT_LOOP_SECONDS + MIDNIGHT_LOOP_SECONDS) % MIDNIGHT_LOOP_SECONDS;

  let lightning = 0;
  for (let i = 0; i < LIGHTNING_EVENTS.length; i++) {
    const ev = LIGHTNING_EVENTS[i];
    const dt = t - ev.t;
    if (dt > -0.6 && dt < 1.2) {
      const asym = dt < 0 ? dt / (ev.width * 0.45) : dt / (ev.width * 1.45);
      const val = ev.amp * Math.exp(-asym * asym);
      if (val > lightning) lightning = val;
    }
  }

  // Slow coprime crimson cove breathing (24s + 48s)
  const u = t / MIDNIGHT_LOOP_SECONDS;
  const crimson = Math.max(
    0,
    Math.min(1, 0.26 + 0.34 * Math.sin(u * Math.PI * 2 * 2 - 0.6) + 0.24 * Math.sin(u * Math.PI * 2 + 0.4))
  );

  // Subtle moonlight variation as storm clouds drift past the window
  const moonlight = 0.88 + 0.12 * Math.cos(u * Math.PI * 2);

  return { t, lightning, crimson, moonlight };
}
