import type { Env } from './types';

const API_VERSION = 'v21.0';
const BASE = `https://graph.facebook.com/${API_VERSION}`;

// --- Helpers ---

function extractResults(actions: any[]): number {
  if (!actions) return 0;
  const priority = ['lead', 'onsite_conversion.lead_grouped', 'omni_purchase'];
  for (const type of priority) {
    const found = actions.find((a: any) => a.action_type === type);
    if (found) return parseInt(found.value, 10);
  }
  return 0;
}

function extractCostPerResult(costPerAction: any[]): number {
  if (!costPerAction) return 0;
  const priority = ['lead', 'onsite_conversion.lead_grouped', 'omni_purchase'];
  for (const type of priority) {
    const found = costPerAction.find((a: any) => a.action_type === type);
    if (found) return parseFloat(found.value);
  }
  return 0;
}

// --- API Calls ---

export interface InsightRow {
  ad_id: string;
  ad_name: string;
  adset_id: string;
  adset_name: string;
  campaign_id: string;
  campaign_name: string;
  spend: number;
  impressions: number;
  cpm: number;
  clicks: number;
  ctr: number;
  reach: number;
  frequency: number;
  actions_results: number;
  cost_per_result: number;
  inline_link_clicks: number;
  inline_link_click_ctr: number;
  date_ref: string;
}

export async function fetchMetaInsights(
  env: Env,
  startDate: string,
  endDate: string
): Promise<InsightRow[]> {
  const fields = [
    'ad_id', 'ad_name', 'adset_id', 'adset_name',
    'campaign_id', 'campaign_name', 'spend', 'impressions',
    'cpm', 'clicks', 'ctr', 'reach', 'frequency',
    'actions', 'cost_per_action_type',
    'inline_link_clicks', 'inline_link_click_ctr',
  ].join(',');

  const params = new URLSearchParams({
    access_token: env.META_ACCESS_TOKEN,
    level: 'ad',
    time_increment: '1',
    fields,
    limit: '500',
    time_range: JSON.stringify({ since: startDate, until: endDate }),
  });

  let url: string | null = `${BASE}/${env.META_AD_ACCOUNT_ID}/insights?${params}`;
  const rows: InsightRow[] = [];

  while (url) {
    const res = await fetch(url);
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Meta API error ${res.status}: ${text}`);
    }
    const json: any = await res.json();

    for (const d of json.data ?? []) {
      rows.push({
        ad_id: d.ad_id,
        ad_name: d.ad_name ?? '',
        adset_id: d.adset_id ?? '',
        adset_name: d.adset_name ?? '',
        campaign_id: d.campaign_id,
        campaign_name: d.campaign_name ?? '',
        spend: parseFloat(d.spend ?? '0'),
        impressions: parseInt(d.impressions ?? '0', 10),
        cpm: parseFloat(d.cpm ?? '0'),
        clicks: parseInt(d.clicks ?? '0', 10),
        ctr: parseFloat(d.ctr ?? '0'),
        reach: parseInt(d.reach ?? '0', 10),
        frequency: parseFloat(d.frequency ?? '0'),
        actions_results: extractResults(d.actions),
        cost_per_result: extractCostPerResult(d.cost_per_action_type),
        inline_link_clicks: parseInt(d.inline_link_clicks ?? '0', 10),
        inline_link_click_ctr: parseFloat(d.inline_link_click_ctr ?? '0'),
        date_ref: d.date_start,
      });
    }

    url = json.paging?.next ?? null;
  }

  return rows;
}

export interface AccountInfo {
  account_id: string;
  name: string;
  currency: string;
  timezone_name: string;
}

export async function fetchAccountInfo(env: Env): Promise<AccountInfo> {
  const params = new URLSearchParams({
    access_token: env.META_ACCESS_TOKEN,
    fields: 'name,currency,timezone_name,account_id',
  });

  const res = await fetch(`${BASE}/${env.META_AD_ACCOUNT_ID}?${params}`);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Meta API error ${res.status}: ${text}`);
  }
  return res.json();
}

export interface MonthlySpend {
  month_start: string;
  month_end: string;
  spend: number;
}

export async function fetchMonthlySpend(env: Env): Promise<MonthlySpend[]> {
  const params = new URLSearchParams({
    access_token: env.META_ACCESS_TOKEN,
    level: 'account',
    time_increment: 'monthly',
    fields: 'spend',
    time_range: JSON.stringify({ since: '2025-01-01', until: new Date().toISOString().split('T')[0] }),
  });

  const res = await fetch(`${BASE}/${env.META_AD_ACCOUNT_ID}/insights?${params}`);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Meta API error ${res.status}: ${text}`);
  }
  const json: any = await res.json();

  return (json.data ?? []).map((d: any) => ({
    month_start: d.date_start,
    month_end: d.date_stop,
    spend: parseFloat(d.spend ?? '0'),
  }));
}
