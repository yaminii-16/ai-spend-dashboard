import { compact } from '../lib/format';
import type { ToolSummary } from '../lib/aggregate';
import type { Route } from '../route';

interface Props {
  route: Route;
  tools: ToolSummary[];
  go: (r: Route) => void;
}

const icon = (d: string[]) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d.map(p => (
      <path key={p} d={p} />
    ))}
  </svg>
);

export function Sidebar({ route, tools, go }: Props) {
  return (
    <nav className="nav" aria-label="Dashboard sections">
      <button className={`top ${route.kind === 'home' ? 'on' : ''}`} onClick={() => go({ kind: 'home' })}>
        {icon(['M3 11l9-8 9 8', 'M5 10v10h14V10'])}
        Home
      </button>
      <button className={`top ${route.kind === 'all' ? 'on' : ''}`} onClick={() => go({ kind: 'all' })}>
        {icon(['M8 6h13', 'M8 12h13', 'M8 18h13', 'M3 6h.01', 'M3 12h.01', 'M3 18h.01'])}
        All Transactions
      </button>
      <button className={`top ${route.kind === 'add' ? 'on' : ''}`} onClick={() => go({ kind: 'add' })}>
        {icon(['M12 5v14', 'M5 12h14'])}
        Add payment
      </button>
      <div className="label">Tools</div>
      {tools.map(t => (
        <button key={t.tool} className={`tool ${route.kind === 'tool' && route.tool === t.tool ? 'on' : ''}`} onClick={() => go({ kind: 'tool', tool: t.tool })}>
          <span>{t.tool}</span>
          <span className="amt">{compact(t.sub + t.topup)}</span>
        </button>
      ))}
    </nav>
  );
}
