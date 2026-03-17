import type { Env } from '../../lib/types';
import { yesterday, today } from '../../lib/date-utils';
import { fetchMetaInsights, fetchAccountInfo, fetchMonthlySpend } from '../../lib/meta-api';

const TAX_RATE = 0.1215;
const TAX_START = '2026-01-01';

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  try {
    // Auth
    const auth = request.headers.get('Authorization');
    if (auth !== `Bearer ${env.SYNC_SECRET}`) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const url = new URL(request.url);
    const startDate = url.searchParams.get('startDate') ?? yesterday();
    const endDate = url.searchParams.get('endDate') ?? today();

    const db = env.DB;

    // 1. Fetch + upsert ad metrics
    const insights = await fetchMetaInsights(env, startDate, endDate);

    if (insights.length > 0) {
      const stmts = insights.map((row) =>
        db
          .prepare(
            `INSERT INTO meta_ad_metrics (
              ad_id, ad_name, adset_id, adset_name, campaign_id, campaign_name,
              account_id, spend, impressions, cpm, clicks, ctr, reach, frequency,
              actions_results, cost_per_result, inline_link_clicks, inline_link_click_ctr, date_ref
            ) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11,?12,?13,?14,?15,?16,?17,?18,?19)
            ON CONFLICT(ad_id, date_ref) DO UPDATE SET
              ad_name=excluded.ad_name, adset_id=excluded.adset_id, adset_name=excluded.adset_name,
              campaign_id=excluded.campaign_id, campaign_name=excluded.campaign_name,
              account_id=excluded.account_id, spend=excluded.spend, impressions=excluded.impressions,
              cpm=excluded.cpm, clicks=excluded.clicks, ctr=excluded.ctr, reach=excluded.reach,
              frequency=excluded.frequency, actions_results=excluded.actions_results,
              cost_per_result=excluded.cost_per_result, inline_link_clicks=excluded.inline_link_clicks,
              inline_link_click_ctr=excluded.inline_link_click_ctr, synced_at=datetime('now')`
          )
          .bind(
            row.ad_id, row.ad_name, row.adset_id, row.adset_name,
            row.campaign_id, row.campaign_name,
            env.META_AD_ACCOUNT_ID, row.spend, row.impressions, row.cpm,
            row.clicks, row.ctr, row.reach, row.frequency,
            row.actions_results, row.cost_per_result,
            row.inline_link_clicks, row.inline_link_click_ctr, row.date_ref
          )
      );

      for (let i = 0; i < stmts.length; i += 100) {
        await db.batch(stmts.slice(i, i + 100));
      }
    }

    // 2. Fetch + upsert account info
    const acct = await fetchAccountInfo(env);
    await db
      .prepare(
        `INSERT INTO meta_account (account_id, name, currency, timezone)
         VALUES (?1, ?2, ?3, ?4)
         ON CONFLICT(account_id) DO UPDATE SET
           name=excluded.name, currency=excluded.currency,
           timezone=excluded.timezone, updated_at=datetime('now')`
      )
      .bind(acct.account_id, acct.name, acct.currency, acct.timezone_name)
      .run();

    // 3. Fetch monthly spend + calc tax + upsert financeiro
    const monthly = await fetchMonthlySpend(env);
    const finStmts = monthly.map((m) => {
      let tax = 0;
      let total = m.spend;
      if (m.month_start >= TAX_START) {
        total = m.spend / (1 - TAX_RATE);
        tax = total - m.spend;
      }
      return db
        .prepare(
          `INSERT INTO meta_financeiro (account_id, month_start, month_end, spend, tax, total)
           VALUES (?1, ?2, ?3, ?4, ?5, ?6)
           ON CONFLICT(account_id, month_start) DO UPDATE SET
             month_end=excluded.month_end, spend=excluded.spend,
             tax=excluded.tax, total=excluded.total, updated_at=datetime('now')`
        )
        .bind(acct.account_id, m.month_start, m.month_end, m.spend, tax, total);
    });

    if (finStmts.length > 0) {
      await db.batch(finStmts);
    }

    return Response.json({
      success: true,
      synced: insights.length,
      financeiro: monthly.length,
      dateRange: { startDate, endDate },
    });
  } catch (err: any) {
    return Response.json(
      { error: err.message, stack: err.stack },
      { status: 500 }
    );
  }
};
