import { describe, expect, it } from "vitest";
import { merge } from "../src/merge.js";

const max = Number.MAX_SAFE_INTEGER;
type Inputs = [number[], number[], number[]];

function checkMerge(inputs: Inputs, expected: number[] | typeof RangeError) {
  // A write to any input must fail, even on the error path.
  for (const input of inputs) Object.freeze(input);

  if (expected === RangeError) {
    expect(() => merge(...inputs)).toThrow(RangeError);
    return;
  }

  const result = merge(...inputs);
  expect(result).toStrictEqual(expected);
  for (const input of inputs) expect(result).not.toBe(input);
}

describe("merge: robust worst-case boundaries", () => {
  // Label validity independently of the validation used by merge.
  const boundaries = [
    { value: -1, valid: false },
    { value: 0, valid: true },
    { value: 1, valid: true },
    { value: Math.floor(max / 2), valid: true },
    { value: max - 1, valid: true },
    { value: max, valid: true },
    { value: max + 1, valid: false },
  ];

  let id = 0;
  for (const a of boundaries) {
    for (const b of boundaries) {
      for (const c of boundaries) {
        const values = [a.value, b.value, c.value];
        const expected = a.valid && b.valid && c.valid
          ? [...values].sort((x, y) => x - y)
          : RangeError;
        const outcome = expected === RangeError ? "RangeError" : JSON.stringify(expected);
        const label = "B" + String(++id).padStart(3, "0");

        it(`${label} [${a.value}], [${b.value}], [${c.value}] -> ${outcome}`, () => {
          checkMerge([[a.value], [b.value], [c.value]], expected);
        });
      }
    }
  }
});

describe("merge: edge cases", () => {
  const cases: [string, Inputs, number[] | typeof RangeError][] = [
    ["E01 all empty", [[], [], []], []],
    ["E02 only the first array", [[0, 2, 2], [], []], [0, 2, 2]],
    ["E03 only the second array", [[], [1, 4], []], [1, 4]],
    ["E04 only the descending array", [[], [], [8, 5, 2]], [2, 5, 8]],
    ["E05 first empty", [[], [1, 3], [4, 2]], [1, 2, 3, 4]],
    ["E06 second empty", [[0, 2], [], [3, 1]], [0, 1, 2, 3]],
    ["E07 third empty", [[0, 4], [1, 3], []], [0, 1, 3, 4]],
    ["E08 README example", [[0, 3, 7], [1, 3, 8], [9, 6, 2]], [0, 1, 2, 3, 3, 6, 7, 8, 9]],
    ["E09 interleaved", [[0, 3, 6], [1, 4, 7], [8, 5, 2]], [0, 1, 2, 3, 4, 5, 6, 7, 8]],
    ["E10 first runs out first", [[0, 1], [2, 3], [5, 4]], [0, 1, 2, 3, 4, 5]],
    ["E11 second runs out first", [[4, 5], [0, 1], [3, 2]], [0, 1, 2, 3, 4, 5]],
    ["E12 third runs out first", [[2, 3], [4, 5], [1, 0]], [0, 1, 2, 3, 4, 5]],
    ["E13 all equal", [[2, 2], [2], [2, 2, 2]], [2, 2, 2, 2, 2, 2]],
    ["E14 repeated extremes", [[0, max], [0, 0], [max, max, 0]], [0, 0, 0, 0, max, max, max]],
    ["E15 numeric ordering", [[2, 20], [3, 10], [100, 1]], [1, 2, 3, 10, 20, 100]],
    ["E16 negative in first", [[-1, 2], [1], [3]], RangeError],
    ["E17 unsafe integer in second", [[1], [2, max + 1], [3]], RangeError],
    ["E18 negative at end of third", [[1], [2], [3, -1]], RangeError],
    ["E19 fraction in the middle", [[0, 1.5, 2], [], []], RangeError],
    ["E20 NaN", [[], [NaN], []], RangeError],
    ["E21 positive infinity", [[], [], [Infinity, 0]], RangeError],
    ["E22 negative infinity", [[-Infinity], [], []], RangeError],
  ];

  it.each(cases)("%s", (_, inputs, expected) => checkMerge(inputs, expected));

  it("E23 one long array and two singletons", () => {
    const middle = Array.from({ length: 10_000 }, (_, i) => i + 1);
    checkMerge([[0], middle, [10_001]], [0, ...middle, 10_001]);
  });
});
