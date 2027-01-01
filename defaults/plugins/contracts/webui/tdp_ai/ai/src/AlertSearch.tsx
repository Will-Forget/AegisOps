import { useMemo, useState, useId, useEffect, useRef } from 'react';
import { deviceOf, type AlertSource } from './AlertPresentation';

type RecordRow = AlertSource & {
  ip: string;
  ioc?: string;
  src_ip?: string;
  dst_ip?: string;
  grouped_ips?: string[];
  threat_name?: string;
  threat_type?: string;
  severity?: string;
  last_time?: number;
  first_time?: number;
  ai_status?: string;
  syslog_peer?: string;
};
const blank = { query: '', device: '', severity: '' };
const css = `
.as-tools{padding:16px 20px;container:alerts / inline-size;border-bottom:1px solid var(--dt-border);font-size:13px;color:var(--dt-text);flex:none}
.as-title,.as-tools button,.as-field,.as-actions,.as-window{display:flex;align-items:center;gap:9px}.as-title{justify-content:space-between;margin-bottom:13px;flex-wrap:wrap}.as-title h2{display:flex;align-items:center;gap:10px;font-size:17px;margin:0;font-weight:730}.as-title output{background:var(--dt-accent-soft);border-radius:8px;padding:3px 9px;color:var(--dt-text-mid);font-weight:650;font-size:12px;font-variant-numeric:tabular-nums}
.as-tools button,.as-field{height:38px;background:var(--dt-panel-soft);border:1px solid var(--dt-border);padding:0 11px;border-radius:10px;color:var(--dt-text-mid);font-size:13px;min-width:0}.as-tools button{height:35px;font-weight:650;cursor:pointer;white-space:nowrap}.as-tools button:disabled{opacity:.46;cursor:default}.as-tools .as-export,.as-tools [aria-pressed=true]{background:var(--dt-accent-soft);border-color:color-mix(in srgb,var(--dt-accent) 43%,var(--dt-border));color:var(--dt-text)}.as-tools button:enabled:hover,.as-field:hover,.as-field:focus-within{border-color:var(--dt-accent);box-shadow:0 0 0 3px var(--dt-accent-soft)}
.as-tools{position:relative;z-index:12;background:var(--dt-panel);border-radius:inherit;border-bottom-left-radius:0;border-bottom-right-radius:0}
.as-filters{display:grid;grid-template-columns:minmax(0,1.9fr) minmax(0,1fr) minmax(180px,.68fr);gap:12px}
.as-tools .as-field,.as-tools .as-trigger{height:44px;min-width:0;padding:0 13px;gap:10px;font-size:14px;transition:border-color .18s,box-shadow .18s}
.as-field input{background:none;min-width:0;flex:1;border:none;outline:none;height:100%;color:var(--dt-text);font:inherit}.as-field input::placeholder{color:var(--dt-text-dim)}
.as-field[data-filled=true]{border-color:var(--dt-accent)}.as-tools svg,.as-tools img{flex:none}.as-picker{min-width:0;position:relative}.as-tools .as-trigger{width:100%;font-weight:550;text-align:left}.as-trigger[aria-expanded=true]{box-shadow:0 0 0 3px var(--dt-accent-soft);border-color:var(--dt-accent)}.as-trigger[aria-expanded=true] .as-chevron{transform:rotate(180deg)}.as-chevron{transition:transform .18s}
.as-menu{position:absolute;top:calc(100% + 7px);right:0;width:max(100%,270px);max-width:calc(100vw - 72px);max-height:min(350px,45vh);overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;z-index:30;background:var(--dt-panel);box-shadow:0 14px 40px #0d1b311f,0 2px 6px #0d1b310a;border:1px solid var(--dt-border-strong);padding:6px;border-radius:15px;box-sizing:border-box}
.as-tools .as-option{width:100%;height:auto;min-height:43px;border:1px solid transparent;gap:11px;justify-content:flex-start;text-align:left;margin:0;padding:8px 10px;background:transparent;color:var(--dt-text);font-weight:600}.as-option+.as-option{margin-top:3px}.as-tools .as-option:first-child{margin-bottom:5px}.as-tools .as-option:not(:first-child){background:color-mix(in srgb,var(--tone) 6%,var(--dt-panel))}.as-tools .as-option:is(:hover,:focus-visible,[aria-selected=true]),.as-tools .as-trigger[data-filled=true]{background:color-mix(in srgb,var(--tone) 13%,var(--dt-panel));border-color:color-mix(in srgb,var(--tone) 48%,var(--dt-border));box-shadow:none}.as-tools .as-option:focus-visible{outline:2px solid var(--tone);outline-offset:-2px}
.as-logo{display:grid;place-items:center;background:white;width:28px;height:28px;border-radius:9px;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--tone) 24%,white);flex:none}.as-logo img{width:20px;height:20px;object-fit:contain}.as-copy{min-width:0;flex:1;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.as-copy strong{font-weight:680;color:color-mix(in srgb,var(--tone) 67%,var(--dt-text))}.as-copy small{display:block;font-size:12px;font-weight:500;color:var(--dt-text-mid);margin-top:2px;text-overflow:ellipsis;overflow:hidden}.as-trigger .as-copy small{display:inline;margin-left:8px;font-size:13px}.as-num{font-size:12px;font-variant-numeric:tabular-nums;color:var(--dt-text-mid);padding:3px 7px;border-radius:7px;background:color-mix(in srgb,var(--tone) 10%,var(--dt-panel))}
@container alerts (max-width:850px){.as-filters{grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:9px}.as-field{grid-column:1/-1}.as-picker:nth-child(2) .as-menu{left:0;right:auto}}
@container alerts (max-width:460px){.as-filters{grid-template-columns:minmax(0,1fr)}.as-picker .as-menu{width:100%}.as-title h2{font-size:15px}}
`;
function Mark({ kind, tone = '#ef723b', rank = 0 }: { kind: string; tone?: string; rank?: number }) {
  const id = useId().replace(/:/g, '');
  const colors: Record<string, string[]> = {
    search: ['#20d5ff', '#4155fa'],
    device: ['#22dec4', '#166adf'],
    reset: ['#8e9cff', '#6252e6'],
    export: ['#25dabb', '#009b76'],
    severity: [tone, tone],
  };
  const [a, b] = colors[kind];
  return (
    <svg
      aria-hidden="true"
      width={kind === 'reset' ? 19 : 24}
      height={kind === 'reset' ? 19 : 24}
      viewBox="0 0 32 32"
      fill={`url(#${id})`}
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2=".8" y2="1">
          <stop stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      {kind === 'search' ? (
        <>
          <path fill="#5050da" d="m18 21 4-4 8 8a3 3 0 0 1-4 4z" />
          <circle cx="13.8" cy="13.8" r="11.6" />
          <path fill="white" d="M14 5.5Q15 12 22 14q-7 1-8 8-1-7-8-8 7-2 8-8.5" />
        </>
      ) : kind === 'device' ? (
        <>
          <path d="M16 1 30 8 16 15 2 8Z" />
          <path d="M2 11 15 18V31L2 24Z" fill="#2986f4" />
          <path d="M17 18 30 11V24L17 31Z" fill="#15bca8" />
          <path stroke="white" strokeWidth="2.4" strokeLinecap="round" d="m6 17 5 2.6m10 0 5-2.6" />
        </>
      ) : kind === 'severity' ? (
        <>
          <path d="M16 1 29 6v9Q28 25 16 31 4 25 3 15V6Z" />
          <path d="M16 1v30Q4 25 3 15V6Z" fill="white" opacity=".19" />
          {rank ? (
            <g fill="white">
              {Array.from({ length: rank }, (_, i) => (
                <rect
                  key={i}
                  x={16 - rank * 2 + i * 4}
                  y={19 - i * 2.8}
                  width="3"
                  height={4 + i * 2.8}
                  rx="1"
                />
              ))}
            </g>
          ) : (
            <path fill="white" d="M14 7h4l-.6 10h-2.8ZM16 20a2 2 0 1 0 0 4 2 2 0 1 0 0-4" />
          )}
        </>
      ) : kind === 'export' ? (
        <>
          <path d="M2 17h28v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4Z" />
          <path
            fill="#3e87fa"
            stroke="white"
            strokeWidth="1.5"
            strokeLinejoin="round"
            d="M12 2h8v10h6L16 23 6 12h6Z"
          />
          <circle cx="25" cy="25" r="1.7" fill="white" />
        </>
      ) : (
        <path d="M5 9A13 13 0 1 1 3 21l5-2A8 8 0 1 0 9 12l5 4H2V4Z" />
      )}
    </svg>
  );
}
type Option = {
  key: string;
  name: string;
  sub?: string;
  logo?: string;
  color: string;
  count: number;
  rank?: number;
};
function Picker({
  kind,
  options,
  value,
  onChange,
}: {
  kind: 'device' | 'severity';
  options: Option[];
  value: string;
  onChange: (key: string) => void;
}) {
  const [open, toggle] = useState(false);
  const root = useRef<HTMLDivElement>(null),
    trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  const current = options.find((o) => o.key === value) || options[0];
  useEffect(() => {
    if (!open) return;
    const close = (ev: Event) => {
      if (!root.current?.contains(ev.target as Node)) toggle(false);
    };
    document.addEventListener('pointerdown', close, true);
    document.addEventListener('focusin', close);
    const menu = root.current?.querySelector<HTMLElement>('.as-menu');
    if (menu) {
      const box = root.current!.getBoundingClientRect();
      const available = window.innerHeight - box.bottom - 14;
      if (available < menu.offsetHeight && box.top > menu.offsetHeight + 100) {
        menu.style.top = 'auto';
        menu.style.bottom = 'calc(100% + 7px)';
      } else if (available < menu.offsetHeight) {
        menu.scrollIntoView({ block: 'nearest' });
      }
      menu.querySelector<HTMLElement>('[aria-selected=true]')?.focus();
    }
    return () => {
      document.removeEventListener('pointerdown', close, true);
      document.removeEventListener('focusin', close);
    };
  }, [open]);
  const render = (o: Option) => (
    <>
      {o.logo ? (
        <span className="as-logo">
          <img src={o.logo} alt="" />
        </span>
      ) : (
        <Mark kind={kind} rank={o.rank} tone={o.key ? o.color : undefined} />
      )}
      <span className="as-copy">
        {o.key ? <strong>{o.name}</strong> : o.name}
        {o.sub && <small>{o.sub}</small>}
      </span>
    </>
  );
  return (
    <div
      ref={root}
      className="as-picker"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          e.stopPropagation();
          toggle(false);
          trigger.current?.focus();
          return;
        }
        if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
        e.preventDefault();
        if (!open) {
          toggle(true);
          return;
        }
        const list = Array.from(root.current!.querySelectorAll<HTMLButtonElement>('[role=option]'));
        const i = list.indexOf(document.activeElement as HTMLButtonElement);
        list[
          e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? list.length - 1
              : (i + (e.key === 'ArrowUp' ? -1 : 1) + list.length) % list.length
        ]?.focus();
      }}
    >
      <button
        type="button"
        ref={trigger}
        className="as-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-label={options[0].name + ': ' + current.name + (current.sub || '')}
        data-filled={!!value}
        style={{ '--tone': current.color } as React.CSSProperties}
        onClick={() => toggle(!open)}
      >
        {render(current)}
        <svg className="as-chevron" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
          <path
            d="m3 5 4 4 4-4"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>
      </button>
      {open && (
        <div className="as-menu" id={id} role="listbox" aria-label={options[0].name}>
          {options.map((o) => (
            <button
              type="button"
              key={o.key}
              role="option"
              tabIndex={-1}
              aria-selected={o.key === value}
              title={[o.name, o.sub].filter(Boolean).join(' · ')}
              className="as-option"
              style={{ '--tone': o.color } as React.CSSProperties}
              onClick={() => {
                onChange(o.key);
                toggle(false);
                trigger.current?.focus();
              }}
            >
              {render(o)}
              {o.key === value && (
                <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                  <path
                    d="m2 8 4 4 8-8"
                    fill="none"
                    stroke="var(--tone)"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                </svg>
              )}
              <span className="as-num">{o.count}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
export function useAlertSearch<T extends RecordRow>(
  rows: T[],
  en: boolean,
  resetPage: () => void,
  download: (items: T[]) => void,
  typeLabel: (s?: string) => string,
  level: (s?: string) => string,
  total: number,
) {
  const [filter, set] = useState(blank);

  const tr = (cn: string, eng: string) => (en ? eng : cn);
  const update = (key: keyof typeof blank, value: string) => {
    set((old) => ({ ...old, [key]: value }));
    resetPage();
  };
  const index = useMemo(
    () =>
      rows.map((row) => {
        const d = deviceOf(row, en),
          device = d.vendor + ' · ' + d.name,
          kind = typeLabel(row.threat_type),
          severity = level(row.severity);
        return {
          row,
          device,
          severity,
          text: [
            device,
            row.ip,
            row.ioc,
            row.src_ip,
            row.dst_ip,
            ...(row.grouped_ips || []),
            row.threat_name,
            row.threat_type,
            kind,
            severity,
            row.syslog_peer ? 'Syslog' : '',
          ]
            .join(' ')
            .toLowerCase(),
        };
      }),
    [rows, en, typeLabel, level],
  );
  const terms = filter.query.trim().toLowerCase().split(/\s+/);
  const devices = new Map<string, Option>(),
    risks = new Map<string, Option>();
  const bands: Record<string, [string, string, number]> = {
    严重: ['Critical', '#e52a61', 4],
    高危: ['High', '#fa5730', 3],
    中危: ['Medium', '#ed9400', 2],
    低危: ['Low', '#2386ef', 1],
    '--': ['Unknown', '#798ba5', 0],
  };
  let deviceCount = 0,
    riskCount = 0;
  const matches = index
    .filter(({ row, device, severity, text }) => {
      if (!devices.has(device)) {
        const d = deviceOf(row, en);
        devices.set(device, {
          key: device,
          name: d.vendor,
          sub: d.name,
          logo: d.logo,
          color: d.color,
          count: 0,
        });
      }
      if (!risks.has(severity)) {
        const [english, color, rank] = Object.prototype.hasOwnProperty.call(bands, severity)
          ? bands[severity]
          : [severity, '#7389ad', 0];
        risks.set(severity, {
          key: severity,
          name: en ? english : severity === '--' ? '未分级' : severity,
          color,
          rank,
          count: 0,
        });
      }
      if (!terms.every((s) => text.includes(s))) return false;
      const deviceOK = !filter.device || device === filter.device,
        levelOK = !filter.severity || severity === filter.severity;
      if (levelOK) {
        devices.get(device)!.count++;
        deviceCount++;
      }
      if (deviceOK) {
        risks.get(severity)!.count++;
        riskCount++;
      }
      return deviceOK && levelOK;
    })
    .map((item) => item.row);
  for (const [value, map] of [
    [filter.device, devices],
    [filter.severity, risks],
  ] as const)
    if (value && !map.has(value)) map.set(value, { key: value, name: value, color: '#798ba5', count: 0 });
  const deviceOptions = [
    { key: '', name: tr('全部厂商设备', 'All devices'), color: '#289cda', count: deviceCount },
    ...Array.from(devices.values()).sort(
      (a, b) => a.name.localeCompare(b.name) || String(a.sub).localeCompare(String(b.sub)),
    ),
  ];
  const riskOptions = [
    { key: '', name: tr('严重级别', 'All severities'), color: '#f38031', count: riskCount },
    ...Array.from(risks.values()).sort((a, b) => (b.rank || 0) - (a.rank || 0)),
  ];
  const active = Object.values(filter).some(Boolean);
  const toolbar = (
    <div className="as-tools" role="search" aria-label={tr('搜索告警', 'Search alerts')}>
      <style>{css}</style>
      <div className="as-title">
        <h2>
          {tr('告警事件列表', 'Alert events')}
          <output aria-live="polite">{active ? `${matches.length} / ${rows.length}` : rows.length}</output>
        </h2>
        <div className="as-actions">
          <button
            disabled={!active}
            onClick={() => {
              set(blank);
              resetPage();
            }}
          >
            <Mark kind="reset" />
            {tr('重置', 'Reset')}
          </button>
          <button className="as-export" disabled={!matches.length} onClick={() => download(matches)}>
            <Mark kind="export" />
            {tr('下载', 'Download')} CSV
          </button>
        </div>
      </div>
      <div className="as-filters">
        <label className="as-field" data-filled={!!filter.query}>
          <Mark kind="search" />
          <input
            type="search"
            aria-label={tr('搜索告警', 'Search alerts')}
            maxLength={160}
            placeholder={tr('搜索告警 · IP / IOC、威胁名称、设备', 'Search IP / IOC, threat, device')}
            value={filter.query}
            onChange={(e) => update('query', e.target.value)}
          />
        </label>
        <Picker
          kind="device"
          options={deviceOptions}
          value={filter.device}
          onChange={(v) => update('device', v)}
        />
        <Picker
          kind="severity"
          options={riskOptions}
          value={filter.severity}
          onChange={(v) => update('severity', v)}
        />
      </div>
      {total > rows.length && (
        <div className="as-window">
          {tr(
            `仅搜索、下载已加载的 ${rows.length} / ${total} 条，请缩小时间范围。`,
            `Search and export cover ${rows.length} of ${total} loaded. Narrow the time range.`,
          )}
        </div>
      )}
    </div>
  );
  return { matches, toolbar, active };
}
