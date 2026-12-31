// A scored event updates mastery once. Assisted play is practice only.
export function masteryFor(events, k) {
  let p = 0.25;
  for (const x of events.filter((x) => x.k === k && !x.assisted)) {
    const likelihood = x.win ? 0.9 : 0.1;
    const guess = x.win ? 0.2 : 0.8;
    const posterior = (p * likelihood) / (p * likelihood + (1 - p) * guess);
    p = posterior + (1 - posterior) * 0.1;
  }
  return Math.round(100 * p);
}
export function suggest(events) {
  const values = Array.from({ length: 8 }, (_, i) => masteryFor(events, i));
  return values.indexOf(Math.min(...values));
}
