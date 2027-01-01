/** Small checks for the browser tests. */
export function createChecks() {
  let failed = 0;
  return {
    check(name, ok, got) {
      if (!ok) failed += 1;
      const shown = got === undefined ? "" : `  (${typeof got === "string" ? got : JSON.stringify(got)})`;
      console.log(`${ok ? "  ok  " : " FAIL "} ${name}${shown}`);
    },
    /** Ends the process. Any failed check makes it fail. */
    finish() {
      console.log(failed === 0 ? "\nAll passed" : `\n${failed} failed`);
      process.exit(failed === 0 ? 0 : 1);
    },
  };
}

/** The first places where two values differ, as readable lines. */
export function differences(a, b, path = "", out = []) {
  if (out.length >= 8 || Object.is(a, b)) return out;
  if (typeof a === "number" && typeof b === "number" && Math.abs(a - b) < 1e-6) return out;
  if (a && b && typeof a === "object" && typeof b === "object") {
    for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
      differences(a[key], b[key], `${path}.${key}`, out);
    }
    return out;
  }
  out.push(`${path}: ${JSON.stringify(a)} -> ${JSON.stringify(b)}`);
  return out;
}
