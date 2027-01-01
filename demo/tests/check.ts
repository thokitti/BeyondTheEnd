/** Small checks shared by the tests that run in Node. */

let failed = 0;
let passed = 0;

export function check(name: string, ok: boolean, got?: unknown): void {
  if (ok) passed += 1;
  else failed += 1;
  console.log(`${ok ? "  ok  " : " FAIL "} ${name}${got === undefined ? "" : `  (${String(got)})`}`);
}

/** Same contents, whatever the order of the keys. Undefined counts as missing. */
export function same(a: unknown, b: unknown): boolean {
  const sorted = (value: unknown): unknown =>
    Array.isArray(value)
      ? value.map(sorted)
      : value && typeof value === "object"
        ? Object.fromEntries(
            Object.entries(value)
              .filter(([, inner]) => inner !== undefined)
              .sort(([x], [y]) => (x < y ? -1 : 1))
              .map(([key, inner]) => [key, sorted(inner)]),
          )
        : value;
  return JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));
}

/** What a value looks like after it was stored. */
export const stored = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

export function finish(): void {
  console.log(`\n${passed} passed, ${failed} failed`);
  if (failed > 0) process.exitCode = 1;
}
