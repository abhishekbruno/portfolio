/**
 * Pure Web Audio API nocturnal architectural ambience (muted by default, zero external files).
 * Layers:
 *   1. Distant rainfall on glass (filtered pink-ish noise buffer)
 *   2. Deep subtle Continental subterranean resonance drone (low-pass triangle/sine)
 *   3. Occasional distant thunder rumble synced to lightning cues
 */

export function createHeroAmbientAudio() {
  let ctx = null;
  let masterGain = null;
  let rainSource = null;
  let droneOsc = null;
  let droneOsc2 = null;
  let enabled = false;
  let lastThunderAt = 0;

  const ensureGraph = () => {
    if (ctx) return true;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    try {
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.0;
      masterGain.connect(ctx.destination);

      // Filtered rain-on-glass noise buffer (4 seconds seamless)
      const sr = ctx.sampleRate;
      const len = sr * 4;
      const buf = ctx.createBuffer(1, len, sr);
      const data = buf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + w * 0.029;
        b1 = 0.985 * b1 + w * 0.032;
        b2 = 0.950 * b2 + w * 0.048;
        data[i] = (b0 + b1 + b2 + w * 0.08) * 0.35;
      }
      // Crossfade ends so noise loops click-free
      const fade = Math.floor(sr * 0.08);
      for (let i = 0; i < fade; i++) {
        const t = i / fade;
        data[i] = data[i] * t + data[len - fade + i] * (1 - t);
      }

      rainSource = ctx.createBufferSource();
      rainSource.buffer = buf;
      rainSource.loop = true;

      const rainFilter = ctx.createBiquadFilter();
      rainFilter.type = 'bandpass';
      rainFilter.frequency.value = 980;
      rainFilter.Q.value = 0.55;

      const rainHighCut = ctx.createBiquadFilter();
      rainHighCut.type = 'lowpass';
      rainHighCut.frequency.value = 2600;

      const rainGain = ctx.createGain();
      rainGain.gain.value = 0.38;

      rainSource.connect(rainFilter);
      rainFilter.connect(rainHighCut);
      rainHighCut.connect(rainGain);
      rainGain.connect(masterGain);
      rainSource.start();

      // Low architectural resonance drone (quiet atmospheric tension)
      droneOsc = ctx.createOscillator();
      droneOsc.type = 'sine';
      droneOsc.frequency.value = 55;
      droneOsc2 = ctx.createOscillator();
      droneOsc2.type = 'triangle';
      droneOsc2.frequency.value = 82.41;

      const droneFilter = ctx.createBiquadFilter();
      droneFilter.type = 'lowpass';
      droneFilter.frequency.value = 140;

      const droneGain = ctx.createGain();
      droneGain.gain.value = 0.065;

      droneOsc.connect(droneFilter);
      droneOsc2.connect(droneFilter);
      droneFilter.connect(droneGain);
      droneGain.connect(masterGain);
      droneOsc.start();
      droneOsc2.start();
      return true;
    } catch {
      return false;
    }
  };

  const setEnabled = async (next) => {
    enabled = Boolean(next);
    if (!enabled) {
      if (ctx && masterGain) {
        const now = ctx.currentTime;
        masterGain.gain.cancelScheduledValues(now);
        masterGain.gain.setTargetAtTime(0.0, now, 0.25);
      }
      return false;
    }
    if (!ensureGraph()) return false;
    try {
      if (ctx.state === 'suspended') {
        await Promise.race([
          ctx.resume().catch(() => {}),
          new Promise((resolve) => setTimeout(resolve, 180)),
        ]);
      }
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setTargetAtTime(0.28, now, 0.35);
      return true;
    } catch {
      return false;
    }
  };

  const setSuspended = (suspended) => {
    if (!ctx || !masterGain || !enabled) return;
    const now = ctx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setTargetAtTime(suspended ? 0.0 : 0.28, now, 0.28);
  };

  const triggerThunder = () => {
    if (!enabled || !ctx || !masterGain || ctx.state !== 'running') return;
    const nowMs = performance.now();
    if (nowMs - lastThunderAt < 7500) return;
    lastThunderAt = nowMs;

    // Plausible variable acoustic propagation delay (1.2s - 2.4s after distant lightning flash)
    const delaySec = 1.2 + Math.random() * 1.2;
    try {
      const sr = ctx.sampleRate;
      const dur = 3.8;
      const buf = ctx.createBuffer(1, Math.floor(sr * dur), sr);
      const data = buf.getChannelData(0);
      let acc = 0;
      for (let i = 0; i < data.length; i++) {
        acc = acc * 0.992 + (Math.random() * 2 - 1) * 0.14;
        data[i] = acc;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;

      // Muffled interior acoustic low-pass filtering mimicking distant thunder heard behind glass
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 96;

      const g = ctx.createGain();
      const t = ctx.currentTime + delaySec;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.46, t + 0.28);
      g.gain.exponentialRampToValueAtTime(0.18, t + 1.15);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);

      src.connect(lp);
      lp.connect(g);
      g.connect(masterGain);
      src.start(t);
      src.stop(t + dur + 0.08);
    } catch {
      // Ignore transient Web Audio errors
    }
  };

  const dispose = () => {
    try {
      rainSource?.stop();
      droneOsc?.stop();
      droneOsc2?.stop();
      ctx?.close?.();
    } catch {
      // Safe cleanup
    }
    ctx = null;
    masterGain = null;
    rainSource = null;
    droneOsc = null;
    droneOsc2 = null;
    enabled = false;
  };

  return { setEnabled, setSuspended, triggerThunder, dispose };
}
