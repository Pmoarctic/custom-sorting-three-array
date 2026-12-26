export function merge(
  collection_1: readonly number[],
  collection_2: readonly number[],
  collection_3: readonly number[],
): number[] {
  for (const collection of [collection_1, collection_2, collection_3]) {
    for (const value of collection) {
      if (!Number.isSafeInteger(value) || value < 0) {
        throw new RangeError("Each value must be a non-negative safe integer");
      }
    }
  }

  const result: number[] = [];
  let i = 0;
  let j = 0;
  let k = collection_3.length - 1;

  while (i < collection_1.length || j < collection_2.length || k >= 0) {
    const first = collection_1[i] ?? Infinity;
    const second = collection_2[j] ?? Infinity;
    const third = collection_3[k] ?? Infinity;

    if (first <= second && first <= third) {
      result.push(first);
      i++;
    } else if (second <= third) {
      result.push(second);
      j++;
    } else {
      result.push(third);
      k--;
    }
  }

  return result;
}
