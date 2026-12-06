/**
 * Maps every value of a record. Returns the same record when `fn` returns every value unchanged,
 * so unchanged slices keep their reference.
 */
export function mapRecord<T>(record: Readonly<Record<string, T>>, fn: (value: T) => T): Record<string, T> {
  let changed = false;
  const result: Record<string, T> = {};
  for (const [key, value] of Object.entries(record)) {
    result[key] = fn(value);
    if (result[key] !== value) changed = true;
  }
  return changed ? result : (record as Record<string, T>);
}
