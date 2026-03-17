import type { Env } from '../../lib/types';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url);
  const startDate = url.searchParams.get('startDate');
  const endDate = url.searchParams.get('endDate');

  if (!startDate || !endDate) {
    return Response.json({ error: 'startDate and endDate required' }, { status: 400 });
  }

  const db = env.DB;

  const row = await db
    .prepare(
      `SELECT
        COALESCE(SUM(spend), 0) AS spend,
        COALESCE(SUM(reach), 0) AS reach,
        COALESCE(SUM(impressions), 0) AS impressions,
        COALESCE(SUM(inline_link_clicks), 0) AS link_clicks
      FROM meta_ad_metrics
      WHERE date_ref BETWEEN ?1 AND ?2`
    )
    .bind(startDate, endDate)
    .first();

  const spend = Number(row?.spend ?? 0);
  const reach = Number(row?.reach ?? 0);
  const impressions = Number(row?.impressions ?? 0);
  const linkClicks = Number(row?.link_clicks ?? 0);

  const cpm = impressions > 0 ? (spend / impressions) * 1000 : 0;
  const ctr = impressions > 0 ? (linkClicks / impressions) * 100 : 0;
  const frequencia = reach > 0 ? impressions / reach : 0;

  return Response.json({
    valorUsado: spend,
    alcance: reach,
    ctr: Math.round(ctr * 100) / 100,
    cpm: Math.round(cpm * 100) / 100,
    frequencia: Math.round(frequencia * 100) / 100,
  });
};
