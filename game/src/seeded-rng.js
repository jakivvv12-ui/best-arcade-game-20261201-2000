export function createRng(seed = 1) {
  let state = (Number(seed) >>> 0) || 1;

  function next() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  }

  return {
    next,
    range(min, max) {
      return min + (max - min) * next();
    },
    int(min, max) {
      return Math.floor(min + next() * (max - min + 1));
    },
    pick(items) {
      return items[Math.floor(next() * items.length)];
    },
  };
}
