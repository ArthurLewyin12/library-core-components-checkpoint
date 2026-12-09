// The services never call "new Date()" directly: they ask a clock.
// In the app we use the real clock, and in the tests (or the demo) a fake clock
// that we can move forward to simulate the days passing.
export const systemClock = {
  now: () => new Date(),
};

export function createFakeClock(startDate) {
  let current = new Date(startDate);
  return {
    now: () => new Date(current),
    advanceDays(days) {
      current = new Date(current.getTime() + days * 24 * 60 * 60 * 1000);
    },
  };
}
