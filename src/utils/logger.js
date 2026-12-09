// A small logger with a prefix. The output is injected (console by default),
// so the tests can give a fake output and check what was written.
export function createLogger(prefix, output = console) {
  return {
    info: (message) => output.log(`[${prefix}] ${message}`),
    warn: (message) => output.warn(`[${prefix}] WARNING ${message}`),
  };
}
