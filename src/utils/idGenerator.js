// Returns a function that gives a new id each time it's called: B1, B2, B3...
// Each generator has its own counter (closure), so the tests can create their own.
export function createIdGenerator(prefix) {
  let counter = 0;
  return () => `${prefix}${++counter}`;
}
