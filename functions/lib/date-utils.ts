const TZ = 'America/Sao_Paulo';

export function nowSP(): Date {
  return new Date(new Date().toLocaleString('en-US', { timeZone: TZ }));
}

export function formatDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function yesterday(): string {
  const d = nowSP();
  d.setDate(d.getDate() - 1);
  return formatDate(d);
}

export function today(): string {
  return formatDate(nowSP());
}
