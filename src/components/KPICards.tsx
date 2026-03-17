import type { KPIs } from '../types';
import { formatBRL, formatNumber, formatPercent } from '../lib/format';

interface CardConfig {
  label: string;
  color: string;
  dimColor: string;
  format: (v: number) => string;
  key: keyof KPIs;
}

const CARDS: CardConfig[] = [
  { label: 'VALOR USADO', color: 'var(--amber)', dimColor: 'var(--amber-dim)', format: formatBRL, key: 'valorUsado' },
  { label: 'ALCANCE', color: 'var(--accent)', dimColor: 'var(--accent-dim)', format: formatNumber, key: 'alcance' },
  { label: 'CTR', color: 'var(--green)', dimColor: 'var(--green-dim)', format: formatPercent, key: 'ctr' },
  { label: 'CPM', color: 'var(--text-dim)', dimColor: 'var(--surface-alt)', format: formatBRL, key: 'cpm' },
  { label: 'FREQUÊNCIA', color: 'var(--purple)', dimColor: 'var(--purple-dim)', format: (v) => v.toFixed(2), key: 'frequencia' },
];

interface Props {
  data: KPIs | null;
  loading: boolean;
}

export default function KPICards({ data, loading }: Props) {
  return (
    <div className="grid grid-cols-5 gap-4">
      {CARDS.map((card, i) => (
        <div
          key={card.key}
          className="fade-up rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5"
          style={{ animationDelay: `${i * 0.04}s` }}
        >
          <p
            className="text-[10px] font-semibold uppercase tracking-widest mb-3"
            style={{ color: 'var(--text-muted)' }}
          >
            {card.label}
          </p>
          {loading || !data ? (
            <div className="h-8 w-24 rounded bg-[var(--surface-alt)] animate-pulse" />
          ) : (
            <p
              className="text-2xl font-bold"
              style={{ fontFamily: 'var(--mono)', color: card.color }}
            >
              {card.format(data[card.key])}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
