import { api } from '@aegisops/webui-contract-sdk';
import { useEffect, useId, useRef, useState } from 'react';

type SourceDevice = { name?: string; vendor?: string; storage_key?: string; adapter?: string };
export type AlertSource = {
  _source_device?: SourceDevice;
  device_name?: string;
  vendor?: string;
  demoIndex?: number;
  syslog_peer?: string;
};
type Alert = AlertSource & {
  ip: string;
  count: number;
  severity?: string;
  ai_status?: string;
  first_time?: number;
  last_time?: number;
  threat_type?: string;
  threat_name?: string;
};
const marks = {
  activity: [
    '#ff8665',
    '#e63361',
    <>
      <rect x="1" y="2" width="22" height="20" rx="6" />
      <path d="M4 12h4l2-6 4 12 2-6h4" fill="none" stroke="white" strokeWidth="2" />
    </>,
  ],
  shield: [
    '#4cbcff',
    '#2364e6',
    <>
      <path d="M12 1 22 5v6q0 8-10 12Q2 19 2 11V5Z" />
      <path d="m7 11 3 3 6-6" stroke="white" strokeWidth="2.5" fill="none" />
    </>,
  ],
  chart: [
    '#40d3c2',
    '#058aa0',
    <>
      <rect x="1" y="12" width="6" height="10" rx="2" opacity=".6" />
      <rect x="9" y="2" width="6" height="20" rx="2" />
      <rect x="17" y="7" width="6" height="15" rx="2" opacity=".8" />
    </>,
  ],
  bot: [
    '#ac7fff',
    '#663de6',
    <>
      <path d="M11 3h2v5h-2zM0 11h4v6H0zm20 0h4v6h-4z" />
      <circle cx="12" cy="3" r="2.5" />
      <rect x="2" y="6" width="20" height="16" rx="7" />
      <path d="M8 12v3m8-3v3" stroke="white" strokeWidth="2.5" />
    </>,
  ],
  spark: [
    '#ffc143',
    '#ed7809',
    <>
      <path d="m10 3 2.7 7L20 13l-7.3 2.8L10 23l-3-7-7-3 7-3Z" />
      <path d="m19 0 1.5 4L24 5l-3.5 1.5L19 10l-1.5-3.5L14 5l3.5-1Z" />
    </>,
  ],
  rate: [
    '#3cd99e',
    '#00866d',
    <>
      <path d="M10.5 1a11 11 0 1 0 12.4 12.5H10.5Z" />
      <path opacity=".66" d="M13 1v10h10A11 11 0 0 0 13 1Z" />
    </>,
  ],
  clock: [
    '#59b7fa',
    '#3969dc',
    <>
      <circle cx="12" cy="12" r="11" />
      <path d="M12 5v7l4.5 3" strokeWidth="2.4" stroke="white" fill="none" />
    </>,
  ],
  report: [
    '#699ffb',
    '#5142d1',
    <>
      <path d="M3 4q0-3 3-3h9l6 6v13q0 3-3 3H6q-3 0-3-3Z" />
      <path d="M15 1v7h6Z" fill="white" opacity=".65" />
      <path d="M8 17v-3m4 3v-7m4 7v-5" stroke="white" strokeWidth="2" />
    </>,
  ],
};
export function ReviewMark({ kind, small = false }: { kind: string; small?: boolean }) {
  const id = useId();
  const [start, end, art] = marks[kind as keyof typeof marks] || marks.report;
  return (
    <span
      aria-hidden="true"
      data-review-mark={kind}
      className={small ? 'rv-mark rv-small' : 'rv-mark'}
      style={{ background: small ? 'transparent' : start + '1c' }}
    >
      <svg
        width={small ? 18 : 22}
        height={small ? 18 : 22}
        viewBox="0 0 24 24"
        fill={`url(#${id})`}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <defs>
          <linearGradient id={id} x2=".65" y2="1">
            <stop stopColor={start} />
            <stop offset="1" stopColor={end} />
          </linearGradient>
        </defs>
        {art}
      </svg>
    </span>
  );
}
const vendors: [RegExp, string, string, string, string][] = [
  [/threatbook|微步|\btdp\b|^tdp_|onesec|onesig/i, '微步在线', 'ThreatBook', 'threatbook-hd.svg', '#df5046'],
  [/sangfor|深信服/i, '深信服', 'Sangfor', 'sangfor-hd.png', '#3477dd'],
  [/qianxin|奇安信|skyeye|secgate/i, '奇安信', 'Qi-Anxin', 'qianxin-hd.png', '#5762da'],
  [/360|奇虎/i, '360 安全', '360 Security', '360-hd.svg', '#12aa77'],
  [/chaitin|长亭/i, '长亭科技', 'Chaitin', 'chaitin-hd.png', '#78a833'],
  [/huawei|华为/i, '华为云', 'Huawei Cloud', 'huaweicloud.png', '#db365e'],
  [/huorong|火绒/i, '火绒安全', 'Huorong', 'huorong-hd.png', '#ed8923'],
  [/qingteng|青藤/i, '青藤', 'Qingteng', 'qingteng.png', '#0d9bbd'],
  [/nsfocus|绿盟/i, '绿盟科技', 'NSFOCUS', 'nsfocus.png', '#1d9c97'],
  [/fortinet|fortigate/i, 'Fortinet', 'Fortinet', 'fortinet.svg', '#d33741'],
  [/paloalto|palo.alto/i, 'Palo Alto', 'Palo Alto', 'paloaltonetworks.svg', '#de6821'],
  [/cisco|思科/i, '思科', 'Cisco', 'cisco.svg', '#158fc0'],
];
const samples = ['TDP', 'SIP', '天眼', 'WAF', '雷池', '云防火墙', 'EDR'];
export function deviceOf(row: AlertSource, en: boolean) {
  const d = row._source_device;
  const example = row.demoIndex;
  const known =
    example !== undefined
      ? vendors[example % samples.length]
      : [d?.vendor, row.vendor, d?.storage_key, d?.adapter, d?.name, row.device_name].reduce<
          (typeof vendors)[number] | undefined
        >((v, value) => v || (value ? vendors.find(([rx]) => rx.test(value)) : undefined), undefined);
  const vendor = known?.[en ? 2 : 1] || d?.vendor || row.vendor || (en ? 'Unknown vendor' : '未知厂商');
  const name =
    example !== undefined
      ? `${samples[example % samples.length]} · ${en ? 'Demo' : '演示'}`
      : d?.name || row.device_name || d?.adapter || (en ? 'Unidentified' : '未标识设备');
  return { vendor, name, color: known?.[4] || '#7d8ea6', logo: known ? '/vendor-logos/' + known[3] : '' };
}
export function DeviceCell({ row, en }: { row: AlertSource; en: boolean }) {
  const d = deviceOf(row, en);
  return (
    <div className="rv-device" title={`${d.vendor} · ${d.name}`}>
      <span>{d.logo ? <img alt="" src={d.logo} /> : <ReviewMark kind="shield" small />}</span>
      <div>
        <strong>{d.vendor}</strong>
        <small>{d.name}</small>
      </div>
    </div>
  );
}
function stamp(time: number) {
  const d = new Date(time * 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}
export function AlertTime({ ts }: { ts?: number }) {
  if (!ts || !Number.isFinite(ts)) return <>—</>;
  const [date, time] = stamp(ts).split(' ');
  return (
    <time className="rv-time" dateTime={new Date(ts * 1000).toISOString()}>
      <small>{date}</small>
      <b>
        <ReviewMark kind="clock" small />
        {time}
      </b>
    </time>
  );
}
const paper = `.rv-paper{box-sizing:border-box;padding:28px;color:var(--dt-text,#162235);background:var(--dt-panel,#fff);font:14px/1.6 'Segoe UI','Microsoft YaHei',sans-serif;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}.rv-paper h2{font-size:23px;margin:0 0 6px;font-weight:700}.rv-paper h3{margin:22px 0 8px;font-weight:650;font-size:16px}.rv-paper p{margin:5px 0;color:var(--dt-text-mid,#425268)}.rv-paper small{font-size:11px;letter-spacing:.1em}.rv-paper table{width:100%;border-collapse:collapse;table-layout:fixed}.rv-paper th,.rv-paper td{padding:8px;text-align:left;border-bottom:1px solid var(--dt-border,#dce3eb);font-size:13px}.rv-paper th{background:var(--dt-panel-soft,#eff4f9)}.rv-paper tr{break-inside:avoid}.rv-paper .rv-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:10px;margin-top:20px}.rv-paper .rv-kpis div{border-radius:12px;background:var(--dt-panel-soft,#eff4f9);padding:12px}.rv-paper b{display:block;font-size:20px}.rv-paper .rv-warning{color:var(--dt-orange-text,#974500)}@media print{.rv-paper{padding:0}}`;
export const reviewStyles =
  paper +
  `
.rv-mark{display:inline-grid;place-items:center;width:32px;height:32px;border-radius:10px;flex:none;vertical-align:middle}.rv-mark.rv-small{width:18px;height:18px}
.rv-device,.rv-time b{display:flex;align-items:center;gap:9px}.rv-device>span{display:grid;place-items:center;flex:none;padding:5px;background:white;border-radius:10px;border:1px solid color-mix(in srgb,var(--rv-hue) 25%,white)}.rv-device img{width:23px;height:23px;object-fit:contain}.rv-device div{min-width:0}.rv-device :is(strong,small){display:block;overflow:hidden;text-overflow:ellipsis}.rv-device strong{color:color-mix(in srgb,var(--rv-hue) 55%,var(--dt-text));font-weight:650;font-size:13px}.rv-device small,.rv-time small{font-size:11px;color:var(--dt-text-mid)}.rv-device small{margin-top:4px}.rv-time{display:inline-grid;gap:4px}.rv-time b{gap:5px;font:600 13px/1.4 'Segoe UI',sans-serif;font-variant-numeric:tabular-nums;color:var(--dt-text)}.rv-time b svg{width:14px;height:14px}.rv-time b .rv-mark{width:14px;height:14px}
[data-tdp-table-scroll] tr[data-vendor]{background:linear-gradient(100deg,color-mix(in srgb,var(--rv-hue) 8%,var(--dt-panel)),var(--dt-panel) 65%)}[data-tdp-table-scroll] tr[data-vendor] td:first-child{box-shadow:inset 3px 0 var(--rv-hue)}[data-tdp-table-scroll] tbody tr[data-vendor]:hover{background:color-mix(in srgb,var(--rv-hue) 12%,var(--dt-panel))!important}
.review-time-chip,[data-tdp-stat]{background:var(--dt-panel-soft)!important;border-color:var(--dt-border)!important;color:var(--dt-text-mid)!important}
[data-tdp-stat]>span:last-child>span,[data-tdp-stat] small{color:var(--dt-text-mid)!important}
.rv-dialog .rv-main{background:var(--skin-buttonTo,var(--dt-control))!important;color:var(--skin-buttonText,var(--dt-control-text))!important}
.rv-dialog .rv-main:hover{filter:brightness(.96)}
.rv-daily{display:inline-flex;align-items:center;gap:7px;font-size:13px;font-weight:600;padding:0 13px;min-height:37px;border:1px solid var(--dt-border-strong);background:var(--dt-panel);color:var(--dt-text);border-radius:10px;cursor:pointer}.rv-daily:hover:not(:disabled){background:var(--dt-panel-soft)}.rv-daily:disabled{opacity:.55}.rv-dialog{margin:auto;padding:0;border:1px solid var(--dt-border);border-radius:18px;background:var(--dt-panel);color:var(--dt-text);width:min(830px,95vw);max-height:88dvh;overflow:auto;box-shadow:0 24px 80px #0a182d40}.rv-dialog::backdrop{background:#06112270;backdrop-filter:blur(3px)}.rv-dialog>header{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:8px;padding:14px 22px;position:sticky;top:0;background:var(--dt-panel);border-bottom:1px solid var(--dt-border)}.rv-dialog>header strong{margin-right:auto}.rv-dialog .rv-paper{min-width:480px}.rv-dialog>section{overflow-x:auto}.rv-dialog .rv-main{background:var(--dt-control);color:var(--dt-control-text)}
`;

type Snapshot = {
  warning?: string;
  start: number;
  end: number;
  events: number;
  rows: Alert[];
  demo: boolean;
  total: number;
  en: boolean;
};
export function DailyButton({ disabled, ...current }: Snapshot & { disabled: boolean }) {
  const [snap, set] = useState<Snapshot>();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (snap) dialog.current?.showModal();
  }, [snap]);
  return (
    <>
      <button
        type="button"
        className="rv-daily"
        disabled={disabled || !current.start || current.end <= current.start}
        onClick={() => set(current)}
      >
        <ReviewMark kind="report" small />
        {current.en ? 'Daily report' : '生成日报'}
      </button>
      {snap && (
        <dialog
          className="rv-dialog"
          aria-label={snap.en ? 'Alert report' : '告警日报'}
          ref={dialog}
          onClose={() => set(undefined)}
        >
          <Report {...snap} close={() => dialog.current?.close()} />
        </dialog>
      )}
    </>
  );
}
const templates = {
  executive: [
    '管理简报',
    'Executive brief',
    '风险集中度、处置进度与管理建议',
    'Risk concentration and priorities',
  ],
  shift: ['值班交接', 'Shift handover', '未研判事件、失败任务与交接清单', 'Review backlog and follow-up'],
  priority: [
    '重点风险复核',
    'Risk review',
    '高危事件、关联设备及核查重点',
    'High severity cases and verification',
  ],
};
type Template = keyof typeof templates;
const reportStyle = `
.rv-dialog{width:min(990px,96vw)}.rv-dialog .rv-paper{min-width:0}.rv-dialog .rv-options{padding:16px 22px;background:var(--dt-panel-soft);display:grid;gap:12px}.rv-options nav{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.rv-options nav button{border-radius:12px;padding:12px;text-align:left;border:1px solid var(--dt-border);color:var(--dt-text);background:var(--dt-panel);cursor:pointer;font:inherit;font-size:14px}.rv-options nav button[aria-pressed=true]{border-color:var(--skin-accent,var(--dt-accent));background:var(--skin-selected,var(--dt-accent-soft))}.rv-options small{display:block;margin-top:6px;color:var(--dt-text-mid);font-size:12px}.rv-atlas-bar{display:flex;align-items:center;gap:12px;justify-content:space-between;flex-wrap:wrap}.rv-atlas-bar>span{flex:1 1 280px;color:var(--dt-text-mid);font-size:12px}.rv-options textarea{color:var(--dt-text);background:var(--dt-panel);width:100%;min-height:140px;padding:12px;border:1px solid var(--dt-border);border-radius:10px;font:inherit}.rv-options [role=alert]{color:var(--dt-red-text)}.rv-dialog .rv-daily{white-space:nowrap}.rv-dialog .rv-paper h3{font-size:16px}
@media(max-width:650px){.rv-options nav{grid-template-columns:1fr}.rv-options nav button{padding:8px}.rv-options nav small{display:none}.rv-dialog>header{padding:10px}.rv-dialog .rv-paper{padding:16px}.rv-paper td,.rv-paper th{font-size:11px;padding:4px}.rv-dialog .rv-options{padding:10px}.rv-dialog .rv-kpis{grid-template-columns:repeat(2,1fr)}}`;
const printStyle = `.rv-paper .rv-summary{white-space:pre-wrap;line-height:1.9;padding:15px 18px;border-left:4px solid var(--skin-accent,#478f83);background:var(--dt-panel-soft,#f1f6f7);border-radius:4px 12px 12px 4px}.rv-paper .rv-case{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;padding:11px 0;gap:12px;border-bottom:1px solid var(--dt-border,#dae1e8);break-inside:avoid}.rv-paper .rv-case small{display:block;letter-spacing:normal;color:var(--dt-text-mid,#485d72)}.rv-paper .rv-case em{font-style:normal;font-weight:600}.rv-paper .rv-scope{font-size:12px;color:var(--dt-text-mid,#516277)}.rv-paper h3{break-after:avoid}.rv-paper .rv-kpis{margin-bottom:16px}`;
function Report({
  rows,
  start,
  end,
  demo,
  events,
  en,
  total,
  warning,
  close,
}: Snapshot & { close: () => void }) {
  const doc = useRef<HTMLElement>(null);
  const tr = (cn: string, english: string) => (en ? english : cn);
  const [template, choose] = useState<Template>('executive');
  const [drafts, setDrafts] = useState<Partial<Record<Template, string>>>({});
  const [generated, mark] = useState<Partial<Record<Template, boolean>>>({});
  const [busy, setBusy] = useState(false);
  const [editing, edit] = useState(false);
  const [error, fail] = useState('');
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);
  const range = stamp(start) + ' — ' + stamp(end);
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const title =
    tr('告警研判日报', 'Daily alert report') +
    ' · ' +
    templates[template][en ? 1 : 0] +
    (demo ? tr(' · 演示', ' · Demo') : '');
  const manual = rows.filter((r) => r.syslog_peer).length,
    eligible = rows.length - manual,
    syslog = manual > 0 && !eligible;
  const source =
    manual && eligible
      ? tr('多设备 · 含 Syslog', 'Mixed · includes Syslog')
      : demo
        ? tr('演示数据', 'Demo')
        : syslog
          ? 'Syslog'
          : tr('态势感知', 'Situation analysis');
  const high = (r: Alert) => /^(严重|高危|高|极高|critical|high|[345])$/i.test(r.severity || '');
  const done = (r: Alert) => r.ai_status === 'done';
  const failed = (r: Alert) => ['failed', 'error'].includes(r.ai_status || '');
  const priority = [...rows].sort(
    (a, b) => Number(high(b)) - Number(high(a)) || Number(done(a)) - Number(done(b)) || b.count - a.count,
  );
  const unfinished = priority.filter((r) => !done(r));
  const urgent = priority.filter(high);
  const urgentOpen = unfinished.filter(high).length;
  const reviewed = rows.length - unfinished.length;
  const fields = (r: Alert) => ({
    hits: Number(r.count) || 0,
    high: Number(high(r)),
    reviewed: Number(done(r)),
  });
  function group(key: (r: Alert) => string) {
    const groups = new Map<string, number[]>();
    for (const row of rows) {
      const k = key(row);
      const a = groups.get(k) || [0, 0, 0, 0];
      const v = fields(row);
      a[0]++;
      a[1] += v.hits;
      a[2] += v.high;
      a[3] += v.reviewed;
      groups.set(k, a);
    }
    return [...groups].sort((a, b) => b[1][1] - a[1][1]);
  }
  const days = group((r) =>
    r.last_time || r.first_time ? stamp((r.last_time || r.first_time)!).slice(0, 10) : '—',
  ).sort((a, b) => a[0].localeCompare(b[0]));
  const byDevice = group((r) => {
    const d = deviceOf(r, en);
    return d.vendor + ' · ' + d.name;
  });
  const threats = group((r) => r.threat_name || r.threat_type || tr('未分类', 'Other'));
  const hits = rows.reduce((s, r) => s + fields(r).hits, 0);
  const candidates = template === 'shift' ? unfinished : template === 'priority' ? urgent : priority;
  const queue = candidates.slice(0, template === 'executive' ? 3 : 10);
  const base = tr(
    `本时段共 ${events} 次告警，当前可见 ${rows.length} 个研判事件，其中 ${urgent.length} 个为高危或严重。`,
    `The period contains ${events} detections and ${rows.length} visible cases, ${urgent.length} high or critical.`,
  );
  const focus = threats.length
    ? tr(
        `「${threats[0][0]}」检出 ${threats[0][1][1]} 次，占可见检出的 ${hits ? ((100 * threats[0][1][1]) / hits).toFixed(1) : 0}%。检出最多的设备是 ${byDevice[0][0]}（${byDevice[0][1][1]} 次）。`,
        `Top threat: ${threats[0][0]} (${threats[0][1][1]} hits). Leading device: ${byDevice[0][0]} (${byDevice[0][1][1]} hits).`,
      )
    : '';
  const backlog = syslog
    ? tr(
        'Syslog 为人工复核来源，未记录人工处置完成情况。',
        'Syslog is manually reviewed. Disposition is not recorded.',
      )
    : tr(
        `AI 已研判 ${reviewed} 个，尚未完成 ${unfinished.length} 个${manual ? `（含 ${manual} 个人工复核项）` : ''}，其中高危及严重 ${urgentOpen} 个，研判失败 ${rows.filter(failed).length} 个。`,
        `AI reviewed ${reviewed}; ${unfinished.length} incomplete (${manual} manual), including ${urgentOpen} high or critical. ${rows.filter(failed).length} failed.`,
      );
  const action =
    template === 'executive'
      ? tr(
          '建议先确认高风险事件的处置责任与业务影响，再复查高频告警是否重复。',
          'Confirm ownership and business impact before checking repeated alerts.',
        )
      : template === 'shift'
        ? tr(
            '交接时按下方清单核对原始告警与复核记录，单独跟进失败项。',
            'Reconcile source records, review outstanding alerts and follow up failed reviews.',
          )
        : tr(
            '优先核验高危事件关联的设备日志和业务影响；检出不等于已失陷。',
            'Verify device logs and impact. A detection is not proof of compromise.',
          );
  const first = queue[0];
  const next = first
    ? tr(
        `优先核对「${first.threat_name || first.threat_type || '未分类'}」（${deviceOf(first, en).name}，检出 ${first.count} 次）。`,
        `Review “${first.threat_name || first.threat_type || 'Other'}” on ${deviceOf(first, en).name} first (${first.count} hits).`,
      )
    : tr('当前队列为空。', 'The queue is empty.');
  const riskHits = urgent.reduce((sum, r) => sum + fields(r).hits, 0);
  const risk = tr(
    `高危及严重事件累计检出 ${riskHits} 次，占可见检出的 ${hits ? ((100 * riskHits) / hits).toFixed(1) : 0}%。`,
    `High and critical cases accounted for ${riskHits} of ${hits} visible hits.`,
  );
  const baseline = (
    template === 'executive'
      ? [base, focus, backlog, action]
      : template === 'shift'
        ? [base, backlog, next, first ? action : '']
        : [base, risk, next, first ? action : '']
  )
    .filter(Boolean)
    .join('\n');
  const selected = drafts[template];
  async function generate() {
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    fail('');
    edit(false);
    const redact = (v: string) =>
      v
        .replace(
          /(?:https?:\/\/|www\.)\S+|(?:\d{1,3}\.){3}\d{1,3}|[\w.+-]+@[\w.-]+|[\w-]+(?:\.[\w-]+)+|[\da-f:]*:[\da-f:]+:[\da-f:]+/gi,
          '[redacted]',
        )
        .slice(0, 100);
    const context = {
      source,
      range,
      zone,
      events,
      loaded: rows.length,
      total,
      high: urgent.length,
      manual_syslog: manual,
      warning,
      reviewed,
      pending: rows.filter((r) => r.ai_status === 'pending').length,
      failed: rows.filter(failed).length,
      unfinished: unfinished.length,
      high_unreviewed: urgentOpen,
      by_day: days.slice(0, 31),
      top_threats: threats.slice(0, 10).map(([key, n]) => [redact(key), n]),
      devices: byDevice.slice(0, 10).map(([, n], i) => ['Device ' + (i + 1), n]),
      priority_cases: queue.map((r, i) => ({
        number: i + 1,
        threat: redact(r.threat_name || r.threat_type || ''),
        hits: r.count,
        severity: redact(String(r.severity || '')).slice(0, 18),
        status: r.syslog_peer ? 'manual' : done(r) ? 'reviewed' : failed(r) ? 'failed' : 'pending',
        last_seen: r.last_time || r.first_time ? stamp((r.last_time || r.first_time)!) : null,
      })),
    };
    try {
      const { data } = await api.post(
        '/api/scenes/assistant/chat',
        {
          kind: 'daily',
          context: { ...context, template, language: en ? 'English' : '中文' },
          messages: [
            {
              role: 'user',
              content: tr('请生成当前模板的值班报告正文。', 'Write this report using the selected template.'),
            },
          ],
        },
        { timeout: 100000, signal: controller.signal },
      );
      if (!data?.reply?.trim()) throw Error();
      if (!controller.signal.aborted) {
        setDrafts((d) => ({ ...d, [template]: data.reply.trim() }));
        mark((v) => ({ ...v, [template]: true }));
      }
    } catch {
      if (!controller.signal.aborted)
        fail(
          tr(
            'Atlas 未能生成总结，请检查默认模型或稍后重试。已保留本地摘要和原稿。',
            'Atlas unavailable. Check the default model or retry. Your draft is preserved.',
          ),
        );
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  }
  function table(label: string, items: [string, number[]][]) {
    return (
      <>
        <h3>{label}</h3>
        <table>
          <thead>
            <tr>
              {[
                label,
                tr('研判事件', 'Cases'),
                tr('检出次数', 'Hits'),
                tr('高危及严重', 'High+'),
                tr('AI 已研判', 'Reviewed'),
              ].map((v, i) => (
                <th key={v} style={{ width: i === 0 ? '36%' : '16%' }}>
                  {v}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map(([key, n]) => (
              <tr key={key}>
                <td>{key}</td>
                {n.map((v, i) => (
                  <td key={i}>{v}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </>
    );
  }
  function download() {
    if (!doc.current) return;
    const html = `<!doctype html><html lang="${en ? 'en' : 'zh-CN'}"><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'"><meta name="viewport" content="width=device-width"><title>${title}</title><style>${paper}${printStyle}body{max-width:950px;margin:auto}</style>${doc.current.outerHTML}</html>`;
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
    link.download = `AegisOps-${demo ? 'demo-' : ''}${template}-${stamp(start)}_${stamp(end)}.html`.replace(
      /[: ]/g,
      '-',
    );
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  }
  return (
    <>
      <style>{reportStyle + printStyle}</style>
      <header>
        <strong>{tr('日报预览', 'Report preview')}</strong>
        <button className="rv-daily rv-main" disabled={busy} onClick={download}>
          {tr('下载 HTML', 'Download HTML')}
        </button>
        <button className="rv-daily" onClick={close}>
          {tr('关闭', 'Close')}
        </button>
      </header>
      <div className="rv-options">
        <nav aria-label={tr('日报模板', 'Template')}>
          {(Object.keys(templates) as Template[]).map((k) => (
            <button
              key={k}
              disabled={busy}
              aria-pressed={k === template}
              onClick={() => {
                choose(k);
                edit(false);
                fail('');
              }}
            >
              <strong>{templates[k][en ? 1 : 0]}</strong>
              <small>{templates[k][en ? 3 : 2]}</small>
            </button>
          ))}
        </nav>
        <div className="rv-atlas-bar">
          <span>
            {tr(
              '仅在点击后向默认模型发送时段、统计、威胁名称和优先项摘要，不附原始日志或设备名。',
              'Only on request: sends counts, time range, threat names and priorities to the default model. No raw logs or device names.',
            )}
          </span>
          <button className="rv-daily" disabled={busy || !rows.length} onClick={() => edit(!editing)}>
            {editing ? tr('完成编辑', 'Done') : tr('编辑总结', 'Edit')}
          </button>
          <button className="rv-daily rv-main" disabled={busy || !rows.length} onClick={generate}>
            <ReviewMark kind="bot" small />
            {busy
              ? tr('Atlas 总结中…', 'Generating…')
              : selected
                ? tr('Atlas 重新生成', 'Regenerate')
                : tr('Atlas 生成总结', 'Generate with Atlas')}
          </button>
        </div>
        {editing && (
          <textarea
            aria-label={tr('编辑总结', 'Edit summary')}
            value={selected ?? baseline}
            onChange={(e) => {
              const v = e.target.value;
              mark((m) => ({ ...m, [template]: false }));
              setDrafts((d) => ({ ...d, [template]: v }));
            }}
          />
        )}
        {error && <div role="alert">{error}</div>}
      </div>
      <section>
        <article ref={doc} className="rv-paper">
          <small>AEGISOPS / DAILY REVIEW · {source}</small>
          <h2>{title}</h2>
          <p>
            {range} · {zone}
          </p>
          {warning && <p className="rv-warning">{warning}</p>}
          {total > rows.length && (
            <p className="rv-warning">
              {tr(
                `共 ${total} 条，以下统计和总结只覆盖已加载的 ${rows.length} 条事件。请缩小时间范围。`,
                `Partial: ${rows.length} of ${total} cases loaded.`,
              )}
            </p>
          )}
          <div className="rv-kpis">
            {[
              [tr('告警总量', 'Events'), events],
              [tr('研判事件', 'Cases'), rows.length],
              [tr('高危及严重', 'High+'), urgent.length],
              [tr('已研判', 'Reviewed'), reviewed],
              [tr('研判率', 'Rate'), eligible ? `${((100 * reviewed) / eligible).toFixed(1)}%` : '—'],
            ].map(([name, n]) => (
              <div key={name}>
                {name}
                <b>{n}</b>
              </div>
            ))}
          </div>
          {rows.length ? (
            <>
              <h3>{tr('本期总结', 'Summary')}</h3>
              <div className="rv-summary">{selected?.trim() || baseline}</div>
              <p className="rv-scope">
                {selected?.trim()
                  ? generated[template]
                    ? tr('Atlas 生成 · 请核对结论与数据后再分发。', 'Atlas draft · Verify before sharing.')
                    : tr('自定义草稿 · 请核对结论与数据后再分发。', 'Draft · Verify before sharing.')
                  : tr(
                      '本地统计摘要 · 可选择模板后使用 Atlas 进一步总结。',
                      'Local summary · Generate a tailored report with Atlas.',
                    )}
              </p>
              <h3>
                {template === 'shift'
                  ? tr('交接队列', 'Handover queue')
                  : template === 'priority'
                    ? tr('高危及严重事件', 'High and critical alerts')
                    : tr('优先关注', 'Priorities')}{' '}
                · {queue.length}
                {candidates.length > queue.length ? ` / ${candidates.length}` : ''}
              </h3>
              {queue.length ? (
                queue.map((row, index) => {
                  const dev = deviceOf(row, en);
                  return (
                    <div className="rv-case" key={index}>
                      <div>
                        <strong>
                          {index + 1}. {row.threat_name || row.threat_type || '—'}
                        </strong>
                        <small>
                          {dev.vendor} · {dev.name}　{row.last_time ? stamp(row.last_time) : '—'}
                        </small>
                      </div>
                      <em>
                        {row.count} {tr('次', 'hits')} · {row.severity || '—'} ·{' '}
                        {row.syslog_peer
                          ? tr('人工复核', 'Manual')
                          : done(row)
                            ? tr('已研判', 'Reviewed')
                            : failed(row)
                              ? tr('失败', 'Failed')
                              : tr('待复核', 'Pending')}
                      </em>
                    </div>
                  );
                })
              ) : (
                <p>{tr('当前没有符合条件的待办。', 'No matching actions.')}</p>
              )}
              {template === 'priority'
                ? table(tr('按设备复核', 'Device review'), byDevice)
                : table(tr('主要威胁', 'Top threats'), threats.slice(0, 10))}
              {template === 'shift' && table(tr('设备交接', 'Devices'), byDevice)}
              {table(tr('按日统计', 'Daily counts'), days)}
              <p className="rv-scope">
                {tr(
                  '按最近发现日期归组，检出不等于已造成影响，AI 研判不等于完成处置。',
                  'Grouped by last seen. Detection is not impact; review is not remediation.',
                )}
              </p>
            </>
          ) : (
            <p>{tr('该时段暂无告警。', 'No alerts in this period.')}</p>
          )}
        </article>
      </section>
    </>
  );
}
