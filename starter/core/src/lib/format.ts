export function formatMoney(m: { amount: string; currencyCode: string }): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: m.currencyCode }).format(Number(m.amount));
}
