/**
 * Clips a piecewise-linear [inputRange, outputRange] mapping strictly to [0, 1]
 * while preserving exact interpolated boundary values at 0 and 1.
 *
 * Framer Motion v14+ accelerates `opacity`/`clipPath`/`filter`/`transform`
 * scroll transforms onto WAAPI `ViewTimeline` keyframes (`[0, ...input, 1]`),
 * which throw a TypeError in Chromium if any offset is < 0 or > 1 or unordered.
 */
export function clampScrollRange(inputRange, outputRange) {
  if (!Array.isArray(inputRange) || inputRange.length < 2 || inputRange.length !== outputRange.length) {
    return [[0, 1], [outputRange?.[0] ?? 1, outputRange?.[outputRange?.length - 1] ?? 1]];
  }

  const evalAt = (t) => {
    if (t <= inputRange[0]) return outputRange[0];
    const last = inputRange.length - 1;
    if (t >= inputRange[last]) return outputRange[last];

    for (let i = 0; i < last; i++) {
      const a = inputRange[i];
      const b = inputRange[i + 1];
      if (t <= b) {
        const span = b - a;
        if (span <= 0) return outputRange[i + 1];
        const ratio = (t - a) / span;
        return outputRange[i] + (outputRange[i + 1] - outputRange[i]) * ratio;
      }
    }
    return outputRange[last];
  };

  const stops = [0];
  for (let i = 0; i < inputRange.length; i++) {
    const t = inputRange[i];
    if (t > 1e-6 && t < 1 - 1e-6 && t > stops[stops.length - 1] + 1e-6) {
      stops.push(t);
    }
  }
  stops.push(1);

  const values = stops.map((t) => Number(evalAt(t).toFixed(4)));
  return [stops, values];
}

const EASE_SUB_STEPS = [
  [0.0, 0.0],
  [0.2, 0.104],
  [0.5, 0.5],
  [0.8, 0.896],
  [1.0, 1.0]
];

/**
 * Generates the master scroll-scrubbed schedule for N horizontal chambers:
 * - Distinct rest plateaus so only one complete viewport-width chamber shows at rest
 * - Smooth cubic-eased transition bands between chambers (Stages A/B/C/D)
 * - Exact settle targets for navigation rail buttons and stage detection
 */
export function buildChamberSchedule(stageCount = 4) {
  const count = Math.max(1, stageCount);
  if (count === 1) {
    return {
      trackInput: [0, 1],
      trackNormalized: [0, 0],
      settleTargets: [0],
      shiftMidpoints: [],
      shiftBands: [],
      chambers: [
        {
          center: 0,
          emergeStart: 0,
          settleAt: 0,
          disengageStart: 1,
          disengageEnd: 1
        }
      ]
    };
  }

  // Canonical 4-chamber rhythm (symmetric dwell + deliberate chamber-shift bands),
  // with general fallback for any other count.
  const bands =
    count === 4
      ? [
          [0.1, 0.34],
          [0.44, 0.68],
          [0.78, 0.96]
        ]
      : Array.from({ length: count - 1 }, (_, i) => {
          const span = 1 / count;
          const mid = (i + 1) * span;
          return [Math.max(0.05, mid - span * 0.42), Math.min(0.97, mid + span * 0.42)];
        });

  const denom = count - 1;
  const trackInput = [0];
  const trackNormalized = [0];

  bands.forEach(([start, end], i) => {
    const fromVal = -i / denom;
    const toVal = -(i + 1) / denom;
    EASE_SUB_STEPS.forEach(([u, eased]) => {
      const t = Number((start + (end - start) * u).toFixed(4));
      if (t > trackInput[trackInput.length - 1] + 1e-6) {
        trackInput.push(t);
        trackNormalized.push(Number((fromVal + (toVal - fromVal) * eased).toFixed(5)));
      }
    });
  });

  if (trackInput[trackInput.length - 1] < 1 - 1e-6) {
    trackInput.push(1);
    trackNormalized.push(-1);
  }

  const settleTargets = Array.from({ length: count }, (_, i) => {
    if (i === 0) return Number((bands[0][0] * 0.25).toFixed(4));
    if (i === count - 1) {
      const lastEnd = bands[bands.length - 1][1];
      return Number((lastEnd + (1 - lastEnd) * 0.5).toFixed(4));
    }
    const prevEnd = bands[i - 1][1];
    const nextStart = bands[i][0];
    return Number(((prevEnd + nextStart) * 0.5).toFixed(4));
  });

  const shiftMidpoints = bands.map(([start, end]) => Number(((start + end) * 0.5).toFixed(4)));

  const chambers = Array.from({ length: count }, (_, i) => {
    const prevBand = i > 0 ? bands[i - 1] : null;
    const nextBand = i < count - 1 ? bands[i] : null;

    const emergeStart = prevBand ? prevBand[0] + (prevBand[1] - prevBand[0]) * 0.16 : 0;
    const settleAt = prevBand ? prevBand[1] : 0;
    const disengageStart = nextBand ? nextBand[0] : 1;
    const disengageEnd = nextBand ? nextBand[0] + (nextBand[1] - nextBand[0]) * 0.72 : 1;

    return {
      center: settleTargets[i],
      inBand: prevBand,
      outBand: nextBand,
      emergeStart: Number(emergeStart.toFixed(4)),
      settleAt: Number(settleAt.toFixed(4)),
      disengageStart: Number(disengageStart.toFixed(4)),
      disengageEnd: Number(disengageEnd.toFixed(4))
    };
  });

  return {
    trackInput,
    trackNormalized,
    settleTargets,
    shiftMidpoints,
    shiftBands: bands,
    chambers
  };
}
