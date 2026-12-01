// Cinderhollow — seeded randomness: a small mulberry32 PRNG plus value noise.
// One clear job: every random choice in the game comes from here, so a seed
// always rebuilds the same island and the screenshots are reproducible.
window.CH = window.CH || {};
CH.RNG = function (seed) {
  let a = seed >>> 0;
  function next() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  return {
    next,
    range: (lo, hi) => lo + next() * (hi - lo),
    int: (lo, hi) => Math.floor(lo + next() * (hi - lo + 1)),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    chance: (p) => next() < p,
  };
};

// Deterministic 2D value noise in [0, 1]. Seeded by integer lattice hashing.
CH.makeNoise = function (seed) {
  function hash(ix, iy) {
    let h = (ix * 374761393 + iy * 668265263 + seed * 974634211) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (((h ^ (h >>> 16)) >>> 0) / 4294967296);
  }
  function smooth(t) { return t * t * (3 - 2 * t); }
  return function noise(x, y) {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = x - ix, fy = y - iy;
    const a = hash(ix, iy), b = hash(ix + 1, iy);
    const c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
    const ux = smooth(fx), uy = smooth(fy);
    return (a + (b - a) * ux) + ((c + (d - c) * ux) - (a + (b - a) * ux)) * uy;
  };
};
