export const DUST_ATLAS_URL = `${import.meta.env.BASE_URL}atmosphere/dust-bokeh-atlas.webp`;
export const HAZE_TEXTURE_URL = `${import.meta.env.BASE_URL}atmosphere/volumetric-haze.webp`;

/**
 * Layer displacement ceilings (px at full cursor excursion):
 *   01 Distant architecture:      2–4 px
 *   02 Environmental architecture:4–8 px
 *   03 Midground volumetric haze: 8–12 px
 *   05 Main chamber exhibits:     8–16 px
 *   06 Foreground bokeh dust:    15–25 px
 *   07 Navigation & typography:   0 px (Stationary)
 */
export const PARALLAX_DEPTHS = {
  far: { x: 3.5, y: 2.5 },
  env: { x: 6.5, y: 4.5 },
  mid: { x: 10.5, y: 7.0 },
  asset: { x: 11.5, y: 7.5 },
  fg: { x: 20.0, y: 13.0 },
};

export const CHAMBER_ATMOSPHERE = [
  {
    id: 'archive',
    name: 'THE INVESTIGATION ARCHIVE',
    dustRgb: [234, 194, 138],
    accentRgb: [193, 30, 46],
    edgeBlurPx: 5.5,
    shaftOpacity: 0.13,
    drift: [5.5, -6.5],
    textQuietZone: { x0: 0.02, x1: 0.44 },
    lightCones: [
      { x: 0.72, y: 0.44, rx: 0.34, ry: 0.48, strength: 1.0 },
      { x: 0.56, y: 0.68, rx: 0.24, ry: 0.32, strength: 0.6 },
    ],
  },
  {
    id: 'study',
    name: "THE PRIVATE ARCHITECT'S STUDY",
    dustRgb: [206, 218, 234],
    accentRgb: [188, 168, 138],
    edgeBlurPx: 4.5,
    shaftOpacity: 0.12,
    drift: [4.5, -4.8],
    textQuietZone: { x0: 0.02, x1: 0.44 },
    lightCones: [
      { x: 0.76, y: 0.36, rx: 0.36, ry: 0.50, strength: 1.0 },
      { x: 0.60, y: 0.62, rx: 0.28, ry: 0.36, strength: 0.55 },
    ],
  },
  {
    id: 'workshop',
    name: 'THE PRECISION WORKSHOP',
    dustRgb: [222, 184, 132],
    accentRgb: [198, 36, 50],
    edgeBlurPx: 5.5,
    shaftOpacity: 0.14,
    drift: [6.5, -5.5],
    textQuietZone: { x0: 0.56, x1: 0.98 },
    lightCones: [
      { x: 0.30, y: 0.46, rx: 0.36, ry: 0.50, strength: 1.0 },
      { x: 0.46, y: 0.74, rx: 0.28, ry: 0.30, strength: 0.65 },
    ],
  },
  {
    id: 'verification',
    name: 'THE VERIFICATION LABORATORY',
    dustRgb: [226, 222, 214],
    accentRgb: [193, 18, 31],
    edgeBlurPx: 4.0,
    shaftOpacity: 0.10,
    drift: [3.2, -3.6],
    textQuietZone: { x0: 0.02, x1: 0.44 },
    lightCones: [
      { x: 0.72, y: 0.44, rx: 0.34, ry: 0.46, strength: 0.95 },
      { x: 0.62, y: 0.70, rx: 0.22, ry: 0.28, strength: 0.45 },
    ],
  },
];

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpRgb(rgbA, rgbB, t) {
  return [
    Math.round(lerp(rgbA[0], rgbB[0], t)),
    Math.round(lerp(rgbA[1], rgbB[1], t)),
    Math.round(lerp(rgbA[2], rgbB[2], t)),
  ];
}

/**
 * Smoothly blends atmospheric color, light cones, text quiet zones, and drift velocity
 * across scroll progress without resetting particles or hard-cutting between chambers.
 */
export function interpolateChamberAtmosphere(progress, centers = [0, 0.333, 0.667, 1]) {
  const p = Math.max(0, Math.min(1, progress));
  let i0 = 0;
  let i1 = 0;
  let t = 0;

  if (centers.length >= 2) {
    for (let i = 0; i < centers.length - 1; i += 1) {
      if (p >= centers[i] && p <= centers[i + 1]) {
        i0 = i;
        i1 = i + 1;
        const span = Math.max(1e-4, centers[i + 1] - centers[i]);
        t = (p - centers[i]) / span;
        break;
      }
    }
    if (p > centers[centers.length - 1]) {
      i0 = i1 = centers.length - 1;
      t = 0;
    }
  }

  const a = CHAMBER_ATMOSPHERE[i0] || CHAMBER_ATMOSPHERE[0];
  const b = CHAMBER_ATMOSPHERE[i1] || a;

  // Transition intensity peaks mid-shift (t ~ 0.5) for subtle focal shift
  const shiftIntensity = i0 === i1 ? 0 : Math.sin(t * Math.PI);

  return {
    dustRgb: lerpRgb(a.dustRgb, b.dustRgb, t),
    accentRgb: lerpRgb(a.accentRgb, b.accentRgb, t),
    edgeBlurPx: lerp(a.edgeBlurPx, b.edgeBlurPx, t),
    shaftOpacity: lerp(a.shaftOpacity, b.shaftOpacity, t),
    drift: [lerp(a.drift[0], b.drift[0], t), lerp(a.drift[1], b.drift[1], t)],
    textQuietZone: {
      x0: lerp(a.textQuietZone.x0, b.textQuietZone.x0, t),
      x1: lerp(a.textQuietZone.x1, b.textQuietZone.x1, t),
    },
    lightCones: a.lightCones.map((coneA, idx) => {
      const coneB = b.lightCones[idx] || coneA;
      return {
        x: lerp(coneA.x, coneB.x, t),
        y: lerp(coneA.y, coneB.y, t),
        rx: lerp(coneA.rx, coneB.rx, t),
        ry: lerp(coneA.ry, coneB.ry, t),
        strength: lerp(coneA.strength, coneB.strength, t),
      };
    }),
    shiftIntensity,
  };
}
