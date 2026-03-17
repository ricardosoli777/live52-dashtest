import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import type { TimeseriesPoint } from '../types';
import { formatBRL, formatDateBR } from '../lib/format';

interface Props {
  data: TimeseriesPoint[];
  loading: boolean;
}

export default function SpendChart({ data, loading }: Props) {
  if (loading) {
    return (
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 h-[250px] flex items-center justify-center">
        <div className="h-4 w-32 rounded bg-[var(--surface-alt)] animate-pulse" />
      </div>
    );
  }

  return (
    <div className="fade-up rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5" style={{ animationDelay: '0.2s' }}>
      <p className="text-[10px] font-semibold uppercase tracking-widest mb-4" style={{ color: 'var(--text-muted)' }}>
        GASTO DIÁRIO
      </p>
      <div style={{ height: 200 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
            <XAxis
              dataKey="date"
              tickFormatter={formatDateBR}
              tick={{ fontSize: 12, fontFamily: 'var(--mono)', fill: 'var(--text-muted)' }}
              stroke="var(--border)"
            />
            <YAxis
              tickFormatter={(v: number) => formatBRL(v)}
              tick={{ fontSize: 12, fontFamily: 'var(--mono)', fill: 'var(--text-muted)' }}
              stroke="var(--border)"
              width={90}
            />
            <Tooltip
              contentStyle={{
                background: 'var(--surface-alt)',
                border: '1px solid var(--border-light)',
                borderRadius: '8px',
                fontFamily: 'var(--mono)',
                fontSize: '12px',
                color: 'var(--text)',
              }}
              formatter={(value: any) => [formatBRL(Number(value)), 'Gasto']}
              labelFormatter={(label: any) => formatDateBR(String(label))}
            />
            <Line
              type="monotone"
              dataKey="valorUsado"
              stroke="var(--amber)"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
