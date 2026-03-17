import type { KPIs, TimeseriesPoint, CampaignRow, AdRow, FinanceiroData } from '../types';

const BASE = '/api/metrics';

async function fetchJSON<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

function qs(startDate: string, endDate: string): string {
  return `?startDate=${startDate}&endDate=${endDate}`;
}

export function fetchKPIs(startDate: string, endDate: string) {
  return fetchJSON<KPIs>(`${BASE}/kpis${qs(startDate, endDate)}`);
}

export function fetchTimeseries(startDate: string, endDate: string) {
  return fetchJSON<TimeseriesPoint[]>(`${BASE}/timeseries${qs(startDate, endDate)}`);
}

export function fetchCampaigns(startDate: string, endDate: string) {
  return fetchJSON<CampaignRow[]>(`${BASE}/campaigns${qs(startDate, endDate)}`);
}

export function fetchAds(startDate: string, endDate: string) {
  return fetchJSON<AdRow[]>(`${BASE}/ads${qs(startDate, endDate)}`);
}

export function fetchFinanceiro() {
  return fetchJSON<FinanceiroData>(`${BASE}/financeiro`);
}
