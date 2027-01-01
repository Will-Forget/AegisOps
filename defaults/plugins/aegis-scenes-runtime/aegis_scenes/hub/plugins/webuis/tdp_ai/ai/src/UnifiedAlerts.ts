import { api } from '@aegisops/webui-contract-sdk';
type Entry = { count: number; threat_name?: string; threat_type?: string };
type Feed = {
  ok: boolean;
  error?: string;
  data?: { tdp: { rows: Entry[]; start_time: number; end_time: number; event_total: number } };
  trend?: { tdp?: number[]; labels?: string[]; threats?: [string, number][] };
  pagination?: { total: number };
  fetched_at?: number;
};
export async function unifiedAlerts(params: Record<string, string | number>, admin: boolean, en: boolean) {
  const end = Number(params.end_time) || Math.floor(Date.now() / 1000),
    start = Number(params.start_time) || end - Number(params.minutes) * 60;
  const windowParams = { start_time: start, end_time: end, _: params._ };
  const [primary, logs] = await Promise.allSettled([
    api.page.get('/dashboard', { params: { ...params, ...windowParams } }),
    admin ? api.get('/api/review/syslog/dashboard', { params: windowParams }) : Promise.resolve(null),
  ]);
  const feeds: Feed[] = [];
  const unavailable: string[] = [];
  for (const [i, result] of [primary, logs].entries()) {
    if (i === 1 && !admin) continue;
    const feed: Feed | undefined = result.status === 'fulfilled' ? result.value?.data : undefined;
    if (feed?.ok && Array.isArray(feed.data?.tdp?.rows)) feeds.push(feed);
    else if (i !== 0 || !feed?.error?.includes('尚未配置'))
      unavailable.push(i ? 'Syslog' : en ? 'Situation analysis' : '态势感知');
  }
  if (!feeds.length)
    throw new Error(
      unavailable.length
        ? en
          ? 'Alert sources unavailable'
          : '告警源暂不可用'
        : en
          ? 'No alert source configured'
          : '尚未配置告警源',
    );
  const counts = Array(13).fill(0),
    names = new Map<string, number>();
  const add = (name: string, n: number) => names.set(name, (names.get(name) || 0) + Number(n || 0));
  let events = 0,
    total = 0;
  const rows = feeds.flatMap((feed) => {
    const data = feed.data!.tdp,
      items = data.rows;
    events += Number(data.event_total ?? items.reduce((sum, r) => sum + r.count, 0));
    total += Number(feed.pagination?.total ?? items.length);
    feed.trend?.tdp?.forEach((n, i) => {
      if (i < 13) counts[i] += Number(n) || 0;
    });
    if (feed.trend?.threats?.length) feed.trend.threats.forEach(([name, n]) => add(name, n));
    else items.forEach((r) => add(r.threat_name || r.threat_type || '—', r.count));
    return items;
  });
  return {
    ok: true,
    data: { tdp: { rows, start_time: start, end_time: end, event_total: events } },
    pagination: { total },
    trend: {
      labels: feeds.find((f) => f.trend?.labels?.length === 13)?.trend?.labels,
      tdp: counts,
      threats: [...names.entries()],
    },
    fetched_at: Math.max(...feeds.map((f) => f.fetched_at || 0)),
    warning: unavailable.length
      ? unavailable.join(' / ') + (en ? ' unavailable · partial data' : ' 暂不可用 · 部分数据')
      : '',
  };
}
