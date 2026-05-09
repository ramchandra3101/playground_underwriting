export function formatTimestamp(value: string): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).replace(',', ' at');
}

export function formatPct(value: number): string {
  return `${Math.round(value * 100)}%`;
}

export function formatMoney(value: number): string {
  return `$${Number(value).toLocaleString()}`;
}

export function signed(value: number): string {
  return value > 0 ? `+${value}` : `${value}`;
}
