import { useState } from 'react';
import type { TimeWindow } from '../types';
import { useMetaAdsData } from '../hooks/useMetaAdsData';
import TimeWindowPicker from '../components/TimeWindowPicker';
import KPICards from '../components/KPICards';
import SpendChart from '../components/SpendChart';
import CampaignTable from '../components/CampaignTable';
import AdTable from '../components/AdTable';

export default function MetaAds() {
  const [window, setWindow] = useState<TimeWindow>('7d');
  const { kpis, timeseries, campaigns, ads, loading } = useMetaAdsData(window);

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="w-2 h-2 rounded-full bg-[var(--green)] pulse-dot" />
          <span className="text-xs" style={{ fontFamily: 'var(--mono)', color: 'var(--text-dim)' }}>
            Conta conectada
          </span>
        </div>
        <h1 className="text-2xl font-semibold text-[var(--text)] mb-1" style={{ fontFamily: 'var(--sans)' }}>
          Meta Ads
        </h1>
        <p className="text-sm" style={{ color: 'var(--text-dim)' }}>Relatório geral da conta</p>
      </div>

      {/* Time Window */}
      <TimeWindowPicker value={window} onChange={setWindow} />

      {/* KPIs */}
      <KPICards data={kpis} loading={loading} />

      {/* Chart */}
      <SpendChart data={timeseries} loading={loading} />

      {/* Tables */}
      <CampaignTable data={campaigns} loading={loading} />
      <AdTable data={ads} loading={loading} />
    </div>
  );
}
