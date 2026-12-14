import { useState } from 'react';
import type { ModelGroup } from '../models';

export function ModelsView({ groups }: { groups: ModelGroup[] }) {
  const [type, setType] = useState(groups[0].type);
  const group = groups.find(g => g.type === type) ?? groups[0];

  return (
    <section className="card models">
      <div className="pills" style={{ marginTop: 0 }}>
        {groups.map(g => (
          <button key={g.type} className={`pill ${g.type === group.type ? 'on' : ''}`} onClick={() => setType(g.type)}>
            {g.type} <b>· {g.names.length}</b>
          </button>
        ))}
      </div>
      <ul className="model-list">
        {group.names.map(n => (
          <li key={n}>{n}</li>
        ))}
      </ul>
    </section>
  );
}
