import { useState, useEffect, useCallback } from 'react';
import { fetchKPIs, fetchTimeseries, fetchCampaigns, fetchAds } from '../lib/api';
import type { KPIs, TimeseriesPoint, CampaignRow, AdRow, DateRange, TimeWindow } from '../types';
import { format, subDays, startOfMonth, endOfMonth, subMonths } from 'date-fns';
import { toZonedTime } from 'date-fns-tz';

const TZ = 'America/Sao_Paulo';

function getDateRange(window: TimeWindow): DateRange {
  const now = toZonedTime(new Date(), TZ);
  const fmt = (d: Date) => format(d, 'yyyy-MM-dd');

  switch (window) {
    case 'today':
      return { startDate: fmt(now), endDate: fmt(now) };
    case 'yesterday': {
      const y = subDays(now, 1);
      return { startDate: fmt(y), endDate: fmt(y) };
    }
    case '7d':
      return { startDate: fmt(subDays(now, 6)), endDate: fmt(now) };
    case '14d':
      return { startDate: fmt(subDays(now, 13)), endDate: fmt(now) };
    case '30d':
      return { startDate: fmt(subDays(now, 29)), endDate: fmt(now) };
    case 'this_month':
      return { startDate: fmt(startOfMonth(now)), endDate: fmt(now) };
    case 'last_month': {
      const prev = subMonths(now, 1);
      return { startDate: fmt(startOfMonth(prev)), endDate: fmt(endOfMonth(prev)) };
    }
    default:
      return { startDate: fmt(subDays(now, 6)), endDate: fmt(now) };
  }
}

export function useMetaAdsData(window: TimeWindow, customRange?: DateRange) {
  const [kpis, setKpis] = useState<KPIs | null>(null);
  const [timeseries, setTimeseries] = useState<TimeseriesPoint[]>([]);
  const [campaigns, setCampaigns] = useState<CampaignRow[]>([]);
  const [ads, setAds] = useState<AdRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const range = window === 'custom' && customRange ? customRange : getDateRange(window);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [k, t, c, a] = await Promise.all([
        fetchKPIs(range.startDate, range.endDate),
        fetchTimeseries(range.startDate, range.endDate),
        fetchCampaigns(range.startDate, range.endDate),
        fetchAds(range.startDate, range.endDate),
      ]);
      setKpis(k);
      setTimeseries(t);
      setCampaigns(c);
      setAds(a);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar dados');
    } finally {
      setLoading(false);
    }
  }, [range.startDate, range.endDate]);

  useEffect(() => {
    load();
  }, [load]);

  return { kpis, timeseries, campaigns, ads, loading, error, dateRange: range, reload: load };
}
