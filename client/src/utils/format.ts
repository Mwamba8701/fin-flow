export function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatCompactNumber(value: number) {
  return new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value);
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value));
}

export function statusTone(status: string) {
  switch (status) {
    case 'SUCCESS':
    case 'ACTIVE':
    case 'PAID':
      return 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30';
    case 'FAILED':
    case 'INACTIVE':
      return 'bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/30';
    default:
      return 'bg-amber-500/15 text-amber-200 ring-1 ring-amber-500/30';
  }
}
