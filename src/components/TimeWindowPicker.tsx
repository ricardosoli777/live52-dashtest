import type { TimeWindow } from '../types';

const OPTIONS: { value: TimeWindow; label: string }[] = [
  { value: 'today', label: 'Hoje' },
  { value: 'yesterday', label: 'Ontem' },
  { value: '7d', label: '7 dias' },
  { value: '14d', label: '14 dias' },
  { value: '30d', label: '30 dias' },
  { value: 'this_month', label: 'Este mês' },
  { value: 'last_month', label: 'Mês passado' },
];

interface Props {
  value: TimeWindow;
  onChange: (v: TimeWindow) => void;
}

export default function TimeWindowPicker({ value, onChange }: Props) {
  return (
    <div className="flex gap-1 flex-wrap">
      {OPTIONS.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className="px-3 py-1.5 rounded-lg text-xs transition-colors border"
          style={{
            fontFamily: 'var(--mono)',
            fontSize: '12px',
            background: value === opt.value ? 'var(--surface-alt)' : 'transparent',
            borderColor: value === opt.value ? 'var(--border-light)' : 'transparent',
            color: value === opt.value ? 'var(--text)' : 'var(--text-muted)',
          }}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
