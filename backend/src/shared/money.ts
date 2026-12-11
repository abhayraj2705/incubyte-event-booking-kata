/**
 * Money is stored as whole cents so totals like price x tickets are exact.
 * The API exchanges plain decimal amounts (e.g. 49.99); conversion happens at the edges.
 */
export function toCents(amount: number): number {
  return Math.round(amount * 100);
}

export function fromCents(cents: number): number {
  return cents / 100;
}

/** True when the amount has at most two decimal places (allowing for float noise). */
export function hasAtMostTwoDecimals(amount: number): boolean {
  return Math.abs(amount * 100 - Math.round(amount * 100)) < 1e-6;
}
