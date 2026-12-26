# Merge three sorted arrays

`merge(collection_1, collection_2, collection_3)` returns a new array in ascending
order, preserving duplicates and leaving the inputs unchanged. The first two
integer arrays must be in ascending order and the third in descending order.
Any of the arrays can be empty. Each value must be a safe integer from
`0` through `Number.MAX_SAFE_INTEGER` (9,007,199,254,740,991), inclusive.
`merge` throws a `RangeError` for negative values, unsafe integers, fractions,
`NaN`, or infinities. Callers are responsible for the input order.

## Run the example

Use Node.js 24 and npm. From the repository root, run

```sh
npm ci
npm start
```

`npm start` compiles the project and runs [the example](src/example.ts).
To compile without running it, use `npm run build`.

```ts
merge([0, 3, 7], [1, 3, 8], [9, 6, 2]);
// [0, 1, 2, 3, 3, 6, 7, 8, 9]
```

## Unit tests

```sh
npm test
```

[The Vitest suite](tests/merge.test.ts) runs **366 tests**. The
[Excel test list](tests/merge-test-cases.xlsx) records each case ID, its three
inputs, the expected outcome, and the Vitest result from December 26, 2026.
The workbook is a snapshot. To list the current cases or run a single case
by its ID, use these commands.

```sh
npx vitest list
npm test -- -t B172
```

### Robust worst-case testing

Each boundary test (B001–B343) puts one value in each array. The seven choices
are `-1`, `0`, `1`, `Math.floor(MAX / 2)`, `MAX - 1`, `MAX` and `MAX + 1`,
where `MAX` is `Number.MAX_SAFE_INTEGER`. Testing every ordered triple gives
7 × 7 × 7 = 343 cases.

| Invalid inputs | Cases | Expected result |
| --- | ---: | --- |
| 0 | 125 | All three values in ascending order |
| 1 | 150 | `RangeError` |
| 2 | 60 | `RangeError` |
| 3 | 8 | `RangeError` |

The tests use numeric sorting on a copy to compute the expected output
independently of the merge algorithm. They freeze the inputs to catch writes
and check that each successful call returns a separate array.

### Additional edge cases

The 23 remaining tests (E01–E23) cover all combinations with empty inputs,
the example above, interleaving, each array running out first, repeated values,
numeric ordering, invalid elements, and a 10,000-element array with two
singletons. Multi-element cases check that the third array is read backward.

## How it works

[The merge function](src/merge.ts) validates the values, then reads the first two arrays from the start
and the third from the end. Each step takes the smallest available value and
advances only that array's index. For N total elements, this takes O(N) time
and O(1) extra space apart from the returned array.
