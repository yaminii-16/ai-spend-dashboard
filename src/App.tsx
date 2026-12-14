import { useMemo, useState } from 'react';
import { Header } from './components/Header';
import { ALL_TIME, RangePicker, type Range } from './components/RangePicker';
import { Sidebar } from './components/Sidebar';
import { inRange, perTool } from './lib/aggregate';
import { modelsFor } from './models';
import { useRoute } from './route';
import { useDashboardData } from './useDashboardData';
import { AddPaymentView } from './views/AddPaymentView';
import { AllView } from './views/AllView';
import { HomeView } from './views/HomeView';
import { ModelsView } from './views/ModelsView';
import { ToolView } from './views/ToolView';

export function App() {
  const data = useDashboardData();
  const [route, go] = useRoute();
  const [range, setRange] = useState<Range>(ALL_TIME);

  const rows = useMemo(() => inRange(data.txns, range), [data.txns, range]);
  const txnDays = useMemo(() => new Set(data.txns.map(t => t.date)), [data.txns]);
  const sidebarTools = useMemo(() => perTool(rows, data.tools), [rows, data.tools]);

  const toolExists = route.kind !== 'tool' || data.tools.includes(route.tool);
  const toolModels = route.kind === 'tool' ? modelsFor(route.tool) : [];
  const showModels = route.kind === 'tool' && route.view === 'models' && toolModels.length > 0;
  const title = route.kind === 'home' ? 'Home' : route.kind === 'all' ? 'All Transactions' : route.kind === 'add' ? 'Add payment' : route.tool;

  return (
    <div className="app">
      <Header rate={data.rate} reminders={data.reminders} noRemindersTab={data.noRemindersTab} today={data.today} />
      <div className="body">
        <Sidebar route={route} tools={sidebarTools} go={go} />
        <main>
          {data.status === 'loading' && <div className="loading">Reading the sheet…</div>}
          {data.status === 'error' && (
            <div className="error">
              {data.error}
              <div style={{ marginTop: 10 }}>
                <button className="btn big" onClick={data.reload}>Try again</button>
              </div>
            </div>
          )}
          {data.status === 'ready' && (
            <>
              <div className="page-head">
                <div className="title-row">
                  <h1>{toolExists ? title : 'Tool not found'}</h1>
                  {route.kind === 'tool' && toolExists && toolModels.length > 0 && (
                    <div className="seg">
                      <button className={showModels ? '' : 'on'} onClick={() => go({ kind: 'tool', tool: route.tool })}>Spend</button>
                      <button className={showModels ? 'on' : ''} onClick={() => go({ kind: 'tool', tool: route.tool, view: 'models' })}>Models</button>
                    </div>
                  )}
                </div>
                {!showModels && route.kind !== 'add' && <RangePicker range={range} onApply={setRange} txnDays={txnDays} firstDate={data.firstDate} lastDate={data.lastDate} today={data.today} />}
              </div>
              {rows.length === 0 && !showModels && route.kind !== 'add' && <div className="notice">No transactions in the dates picked. Pick another range, or choose Maximum to see everything.</div>}
              {route.kind === 'home' && <HomeView all={data.txns} rows={rows} tools={data.tools} range={range} today={data.today} openTool={tool => go({ kind: 'tool', tool })} />}
              {route.kind === 'all' && <AllView rows={rows} />}
              {route.kind === 'add' && <AddPaymentView txns={data.txns} tools={data.tools} reload={data.reload} />}
              {route.kind === 'tool' && toolExists && showModels && <ModelsView key={route.tool} groups={toolModels} />}
              {route.kind === 'tool' && toolExists && !showModels && (
                <ToolView key={route.tool} tool={route.tool} all={data.txns} rows={rows} range={range} today={data.today} rules={data.rules} />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
