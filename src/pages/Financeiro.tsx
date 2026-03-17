import { useState, useEffect } from 'react';
import { fetchFinanceiro } from '../lib/api';
import { formatBRL, formatDateBR } from '../lib/format';
import type { FinanceiroData, FinanceiroMonth } from '../types';

const MONTH_NAMES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

function getMonthLabel(monthStart: string): string {
  const [, m] = monthStart.split('-');
  return MONTH_NAMES[parseInt(m, 10) - 1];
}

function getYear(monthStart: string): string {
  return monthStart.split('-')[0];
}

export default function Financeiro() {
  const [data, setData] = useState<FinanceiroData | null>(null);
  const [loading, setLoading] = useState(true);
  const [filterYear, setFilterYear] = useState<string | null>(null);
  const [filterMonth, setFilterMonth] = useState<number | null>(null);

  useEffect(() => {
    fetchFinanceiro()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  const filteredMonths: FinanceiroMonth[] = data
    ? data.months.filter((m) => {
        const year = getYear(m.monthStart);
        const month = parseInt(m.monthStart.split('-')[1], 10);
        if (filterYear && year !== filterYear) return false;
        if (filterMonth !== null && month !== filterMonth) return false;
        return true;
      })
    : [];

  const totalSpend = filteredMonths.reduce((s, m) => s + m.spend, 0);
  const totalTax = filteredMonths.reduce((s, m) => s + m.tax, 0);
  const totalTotal = filteredMonths.reduce((s, m) => s + m.total, 0);
  const maxSpend = Math.max(...filteredMonths.map((m) => m.spend), 1);

  const years = data ? [...new Set(data.months.map((m) => getYear(m.monthStart)))].sort() : [];

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        {data && (
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-[var(--green)] pulse-dot" />
            <span className="text-xs" style={{ fontFamily: 'var(--mono)', color: 'var(--text-dim)' }}>
              {data.account.name}
            </span>
          </div>
        )}
        <h1 className="text-2xl font-semibold text-[var(--text)] mb-1" style={{ fontFamily: 'var(--sans)' }}>
          Financeiro
        </h1>
        <p className="text-sm" style={{ color: 'var(--text-dim)' }}>Gasto mensal + impostos</p>
      </div>

      {/* Filters */}
      <div className="flex gap-1 flex-wrap">
        {MONTH_NAMES.map((name, i) => (
          <button
            key={name}
            onClick={() => setFilterMonth(filterMonth === i + 1 ? null : i + 1)}
            className="px-3 py-1.5 rounded-lg text-xs transition-colors border"
            style={{
              fontFamily: 'var(--mono)',
              fontSize: '12px',
              background: filterMonth === i + 1 ? 'var(--surface-alt)' : 'transparent',
              borderColor: filterMonth === i + 1 ? 'var(--border-light)' : 'transparent',
              color: filterMonth === i + 1 ? 'var(--text)' : 'var(--text-muted)',
            }}
          >
            {name}
          </button>
        ))}
        <div className="w-px bg-[var(--border)] mx-1" />
        {years.map((y) => (
          <button
            key={y}
            onClick={() => setFilterYear(filterYear === y ? null : y)}
            className="px-3 py-1.5 rounded-lg text-xs transition-colors border"
            style={{
              fontFamily: 'var(--mono)',
              fontSize: '12px',
              background: filterYear === y ? 'var(--surface-alt)' : 'transparent',
              borderColor: filterYear === y ? 'var(--border-light)' : 'transparent',
              color: filterYear === y ? 'var(--text)' : 'var(--text-muted)',
            }}
          >
            {y}
          </button>
        ))}
        <button
          onClick={() => {
            setFilterYear(null);
            setFilterMonth(null);
          }}
          className="px-3 py-1.5 rounded-lg text-xs transition-colors border"
          style={{
            fontFamily: 'var(--mono)',
            fontSize: '12px',
            background: !filterYear && filterMonth === null ? 'var(--surface-alt)' : 'transparent',
            borderColor: !filterYear && filterMonth === null ? 'var(--border-light)' : 'transparent',
            color: !filterYear && filterMonth === null ? 'var(--text)' : 'var(--text-muted)',
          }}
        >
          Tudo
        </button>
      </div>

      {/* Summary Cards */}
      {!loading && (
        <div className="grid grid-cols-3 gap-4">
          <div className="fade-up rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-[var(--accent-dim)] to-transparent" />
            <div className="relative">
              <p className="text-[10px] font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--text-muted)' }}>
                GASTO
              </p>
              <p className="text-2xl font-bold" style={{ fontFamily: 'var(--mono)', color: 'var(--accent)' }}>
                {formatBRL(totalSpend)}
              </p>
            </div>
          </div>
          <div className="fade-up rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 relative overflow-hidden" style={{ animationDelay: '0.04s' }}>
            <div className="absolute inset-0 bg-gradient-to-br from-[var(--amber-dim)] to-transparent" />
            <div className="relative">
              <p className="text-[10px] font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--text-muted)' }}>
                IMPOSTOS
              </p>
              <p className="text-2xl font-bold" style={{ fontFamily: 'var(--mono)', color: 'var(--amber)' }}>
                {formatBRL(totalTax)}
              </p>
            </div>
          </div>
          <div className="fade-up rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 relative overflow-hidden" style={{ animationDelay: '0.08s' }}>
            <div className="absolute inset-0 bg-gradient-to-br from-[var(--red-dim)] to-transparent" />
            <div className="relative">
              <p className="text-[10px] font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--text-muted)' }}>
                TOTAL COBRADO
              </p>
              <p className="text-2xl font-bold" style={{ fontFamily: 'var(--mono)', color: 'var(--red)' }}>
                {formatBRL(totalTotal)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Monthly Table */}
      <div className="fade-up rounded-xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden" style={{ animationDelay: '0.16s' }}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[var(--border)]">
                {['Mês', 'Gasto', 'Impostos', 'Total'].map((h) => (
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
              {loading
                ? Array.from({ length: 3 }).map((_, i) => (
                    <tr key={i} className="border-b border-[var(--border)]">
                      {Array.from({ length: 4 }).map((_, j) => (
                        <td key={j} className="px-5 py-3">
                          <div className="h-4 w-20 rounded bg-[var(--surface-alt)] animate-pulse" />
                        </td>
                      ))}
                    </tr>
                  ))
                : filteredMonths.map((row, i) => (
                    <tr
                      key={row.monthStart}
                      className="border-b border-[var(--border)] transition-colors hover:bg-[var(--surface-alt)] fade-up"
                      style={{ animationDelay: `${0.2 + i * 0.04}s` }}
                    >
                      <td className="px-5 py-3 text-sm" style={{ fontFamily: 'var(--mono)', color: 'var(--text)' }}>
                        {getMonthLabel(row.monthStart)} {getYear(row.monthStart)}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <span className="text-sm text-right" style={{ fontFamily: 'var(--mono)', color: 'var(--accent)', minWidth: '100px' }}>
                            {formatBRL(row.spend)}
                          </span>
                          <div className="flex-1 h-2 rounded-full bg-[var(--surface-alt)] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[var(--accent)]"
                              style={{ width: `${(row.spend / maxSpend) * 100}%`, transition: 'width 0.5s ease' }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-right text-sm" style={{ fontFamily: 'var(--mono)', color: 'var(--amber)' }}>
                        {formatBRL(row.tax)}
                      </td>
                      <td className="px-5 py-3 text-right text-sm" style={{ fontFamily: 'var(--mono)', color: 'var(--red)' }}>
                        {formatBRL(row.total)}
                      </td>
                    </tr>
                  ))}
              {/* Total row */}
              {!loading && filteredMonths.length > 0 && (
                <tr className="bg-[var(--surface-alt)]">
                  <td className="px-5 py-3 text-sm font-semibold" style={{ color: 'var(--text)' }}>Total</td>
                  <td className="px-5 py-3 text-right text-sm font-semibold" style={{ fontFamily: 'var(--mono)', color: 'var(--accent)' }}>
                    {formatBRL(totalSpend)}
                  </td>
                  <td className="px-5 py-3 text-right text-sm font-semibold" style={{ fontFamily: 'var(--mono)', color: 'var(--amber)' }}>
                    {formatBRL(totalTax)}
                  </td>
                  <td className="px-5 py-3 text-right text-sm font-semibold" style={{ fontFamily: 'var(--mono)', color: 'var(--red)' }}>
                    {formatBRL(totalTotal)}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Timestamp */}
      {data && (
        <p className="text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'var(--mono)' }}>
          Atualizado em {formatDateBR(data.updatedAt.split('T')[0])}{' '}
          {data.updatedAt.split('T')[1]?.substring(0, 5) ?? ''}
        </p>
      )}
    </div>
  );
}
