// A tiny seeded random generator (mulberry32) so one seed always builds
// the same farm: the same seed gives the same screenshots every time.
// The state can be read and restored, so the autopilot can try a move,
// look ahead, and rewind without disturbing the real run.
export function createRandom(seed) {
  let a = seed >>> 0;
  function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  next.getState = () => a;
  next.setState = (value) => { a = value >>> 0; };
  return next;
}

// Pick an item from `list` with the generator's next value.
export function pick(random, list) {
  return list[Math.floor(random() * list.length)];
}

// A value in [min, max) from the generator.
export function range(random, min, max) {
  return min + random() * (max - min);
}
