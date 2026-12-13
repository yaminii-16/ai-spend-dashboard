export interface Kpi {
  label: string;
  value: string;
  sub: string;
}

export function Kpis({ items }: { items: Kpi[] }) {
  return (
    <div className="kpis">
      {items.map(k => (
        <div className="kpi" key={k.label}>
          <div className="l">{k.label}</div>
          <div className="v">{k.value}</div>
          <div className="s">{k.sub}</div>
        </div>
      ))}
    </div>
  );
}
