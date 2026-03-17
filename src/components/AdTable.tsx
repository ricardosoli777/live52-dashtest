import type { AdRow } from '../types';
import { formatBRL, formatNumber, formatPercent } from '../lib/format';

interface Props {
  data: AdRow[];
  loading: boolean;
}

export default function AdTable({ data, loading }: Props) {
  return (
    <div className="fade-up rounded-xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden" style={{ animationDelay: '0.36s' }}>
      <div className="px-5 py-4 border-b border-[var(--border)]">
        <p className="text-[10px] font-semibold uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
          ANÚNCIOS
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-[var(--border)]">
              {['Anúncio', 'Valor Usado', 'Alcance', 'CPM', 'CTR', 'Impressões'].map((h) => (
                <th
                  key={h}
                  className="px-5 py-3 text-left text-[10px] font-semibold uppercase tracking-widest"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <tr key={i} className="border-b border-[var(--border)]">
                  {Array.from({ length: 6 }).map((_, j) => (
                    <td key={j} className="px-5 py-3">
                      <div className="h-4 w-16 rounded bg-[var(--surface-alt)] animate-pulse" />
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              data.map((row, i) => (
                <tr
                  key={row.adId}
                  className="border-b border-[var(--border)] transition-colors hover:bg-[var(--surface-alt)] fade-up"
                  style={{ animationDelay: `${0.38 + i * 0.04}s` }}
                >
                  <td className="px-5 py-3 text-sm text-[var(--text)]">{row.adName}</td>
                  <td className="px-5 py-3 text-right text-sm" style={{ fontFamily: 'var(--mono)', color: 'var(--amber)' }}>
                    {formatBRL(row.valorUsado)}
                  </td>
                  <td className="px-5 py-3 text-right text-sm" style={{ fontFamily: 'var(--mono)', color: 'var(--accent)' }}>
                    {formatNumber(row.alcance)}
                  </td>
                  <td className="px-5 py-3 text-right text-sm" style={{ fontFamily: 'var(--mono)', color: 'var(--text-dim)' }}>
                    {formatBRL(row.cpm)}
                  </td>
                  <td className="px-5 py-3 text-right text-sm" style={{ fontFamily: 'var(--mono)', color: 'var(--green)' }}>
                    {formatPercent(row.ctr)}
                  </td>
                  <td className="px-5 py-3 text-right text-sm" style={{ fontFamily: 'var(--mono)', color: 'var(--text-dim)' }}>
                    {formatNumber(row.impressions)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
