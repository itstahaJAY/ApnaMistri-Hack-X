/** Counts how often something happened lately, to stop guessing passwords and flooding the forms. */
export function createLimit({ max, windowMs }) {
  const moments = new Map();
  const recent = (key, now) => (moments.get(key) ?? []).filter((time) => time > now - windowMs);
  return {
    isReached: (key, now = Date.now()) => recent(key, now).length >= max,
    count(key, now = Date.now()) {
      if (moments.size > 10_000) {
        for (const old of moments.keys()) if (recent(old, now).length === 0) moments.delete(old);
      }
      moments.set(key, [...recent(key, now), now]);
    },
    clear: (key) => moments.delete(key),
  };
}
