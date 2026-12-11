/** MongoDB's error code when a write breaks a unique index. */
const DUPLICATE_KEY = 11000;

/** True when a MongoDB write was rejected by a unique index. */
export function isDuplicateKeyError(error: unknown): boolean {
  return (error as { code?: unknown } | null)?.code === DUPLICATE_KEY;
}
