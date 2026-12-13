const grp = (n: number) => Math.round(n).toLocaleString('en-IN');

/** ₹1,23,456 */
export const rs = (n: number) => '₹' + grp(n);

/** ₹1,23,456, or an en dash for zero. */
export const dash = (n: number) => (n ? rs(n) : '–');

/** Compact: ₹95.43 L, ₹1.20 Cr, ₹98,607 */
export function compact(n: number): string {
  const a = Math.abs(n);
  if (a >= 1e7) return '₹' + (n / 1e7).toFixed(2) + ' Cr';
  if (a >= 1e5) return '₹' + (n / 1e5).toFixed(2) + ' L';
  return rs(n);
}

/** What was actually paid: $70.00 or ₹6,747 */
export function paid(currency: 'INR' | 'USD', amount: number): string {
  return currency === 'USD'
    ? '$' + amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : '₹' + amount.toLocaleString('en-IN', { maximumFractionDigits: 2 });
}
