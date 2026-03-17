import type { Env } from '../../lib/types';

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  const db = env.DB;

  const account = await db
    .prepare(`SELECT account_id, name, currency, timezone FROM meta_account LIMIT 1`)
    .first();

  const { results: months } = await db
    .prepare(
      `SELECT month_start, spend, tax, total, updated_at
       FROM meta_financeiro
       ORDER BY month_start ASC`
    )
    .all();

  const latestUpdate = months && months.length > 0 ? (months[months.length - 1] as any).updated_at : null;

  return Response.json({
    account: account
      ? {
          name: account.name,
          accountId: account.account_id,
          currency: account.currency,
          timezone: account.timezone,
        }
      : { name: '', accountId: '', currency: 'BRL', timezone: 'America/Sao_Paulo' },
    months: (months ?? []).map((m: any) => ({
      monthStart: m.month_start,
      spend: Number(m.spend),
      tax: Number(m.tax),
      total: Number(m.total),
    })),
    updatedAt: latestUpdate ?? new Date().toISOString(),
  });
};
