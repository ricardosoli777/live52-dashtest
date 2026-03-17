import type { Env } from '../../lib/types';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url);
  const startDate = url.searchParams.get('startDate');
  const endDate = url.searchParams.get('endDate');

  if (!startDate || !endDate) {
    return Response.json({ error: 'startDate and endDate required' }, { status: 400 });
  }

  const { results } = await env.DB
    .prepare(
      `SELECT
        campaign_id,
        campaign_name,
        COALESCE(SUM(spend), 0) AS spend,
        COALESCE(SUM(reach), 0) AS reach,
        COALESCE(SUM(impressions), 0) AS impressions,
        COALESCE(SUM(inline_link_clicks), 0) AS link_clicks,
        COALESCE(SUM(actions_results), 0) AS results,
        COALESCE(SUM(cost_per_result * actions_results), 0) AS total_cost_results
      FROM meta_ad_metrics
      WHERE date_ref BETWEEN ?1 AND ?2
      GROUP BY campaign_id
      ORDER BY spend DESC`
    )
    .bind(startDate, endDate)
    .all();

  return Response.json(
    (results ?? []).map((r: any) => {
      const impressions = Number(r.impressions);
      const spend = Number(r.spend);
      const linkClicks = Number(r.link_clicks);
      const resultados = Number(r.results);
      return {
        campaignId: r.campaign_id,
        campaignName: r.campaign_name,
        valorUsado: spend,
        alcance: Number(r.reach),
        cpm: impressions > 0 ? Math.round(((spend / impressions) * 1000) * 100) / 100 : 0,
        ctr: impressions > 0 ? Math.round(((linkClicks / impressions) * 100) * 100) / 100 : 0,
        resultados,
        custoPorResultado: resultados > 0 ? Math.round((Number(r.total_cost_results) / resultados) * 100) / 100 : 0,
      };
    })
  );
};
