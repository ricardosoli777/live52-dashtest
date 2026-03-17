import { NavLink } from 'react-router-dom';

export default function Sidebar() {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
      isActive
        ? 'bg-[var(--surface-alt)] text-[var(--text)] border border-[var(--border-light)]'
        : 'text-[var(--text-dim)] hover:text-[var(--text)] hover:bg-[var(--surface)]'
    }`;

  return (
    <aside
      className="fixed top-0 left-0 h-screen flex flex-col border-r border-[var(--border)] bg-[var(--surface)]"
      style={{ width: 'var(--sidebar-w)' }}
    >
      <div className="px-4 py-5 border-b border-[var(--border)]">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[var(--accent-dim)] flex items-center justify-center text-xs font-bold text-[var(--accent)]">
            B
          </div>
          <div>
            <p className="text-sm font-medium text-[var(--text)]">Meta Dashboard</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4">
        <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-widest text-[var(--text-muted)]">
          Relatórios
        </p>
        <div className="flex flex-col gap-1">
          <NavLink to="/meta-ads" className={linkClass}>
            <span className="text-base">▶</span>
            <span style={{ fontFamily: 'var(--sans)' }}>Meta Ads</span>
          </NavLink>
          <NavLink to="/financeiro" className={linkClass}>
            <span className="text-base">$</span>
            <span style={{ fontFamily: 'var(--sans)' }}>Financeiro</span>
          </NavLink>
        </div>
      </nav>

      <div className="px-4 py-3 border-t border-[var(--border)]">
        <p className="text-[10px] text-[var(--text-muted)]">Meta Marketing API</p>
      </div>
    </aside>
  );
}
