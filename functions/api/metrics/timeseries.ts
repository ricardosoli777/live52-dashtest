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
      `SELECT date_ref AS date, COALESCE(SUM(spend), 0) AS valorUsado
       FROM meta_ad_metrics
       WHERE date_ref BETWEEN ?1 AND ?2
       GROUP BY date_ref
       ORDER BY date_ref ASC`
    )
    .bind(startDate, endDate)
    .all();

  return Response.json(
    (results ?? []).map((r: any) => ({
      date: r.date,
      valorUsado: Number(r.valorUsado),
    }))
  );
};
