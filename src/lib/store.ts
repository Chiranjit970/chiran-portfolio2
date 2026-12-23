// Tiny mutable stores shared between the DOM layer and the WebGL layer.
// They are intentionally NOT React state: they are read every frame inside useFrame.

const w = typeof window !== "undefined";

export const flags = {
  mobile: w ? window.matchMedia("(max-width: 767px)").matches : false,
  coarse: w ? window.matchMedia("(pointer: coarse)").matches : false,
  reduced: w ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : false,
  dpr: w ? window.devicePixelRatio || 1 : 1,
};

/** Pointer: client px + normalised (-1..1, y up) + smoothed versions. */
export const mouse = { cx: 0, cy: 0, nx: 0, ny: 0, sx: 0, sy: 0, moved: false };

/** Scroll: px, velocity (px/frame-ish), 0..1 progress, viewport height. */
export const scroll = { y: 0, vel: 0, svel: 0, progress: 0, limit: 1, vh: w ? window.innerHeight : 900 };

/** Intro choreography. */
export const intro = { done: false, t0: 0 };

/** Imperative hero controls (DOM button -> WebGL). */
export const hero = { scrambleAt: -1 };
