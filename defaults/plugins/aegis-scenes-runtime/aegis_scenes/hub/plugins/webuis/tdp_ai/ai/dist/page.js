// ../../../../../../../../../aegisops/contracts/webui/shims/sdk.js
var sdk = globalThis.__AEGISOPS_WEBUI_CONTRACT_SDK__;
if (!sdk) {
  throw new Error("AegisOps WebUI page runtime is not initialized (missing SDK).");
}
var api = sdk.api;
var contract = sdk.api.contract;
var Card = sdk.Card;
var Markdown = sdk.Markdown;
var useCurrentUser = sdk.useCurrentUser;
var useLanguage = sdk.useLanguage;
var usePaneActive = sdk.usePaneActive;
var useServerEvents = sdk.useServerEvents;

// src/UnifiedAlerts.ts
async function unifiedAlerts(params, admin, en) {
  const end = Number(params.end_time) || Math.floor(Date.now() / 1e3), start = Number(params.start_time) || end - Number(params.minutes) * 60;
  const windowParams = { start_time: start, end_time: end, _: params._ };
  const [primary, logs] = await Promise.allSettled([
    api.page.get("/dashboard", { params: { ...params, ...windowParams } }),
    admin ? api.get("/api/review/syslog/dashboard", { params: windowParams }) : Promise.resolve(null)
  ]);
  const feeds = [];
  const unavailable = [];
  for (const [i, result] of [primary, logs].entries()) {
    if (i === 1 && !admin) continue;
    const feed = result.status === "fulfilled" ? result.value?.data : void 0;
    if (feed?.ok && Array.isArray(feed.data?.tdp?.rows)) feeds.push(feed);
    else if (i !== 0 || !feed?.error?.includes("\u5C1A\u672A\u914D\u7F6E"))
      unavailable.push(i ? "Syslog" : en ? "Situation analysis" : "\u6001\u52BF\u611F\u77E5");
  }
  if (!feeds.length)
    throw new Error(
      unavailable.length ? en ? "Alert sources unavailable" : "\u544A\u8B66\u6E90\u6682\u4E0D\u53EF\u7528" : en ? "No alert source configured" : "\u5C1A\u672A\u914D\u7F6E\u544A\u8B66\u6E90"
    );
  const counts = Array(13).fill(0), names = /* @__PURE__ */ new Map();
  const add = (name, n) => names.set(name, (names.get(name) || 0) + Number(n || 0));
  let events = 0, total = 0;
  const rows = feeds.flatMap((feed) => {
    const data = feed.data.tdp, items = data.rows;
    events += Number(data.event_total ?? items.reduce((sum, r) => sum + r.count, 0));
    total += Number(feed.pagination?.total ?? items.length);
    feed.trend?.tdp?.forEach((n, i) => {
      if (i < 13) counts[i] += Number(n) || 0;
    });
    if (feed.trend?.threats?.length) feed.trend.threats.forEach(([name, n]) => add(name, n));
    else items.forEach((r) => add(r.threat_name || r.threat_type || "\u2014", r.count));
    return items;
  });
  return {
    ok: true,
    data: { tdp: { rows, start_time: start, end_time: end, event_total: events } },
    pagination: { total },
    trend: {
      labels: feeds.find((f) => f.trend?.labels?.length === 13)?.trend?.labels,
      tdp: counts,
      threats: [...names.entries()]
    },
    fetched_at: Math.max(...feeds.map((f) => f.fetched_at || 0)),
    warning: unavailable.length ? unavailable.join(" / ") + (en ? " unavailable \xB7 partial data" : " \u6682\u4E0D\u53EF\u7528 \xB7 \u90E8\u5206\u6570\u636E") : ""
  };
}

// ../../../../../../../../../aegisops/contracts/webui/shims/react.js
var React = globalThis.__AEGISOPS_WEBUI_CONTRACT_SDK__?.React;
if (!React) {
  throw new Error("AegisOps WebUI page runtime is not initialized (missing React).");
}
var {
  Children,
  Component,
  Fragment,
  Profiler,
  PureComponent,
  StrictMode,
  Suspense,
  cloneElement,
  createContext,
  createElement,
  createRef,
  forwardRef,
  isValidElement,
  lazy,
  memo,
  startTransition,
  useCallback,
  useContext,
  useDebugValue,
  useDeferredValue,
  useEffect,
  useId,
  useImperativeHandle,
  useInsertionEffect,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
  useTransition,
  version
} = React;

// ../../../../../../../../../aegisops/contracts/webui/shims/jsx-runtime.js
var runtime = globalThis.__AEGISOPS_WEBUI_CONTRACT_SDK__;
if (!runtime?.jsx || !runtime?.jsxs) {
  throw new Error("AegisOps WebUI page runtime is not initialized (missing jsx runtime).");
}
var jsx = runtime.jsx;
var jsxs = runtime.jsxs;
var Fragment2 = runtime.React.Fragment;

// src/AlertPresentation.tsx
var marks = {
  activity: [
    "#ff8665",
    "#e63361",
    /* @__PURE__ */ jsxs(Fragment2, { children: [
      /* @__PURE__ */ jsx("rect", { x: "1", y: "2", width: "22", height: "20", rx: "6" }),
      /* @__PURE__ */ jsx("path", { d: "M4 12h4l2-6 4 12 2-6h4", fill: "none", stroke: "white", strokeWidth: "2" })
    ] })
  ],
  shield: [
    "#4cbcff",
    "#2364e6",
    /* @__PURE__ */ jsxs(Fragment2, { children: [
      /* @__PURE__ */ jsx("path", { d: "M12 1 22 5v6q0 8-10 12Q2 19 2 11V5Z" }),
      /* @__PURE__ */ jsx("path", { d: "m7 11 3 3 6-6", stroke: "white", strokeWidth: "2.5", fill: "none" })
    ] })
  ],
  chart: [
    "#40d3c2",
    "#058aa0",
    /* @__PURE__ */ jsxs(Fragment2, { children: [
      /* @__PURE__ */ jsx("rect", { x: "1", y: "12", width: "6", height: "10", rx: "2", opacity: ".6" }),
      /* @__PURE__ */ jsx("rect", { x: "9", y: "2", width: "6", height: "20", rx: "2" }),
      /* @__PURE__ */ jsx("rect", { x: "17", y: "7", width: "6", height: "15", rx: "2", opacity: ".8" })
    ] })
  ],
  bot: [
    "#ac7fff",
    "#663de6",
    /* @__PURE__ */ jsxs(Fragment2, { children: [
      /* @__PURE__ */ jsx("path", { d: "M11 3h2v5h-2zM0 11h4v6H0zm20 0h4v6h-4z" }),
      /* @__PURE__ */ jsx("circle", { cx: "12", cy: "3", r: "2.5" }),
      /* @__PURE__ */ jsx("rect", { x: "2", y: "6", width: "20", height: "16", rx: "7" }),
      /* @__PURE__ */ jsx("path", { d: "M8 12v3m8-3v3", stroke: "white", strokeWidth: "2.5" })
    ] })
  ],
  spark: [
    "#ffc143",
    "#ed7809",
    /* @__PURE__ */ jsxs(Fragment2, { children: [
      /* @__PURE__ */ jsx("path", { d: "m10 3 2.7 7L20 13l-7.3 2.8L10 23l-3-7-7-3 7-3Z" }),
      /* @__PURE__ */ jsx("path", { d: "m19 0 1.5 4L24 5l-3.5 1.5L19 10l-1.5-3.5L14 5l3.5-1Z" })
    ] })
  ],
  rate: [
    "#3cd99e",
    "#00866d",
    /* @__PURE__ */ jsxs(Fragment2, { children: [
      /* @__PURE__ */ jsx("path", { d: "M10.5 1a11 11 0 1 0 12.4 12.5H10.5Z" }),
      /* @__PURE__ */ jsx("path", { opacity: ".66", d: "M13 1v10h10A11 11 0 0 0 13 1Z" })
    ] })
  ],
  clock: [
    "#59b7fa",
    "#3969dc",
    /* @__PURE__ */ jsxs(Fragment2, { children: [
      /* @__PURE__ */ jsx("circle", { cx: "12", cy: "12", r: "11" }),
      /* @__PURE__ */ jsx("path", { d: "M12 5v7l4.5 3", strokeWidth: "2.4", stroke: "white", fill: "none" })
    ] })
  ],
  report: [
    "#699ffb",
    "#5142d1",
    /* @__PURE__ */ jsxs(Fragment2, { children: [
      /* @__PURE__ */ jsx("path", { d: "M3 4q0-3 3-3h9l6 6v13q0 3-3 3H6q-3 0-3-3Z" }),
      /* @__PURE__ */ jsx("path", { d: "M15 1v7h6Z", fill: "white", opacity: ".65" }),
      /* @__PURE__ */ jsx("path", { d: "M8 17v-3m4 3v-7m4 7v-5", stroke: "white", strokeWidth: "2" })
    ] })
  ]
};
function ReviewMark({ kind, small = false }) {
  const id = useId();
  const [start, end, art] = marks[kind] || marks.report;
  return /* @__PURE__ */ jsx(
    "span",
    {
      "aria-hidden": "true",
      "data-review-mark": kind,
      className: small ? "rv-mark rv-small" : "rv-mark",
      style: { background: small ? "transparent" : start + "1c" },
      children: /* @__PURE__ */ jsxs(
        "svg",
        {
          width: small ? 18 : 22,
          height: small ? 18 : 22,
          viewBox: "0 0 24 24",
          fill: `url(#${id})`,
          strokeLinecap: "round",
          strokeLinejoin: "round",
          children: [
            /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsxs("linearGradient", { id, x2: ".65", y2: "1", children: [
              /* @__PURE__ */ jsx("stop", { stopColor: start }),
              /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: end })
            ] }) }),
            art
          ]
        }
      )
    }
  );
}
var vendors = [
  [/threatbook|微步|\btdp\b|^tdp_|onesec|onesig/i, "\u5FAE\u6B65\u5728\u7EBF", "ThreatBook", "threatbook-hd.svg", "#df5046"],
  [/sangfor|深信服/i, "\u6DF1\u4FE1\u670D", "Sangfor", "sangfor-hd.png", "#3477dd"],
  [/qianxin|奇安信|skyeye|secgate/i, "\u5947\u5B89\u4FE1", "Qi-Anxin", "qianxin-hd.png", "#5762da"],
  [/360|奇虎/i, "360 \u5B89\u5168", "360 Security", "360-hd.svg", "#12aa77"],
  [/chaitin|长亭/i, "\u957F\u4EAD\u79D1\u6280", "Chaitin", "chaitin-hd.png", "#78a833"],
  [/huawei|华为/i, "\u534E\u4E3A\u4E91", "Huawei Cloud", "huaweicloud.png", "#db365e"],
  [/huorong|火绒/i, "\u706B\u7ED2\u5B89\u5168", "Huorong", "huorong-hd.png", "#ed8923"],
  [/qingteng|青藤/i, "\u9752\u85E4", "Qingteng", "qingteng.png", "#0d9bbd"],
  [/nsfocus|绿盟/i, "\u7EFF\u76DF\u79D1\u6280", "NSFOCUS", "nsfocus.png", "#1d9c97"],
  [/fortinet|fortigate/i, "Fortinet", "Fortinet", "fortinet.svg", "#d33741"],
  [/paloalto|palo.alto/i, "Palo Alto", "Palo Alto", "paloaltonetworks.svg", "#de6821"],
  [/cisco|思科/i, "\u601D\u79D1", "Cisco", "cisco.svg", "#158fc0"]
];
var samples = ["TDP", "SIP", "\u5929\u773C", "WAF", "\u96F7\u6C60", "\u4E91\u9632\u706B\u5899", "EDR"];
function deviceOf(row, en) {
  const d = row._source_device;
  const example = row.demoIndex;
  const known = example !== void 0 ? vendors[example % samples.length] : [d?.vendor, row.vendor, d?.storage_key, d?.adapter, d?.name, row.device_name].reduce((v, value) => v || (value ? vendors.find(([rx]) => rx.test(value)) : void 0), void 0);
  const vendor = known?.[en ? 2 : 1] || d?.vendor || row.vendor || (en ? "Unknown vendor" : "\u672A\u77E5\u5382\u5546");
  const name = example !== void 0 ? `${samples[example % samples.length]} \xB7 ${en ? "Demo" : "\u6F14\u793A"}` : d?.name || row.device_name || d?.adapter || (en ? "Unidentified" : "\u672A\u6807\u8BC6\u8BBE\u5907");
  return { vendor, name, color: known?.[4] || "#7d8ea6", logo: known ? "/vendor-logos/" + known[3] : "" };
}
function DeviceCell({ row, en }) {
  const d = deviceOf(row, en);
  return /* @__PURE__ */ jsxs("div", { className: "rv-device", title: `${d.vendor} \xB7 ${d.name}`, children: [
    /* @__PURE__ */ jsx("span", { children: d.logo ? /* @__PURE__ */ jsx("img", { alt: "", src: d.logo }) : /* @__PURE__ */ jsx(ReviewMark, { kind: "shield", small: true }) }),
    /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsx("strong", { children: d.vendor }),
      /* @__PURE__ */ jsx("small", { children: d.name })
    ] })
  ] });
}
function stamp(time) {
  const d = new Date(time * 1e3);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}
function AlertTime({ ts }) {
  if (!ts || !Number.isFinite(ts)) return /* @__PURE__ */ jsx(Fragment2, { children: "\u2014" });
  const [date, time] = stamp(ts).split(" ");
  return /* @__PURE__ */ jsxs("time", { className: "rv-time", dateTime: new Date(ts * 1e3).toISOString(), children: [
    /* @__PURE__ */ jsx("small", { children: date }),
    /* @__PURE__ */ jsxs("b", { children: [
      /* @__PURE__ */ jsx(ReviewMark, { kind: "clock", small: true }),
      time
    ] })
  ] });
}
var paper = `.rv-paper{box-sizing:border-box;padding:28px;color:var(--dt-text,#162235);background:var(--dt-panel,#fff);font:14px/1.6 'Segoe UI','Microsoft YaHei',sans-serif;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}.rv-paper h2{font-size:23px;margin:0 0 6px;font-weight:700}.rv-paper h3{margin:22px 0 8px;font-weight:650;font-size:16px}.rv-paper p{margin:5px 0;color:var(--dt-text-mid,#425268)}.rv-paper small{font-size:11px;letter-spacing:.1em}.rv-paper table{width:100%;border-collapse:collapse;table-layout:fixed}.rv-paper th,.rv-paper td{padding:8px;text-align:left;border-bottom:1px solid var(--dt-border,#dce3eb);font-size:13px}.rv-paper th{background:var(--dt-panel-soft,#eff4f9)}.rv-paper tr{break-inside:avoid}.rv-paper .rv-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:10px;margin-top:20px}.rv-paper .rv-kpis div{border-radius:12px;background:var(--dt-panel-soft,#eff4f9);padding:12px}.rv-paper b{display:block;font-size:20px}.rv-paper .rv-warning{color:var(--dt-orange-text,#974500)}@media print{.rv-paper{padding:0}}`;
var reviewStyles = paper + `
.rv-mark{display:inline-grid;place-items:center;width:32px;height:32px;border-radius:10px;flex:none;vertical-align:middle}.rv-mark.rv-small{width:18px;height:18px}
.rv-device,.rv-time b{display:flex;align-items:center;gap:9px}.rv-device>span{display:grid;place-items:center;flex:none;padding:5px;background:white;border-radius:10px;border:1px solid color-mix(in srgb,var(--rv-hue) 25%,white)}.rv-device img{width:23px;height:23px;object-fit:contain}.rv-device div{min-width:0}.rv-device :is(strong,small){display:block;overflow:hidden;text-overflow:ellipsis}.rv-device strong{color:color-mix(in srgb,var(--rv-hue) 55%,var(--dt-text));font-weight:650;font-size:13px}.rv-device small,.rv-time small{font-size:11px;color:var(--dt-text-mid)}.rv-device small{margin-top:4px}.rv-time{display:inline-grid;gap:4px}.rv-time b{gap:5px;font:600 13px/1.4 'Segoe UI',sans-serif;font-variant-numeric:tabular-nums;color:var(--dt-text)}.rv-time b svg{width:14px;height:14px}.rv-time b .rv-mark{width:14px;height:14px}
[data-tdp-table-scroll] tr[data-vendor]{background:linear-gradient(100deg,color-mix(in srgb,var(--rv-hue) 8%,var(--dt-panel)),var(--dt-panel) 65%)}[data-tdp-table-scroll] tr[data-vendor] td:first-child{box-shadow:inset 3px 0 var(--rv-hue)}[data-tdp-table-scroll] tbody tr[data-vendor]:hover{background:color-mix(in srgb,var(--rv-hue) 12%,var(--dt-panel))!important}
.review-time-chip,[data-tdp-stat]{background:var(--dt-panel-soft)!important;border-color:var(--dt-border)!important;color:var(--dt-text-mid)!important}
[data-tdp-stat]>span:last-child>span,[data-tdp-stat] small{color:var(--dt-text-mid)!important}
.rv-dialog .rv-main{background:var(--skin-buttonTo,var(--dt-control))!important;color:var(--skin-buttonText,var(--dt-control-text))!important}
.rv-dialog .rv-main:hover{filter:brightness(.96)}
.rv-daily{display:inline-flex;align-items:center;gap:7px;font-size:13px;font-weight:600;padding:0 13px;min-height:37px;border:1px solid var(--dt-border-strong);background:var(--dt-panel);color:var(--dt-text);border-radius:10px;cursor:pointer}.rv-daily:hover:not(:disabled){background:var(--dt-panel-soft)}.rv-daily:disabled{opacity:.55}.rv-dialog{margin:auto;padding:0;border:1px solid var(--dt-border);border-radius:18px;background:var(--dt-panel);color:var(--dt-text);width:min(830px,95vw);max-height:88dvh;overflow:auto;box-shadow:0 24px 80px #0a182d40}.rv-dialog::backdrop{background:#06112270;backdrop-filter:blur(3px)}.rv-dialog>header{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:8px;padding:14px 22px;position:sticky;top:0;background:var(--dt-panel);border-bottom:1px solid var(--dt-border)}.rv-dialog>header strong{margin-right:auto}.rv-dialog .rv-paper{min-width:480px}.rv-dialog>section{overflow-x:auto}.rv-dialog .rv-main{background:var(--dt-control);color:var(--dt-control-text)}
`;
function DailyButton({ disabled, ...current }) {
  const [snap, set] = useState();
  const dialog = useRef(null);
  useEffect(() => {
    if (snap) dialog.current?.showModal();
  }, [snap]);
  return /* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        className: "rv-daily",
        disabled: disabled || !current.start || current.end <= current.start,
        onClick: () => set(current),
        children: [
          /* @__PURE__ */ jsx(ReviewMark, { kind: "report", small: true }),
          current.en ? "Daily report" : "\u751F\u6210\u65E5\u62A5"
        ]
      }
    ),
    snap && /* @__PURE__ */ jsx(
      "dialog",
      {
        className: "rv-dialog",
        "aria-label": snap.en ? "Alert report" : "\u544A\u8B66\u65E5\u62A5",
        ref: dialog,
        onClose: () => set(void 0),
        children: /* @__PURE__ */ jsx(Report, { ...snap, close: () => dialog.current?.close() })
      }
    )
  ] });
}
var templates = {
  executive: [
    "\u7BA1\u7406\u7B80\u62A5",
    "Executive brief",
    "\u98CE\u9669\u96C6\u4E2D\u5EA6\u3001\u5904\u7F6E\u8FDB\u5EA6\u4E0E\u7BA1\u7406\u5EFA\u8BAE",
    "Risk concentration and priorities"
  ],
  shift: ["\u503C\u73ED\u4EA4\u63A5", "Shift handover", "\u672A\u7814\u5224\u4E8B\u4EF6\u3001\u5931\u8D25\u4EFB\u52A1\u4E0E\u4EA4\u63A5\u6E05\u5355", "Review backlog and follow-up"],
  priority: [
    "\u91CD\u70B9\u98CE\u9669\u590D\u6838",
    "Risk review",
    "\u9AD8\u5371\u4E8B\u4EF6\u3001\u5173\u8054\u8BBE\u5907\u53CA\u6838\u67E5\u91CD\u70B9",
    "High severity cases and verification"
  ]
};
var reportStyle = `
.rv-dialog{width:min(990px,96vw)}.rv-dialog .rv-paper{min-width:0}.rv-dialog .rv-options{padding:16px 22px;background:var(--dt-panel-soft);display:grid;gap:12px}.rv-options nav{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.rv-options nav button{border-radius:12px;padding:12px;text-align:left;border:1px solid var(--dt-border);color:var(--dt-text);background:var(--dt-panel);cursor:pointer;font:inherit;font-size:14px}.rv-options nav button[aria-pressed=true]{border-color:var(--skin-accent,var(--dt-accent));background:var(--skin-selected,var(--dt-accent-soft))}.rv-options small{display:block;margin-top:6px;color:var(--dt-text-mid);font-size:12px}.rv-atlas-bar{display:flex;align-items:center;gap:12px;justify-content:space-between;flex-wrap:wrap}.rv-atlas-bar>span{flex:1 1 280px;color:var(--dt-text-mid);font-size:12px}.rv-options textarea{color:var(--dt-text);background:var(--dt-panel);width:100%;min-height:140px;padding:12px;border:1px solid var(--dt-border);border-radius:10px;font:inherit}.rv-options [role=alert]{color:var(--dt-red-text)}.rv-dialog .rv-daily{white-space:nowrap}.rv-dialog .rv-paper h3{font-size:16px}
@media(max-width:650px){.rv-options nav{grid-template-columns:1fr}.rv-options nav button{padding:8px}.rv-options nav small{display:none}.rv-dialog>header{padding:10px}.rv-dialog .rv-paper{padding:16px}.rv-paper td,.rv-paper th{font-size:11px;padding:4px}.rv-dialog .rv-options{padding:10px}.rv-dialog .rv-kpis{grid-template-columns:repeat(2,1fr)}}`;
var printStyle = `.rv-paper .rv-summary{white-space:pre-wrap;line-height:1.9;padding:15px 18px;border-left:4px solid var(--skin-accent,#478f83);background:var(--dt-panel-soft,#f1f6f7);border-radius:4px 12px 12px 4px}.rv-paper .rv-case{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;padding:11px 0;gap:12px;border-bottom:1px solid var(--dt-border,#dae1e8);break-inside:avoid}.rv-paper .rv-case small{display:block;letter-spacing:normal;color:var(--dt-text-mid,#485d72)}.rv-paper .rv-case em{font-style:normal;font-weight:600}.rv-paper .rv-scope{font-size:12px;color:var(--dt-text-mid,#516277)}.rv-paper h3{break-after:avoid}.rv-paper .rv-kpis{margin-bottom:16px}`;
function Report({
  rows,
  start,
  end,
  demo,
  events,
  en,
  total,
  warning,
  close
}) {
  const doc = useRef(null);
  const tr = (cn, english) => en ? english : cn;
  const [template, choose] = useState("executive");
  const [drafts, setDrafts] = useState({});
  const [generated, mark] = useState({});
  const [busy, setBusy] = useState(false);
  const [editing, edit] = useState(false);
  const [error, fail] = useState("");
  const request = useRef(null);
  useEffect(() => () => request.current?.abort(), []);
  const range = stamp(start) + " \u2014 " + stamp(end);
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const title = tr("\u544A\u8B66\u7814\u5224\u65E5\u62A5", "Daily alert report") + " \xB7 " + templates[template][en ? 1 : 0] + (demo ? tr(" \xB7 \u6F14\u793A", " \xB7 Demo") : "");
  const manual = rows.filter((r) => r.syslog_peer).length, eligible = rows.length - manual, syslog = manual > 0 && !eligible;
  const source = manual && eligible ? tr("\u591A\u8BBE\u5907 \xB7 \u542B Syslog", "Mixed \xB7 includes Syslog") : demo ? tr("\u6F14\u793A\u6570\u636E", "Demo") : syslog ? "Syslog" : tr("\u6001\u52BF\u611F\u77E5", "Situation analysis");
  const high = (r) => /^(严重|高危|高|极高|critical|high|[345])$/i.test(r.severity || "");
  const done = (r) => r.ai_status === "done";
  const failed = (r) => ["failed", "error"].includes(r.ai_status || "");
  const priority = [...rows].sort(
    (a, b) => Number(high(b)) - Number(high(a)) || Number(done(a)) - Number(done(b)) || b.count - a.count
  );
  const unfinished = priority.filter((r) => !done(r));
  const urgent = priority.filter(high);
  const urgentOpen = unfinished.filter(high).length;
  const reviewed = rows.length - unfinished.length;
  const fields = (r) => ({
    hits: Number(r.count) || 0,
    high: Number(high(r)),
    reviewed: Number(done(r))
  });
  function group(key) {
    const groups = /* @__PURE__ */ new Map();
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
  const days = group(
    (r) => r.last_time || r.first_time ? stamp(r.last_time || r.first_time).slice(0, 10) : "\u2014"
  ).sort((a, b) => a[0].localeCompare(b[0]));
  const byDevice = group((r) => {
    const d = deviceOf(r, en);
    return d.vendor + " \xB7 " + d.name;
  });
  const threats = group((r) => r.threat_name || r.threat_type || tr("\u672A\u5206\u7C7B", "Other"));
  const hits = rows.reduce((s, r) => s + fields(r).hits, 0);
  const candidates = template === "shift" ? unfinished : template === "priority" ? urgent : priority;
  const queue = candidates.slice(0, template === "executive" ? 3 : 10);
  const base = tr(
    `\u672C\u65F6\u6BB5\u5171 ${events} \u6B21\u544A\u8B66\uFF0C\u5F53\u524D\u53EF\u89C1 ${rows.length} \u4E2A\u7814\u5224\u4E8B\u4EF6\uFF0C\u5176\u4E2D ${urgent.length} \u4E2A\u4E3A\u9AD8\u5371\u6216\u4E25\u91CD\u3002`,
    `The period contains ${events} detections and ${rows.length} visible cases, ${urgent.length} high or critical.`
  );
  const focus = threats.length ? tr(
    `\u300C${threats[0][0]}\u300D\u68C0\u51FA ${threats[0][1][1]} \u6B21\uFF0C\u5360\u53EF\u89C1\u68C0\u51FA\u7684 ${hits ? (100 * threats[0][1][1] / hits).toFixed(1) : 0}%\u3002\u68C0\u51FA\u6700\u591A\u7684\u8BBE\u5907\u662F ${byDevice[0][0]}\uFF08${byDevice[0][1][1]} \u6B21\uFF09\u3002`,
    `Top threat: ${threats[0][0]} (${threats[0][1][1]} hits). Leading device: ${byDevice[0][0]} (${byDevice[0][1][1]} hits).`
  ) : "";
  const backlog = syslog ? tr(
    "Syslog \u4E3A\u4EBA\u5DE5\u590D\u6838\u6765\u6E90\uFF0C\u672A\u8BB0\u5F55\u4EBA\u5DE5\u5904\u7F6E\u5B8C\u6210\u60C5\u51B5\u3002",
    "Syslog is manually reviewed. Disposition is not recorded."
  ) : tr(
    `AI \u5DF2\u7814\u5224 ${reviewed} \u4E2A\uFF0C\u5C1A\u672A\u5B8C\u6210 ${unfinished.length} \u4E2A${manual ? `\uFF08\u542B ${manual} \u4E2A\u4EBA\u5DE5\u590D\u6838\u9879\uFF09` : ""}\uFF0C\u5176\u4E2D\u9AD8\u5371\u53CA\u4E25\u91CD ${urgentOpen} \u4E2A\uFF0C\u7814\u5224\u5931\u8D25 ${rows.filter(failed).length} \u4E2A\u3002`,
    `AI reviewed ${reviewed}; ${unfinished.length} incomplete (${manual} manual), including ${urgentOpen} high or critical. ${rows.filter(failed).length} failed.`
  );
  const action = template === "executive" ? tr(
    "\u5EFA\u8BAE\u5148\u786E\u8BA4\u9AD8\u98CE\u9669\u4E8B\u4EF6\u7684\u5904\u7F6E\u8D23\u4EFB\u4E0E\u4E1A\u52A1\u5F71\u54CD\uFF0C\u518D\u590D\u67E5\u9AD8\u9891\u544A\u8B66\u662F\u5426\u91CD\u590D\u3002",
    "Confirm ownership and business impact before checking repeated alerts."
  ) : template === "shift" ? tr(
    "\u4EA4\u63A5\u65F6\u6309\u4E0B\u65B9\u6E05\u5355\u6838\u5BF9\u539F\u59CB\u544A\u8B66\u4E0E\u590D\u6838\u8BB0\u5F55\uFF0C\u5355\u72EC\u8DDF\u8FDB\u5931\u8D25\u9879\u3002",
    "Reconcile source records, review outstanding alerts and follow up failed reviews."
  ) : tr(
    "\u4F18\u5148\u6838\u9A8C\u9AD8\u5371\u4E8B\u4EF6\u5173\u8054\u7684\u8BBE\u5907\u65E5\u5FD7\u548C\u4E1A\u52A1\u5F71\u54CD\uFF1B\u68C0\u51FA\u4E0D\u7B49\u4E8E\u5DF2\u5931\u9677\u3002",
    "Verify device logs and impact. A detection is not proof of compromise."
  );
  const first = queue[0];
  const next = first ? tr(
    `\u4F18\u5148\u6838\u5BF9\u300C${first.threat_name || first.threat_type || "\u672A\u5206\u7C7B"}\u300D\uFF08${deviceOf(first, en).name}\uFF0C\u68C0\u51FA ${first.count} \u6B21\uFF09\u3002`,
    `Review \u201C${first.threat_name || first.threat_type || "Other"}\u201D on ${deviceOf(first, en).name} first (${first.count} hits).`
  ) : tr("\u5F53\u524D\u961F\u5217\u4E3A\u7A7A\u3002", "The queue is empty.");
  const riskHits = urgent.reduce((sum, r) => sum + fields(r).hits, 0);
  const risk = tr(
    `\u9AD8\u5371\u53CA\u4E25\u91CD\u4E8B\u4EF6\u7D2F\u8BA1\u68C0\u51FA ${riskHits} \u6B21\uFF0C\u5360\u53EF\u89C1\u68C0\u51FA\u7684 ${hits ? (100 * riskHits / hits).toFixed(1) : 0}%\u3002`,
    `High and critical cases accounted for ${riskHits} of ${hits} visible hits.`
  );
  const baseline = (template === "executive" ? [base, focus, backlog, action] : template === "shift" ? [base, backlog, next, first ? action : ""] : [base, risk, next, first ? action : ""]).filter(Boolean).join("\n");
  const selected = drafts[template];
  async function generate() {
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    fail("");
    edit(false);
    const redact = (v) => v.replace(
      /(?:https?:\/\/|www\.)\S+|(?:\d{1,3}\.){3}\d{1,3}|[\w.+-]+@[\w.-]+|[\w-]+(?:\.[\w-]+)+|[\da-f:]*:[\da-f:]+:[\da-f:]+/gi,
      "[redacted]"
    ).slice(0, 100);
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
      pending: rows.filter((r) => r.ai_status === "pending").length,
      failed: rows.filter(failed).length,
      unfinished: unfinished.length,
      high_unreviewed: urgentOpen,
      by_day: days.slice(0, 31),
      top_threats: threats.slice(0, 10).map(([key, n]) => [redact(key), n]),
      devices: byDevice.slice(0, 10).map(([, n], i) => ["Device " + (i + 1), n]),
      priority_cases: queue.map((r, i) => ({
        number: i + 1,
        threat: redact(r.threat_name || r.threat_type || ""),
        hits: r.count,
        severity: redact(String(r.severity || "")).slice(0, 18),
        status: r.syslog_peer ? "manual" : done(r) ? "reviewed" : failed(r) ? "failed" : "pending",
        last_seen: r.last_time || r.first_time ? stamp(r.last_time || r.first_time) : null
      }))
    };
    try {
      const { data } = await api.post(
        "/api/scenes/assistant/chat",
        {
          kind: "daily",
          context: { ...context, template, language: en ? "English" : "\u4E2D\u6587" },
          messages: [
            {
              role: "user",
              content: tr("\u8BF7\u751F\u6210\u5F53\u524D\u6A21\u677F\u7684\u503C\u73ED\u62A5\u544A\u6B63\u6587\u3002", "Write this report using the selected template.")
            }
          ]
        },
        { timeout: 1e5, signal: controller.signal }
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
            "Atlas \u672A\u80FD\u751F\u6210\u603B\u7ED3\uFF0C\u8BF7\u68C0\u67E5\u9ED8\u8BA4\u6A21\u578B\u6216\u7A0D\u540E\u91CD\u8BD5\u3002\u5DF2\u4FDD\u7559\u672C\u5730\u6458\u8981\u548C\u539F\u7A3F\u3002",
            "Atlas unavailable. Check the default model or retry. Your draft is preserved."
          )
        );
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  }
  function table(label, items) {
    return /* @__PURE__ */ jsxs(Fragment2, { children: [
      /* @__PURE__ */ jsx("h3", { children: label }),
      /* @__PURE__ */ jsxs("table", { children: [
        /* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsx("tr", { children: [
          label,
          tr("\u7814\u5224\u4E8B\u4EF6", "Cases"),
          tr("\u68C0\u51FA\u6B21\u6570", "Hits"),
          tr("\u9AD8\u5371\u53CA\u4E25\u91CD", "High+"),
          tr("AI \u5DF2\u7814\u5224", "Reviewed")
        ].map((v, i) => /* @__PURE__ */ jsx("th", { style: { width: i === 0 ? "36%" : "16%" }, children: v }, v)) }) }),
        /* @__PURE__ */ jsx("tbody", { children: items.map(([key, n]) => /* @__PURE__ */ jsxs("tr", { children: [
          /* @__PURE__ */ jsx("td", { children: key }),
          n.map((v, i) => /* @__PURE__ */ jsx("td", { children: v }, i))
        ] }, key)) })
      ] })
    ] });
  }
  function download() {
    if (!doc.current) return;
    const html = `<!doctype html><html lang="${en ? "en" : "zh-CN"}"><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'"><meta name="viewport" content="width=device-width"><title>${title}</title><style>${paper}${printStyle}body{max-width:950px;margin:auto}</style>${doc.current.outerHTML}</html>`;
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
    link.download = `AegisOps-${demo ? "demo-" : ""}${template}-${stamp(start)}_${stamp(end)}.html`.replace(
      /[: ]/g,
      "-"
    );
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 3e4);
  }
  return /* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("style", { children: reportStyle + printStyle }),
    /* @__PURE__ */ jsxs("header", { children: [
      /* @__PURE__ */ jsx("strong", { children: tr("\u65E5\u62A5\u9884\u89C8", "Report preview") }),
      /* @__PURE__ */ jsx("button", { className: "rv-daily rv-main", disabled: busy, onClick: download, children: tr("\u4E0B\u8F7D HTML", "Download HTML") }),
      /* @__PURE__ */ jsx("button", { className: "rv-daily", onClick: close, children: tr("\u5173\u95ED", "Close") })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "rv-options", children: [
      /* @__PURE__ */ jsx("nav", { "aria-label": tr("\u65E5\u62A5\u6A21\u677F", "Template"), children: Object.keys(templates).map((k) => /* @__PURE__ */ jsxs(
        "button",
        {
          disabled: busy,
          "aria-pressed": k === template,
          onClick: () => {
            choose(k);
            edit(false);
            fail("");
          },
          children: [
            /* @__PURE__ */ jsx("strong", { children: templates[k][en ? 1 : 0] }),
            /* @__PURE__ */ jsx("small", { children: templates[k][en ? 3 : 2] })
          ]
        },
        k
      )) }),
      /* @__PURE__ */ jsxs("div", { className: "rv-atlas-bar", children: [
        /* @__PURE__ */ jsx("span", { children: tr(
          "\u4EC5\u5728\u70B9\u51FB\u540E\u5411\u9ED8\u8BA4\u6A21\u578B\u53D1\u9001\u65F6\u6BB5\u3001\u7EDF\u8BA1\u3001\u5A01\u80C1\u540D\u79F0\u548C\u4F18\u5148\u9879\u6458\u8981\uFF0C\u4E0D\u9644\u539F\u59CB\u65E5\u5FD7\u6216\u8BBE\u5907\u540D\u3002",
          "Only on request: sends counts, time range, threat names and priorities to the default model. No raw logs or device names."
        ) }),
        /* @__PURE__ */ jsx("button", { className: "rv-daily", disabled: busy || !rows.length, onClick: () => edit(!editing), children: editing ? tr("\u5B8C\u6210\u7F16\u8F91", "Done") : tr("\u7F16\u8F91\u603B\u7ED3", "Edit") }),
        /* @__PURE__ */ jsxs("button", { className: "rv-daily rv-main", disabled: busy || !rows.length, onClick: generate, children: [
          /* @__PURE__ */ jsx(ReviewMark, { kind: "bot", small: true }),
          busy ? tr("Atlas \u603B\u7ED3\u4E2D\u2026", "Generating\u2026") : selected ? tr("Atlas \u91CD\u65B0\u751F\u6210", "Regenerate") : tr("Atlas \u751F\u6210\u603B\u7ED3", "Generate with Atlas")
        ] })
      ] }),
      editing && /* @__PURE__ */ jsx(
        "textarea",
        {
          "aria-label": tr("\u7F16\u8F91\u603B\u7ED3", "Edit summary"),
          value: selected ?? baseline,
          onChange: (e) => {
            const v = e.target.value;
            mark((m) => ({ ...m, [template]: false }));
            setDrafts((d) => ({ ...d, [template]: v }));
          }
        }
      ),
      error && /* @__PURE__ */ jsx("div", { role: "alert", children: error })
    ] }),
    /* @__PURE__ */ jsx("section", { children: /* @__PURE__ */ jsxs("article", { ref: doc, className: "rv-paper", children: [
      /* @__PURE__ */ jsxs("small", { children: [
        "AEGISOPS / DAILY REVIEW \xB7 ",
        source
      ] }),
      /* @__PURE__ */ jsx("h2", { children: title }),
      /* @__PURE__ */ jsxs("p", { children: [
        range,
        " \xB7 ",
        zone
      ] }),
      warning && /* @__PURE__ */ jsx("p", { className: "rv-warning", children: warning }),
      total > rows.length && /* @__PURE__ */ jsx("p", { className: "rv-warning", children: tr(
        `\u5171 ${total} \u6761\uFF0C\u4EE5\u4E0B\u7EDF\u8BA1\u548C\u603B\u7ED3\u53EA\u8986\u76D6\u5DF2\u52A0\u8F7D\u7684 ${rows.length} \u6761\u4E8B\u4EF6\u3002\u8BF7\u7F29\u5C0F\u65F6\u95F4\u8303\u56F4\u3002`,
        `Partial: ${rows.length} of ${total} cases loaded.`
      ) }),
      /* @__PURE__ */ jsx("div", { className: "rv-kpis", children: [
        [tr("\u544A\u8B66\u603B\u91CF", "Events"), events],
        [tr("\u7814\u5224\u4E8B\u4EF6", "Cases"), rows.length],
        [tr("\u9AD8\u5371\u53CA\u4E25\u91CD", "High+"), urgent.length],
        [tr("\u5DF2\u7814\u5224", "Reviewed"), reviewed],
        [tr("\u7814\u5224\u7387", "Rate"), eligible ? `${(100 * reviewed / eligible).toFixed(1)}%` : "\u2014"]
      ].map(([name, n]) => /* @__PURE__ */ jsxs("div", { children: [
        name,
        /* @__PURE__ */ jsx("b", { children: n })
      ] }, name)) }),
      rows.length ? /* @__PURE__ */ jsxs(Fragment2, { children: [
        /* @__PURE__ */ jsx("h3", { children: tr("\u672C\u671F\u603B\u7ED3", "Summary") }),
        /* @__PURE__ */ jsx("div", { className: "rv-summary", children: selected?.trim() || baseline }),
        /* @__PURE__ */ jsx("p", { className: "rv-scope", children: selected?.trim() ? generated[template] ? tr("Atlas \u751F\u6210 \xB7 \u8BF7\u6838\u5BF9\u7ED3\u8BBA\u4E0E\u6570\u636E\u540E\u518D\u5206\u53D1\u3002", "Atlas draft \xB7 Verify before sharing.") : tr("\u81EA\u5B9A\u4E49\u8349\u7A3F \xB7 \u8BF7\u6838\u5BF9\u7ED3\u8BBA\u4E0E\u6570\u636E\u540E\u518D\u5206\u53D1\u3002", "Draft \xB7 Verify before sharing.") : tr(
          "\u672C\u5730\u7EDF\u8BA1\u6458\u8981 \xB7 \u53EF\u9009\u62E9\u6A21\u677F\u540E\u4F7F\u7528 Atlas \u8FDB\u4E00\u6B65\u603B\u7ED3\u3002",
          "Local summary \xB7 Generate a tailored report with Atlas."
        ) }),
        /* @__PURE__ */ jsxs("h3", { children: [
          template === "shift" ? tr("\u4EA4\u63A5\u961F\u5217", "Handover queue") : template === "priority" ? tr("\u9AD8\u5371\u53CA\u4E25\u91CD\u4E8B\u4EF6", "High and critical alerts") : tr("\u4F18\u5148\u5173\u6CE8", "Priorities"),
          " ",
          "\xB7 ",
          queue.length,
          candidates.length > queue.length ? ` / ${candidates.length}` : ""
        ] }),
        queue.length ? queue.map((row, index) => {
          const dev = deviceOf(row, en);
          return /* @__PURE__ */ jsxs("div", { className: "rv-case", children: [
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsxs("strong", { children: [
                index + 1,
                ". ",
                row.threat_name || row.threat_type || "\u2014"
              ] }),
              /* @__PURE__ */ jsxs("small", { children: [
                dev.vendor,
                " \xB7 ",
                dev.name,
                "\u3000",
                row.last_time ? stamp(row.last_time) : "\u2014"
              ] })
            ] }),
            /* @__PURE__ */ jsxs("em", { children: [
              row.count,
              " ",
              tr("\u6B21", "hits"),
              " \xB7 ",
              row.severity || "\u2014",
              " \xB7",
              " ",
              row.syslog_peer ? tr("\u4EBA\u5DE5\u590D\u6838", "Manual") : done(row) ? tr("\u5DF2\u7814\u5224", "Reviewed") : failed(row) ? tr("\u5931\u8D25", "Failed") : tr("\u5F85\u590D\u6838", "Pending")
            ] })
          ] }, index);
        }) : /* @__PURE__ */ jsx("p", { children: tr("\u5F53\u524D\u6CA1\u6709\u7B26\u5408\u6761\u4EF6\u7684\u5F85\u529E\u3002", "No matching actions.") }),
        template === "priority" ? table(tr("\u6309\u8BBE\u5907\u590D\u6838", "Device review"), byDevice) : table(tr("\u4E3B\u8981\u5A01\u80C1", "Top threats"), threats.slice(0, 10)),
        template === "shift" && table(tr("\u8BBE\u5907\u4EA4\u63A5", "Devices"), byDevice),
        table(tr("\u6309\u65E5\u7EDF\u8BA1", "Daily counts"), days),
        /* @__PURE__ */ jsx("p", { className: "rv-scope", children: tr(
          "\u6309\u6700\u8FD1\u53D1\u73B0\u65E5\u671F\u5F52\u7EC4\uFF0C\u68C0\u51FA\u4E0D\u7B49\u4E8E\u5DF2\u9020\u6210\u5F71\u54CD\uFF0CAI \u7814\u5224\u4E0D\u7B49\u4E8E\u5B8C\u6210\u5904\u7F6E\u3002",
          "Grouped by last seen. Detection is not impact; review is not remediation."
        ) })
      ] }) : /* @__PURE__ */ jsx("p", { children: tr("\u8BE5\u65F6\u6BB5\u6682\u65E0\u544A\u8B66\u3002", "No alerts in this period.") })
    ] }) })
  ] });
}

// src/AlertSearch.tsx
var blank = { query: "", device: "", severity: "" };
var css = `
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
function Mark({ kind, tone = "#ef723b", rank = 0 }) {
  const id = useId().replace(/:/g, "");
  const colors = {
    search: ["#20d5ff", "#4155fa"],
    device: ["#22dec4", "#166adf"],
    reset: ["#8e9cff", "#6252e6"],
    export: ["#25dabb", "#009b76"],
    severity: [tone, tone]
  };
  const [a, b] = colors[kind];
  return /* @__PURE__ */ jsxs(
    "svg",
    {
      "aria-hidden": "true",
      width: kind === "reset" ? 19 : 24,
      height: kind === "reset" ? 19 : 24,
      viewBox: "0 0 32 32",
      fill: `url(#${id})`,
      children: [
        /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsxs("linearGradient", { id, x1: "0", y1: "0", x2: ".8", y2: "1", children: [
          /* @__PURE__ */ jsx("stop", { stopColor: a }),
          /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: b })
        ] }) }),
        kind === "search" ? /* @__PURE__ */ jsxs(Fragment2, { children: [
          /* @__PURE__ */ jsx("path", { fill: "#5050da", d: "m18 21 4-4 8 8a3 3 0 0 1-4 4z" }),
          /* @__PURE__ */ jsx("circle", { cx: "13.8", cy: "13.8", r: "11.6" }),
          /* @__PURE__ */ jsx("path", { fill: "white", d: "M14 5.5Q15 12 22 14q-7 1-8 8-1-7-8-8 7-2 8-8.5" })
        ] }) : kind === "device" ? /* @__PURE__ */ jsxs(Fragment2, { children: [
          /* @__PURE__ */ jsx("path", { d: "M16 1 30 8 16 15 2 8Z" }),
          /* @__PURE__ */ jsx("path", { d: "M2 11 15 18V31L2 24Z", fill: "#2986f4" }),
          /* @__PURE__ */ jsx("path", { d: "M17 18 30 11V24L17 31Z", fill: "#15bca8" }),
          /* @__PURE__ */ jsx("path", { stroke: "white", strokeWidth: "2.4", strokeLinecap: "round", d: "m6 17 5 2.6m10 0 5-2.6" })
        ] }) : kind === "severity" ? /* @__PURE__ */ jsxs(Fragment2, { children: [
          /* @__PURE__ */ jsx("path", { d: "M16 1 29 6v9Q28 25 16 31 4 25 3 15V6Z" }),
          /* @__PURE__ */ jsx("path", { d: "M16 1v30Q4 25 3 15V6Z", fill: "white", opacity: ".19" }),
          rank ? /* @__PURE__ */ jsx("g", { fill: "white", children: Array.from({ length: rank }, (_, i) => /* @__PURE__ */ jsx(
            "rect",
            {
              x: 16 - rank * 2 + i * 4,
              y: 19 - i * 2.8,
              width: "3",
              height: 4 + i * 2.8,
              rx: "1"
            },
            i
          )) }) : /* @__PURE__ */ jsx("path", { fill: "white", d: "M14 7h4l-.6 10h-2.8ZM16 20a2 2 0 1 0 0 4 2 2 0 1 0 0-4" })
        ] }) : kind === "export" ? /* @__PURE__ */ jsxs(Fragment2, { children: [
          /* @__PURE__ */ jsx("path", { d: "M2 17h28v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4Z" }),
          /* @__PURE__ */ jsx(
            "path",
            {
              fill: "#3e87fa",
              stroke: "white",
              strokeWidth: "1.5",
              strokeLinejoin: "round",
              d: "M12 2h8v10h6L16 23 6 12h6Z"
            }
          ),
          /* @__PURE__ */ jsx("circle", { cx: "25", cy: "25", r: "1.7", fill: "white" })
        ] }) : /* @__PURE__ */ jsx("path", { d: "M5 9A13 13 0 1 1 3 21l5-2A8 8 0 1 0 9 12l5 4H2V4Z" })
      ]
    }
  );
}
function Picker({
  kind,
  options,
  value,
  onChange
}) {
  const [open, toggle] = useState(false);
  const root = useRef(null), trigger = useRef(null);
  const id = useId();
  const current = options.find((o) => o.key === value) || options[0];
  useEffect(() => {
    if (!open) return;
    const close = (ev) => {
      if (!root.current?.contains(ev.target)) toggle(false);
    };
    document.addEventListener("pointerdown", close, true);
    document.addEventListener("focusin", close);
    const menu = root.current?.querySelector(".as-menu");
    if (menu) {
      const box = root.current.getBoundingClientRect();
      const available = window.innerHeight - box.bottom - 14;
      if (available < menu.offsetHeight && box.top > menu.offsetHeight + 100) {
        menu.style.top = "auto";
        menu.style.bottom = "calc(100% + 7px)";
      } else if (available < menu.offsetHeight) {
        menu.scrollIntoView({ block: "nearest" });
      }
      menu.querySelector("[aria-selected=true]")?.focus();
    }
    return () => {
      document.removeEventListener("pointerdown", close, true);
      document.removeEventListener("focusin", close);
    };
  }, [open]);
  const render = (o) => /* @__PURE__ */ jsxs(Fragment2, { children: [
    o.logo ? /* @__PURE__ */ jsx("span", { className: "as-logo", children: /* @__PURE__ */ jsx("img", { src: o.logo, alt: "" }) }) : /* @__PURE__ */ jsx(Mark, { kind, rank: o.rank, tone: o.key ? o.color : void 0 }),
    /* @__PURE__ */ jsxs("span", { className: "as-copy", children: [
      o.key ? /* @__PURE__ */ jsx("strong", { children: o.name }) : o.name,
      o.sub && /* @__PURE__ */ jsx("small", { children: o.sub })
    ] })
  ] });
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ref: root,
      className: "as-picker",
      onKeyDown: (e) => {
        if (e.key === "Escape" && open) {
          e.stopPropagation();
          toggle(false);
          trigger.current?.focus();
          return;
        }
        if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
        e.preventDefault();
        if (!open) {
          toggle(true);
          return;
        }
        const list = Array.from(root.current.querySelectorAll("[role=option]"));
        const i = list.indexOf(document.activeElement);
        list[e.key === "Home" ? 0 : e.key === "End" ? list.length - 1 : (i + (e.key === "ArrowUp" ? -1 : 1) + list.length) % list.length]?.focus();
      },
      children: [
        /* @__PURE__ */ jsxs(
          "button",
          {
            type: "button",
            ref: trigger,
            className: "as-trigger",
            "aria-haspopup": "listbox",
            "aria-expanded": open,
            "aria-controls": open ? id : void 0,
            "aria-label": options[0].name + ": " + current.name + (current.sub || ""),
            "data-filled": !!value,
            style: { "--tone": current.color },
            onClick: () => toggle(!open),
            children: [
              render(current),
              /* @__PURE__ */ jsx("svg", { className: "as-chevron", width: "14", height: "14", viewBox: "0 0 14 14", "aria-hidden": "true", children: /* @__PURE__ */ jsx(
                "path",
                {
                  d: "m3 5 4 4 4-4",
                  stroke: "currentColor",
                  strokeWidth: "1.8",
                  strokeLinecap: "round",
                  strokeLinejoin: "round",
                  fill: "none"
                }
              ) })
            ]
          }
        ),
        open && /* @__PURE__ */ jsx("div", { className: "as-menu", id, role: "listbox", "aria-label": options[0].name, children: options.map((o) => /* @__PURE__ */ jsxs(
          "button",
          {
            type: "button",
            role: "option",
            tabIndex: -1,
            "aria-selected": o.key === value,
            title: [o.name, o.sub].filter(Boolean).join(" \xB7 "),
            className: "as-option",
            style: { "--tone": o.color },
            onClick: () => {
              onChange(o.key);
              toggle(false);
              trigger.current?.focus();
            },
            children: [
              render(o),
              o.key === value && /* @__PURE__ */ jsx("svg", { width: "16", height: "16", viewBox: "0 0 16 16", "aria-hidden": "true", children: /* @__PURE__ */ jsx(
                "path",
                {
                  d: "m2 8 4 4 8-8",
                  fill: "none",
                  stroke: "var(--tone)",
                  strokeWidth: "2.4",
                  strokeLinecap: "round"
                }
              ) }),
              /* @__PURE__ */ jsx("span", { className: "as-num", children: o.count })
            ]
          },
          o.key
        )) })
      ]
    }
  );
}
function useAlertSearch(rows, en, resetPage, download, typeLabel, level, total) {
  const [filter, set] = useState(blank);
  const tr = (cn, eng) => en ? eng : cn;
  const update = (key, value) => {
    set((old) => ({ ...old, [key]: value }));
    resetPage();
  };
  const index = useMemo(
    () => rows.map((row) => {
      const d = deviceOf(row, en), device = d.vendor + " \xB7 " + d.name, kind = typeLabel(row.threat_type), severity = level(row.severity);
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
          ...row.grouped_ips || [],
          row.threat_name,
          row.threat_type,
          kind,
          severity,
          row.syslog_peer ? "Syslog" : ""
        ].join(" ").toLowerCase()
      };
    }),
    [rows, en, typeLabel, level]
  );
  const terms = filter.query.trim().toLowerCase().split(/\s+/);
  const devices = /* @__PURE__ */ new Map(), risks = /* @__PURE__ */ new Map();
  const bands = {
    \u4E25\u91CD: ["Critical", "#e52a61", 4],
    \u9AD8\u5371: ["High", "#fa5730", 3],
    \u4E2D\u5371: ["Medium", "#ed9400", 2],
    \u4F4E\u5371: ["Low", "#2386ef", 1],
    "--": ["Unknown", "#798ba5", 0]
  };
  let deviceCount = 0, riskCount = 0;
  const matches = index.filter(({ row, device, severity, text }) => {
    if (!devices.has(device)) {
      const d = deviceOf(row, en);
      devices.set(device, {
        key: device,
        name: d.vendor,
        sub: d.name,
        logo: d.logo,
        color: d.color,
        count: 0
      });
    }
    if (!risks.has(severity)) {
      const [english, color, rank] = Object.prototype.hasOwnProperty.call(bands, severity) ? bands[severity] : [severity, "#7389ad", 0];
      risks.set(severity, {
        key: severity,
        name: en ? english : severity === "--" ? "\u672A\u5206\u7EA7" : severity,
        color,
        rank,
        count: 0
      });
    }
    if (!terms.every((s) => text.includes(s))) return false;
    const deviceOK = !filter.device || device === filter.device, levelOK = !filter.severity || severity === filter.severity;
    if (levelOK) {
      devices.get(device).count++;
      deviceCount++;
    }
    if (deviceOK) {
      risks.get(severity).count++;
      riskCount++;
    }
    return deviceOK && levelOK;
  }).map((item) => item.row);
  for (const [value, map] of [
    [filter.device, devices],
    [filter.severity, risks]
  ])
    if (value && !map.has(value)) map.set(value, { key: value, name: value, color: "#798ba5", count: 0 });
  const deviceOptions = [
    { key: "", name: tr("\u5168\u90E8\u5382\u5546\u8BBE\u5907", "All devices"), color: "#289cda", count: deviceCount },
    ...Array.from(devices.values()).sort(
      (a, b) => a.name.localeCompare(b.name) || String(a.sub).localeCompare(String(b.sub))
    )
  ];
  const riskOptions = [
    { key: "", name: tr("\u4E25\u91CD\u7EA7\u522B", "All severities"), color: "#f38031", count: riskCount },
    ...Array.from(risks.values()).sort((a, b) => (b.rank || 0) - (a.rank || 0))
  ];
  const active = Object.values(filter).some(Boolean);
  const toolbar = /* @__PURE__ */ jsxs("div", { className: "as-tools", role: "search", "aria-label": tr("\u641C\u7D22\u544A\u8B66", "Search alerts"), children: [
    /* @__PURE__ */ jsx("style", { children: css }),
    /* @__PURE__ */ jsxs("div", { className: "as-title", children: [
      /* @__PURE__ */ jsxs("h2", { children: [
        tr("\u544A\u8B66\u4E8B\u4EF6\u5217\u8868", "Alert events"),
        /* @__PURE__ */ jsx("output", { "aria-live": "polite", children: active ? `${matches.length} / ${rows.length}` : rows.length })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "as-actions", children: [
        /* @__PURE__ */ jsxs(
          "button",
          {
            disabled: !active,
            onClick: () => {
              set(blank);
              resetPage();
            },
            children: [
              /* @__PURE__ */ jsx(Mark, { kind: "reset" }),
              tr("\u91CD\u7F6E", "Reset")
            ]
          }
        ),
        /* @__PURE__ */ jsxs("button", { className: "as-export", disabled: !matches.length, onClick: () => download(matches), children: [
          /* @__PURE__ */ jsx(Mark, { kind: "export" }),
          tr("\u4E0B\u8F7D", "Download"),
          " CSV"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "as-filters", children: [
      /* @__PURE__ */ jsxs("label", { className: "as-field", "data-filled": !!filter.query, children: [
        /* @__PURE__ */ jsx(Mark, { kind: "search" }),
        /* @__PURE__ */ jsx(
          "input",
          {
            type: "search",
            "aria-label": tr("\u641C\u7D22\u544A\u8B66", "Search alerts"),
            maxLength: 160,
            placeholder: tr("\u641C\u7D22\u544A\u8B66 \xB7 IP / IOC\u3001\u5A01\u80C1\u540D\u79F0\u3001\u8BBE\u5907", "Search IP / IOC, threat, device"),
            value: filter.query,
            onChange: (e) => update("query", e.target.value)
          }
        )
      ] }),
      /* @__PURE__ */ jsx(
        Picker,
        {
          kind: "device",
          options: deviceOptions,
          value: filter.device,
          onChange: (v) => update("device", v)
        }
      ),
      /* @__PURE__ */ jsx(
        Picker,
        {
          kind: "severity",
          options: riskOptions,
          value: filter.severity,
          onChange: (v) => update("severity", v)
        }
      )
    ] }),
    total > rows.length && /* @__PURE__ */ jsx("div", { className: "as-window", children: tr(
      `\u4EC5\u641C\u7D22\u3001\u4E0B\u8F7D\u5DF2\u52A0\u8F7D\u7684 ${rows.length} / ${total} \u6761\uFF0C\u8BF7\u7F29\u5C0F\u65F6\u95F4\u8303\u56F4\u3002`,
      `Search and export cover ${rows.length} of ${total} loaded. Narrow the time range.`
    ) })
  ] });
  return { matches, toolbar, active };
}

// src/SyslogBar.tsx
var css2 = `.sl-bar,.sl-bar>button,.sl-dialog header,.sl-dialog footer,.sl-dialog .sl-enabled,.sl-dialog h2,.sl-dialog [role=status]{display:flex;align-items:center;gap:9px}
.sl-bar>button{border:1px solid var(--dt-border-strong);color:var(--dt-text);background:var(--dt-panel);border-radius:10px;padding:0 13px;height:36px;font-size:13px;font-weight:650;cursor:pointer}
.sl-bar>button:hover{border-color:var(--dt-accent);background:var(--dt-accent-soft)}
.sl-dialog{--sl:#317fe1;--sl-edge:color-mix(in srgb,var(--sl) 38%,var(--dt-border));--sl-soft:color-mix(in srgb,var(--sl) 10%,var(--dt-panel));box-sizing:border-box;width:min(570px,94vw);border:1px solid var(--dt-border);border-radius:21px;padding:0;background:var(--dt-panel);color:var(--dt-text);font:14px/1.5 'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif;letter-spacing:.01em;box-shadow:0 24px 92px #09193238;max-height:92dvh;overflow:auto;margin:auto}
.sl-dialog::backdrop{background:#0d182c60;backdrop-filter:blur(5px)}.sl-dialog form{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;padding:0 22px}.sl-dialog header{justify-content:space-between;flex-wrap:wrap;margin:0 -22px;padding:19px 22px;background:linear-gradient(110deg,var(--sl-soft),var(--dt-panel));border-bottom:1px solid var(--sl-edge)}
.sl-dialog h2{font-size:18px;font-weight:720;letter-spacing:-.025em;margin:0;color:var(--dt-text);gap:11px}.sl-dialog h2 svg{width:36px;height:36px}.sl-dialog [role=status]{color:var(--dt-text-mid);font-size:12px;gap:6px;font-weight:500;margin:3px 0 0 47px}.sl-dialog [role=status]:before{content:'';width:7px;height:7px;border-radius:50%;background:var(--dt-text-muted)}.sl-dialog [data-running=true]:before{background:#19b287;box-shadow:0 0 0 3px #19b28721}
.sl-dialog .sl-enabled{position:relative;cursor:pointer;white-space:nowrap;font-weight:620;font-size:13px}.sl-enabled input{position:absolute;opacity:0;width:1px;height:1px}.sl-enabled i{background:color-mix(in srgb,var(--dt-text-muted) 48%,var(--dt-panel));width:39px;height:23px;border-radius:16px;box-sizing:border-box;padding:3px;transition:background .18s}.sl-enabled i:after{content:'';display:block;width:17px;height:17px;background:white;border-radius:50%;box-shadow:0 1px 4px #0003;transition:transform .18s}.sl-enabled input:checked+i{background:var(--sl)}.sl-enabled input:checked+i:after{transform:translateX(16px)}.sl-enabled input:focus-visible+i{outline:2px solid var(--sl);outline-offset:3px}
.sl-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:15px}.sl-dialog label:not(.sl-enabled){display:grid;gap:6px;min-width:0;color:var(--dt-text-mid);font-weight:600;font-size:13px}
.sl-dialog label:not(.sl-enabled) :is(input,select),.sl-dialog footer button{box-sizing:border-box;border-radius:10px;border:1px solid var(--dt-border-strong);background:var(--dt-panel-soft);color:var(--dt-text);min-width:0;height:40px;padding:0 12px;font-family:inherit;font-weight:500;font-size:14px;width:100%;font-variant-numeric:tabular-nums}.sl-dialog label:not(.sl-enabled) :is(input,select):focus{outline:none;border-color:var(--sl);box-shadow:0 0 0 3px var(--sl-soft)}
.sl-dialog .sl-help{padding:12px 14px;border:1px solid var(--dt-border);border-radius:12px;background:var(--dt-panel-soft);color:var(--dt-text-mid);font-size:12px;line-height:1.75}.sl-help p{margin:0 0 4px}.sl-help summary{cursor:pointer;font-weight:650;color:var(--dt-text)}.sl-help code{display:block;white-space:pre-wrap;overflow-wrap:anywhere;padding-top:7px}.sl-dialog [role=alert]{color:var(--dt-red-text)}
.sl-dialog footer{position:sticky;bottom:0;background:var(--dt-panel);justify-content:flex-end;border-top:1px solid var(--dt-border);margin:0 -22px;padding:15px 22px;flex-wrap:wrap}.sl-dialog footer span{font-size:12px;color:var(--dt-text-mid);margin-right:auto}.sl-dialog footer button{font-weight:650;font-size:13px;width:auto;min-width:84px;cursor:pointer;padding:0 18px;height:37px}.sl-dialog footer .sl-save{background:var(--sl);color:white;border-color:var(--sl-edge)}.sl-dialog footer button:hover{box-shadow:0 2px 9px var(--sl-edge)}.sl-dialog button:disabled{opacity:.5;cursor:wait}
@media(max-width:500px){.sl-fields{grid-template-columns:1fr}.sl-dialog footer span:not(:empty){width:100%}.sl-dialog header{gap:12px}.sl-dialog h2{font-size:16px}.sl-dialog .sl-enabled{margin-left:auto}}
`;
function ReceiverMark() {
  return /* @__PURE__ */ jsxs("svg", { "aria-hidden": "true", viewBox: "0 0 32 32", width: "19", height: "19", children: [
    /* @__PURE__ */ jsx("rect", { width: "32", height: "32", rx: "10", fill: "#287fe3" }),
    /* @__PURE__ */ jsx("path", { fill: "#41c9ed", d: "M0 11Q1 0 11 0h11q9 0 10 9L0 24Z" }),
    /* @__PURE__ */ jsx("circle", { cx: "16", cy: "16", r: "3", fill: "white" }),
    /* @__PURE__ */ jsx(
      "path",
      {
        stroke: "white",
        strokeWidth: "2.2",
        fill: "none",
        strokeLinecap: "round",
        d: "M11 12q-3 4 0 8m10-8q3 4 0 8M8 8Q2 16 8 24M24 8q6 8 0 16"
      }
    )
  ] });
}
function SyslogBar({ refresh, en }) {
  const tr = (cn, english) => en ? english : cn;
  const [state, set] = useState();
  const [edit, draft] = useState();
  const [allowed, list] = useState("");
  const [busy, save] = useState(false);
  const [error, fail] = useState("");
  const dialog = useRef(null);
  const path = "/api/review/syslog/settings";
  useEffect(() => {
    let live = true;
    async function read() {
      try {
        const r = await api.get(path);
        if (live && typeof r.data?.running === "boolean") {
          set(r.data);
          fail("");
        }
      } catch {
        if (live) fail(tr("\u65E0\u6CD5\u8BFB\u53D6\u63A5\u6536\u72B6\u6001", "Status unavailable"));
      }
    }
    void read();
    const id = setInterval(() => {
      if (!document.hidden) void read();
    }, 15e3);
    return () => {
      live = false;
      clearInterval(id);
    };
  }, [en]);
  async function submit() {
    if (!edit) return;
    const { enabled, transport, host, port, vendor } = edit;
    save(true);
    fail("");
    try {
      const r = await api.put(path, {
        enabled,
        transport,
        host,
        port,
        vendor,
        allowed: allowed.trim().split(/[,，\s]+/).filter(Boolean)
      });
      set(r.data);
      dialog.current?.close();
      refresh();
    } catch (e) {
      const msg = e.response?.data?.detail;
      fail(
        typeof msg === "string" ? msg : tr("\u8BF7\u6838\u5BF9\u76D1\u542C\u5730\u5740\u3001\u7AEF\u53E3\u548C\u5141\u8BB8\u6765\u6E90\u3002", "Check bind address, port and sender list.")
      );
    } finally {
      save(false);
    }
  }
  return /* @__PURE__ */ jsxs("div", { className: "sl-bar", children: [
    /* @__PURE__ */ jsx("style", { children: css2 }),
    /* @__PURE__ */ jsxs(
      "button",
      {
        title: error || state?.error || (state?.running ? `${state.transport.toUpperCase()} :${state.port} \xB7 ${state.received}` : tr("\u672A\u76D1\u542C", "Not listening")),
        disabled: !state,
        onClick: () => {
          if (!state) return;
          draft(state);
          list(state.allowed.join(", "));
          fail("");
          dialog.current?.showModal();
        },
        children: [
          " ",
          /* @__PURE__ */ jsx(ReceiverMark, {}),
          tr("Syslog \u63A5\u5165", "Syslog settings")
        ]
      }
    ),
    /* @__PURE__ */ jsx(
      "dialog",
      {
        ref: dialog,
        className: "sl-dialog",
        "aria-label": "Syslog",
        onClose: () => draft(void 0),
        onCancel: (e) => {
          if (busy) e.preventDefault();
        },
        children: edit && /* @__PURE__ */ jsxs(
          "form",
          {
            onSubmit: (e) => {
              e.preventDefault();
              void submit();
            },
            children: [
              /* @__PURE__ */ jsxs("header", { children: [
                /* @__PURE__ */ jsxs("div", { children: [
                  /* @__PURE__ */ jsxs("h2", { children: [
                    /* @__PURE__ */ jsx(ReceiverMark, {}),
                    tr("\u901A\u7528 Syslog \u63A5\u5165", "Syslog receiver")
                  ] }),
                  /* @__PURE__ */ jsx("div", { role: "status", "data-running": !!state?.running, children: state?.running ? `${state.transport.toUpperCase()} :${state.port} \xB7 ${tr("\u5DF2\u63A5\u6536", "Received")} ${state.received} \xB7 ${tr("\u4E22\u5F03", "Dropped")} ${state.dropped}` : tr("\u672A\u76D1\u542C", "Not listening") })
                ] }),
                " ",
                /* @__PURE__ */ jsxs("label", { className: "sl-enabled", children: [
                  /* @__PURE__ */ jsx(
                    "input",
                    {
                      type: "checkbox",
                      role: "switch",
                      checked: edit.enabled,
                      onChange: (e) => draft({ ...edit, enabled: e.target.checked })
                    }
                  ),
                  /* @__PURE__ */ jsx("i", { "aria-hidden": "true" }),
                  tr("\u5F00\u542F\u76D1\u542C", "Enable")
                ] })
              ] }),
              /* @__PURE__ */ jsx("div", { className: "sl-fields", children: ["host", "port", "transport", "vendor"].map((k, i) => /* @__PURE__ */ jsxs("label", { children: [
                (en ? ["Local IP", "Port", "Transport", "Fallback vendor"] : ["\u672C\u673A\u76D1\u542C IP", "\u76D1\u542C\u7AEF\u53E3", "\u63A5\u6536\u534F\u8BAE", "\u9ED8\u8BA4\u5382\u5546\uFF08\u53EF\u9009\uFF09"])[i],
                k === "transport" ? /* @__PURE__ */ jsxs(
                  "select",
                  {
                    value: edit.transport,
                    onChange: (e) => draft({ ...edit, transport: e.target.value }),
                    children: [
                      /* @__PURE__ */ jsx("option", { value: "udp", children: "UDP" }),
                      /* @__PURE__ */ jsxs("option", { value: "tcp", children: [
                        "TCP \xB7 ",
                        tr("\u6362\u884C\u5206\u9694", "newline")
                      ] })
                    ]
                  }
                ) : /* @__PURE__ */ jsx(
                  "input",
                  {
                    required: k !== "vendor",
                    type: k === "port" ? "number" : "text",
                    min: 1024,
                    max: 65535,
                    maxLength: k === "vendor" ? 48 : 45,
                    value: edit[k],
                    onChange: (e) => draft({ ...edit, [k]: k === "port" ? Number(e.target.value) : e.target.value })
                  }
                )
              ] }, k)) }),
              /* @__PURE__ */ jsxs("label", { children: [
                tr("\u5141\u8BB8\u6765\u6E90 IP / CIDR\uFF0C\u9017\u53F7\u5206\u9694", "Allowed sender IPs / CIDRs, comma separated"),
                /* @__PURE__ */ jsx("input", { required: true, value: allowed, maxLength: 1500, onChange: (e) => list(e.target.value) })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "sl-help", children: [
                /* @__PURE__ */ jsx("p", { children: tr(
                  "\u53EA\u7ED1\u5B9A\u672C\u673A\u56DE\u73AF\u6216\u5185\u7F51\u5730\u5740\u3002\u660E\u6587\u63A5\u6536\uFF0C\u4EC5\u9650\u53EF\u4FE1\u7F51\u7EDC\uFF1B\u8FDC\u7A0B\u8BBE\u5907\u8BF7\u586B\u5199\u4E3B\u673A\u5B9E\u9645\u53EF\u8FBE\u7684\u5185\u7F51 IP\u3002",
                  "Use loopback or a reachable local private address. Plaintext: trusted networks only."
                ) }),
                /* @__PURE__ */ jsx("p", { children: tr(
                  "\u652F\u6301 RFC 3164\u30015424\uFF0C\u6D88\u606F\u4F53\u53EF\u7528 JSON \u6216 key=value\u3002\u4EC5\u4FDD\u5B58\u6807\u51C6\u5316\u5B57\u6BB5\uFF0C\u6700\u591A 5 \u4E07\u6761\uFF0C\u4E0D\u81EA\u52A8\u89E6\u53D1 AI \u6216\u5904\u7F6E\u3002",
                  "RFC 3164/5424 with JSON or key=value. Keeps 50k normalized records. No automatic actions."
                ) }),
                /* @__PURE__ */ jsxs("details", { children: [
                  /* @__PURE__ */ jsx("summary", { children: tr("\u6D88\u606F\u4F53\u793A\u4F8B", "Example payload") }),
                  /* @__PURE__ */ jsx("code", { children: 'vendor="Example" device_name="GW-1" src_ip=192.0.2.8 threat_type="Access" threat_name="Login denied" severity=medium' })
                ] })
              ] }),
              error && /* @__PURE__ */ jsx("div", { role: "alert", children: error }),
              /* @__PURE__ */ jsxs("footer", { children: [
                /* @__PURE__ */ jsx("span", { children: state?.last ? `${tr("\u6700\u8FD1\u63A5\u6536", "Last received")} ${new Date(state.last * 1e3).toLocaleString()}` : "" }),
                /* @__PURE__ */ jsx("button", { type: "button", disabled: busy, onClick: () => dialog.current?.close(), children: tr("\u53D6\u6D88", "Cancel") }),
                /* @__PURE__ */ jsx("button", { className: "sl-save", disabled: busy, children: tr("\u4FDD\u5B58\u914D\u7F6E", "Save") })
              ] })
            ]
          }
        )
      }
    )
  ] });
}

// src/model-brands.ts
var brands = { "deepseek": { "id": "deepseek", "name": "DeepSeek", "accent": "#4267c7", "soft": "#edf2ff", "asset": "deepseek-color" }, "qwen": { "id": "qwen", "name": "\u901A\u4E49\u5343\u95EE", "accent": "#7754c6", "soft": "#f3effc", "asset": "qwen-color" }, "zhipu": { "id": "zhipu", "name": "\u667A\u8C31 GLM", "accent": "#496ec2", "soft": "#eff3fe", "asset": "zhipu-color" }, "minimax": { "id": "minimax", "name": "MiniMax", "accent": "#c16780", "soft": "#fcf0f3", "asset": "minimax-color" }, "stepfun": { "id": "stepfun", "name": "\u9636\u8DC3\u661F\u8FB0", "accent": "#497bd0", "soft": "#eff5ff", "asset": "stepfun-color" }, "doubao": { "id": "doubao", "name": "\u5B57\u8282\u8C46\u5305", "accent": "#4b82ce", "soft": "#edf4ff", "asset": "doubao-color" }, "wenxin": { "id": "wenxin", "name": "\u767E\u5EA6\u6587\u5FC3", "accent": "#426adb", "soft": "#edf1ff", "asset": "wenxin-color" }, "hunyuan": { "id": "hunyuan", "name": "\u817E\u8BAF\u6DF7\u5143", "accent": "#428bd4", "soft": "#edf6ff", "asset": "hunyuan-color" }, "spark": { "id": "spark", "name": "\u8BAF\u98DE\u661F\u706B", "accent": "#3989c4", "soft": "#eef7fc", "asset": "spark-color" }, "yi": { "id": "yi", "name": "\u96F6\u4E00\u4E07\u7269", "accent": "#548ac5", "soft": "#eef5fd", "asset": "yi-color" }, "baichuan": { "id": "baichuan", "name": "\u767E\u5DDD", "accent": "#c77d3b", "soft": "#fff4e8", "asset": "baichuan-color" }, "internlm": { "id": "internlm", "name": "\u4E66\u751F\u6D66\u8BED", "accent": "#5782cc", "soft": "#eef4ff", "asset": "internlm-color" }, "mistral": { "id": "mistral", "name": "Mistral", "accent": "#d17d31", "soft": "#fff2df", "asset": "mistral-color" }, "meta": { "id": "meta", "name": "Meta Llama", "accent": "#327ad3", "soft": "#edf4ff", "asset": "meta-color" }, "nvidia": { "id": "nvidia", "name": "NVIDIA", "accent": "#71a42e", "soft": "#f1f7e7", "asset": "nvidia-color" }, "perplexity": { "id": "perplexity", "name": "Perplexity", "accent": "#328a91", "soft": "#eaf7f7", "asset": "perplexity-color" }, "ai21": { "id": "ai21", "name": "AI21 Labs", "accent": "#91575d", "soft": "#faedef", "asset": "ai21-brand-color" }, "stability": { "id": "stability", "name": "Stability AI", "accent": "#7e55bf", "soft": "#f4effb", "asset": "stability-color" }, "xiaomi": { "id": "xiaomi", "name": "\u5C0F\u7C73 MiMo", "accent": "#d17b32", "soft": "#fff3e8", "asset": "xiaomimimo" }, "longcat": { "id": "longcat", "name": "\u7F8E\u56E2 LongCat", "accent": "#c29725", "soft": "#fff8df", "asset": "longcat-color" }, "huawei": { "id": "huawei", "name": "\u534E\u4E3A\u76D8\u53E4", "accent": "#be5c5a", "soft": "#fcf0ef", "asset": "huawei-color" }, "anthropic": { "id": "anthropic", "name": "Anthropic Claude", "accent": "#ad7354", "soft": "#fcf2e9", "asset": "anthropic" }, "google": { "id": "google", "name": "Google Gemini", "accent": "#4478c8", "soft": "#eff4fe", "asset": "google-color" }, "moonshot": { "id": "moonshot", "name": "\u6708\u4E4B\u6697\u9762 Kimi", "accent": "#546bb3", "soft": "#f0f3fd", "asset": "moonshot" }, "cohere": { "id": "cohere", "name": "Cohere", "accent": "#51876e", "soft": "#eff7ef", "asset": "cohere-color" }, "grok": { "id": "grok", "name": "xAI Grok", "accent": "#526075", "soft": "#f0f3f8", "asset": "grok" }, "openai": { "id": "openai", "name": "OpenAI", "accent": "#25846e", "soft": "#edf7f3", "asset": "openai" }, "azure": { "id": "azure", "name": "Microsoft Azure", "accent": "#258ec0", "soft": "#ebf7fd", "asset": "azure-color" }, "threatbook": { "id": "threatbook", "name": "\u5FAE\u6B65 ThreatBook", "accent": "#c86353", "soft": "#fcf0ec", "asset": "threatbook" }, "ollama": { "id": "ollama", "name": "Ollama", "accent": "#62726e", "soft": "#f1f6f3", "asset": "ollama" }, "openrouter": { "id": "openrouter", "name": "OpenRouter", "accent": "#67658d", "soft": "#f2f1fa", "asset": "openrouter-color" }, "siliconcloud": { "id": "siliconcloud", "name": "\u7845\u57FA\u6D41\u52A8", "accent": "#745fc0", "soft": "#f3effb", "asset": "siliconcloud-color" }, "volcengine": { "id": "volcengine", "name": "\u706B\u5C71\u5F15\u64CE", "accent": "#4186c4", "soft": "#edf5fd", "asset": "volcengine-color" }, "gitee": { "id": "gitee", "name": "Gitee AI", "accent": "#bb575d", "soft": "#fbf0ef", "asset": "giteeai" }, "compatible": { "id": "compatible", "name": "\u517C\u5BB9\u6A21\u578B\u670D\u52A1", "accent": "#8462bf", "soft": "#f4f0fc" }, "cherry": { "id": "cherry", "name": "Cherry", "accent": "#bf5772", "soft": "#fbf0f3" }, "custom": { "id": "custom", "name": "\u81EA\u5B9A\u4E49\u6A21\u578B\u670D\u52A1", "accent": "#738b53", "soft": "#f3f7ed" } };
function modelBrand(value) {
  const s = value.toLowerCase();
  if (/deepseek/i.test(s)) return brands.deepseek;
  if (/qwen|qwq|qvq|通义|百炼|dashscope/i.test(s)) return brands.qwen;
  if (/glm|zhipu|智谱/i.test(s)) return brands.zhipu;
  if (/minimax|abab|海螺/i.test(s)) return brands.minimax;
  if (/stepfun|step[-_ ]|阶跃/i.test(s)) return brands.stepfun;
  if (/doubao|豆包|seed[-_ ]/i.test(s)) return brands.doubao;
  if (/ernie|wenxin|文心|千帆|qianfan/i.test(s)) return brands.wenxin;
  if (/hunyuan|混元/i.test(s)) return brands.hunyuan;
  if (/spark|星火|讯飞|iflytek/i.test(s)) return brands.spark;
  if (/(^|[/ :])yi[-_ ]|零一万物|01ai/i.test(s)) return brands.yi;
  if (/baichuan|百川/i.test(s)) return brands.baichuan;
  if (/internlm|书生|浦语/i.test(s)) return brands.internlm;
  if (/mistral|mixtral|codestral|ministral|devstral/i.test(s)) return brands.mistral;
  if (/llama|meta[-_ ]/i.test(s)) return brands.meta;
  if (/nemotron|nvidia/i.test(s)) return brands.nvidia;
  if (/perplexity|sonar[-_ ]/i.test(s)) return brands.perplexity;
  if (/ai21|jamba/i.test(s)) return brands.ai21;
  if (/stability|stable[-_ ]/i.test(s)) return brands.stability;
  if (/mimo|xiaomi|小米/i.test(s)) return brands.xiaomi;
  if (/longcat|美团/i.test(s)) return brands.longcat;
  if (/pangu|盘古|huawei/i.test(s)) return brands.huawei;
  if (/anthropic|claude/i.test(s)) return brands.anthropic;
  if (/google|gemini|gemma/i.test(s)) return brands.google;
  if (/moonshot|kimi|月之暗面/i.test(s)) return brands.moonshot;
  if (/cohere|command[-_ ]/i.test(s)) return brands.cohere;
  if (/grok|xai/i.test(s)) return brands.grok;
  if (/openai|gpt[-_ ]|(^|[/ :])o[1-9]([-_ :]|$)|chatgpt/i.test(s)) return brands.openai;
  if (/azure/i.test(s)) return brands.azure;
  if (/threatbook|微步/i.test(s)) return brands.threatbook;
  if (/ollama/i.test(s)) return brands.ollama;
  if (/openrouter/i.test(s)) return brands.openrouter;
  if (/siliconflow|siliconcloud|硅基/i.test(s)) return brands.siliconcloud;
  if (/volcengine|火山/i.test(s)) return brands.volcengine;
  if (/gitee/i.test(s)) return brands.gitee;
  if (/compatible/i.test(s)) return brands.compatible;
  if (/cherry/i.test(s)) return brands.cherry;
  return brands.custom;
}

// src/ReviewPicker.tsx
function reviewBrand(model) {
  const family = modelBrand(model.modelId);
  return family.id === "custom" ? modelBrand(model.providerId) : family;
}
function useReviewTarget(demo) {
  const user = useCurrentUser();
  const key = `review-model:${demo ? "demo" : "live"}:${user?.id || user?.username || ""}`;
  const [choice, update] = useState(() => ({ key, target: null }));
  useEffect(() => {
    let target = null;
    try {
      const saved = JSON.parse(sessionStorage.getItem(key) || "null");
      if (typeof saved?.providerId === "string" && saved.providerId && typeof saved.modelId === "string" && saved.modelId)
        target = { modelId: saved.modelId, providerId: saved.providerId };
    } catch {
    }
    update({ key, target });
  }, [key]);
  function select(target) {
    update({ key, target });
    try {
      if (target) sessionStorage.setItem(key, JSON.stringify(target));
      else sessionStorage.removeItem(key);
    } catch {
    }
  }
  return [choice.key === key ? choice.target : null, select];
}
function Logo({ model }) {
  const brand = reviewBrand(model);
  const [failed, setFailed] = useState("");
  return /* @__PURE__ */ jsx("span", { className: "rm-logo", children: brand.asset && failed !== brand.asset ? /* @__PURE__ */ jsx(
    "img",
    {
      src: "/model-logos/" + brand.asset + ".svg",
      alt: "",
      onError: () => setFailed(brand.asset || "")
    }
  ) : /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 32 32", fill: brand.accent, width: "24", height: "24", children: [
    /* @__PURE__ */ jsx("path", { d: "M16 2 29 9v14l-13 7L3 23V9Zm0 6-8 4v8l8 4 8-4v-8Z", fillRule: "evenodd" }),
    /* @__PURE__ */ jsx("path", { d: "m16 11 5 3v5l-5 3-5-3v-5Z" })
  ] }) });
}
var styles = `
.rv-controls button.rm-pick{cursor:pointer;display:flex;min-width:0;justify-content:flex-start;color:var(--brand-ink);font:inherit;text-align:left;gap:6px!important;transition:box-shadow .18s}
.rm-pick:hover,.rm-pick:focus-visible{box-shadow:0 0 0 3px var(--brand-edge)}.rm-pick strong{font-size:13px;line-height:1.4;min-width:0;overflow-wrap:anywhere;flex:1}.rm-pick svg{flex:none}
.rm-logo{flex:none;display:grid;place-items:center;width:34px;height:34px;background:white;border-radius:10px;padding:6px;box-sizing:border-box}.rm-logo img{width:100%;height:100%;object-fit:contain}
.rm-dialog{box-sizing:border-box;width:min(520px,94vw);max-height:85dvh;border:1px solid var(--dt-border-strong);background:var(--dt-panel);color:var(--dt-text);border-radius:20px;padding:20px;box-shadow:0 22px 80px #0003;margin:auto;font-size:13px}.rm-dialog[open]{display:flex;flex-direction:column;gap:13px}.rm-dialog::backdrop{background:#0d182c63;backdrop-filter:blur(4px)}.rm-title{display:flex;align-items:center;justify-content:space-between;font-size:18px;font-weight:700}.rm-title button,.rm-list button,.rm-dialog input{background:var(--dt-panel-soft);color:inherit;border:1px solid var(--dt-border);border-radius:11px;padding:10px 12px;font:inherit}.rm-title button{padding:1px 9px;font-size:20px}.rm-dialog button{cursor:pointer}.rm-dialog input:focus{outline:2px solid var(--brand-edge)}.rm-list{overflow:auto;min-height:0;scrollbar-width:thin;display:flex;flex-direction:column;gap:6px}.rm-list button{display:flex;align-items:center;width:100%;gap:12px;text-align:left;flex:none;background:color-mix(in srgb,var(--tone) 6%,var(--dt-panel))}.rm-list button:is(:hover,:focus-visible,[aria-pressed=true]){background:color-mix(in srgb,var(--tone) 14%,var(--dt-panel));border-color:color-mix(in srgb,var(--tone) 66%,var(--dt-panel))}.rm-list strong{color:color-mix(in srgb,var(--tone) 62%,var(--dt-text));overflow-wrap:anywhere;font-size:14px}.rm-list small{display:block;margin-top:3px;color:var(--dt-text-mid);overflow-wrap:anywhere;font-size:12px}.rm-dialog footer{font-size:12px;color:var(--dt-text-mid)}.rm-list p{padding:10px;text-align:center}.rm-list b{margin-left:auto;color:var(--dt-text-mid)}
`;
function ReviewPicker({
  choice,
  select,
  fallback,
  en,
  demo
}) {
  const tr = (zh, english) => en ? english : zh;
  const current = choice || fallback;
  const dialog = useRef(null);
  const field = useRef(null);
  const [items, setItems] = useState([]);
  const [query, search] = useState("");
  const [state, status] = useState("");
  const seq = useRef(0);
  async function open() {
    const request = ++seq.current;
    search("");
    setItems([]);
    status("loading");
    dialog.current?.showModal();
    field.current?.focus();
    try {
      const res = await api.get("/api/model/v2/definitions", {
        params: { enabled_only: true, model_type: "llm" }
      });
      if (request !== seq.current) return;
      const defs = res.data.models;
      if (!Array.isArray(defs)) throw Error();
      const seen = /* @__PURE__ */ new Set();
      setItems(
        defs.filter((m) => {
          const key = JSON.stringify([m.provider_id, m.id]);
          if (!m.provider_id || !m.id || m.model_type !== "llm" || m.enabled === false || seen.has(key))
            return false;
          seen.add(key);
          return true;
        })
      );
      status("ready");
    } catch {
      if (request === seq.current) status("error");
    }
  }
  function option(model) {
    const m = model || fallback;
    const brand = reviewBrand(m);
    const selected = model ? choice?.providerId === m.providerId && choice?.modelId === m.modelId : !choice;
    return /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        style: { "--tone": brand.accent },
        "aria-pressed": selected,
        onClick: () => {
          select(model);
          dialog.current?.close();
        },
        children: [
          /* @__PURE__ */ jsx(Logo, { model: m }),
          /* @__PURE__ */ jsxs("span", { children: [
            /* @__PURE__ */ jsx("strong", { children: model ? m.modelId : tr("\u8DDF\u968F\u7CFB\u7EDF\u9ED8\u8BA4", "Use system default") }),
            /* @__PURE__ */ jsx("small", { children: model ? m.providerId : [m.providerId, m.modelId].filter(Boolean).join(" / ") || tr("\u672A\u914D\u7F6E", "Not configured") })
          ] }),
          selected && /* @__PURE__ */ jsx("b", { children: "\u2713" })
        ]
      },
      model ? JSON.stringify([m.providerId, m.modelId]) : "default"
    );
  }
  const q = query.trim().toLowerCase();
  const filtered = items.filter(
    (m) => [m.id, m.provider_id, m.name, reviewBrand({ modelId: m.id, providerId: m.provider_id }).name].join(" ").toLowerCase().includes(q)
  );
  const label = tr("\u5207\u6362\u7814\u5224\u6A21\u578B", "Switch review model");
  return /* @__PURE__ */ jsxs(Fragment2, { children: [
    /* @__PURE__ */ jsx("style", { children: styles }),
    /* @__PURE__ */ jsxs(
      "button",
      {
        className: "rm-pick",
        type: "button",
        "data-current-model-brand": reviewBrand(current).id,
        "aria-label": label,
        title: `${label} \xB7 ${current.providerId} / ${current.modelId}`,
        "aria-haspopup": "dialog",
        onClick: open,
        children: [
          /* @__PURE__ */ jsx(Logo, { model: current }),
          /* @__PURE__ */ jsx("strong", { children: current.modelId || label }),
          /* @__PURE__ */ jsx("svg", { width: "14", height: "14", viewBox: "0 0 14 14", "aria-hidden": "true", children: /* @__PURE__ */ jsx("path", { d: "m3 5 4 4 4-4", fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeWidth: "1.8" }) })
        ]
      }
    ),
    /* @__PURE__ */ jsxs("dialog", { ref: dialog, className: "rm-dialog", "aria-label": label, onClose: () => seq.current++, children: [
      /* @__PURE__ */ jsxs("div", { className: "rm-title", children: [
        label,
        /* @__PURE__ */ jsx("button", { "aria-label": tr("\u5173\u95ED", "Close"), type: "button", onClick: () => dialog.current?.close(), children: "\xD7" })
      ] }),
      /* @__PURE__ */ jsx(
        "input",
        {
          ref: field,
          type: "search",
          placeholder: tr("\u641C\u7D22\u5DF2\u914D\u7F6E\u7684\u6A21\u578B\u6216\u4F9B\u5E94\u5546", "Search configured models or providers"),
          value: query,
          onChange: (e) => search(e.target.value)
        }
      ),
      /* @__PURE__ */ jsxs("div", { className: "rm-list", children: [
        !q && option(null),
        filtered.map((m) => option({ modelId: m.id, providerId: m.provider_id })),
        !filtered.length && /* @__PURE__ */ jsx("p", { role: "status", children: state === "loading" ? tr("\u6B63\u5728\u8BFB\u53D6\u2026", "Loading\u2026") : state === "error" ? tr("\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u91CD\u65B0\u6253\u5F00\u91CD\u8BD5", "Could not load models. Reopen to retry.") : q ? tr("\u6CA1\u6709\u5339\u914D\u7684\u6A21\u578B", "No matches") : tr("\u8BF7\u5148\u5728\u6A21\u578B\u6E05\u5355\u914D\u7F6E\u5E76\u542F\u7528\u6A21\u578B", "Enable a model in Models first.") })
      ] }),
      /* @__PURE__ */ jsx("footer", { children: demo ? tr("\u6F14\u793A\u73AF\u5883\u4EC5\u9884\u89C8\u5207\u6362\uFF0C\u4E0D\u8C03\u7528\u6A21\u578B\u3002", "Demo preview only. No model calls.") : tr(
        "\u4EC5\u7528\u4E8E\u6B64\u6807\u7B7E\u9875\u65B0\u53D1\u8D77\u7684\u7814\u5224\uFF0C\u4E0D\u66F4\u6539\u7CFB\u7EDF\u9ED8\u8BA4\u6A21\u578B\u3002",
        "Only new reviews in this tab. The system default is unchanged."
      ) })
    ] })
  ] });
}

// src/Page.tsx
var missingAlertSource = "\u5C1A\u672A\u914D\u7F6E\u6001\u52BF\u611F\u77E5\u544A\u8B66\u6570\u636E\u6E90\uFF0C\u8BF7\u5728\u300C\u8BBE\u5907\u63A5\u5165\u300D\u4E2D\u914D\u7F6E\u5E76\u542F\u7528\u544A\u8B66\u6570\u636E\u6E90\uFF0C\u6216\u5148\u5207\u6362\u5230\u6F14\u793A\u73AF\u5883\u3002";
var reviewTranslations = { [missingAlertSource]: "No situational awareness alert source is configured. Set one up and enable it in Device Integration, or switch to the demo.", "\u770B\u677F\u6570\u636E\u83B7\u53D6\u5931\u8D25": "Could not load the dashboard", "\u7814\u5224\u73AF\u5883\u5207\u6362": "Review environment", "\u6B63\u5F0F\u7814\u5224": "Live review", "\u6F14\u793A\u5E73\u53F0": "Demo workspace", "AI \u7814\u5224\u5E73\u53F0": "AI review workspace", "\u8BBE\u5907\u544A\u8B66\u6C47\u603B\u3001AI \u7814\u5224\u4E0E\u54CD\u5E94\u8054\u52A8": "Device alert summary, AI review & response", "\u66F4\u6362 Logo": "Change logo", "\u70B9\u51FB\u66F4\u6362 Logo": "Change logo", "\u6062\u590D\u9ED8\u8BA4 Logo": "Reset logo", "\u70B9\u51FB\u81EA\u5B9A\u4E49\u5E73\u53F0\u540D\u79F0": "Customize workspace name", "\u4FEE\u6539\u5E73\u53F0\u540D\u79F0": "Rename workspace", "Atlas\u5FEB\u901F\u63A5\u5165\u4F7F\u7528": "Atlas quick start", "\u7ACB\u5373\u5237\u65B0": "Refresh now", "\u5237\u65B0": "Refresh", "\u5237\u65B0\u4E2D": "Refreshing", "\u8FDE\u63A5\u5F02\u5E38": "Connection error", "\u540C\u6B65\u4E2D": "Syncing", "\u5DF2\u540C\u6B65": "Synced", "\u624B\u52A8\u5237\u65B0": "Manual refresh", "\u65F6\u95F4\u8303\u56F4": "Time range", "\u5FEB\u6377\u65F6\u95F4": "Quick ranges", "\u81EA\u5B9A\u4E49\u65F6\u95F4": "Custom range", "\u5F00\u59CB\u65F6\u95F4": "Start time", "\u7ED3\u675F\u65F6\u95F4": "End time", "\u53D6\u6D88": "Cancel", "\u5E94\u7528": "Apply", "\u5237\u65B0\u9891\u7387": "Refresh interval", "5\u79D2": "5 sec", "30\u79D2": "30 sec", "1\u5206\u949F": "1 min", "\u5DF2\u5173\u95ED": "Off", "AI\u81EA\u52A8\u7814\u5224": "Automatic AI review", "\u5DF2\u5F00\u542F": "On", "\u6700\u8FD1\u66F4\u65B0": "Last update", "\u6C47\u603B\u653B\u51FB": "Total attacks", "\u5F53\u524D\u65F6\u95F4\u8303\u56F4\u4E8B\u4EF6\u603B\u91CF": "Events in selected range", "\u8BBE\u5907\u544A\u8B66": "Device alerts", "\u5DF2\u63A5\u5165\u8BBE\u5907\u544A\u8B66\u6C47\u603B": "Alerts from connected devices", "\u653B\u51FB IP \u6570": "Source IPs", "\u6309\u653B\u51FB\u6E90\u53BB\u91CD\u7EDF\u8BA1": "Unique source addresses", "AI \u5DF2\u7814\u5224": "Reviewed", "\u5DF2\u5F62\u6210\u5904\u7F6E\u5EFA\u8BAE": "Recommendations available", "AI \u7814\u5224\u4E2D": "In review", "\u6B63\u5728\u6392\u961F\u6216\u8FD0\u884C": "Queued or running", "AI \u7814\u5224\u7387": "Review rate", "\u5B8C\u6210\u6570 / \u653B\u51FB IP \u6570": "Completed / source IPs", "\u5916\u7F51\u653B\u51FB\u8D8B\u52BF": "External attack trend", "\u544A\u8B66\u6B21\u6570": "Alert count", "\u653B\u51FB\u7C7B\u578B\u5206\u5E03": "Attack type distribution", "\u5F53\u524D\u65F6\u95F4\u8303\u56F4\u5185\u7684\u544A\u8B66\u5360\u6BD4": "Share of alerts in selected range", "\u544A\u8B66\u4E8B\u4EF6\u5217\u8868": "Alert register", "\u544A\u8B66\u5217\u8868": "Alerts", "AI\u7814\u5224": "AI review", "\u4E0B\u8F7D": "Download", "\u6700\u8FD130\u5206\u949F": "Last 30 min", "\u6700\u8FD11\u5C0F\u65F6": "Last 1 hour", "\u6700\u8FD12\u5C0F\u65F6": "Last 2 hours", "\u6700\u8FD16\u5C0F\u65F6": "Last 6 hours", "\u6700\u8FD112\u5C0F\u65F6": "Last 12 hours", "\u6700\u8FD11\u5929": "Last day", "\u67E5\u770B\u8BE6\u60C5": "View details", "\u7814\u5224\u8BE6\u60C5\u5206\u7C7B": "Review details", "\u5206\u6790\u6458\u8981": "Summary", "\u5904\u7F6E\u5EFA\u8BAE": "Recommendations", "\u544A\u8B66\u4FE1\u606F": "Alert information", "\u8BC1\u636E\u8BC4\u4F30": "Evidence assessment", "\u652F\u6301\u8BC1\u636E": "Supporting evidence", "\u53CD\u8BC1\u4E0E\u7591\u70B9": "Contradictions and uncertainties", "\u6838\u9A8C\u8303\u56F4": "Verification scope", "\u7F3A\u5931\u4FE1\u606F\u4E0E\u53D6\u8BC1\u9650\u5236": "Missing information & limitations", "\u53D7\u5F71\u54CD\u76EE\u6807": "Affected targets", "\u5173\u952E IOC": "Key IOCs", "\u6838\u5FC3\u7814\u5224\u4F9D\u636E": "Key assessment evidence", "\u6838\u67E5\u4E0E\u5904\u7F6E\u6E05\u5355": "Review checklist", "\u6BCF\u9875\u6761\u6570": "Rows per page", "\u6BCF\u9875/10\u6761": "10 per page", "\u6BCF\u9875/20\u6761": "20 per page", "\u6BCF\u9875/50\u6761": "50 per page" };
var reviewEnglish = () => document.documentElement.lang.startsWith("en");
var ui = (label) => reviewEnglish() ? reviewTranslations[label] || label : label;
function useReviewLanguage() {
  const [english, setEnglish] = useState(reviewEnglish);
  useEffect(() => {
    const observer = new MutationObserver(() => setEnglish(reviewEnglish()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    return () => observer.disconnect();
  }, []);
  return english;
}
var C = {
  bg: "var(--dt-bg)",
  pageBg: "var(--dt-page-bg)",
  panel: "var(--dt-panel)",
  panelSoft: "var(--dt-panel-soft)",
  panelHead: "var(--dt-panel-head)",
  border: "var(--dt-border)",
  borderLight: "var(--dt-border-strong)",
  text: "var(--dt-text)",
  textMid: "var(--dt-text-mid)",
  textDim: "var(--dt-text-dim)",
  textMuted: "var(--dt-text-muted)",
  blue: "var(--dt-blue)",
  blueDark: "var(--dt-blue-bg)",
  blueLight: "var(--dt-blue-text)",
  green: "var(--dt-green)",
  greenDark: "var(--dt-green-bg)",
  greenLight: "var(--dt-green-text)",
  red: "var(--dt-red)",
  redDark: "var(--dt-red-bg)",
  redLight: "var(--dt-red-text)",
  orange: "var(--dt-orange)",
  orangeDark: "var(--dt-orange-bg)",
  orangeLight: "var(--dt-orange-text)",
  cyan: "var(--dt-cyan)",
  cyanDark: "var(--dt-cyan-bg)",
  cyanLight: "var(--dt-cyan-text)",
  line: "var(--dt-line)",
  rowAlt: "var(--dt-row-alt)",
  overlay: "var(--dt-overlay)",
  shadow: "var(--dt-shadow)"
};
var LIGHT_THEME_VARS = {
  "--dt-bg": "#f6f8f7",
  "--dt-page-bg": "#f6f8f7",
  "--dt-panel": "#ffffff",
  "--dt-panel-soft": "#f5f7f6",
  "--dt-panel-head": "#f2f5f3",
  "--dt-border": "rgba(46,58,62,.085)",
  "--dt-border-strong": "rgba(46,58,62,.16)",
  "--dt-text": "#101418",
  "--dt-text-mid": "#445157",
  "--dt-text-dim": "#69757a",
  "--dt-text-muted": "#78848a",
  "--dt-blue": "#236de9",
  "--dt-blue-bg": "rgba(35,109,233,.08)",
  "--dt-blue-text": "#2364cf",
  "--dt-green": "#82dd2d",
  "--dt-green-bg": "#edf8e3",
  "--dt-green-text": "#427d1e",
  "--dt-red": "#e96c62",
  "--dt-red-bg": "#fff0ee",
  "--dt-red-text": "#bf443c",
  "--dt-orange": "#d5a455",
  "--dt-orange-bg": "#fcf4e6",
  "--dt-orange-text": "#91611d",
  "--dt-cyan": "#6d919d",
  "--dt-cyan-bg": "#eef3f5",
  "--dt-cyan-text": "#486a77",
  "--dt-line": "#273439",
  "--dt-row-alt": "rgba(46,58,62,.018)",
  "--dt-overlay": "rgba(16,20,24,.32)",
  "--dt-shadow": "0 1px 2px rgba(46,58,62,.035), 0 5px 16px rgba(46,58,62,.035)",
  "--dt-accent": "#82dd2d",
  "--dt-accent-soft": "#edf8e3",
  "--dt-control": "#131619",
  "--dt-control-text": "#ffffff"
};
var DARK_THEME_VARS = {
  "--dt-bg": "#121517",
  "--dt-page-bg": "#121517",
  "--dt-panel": "#1b1f21",
  "--dt-panel-soft": "#222729",
  "--dt-panel-head": "#252b2d",
  "--dt-border": "rgba(255,255,255,.08)",
  "--dt-border-strong": "rgba(255,255,255,.17)",
  "--dt-text": "#eef2f1",
  "--dt-text-mid": "#bdc7c9",
  "--dt-text-dim": "#a0abad",
  "--dt-text-muted": "#909c9f",
  "--dt-blue": "#4c8dff",
  "--dt-blue-bg": "rgba(76,141,255,.14)",
  "--dt-blue-text": "#9abfff",
  "--dt-green": "#82dd2d",
  "--dt-green-bg": "rgba(130,221,45,.12)",
  "--dt-green-text": "#a6df75",
  "--dt-red": "#ff7a71",
  "--dt-red-bg": "rgba(255,90,80,.12)",
  "--dt-red-text": "#ffaaa3",
  "--dt-orange": "#e0b46c",
  "--dt-orange-bg": "rgba(224,180,108,.12)",
  "--dt-orange-text": "#eac68d",
  "--dt-cyan": "#8eacb8",
  "--dt-cyan-bg": "rgba(142,172,184,.12)",
  "--dt-cyan-text": "#adc7d1",
  "--dt-line": "#ced9d5",
  "--dt-row-alt": "rgba(255,255,255,.018)",
  "--dt-overlay": "rgba(0,0,0,.55)",
  "--dt-shadow": "0 1px 2px rgba(0,0,0,.2), 0 5px 16px rgba(0,0,0,.12)",
  "--dt-accent": "#82dd2d",
  "--dt-accent-soft": "rgba(130,221,45,.10)",
  "--dt-control": "#82dd2d",
  "--dt-control-text": "#17200f"
};
var FONT = '"Microsoft YaHei", "PingFang SC", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
var PAGE_SIZE = 10;
var MAX_AI_CONCURRENCY = 3;
var VALID_DECISIONS = /* @__PURE__ */ new Set(["\u5EFA\u8BAE\u5C01\u7981", "\u4E0D\u5EFA\u8BAE\u5C01\u7981", "\u4EBA\u5DE5\u590D\u6838", "\u4E3B\u673A\u5931\u9677"]);
var TIME_PRESETS = [
  { minutes: 5, label: "\u6700\u8FD15\u5206\u949F" },
  { minutes: 15, label: "\u6700\u8FD115\u5206\u949F" },
  { minutes: 30, label: "\u6700\u8FD130\u5206\u949F" },
  { minutes: 60, label: "\u6700\u8FD11\u5C0F\u65F6" },
  { minutes: 120, label: "\u6700\u8FD12\u5C0F\u65F6" },
  { minutes: 360, label: "\u6700\u8FD16\u5C0F\u65F6" },
  { minutes: 720, label: "\u6700\u8FD112\u5C0F\u65F6" },
  { minutes: 1440, label: "\u6700\u8FD11\u5929" }
];
function useAegisOpsHostState() {
  const readDark = () => typeof document !== "undefined" && document.documentElement.classList.contains("dark");
  const readWidth = () => typeof window !== "undefined" ? window.innerWidth : 1440;
  const [isDark, setIsDark] = useState(readDark);
  const [viewportWidth, setViewportWidth] = useState(readWidth);
  useEffect(() => {
    const updateTheme = () => setIsDark(readDark());
    const updateWidth = () => setViewportWidth(readWidth());
    const observer = new MutationObserver(updateTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style"] });
    window.addEventListener("resize", updateWidth);
    updateTheme();
    updateWidth();
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateWidth);
    };
  }, []);
  return { isDark, viewportWidth };
}
function useBrandLogo(storageKey) {
  const [logo, setLogo] = useState(() => {
    try {
      return localStorage.getItem(storageKey) || null;
    } catch {
      return null;
    }
  });
  const inputRef = useRef(null);
  const chooseLogo = () => inputRef.current?.click();
  const onLogoChange = (event) => {
    const file = event.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      const value = typeof reader.result === "string" ? reader.result : "";
      if (!value) return;
      try {
        localStorage.setItem(storageKey, value);
      } catch {
      }
      setLogo(value);
      event.target.value = "";
    };
    reader.readAsDataURL(file);
  };
  const resetLogo = () => {
    try {
      localStorage.removeItem(storageKey);
    } catch {
    }
    setLogo(null);
  };
  return { logo, inputRef, chooseLogo, onLogoChange, resetLogo };
}
function loadSceneAssistant() {
  const win = window;
  if (win.AegisSceneAI) return Promise.resolve(win.AegisSceneAI);
  if (win.aegisSceneAILoad) return win.aegisSceneAILoad;
  win.aegisSceneAILoad = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "/api/scenes/assistant/widget.js";
    script.onload = () => resolve(win.AegisSceneAI);
    script.onerror = () => {
      win.aegisSceneAILoad = null;
      reject(Error("AI \u52A9\u624B\u52A0\u8F7D\u5931\u8D25\uFF0C\u8BF7\u5237\u65B0\u540E\u91CD\u8BD5"));
    };
    document.head.append(script);
  });
  return win.aegisSceneAILoad;
}
function rowKey(row) {
  return row.row_key || row.aggregation_key || [row.ip, row.ioc || row.ip, row.threat_type || "", row.threat_name || ""].join("|");
}
function fmtTime(ts) {
  if (!ts) return "--";
  return new Date(ts * 1e3).toLocaleString("zh-CN", { hour12: false });
}
function toDatetimeLocal(value) {
  const pad = (part) => String(part).padStart(2, "0");
  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}T${pad(value.getHours())}:${pad(value.getMinutes())}`;
}
function readTimeSetting(now) {
  const fallback = { mode: "preset", minutes: 120, customStart: toDatetimeLocal(new Date(now - 2 * 60 * 60 * 1e3)), customEnd: toDatetimeLocal(new Date(now)) };
  try {
    const parsed = JSON.parse(localStorage.getItem("datang-ai-v2-time-filter") || "{}");
    const presetValid = TIME_PRESETS.some((item) => item.minutes === Number(parsed.minutes));
    const customValid = parsed.mode === "custom" && parsed.customStart && parsed.customEnd && new Date(parsed.customEnd).getTime() > new Date(parsed.customStart).getTime();
    if (customValid) return { mode: "custom", minutes: presetValid ? Number(parsed.minutes) : 120, customStart: String(parsed.customStart), customEnd: String(parsed.customEnd) };
    if (presetValid) return { ...fallback, minutes: Number(parsed.minutes) };
  } catch {
  }
  return fallback;
}
function saveTimeSetting(mode, minutes, customStart, customEnd) {
  localStorage.setItem("datang-ai-v2-time-filter", JSON.stringify({ mode, minutes, customStart, customEnd }));
}
function threatTypeLabel(value) {
  const normalized = String(value || "").trim().toLowerCase();
  if (!normalized) return "--";
  if (normalized === "attack" || normalized.includes("\u653B\u51FB")) return "\u653B\u51FB";
  if (normalized.includes("scan") || normalized.includes("\u626B\u63CF")) return "\u626B\u63CF";
  return value || "--";
}
function severityLabel(value) {
  const normalized = String(value || "").trim().toLowerCase();
  if (!normalized) return "--";
  if (["critical", "\u4E25\u91CD", "\u6781\u9AD8", "4", "5"].includes(normalized)) return "\u4E25\u91CD";
  if (["high", "\u9AD8", "\u9AD8\u5371", "3"].includes(normalized)) return "\u9AD8\u5371";
  if (["medium", "middle", "\u4E2D", "\u4E2D\u5371", "2"].includes(normalized)) return "\u4E2D\u5371";
  if (["low", "\u4F4E", "\u4F4E\u5371", "1"].includes(normalized)) return "\u4F4E\u5371";
  return value || "--";
}
function safeDecision(value) {
  return value && VALID_DECISIONS.has(value) ? value : value ? "\u7ED3\u679C\u5F02\u5E38" : "-";
}
function decisionLabel(row) {
  if (row.ai_status !== "done") return "-";
  if (row.ai_action_scope === "\u51FA\u7AD9\u57DF\u540DIOC" || isOutboundDomainRow(row)) return "\u51FA\u7AD9\u963B\u65AD\u57DF\u540D";
  if (row.ai_action_scope === "IOC\u57DF\u540D" || row.ai_summary?.includes("\u4E0D\u8981\u5C01\u7981\u53EF\u4FE1\u57FA\u7840\u8BBE\u65BD IP")) return "\u4EC5\u963B\u65AD\u57DF\u540D";
  if (row.ai_action_scope === "\u76EE\u6807\u4E3B\u673A\u548C\u6E90IP") return "\u9694\u79BB\u5E76\u5C01\u7981";
  return safeDecision(row.ai_ban_decision);
}
function isOutboundDomainRow(row) {
  const domain = String(row.ioc || "").trim();
  const threat = String(row.threat_name || "");
  return /^(?=.{4,253}$)(?:[A-Za-z0-9-]+\.)+[A-Za-z]{2,63}$/.test(domain) && /银狐|黑产|C2|木马|病毒|远控|后门|恶意域名|僵尸网络/i.test(threat) && trafficPathsFor(row).some((path) => path.direction === "\u5185\u5230\u5916");
}
function actionScopeLabel(row) {
  if (row.ai_status !== "done") return "--";
  return isOutboundDomainRow(row) ? "\u51FA\u7AD9\u57DF\u540DIOC" : row.ai_action_scope || "--";
}
function evidenceText(value) {
  if (value === null || value === void 0) return "";
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}
function extractIp(value) {
  const text = evidenceText(value).trim();
  const ipv4 = text.match(/(?:^|[^\d])((?:\d{1,3}\.){3}\d{1,3})(?:$|[^\d])/);
  if (ipv4) {
    const candidate = ipv4[1];
    if (candidate.split(".").every((part) => Number(part) <= 255)) return candidate;
  }
  const direct = text.replace(/^\[|\]$/g, "");
  return direct.includes(":") && /^[0-9a-f:]+$/i.test(direct) ? direct : "";
}
function networkZone(ip) {
  const parts = ip.split(".").map(Number);
  if (parts.length === 4 && parts.every((part) => Number.isInteger(part) && part >= 0 && part <= 255)) {
    if (parts[0] === 10 || parts[0] === 127 || parts[0] === 100 && parts[1] >= 64 && parts[1] <= 127 || parts[0] === 169 && parts[1] === 254 || parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31 || parts[0] === 192 && parts[1] === 168) return "internal";
    return "external";
  }
  const normalized = ip.toLowerCase();
  if (normalized === "::1" || normalized.startsWith("fc") || normalized.startsWith("fd") || /^fe[89ab]/.test(normalized)) return "internal";
  return normalized.includes(":") ? "external" : "unknown";
}
function inferTrafficDirection(sourceIp, destinationIp) {
  const source = networkZone(sourceIp);
  const destination = networkZone(destinationIp);
  if (source === "external" && destination === "internal") return "\u5916\u5230\u5185";
  if (source === "internal" && destination === "internal") return "\u5185\u5230\u5185";
  if (source === "internal" && destination === "external") return "\u5185\u5230\u5916";
  return "\u5F85\u786E\u8BA4";
}
function trafficPathsFor(row) {
  const validDirections = /* @__PURE__ */ new Set(["\u5916\u5230\u5185", "\u5185\u5230\u5185", "\u5185\u5230\u5916", "\u5F85\u786E\u8BA4"]);
  const saved = Array.isArray(row.ai_traffic_paths) ? row.ai_traffic_paths.filter(
    (item) => item && item.source_ip && item.destination_ip && validDirections.has(item.direction)
  ).map((item) => {
    if (String(item.sensor_direction).toLowerCase() === "out" && item.direction === "\u5916\u5230\u5185") {
      return { ...item, source_ip: item.destination_ip, destination_ip: item.source_ip, destination_port: "", direction: "\u5185\u5230\u5916" };
    }
    return item;
  }) : [];
  if (saved.length) return saved.slice(0, 20);
  const sourceIp = extractIp(row.ip) || row.ip || "\u5F85\u786E\u8BA4";
  const targetIps = [...new Set((row.ai_affected_targets || []).map(extractIp).filter(Boolean))];
  if (!targetIps.length) return [{ source_ip: sourceIp, destination_ip: "\u5F85\u786E\u8BA4", direction: "\u5F85\u786E\u8BA4" }];
  return targetIps.slice(0, 20).map((destinationIp) => ({
    source_ip: sourceIp,
    destination_ip: destinationIp,
    direction: inferTrafficDirection(sourceIp, destinationIp)
  }));
}
function mergeAi(row, ai) {
  if (!ai) return row;
  return {
    ...row,
    ai_status: ai.status || row.ai_status,
    ai_phase: ai.phase || row.ai_phase,
    ai_label: ai.label || row.ai_label,
    ai_verdict: ai.verdict ?? row.ai_verdict,
    ai_ban_decision: ai.ban_decision ?? row.ai_ban_decision,
    ai_confidence: ai.confidence ?? row.ai_confidence,
    ai_severity: ai.severity ?? row.ai_severity,
    ai_attack_outcome: ai.attack_outcome ?? row.ai_attack_outcome,
    ai_compromise_status: ai.compromise_status ?? row.ai_compromise_status,
    ai_action_scope: ai.action_scope ?? row.ai_action_scope,
    ai_recommended_action: ai.recommended_action ?? row.ai_recommended_action,
    ai_summary: ai.summary ?? row.ai_summary,
    ai_evidence: ai.evidence ?? row.ai_evidence,
    ai_supporting_evidence: ai.supporting_evidence ?? row.ai_supporting_evidence,
    ai_contradicting_evidence: ai.contradicting_evidence ?? row.ai_contradicting_evidence,
    ai_missing_information: ai.missing_information ?? row.ai_missing_information,
    ai_affected_targets: ai.affected_targets ?? row.ai_affected_targets,
    ai_traffic_paths: ai.traffic_paths ?? row.ai_traffic_paths,
    ai_http_evidence: ai.http_evidence ?? row.ai_http_evidence,
    ai_source_location: ai.source_location ?? row.ai_source_location,
    ai_key_iocs: ai.key_iocs ?? row.ai_key_iocs,
    ai_human_checkpoints: ai.human_checkpoints ?? row.ai_human_checkpoints,
    ai_progress: ai.progress ?? row.ai_progress,
    ai_raw_output: ai.raw_output ?? row.ai_raw_output,
    ai_error: ai.error ?? row.ai_error,
    ai_task_key: ai.task_key || row.ai_task_key,
    ai_session_id: ai.session_id || row.ai_session_id,
    ai_workflow_id: ai.workflow_id || row.ai_workflow_id,
    ai_execution_id: ai.execution_id || row.ai_execution_id
  };
}
function mergeDashboardRow(latest, previous) {
  if (!previous) return latest;
  return {
    ...previous,
    ...latest,
    ai_evidence: latest.ai_evidence ?? previous.ai_evidence,
    ai_supporting_evidence: latest.ai_supporting_evidence ?? previous.ai_supporting_evidence,
    ai_contradicting_evidence: latest.ai_contradicting_evidence ?? previous.ai_contradicting_evidence,
    ai_missing_information: latest.ai_missing_information ?? previous.ai_missing_information,
    ai_affected_targets: latest.ai_affected_targets ?? previous.ai_affected_targets,
    ai_traffic_paths: latest.ai_traffic_paths ?? previous.ai_traffic_paths,
    ai_http_evidence: latest.ai_http_evidence ?? previous.ai_http_evidence,
    ai_source_location: latest.ai_source_location ?? previous.ai_source_location,
    ai_key_iocs: latest.ai_key_iocs ?? previous.ai_key_iocs,
    ai_human_checkpoints: latest.ai_human_checkpoints ?? previous.ai_human_checkpoints,
    ai_raw_output: latest.ai_raw_output ?? previous.ai_raw_output
  };
}
function aiLabel(row) {
  if (row.ai_status === "done") return "\u5DF2\u5B8C\u6210";
  if (row.ai_status === "failed") return "\u7814\u5224\u5F02\u5E38";
  if (row.ai_phase === "queued") return "\u961F\u5217\u4E2D";
  if (row.ai_phase === "parsing") return "\u89E3\u6790\u4E2D";
  if (row.ai_phase === "collecting") return "\u56FA\u5B9A\u53D6\u8BC1\u4E2D";
  if (row.ai_phase === "rule_engine") return "\u89C4\u5219\u5206\u6790\u4E2D";
  if (row.ai_phase === "model_analysis") return "\u6A21\u578B\u5206\u6790\u4E2D";
  if (row.ai_phase === "finalizing") return "\u7ED3\u679C\u6821\u9A8C\u4E2D";
  if (row.ai_status === "pending") return "\u7814\u5224\u4E2D";
  return "AI\u7814\u5224";
}
function AIResultBadge({ row, onStart }) {
  const status = row.ai_status || "none";
  const palette = status === "done" ? { background: C.greenDark, color: C.greenLight } : status === "failed" ? { background: C.redDark, color: C.redLight } : status === "pending" ? { background: C.orangeDark, color: C.orangeLight } : { background: C.blueDark, color: C.blueLight };
  if (status === "none" || status === "failed") {
    return /* @__PURE__ */ jsx("button", { type: "button", "aria-label": `\u5F00\u59CB\u7814\u5224 ${row.ip}`, title: "\u70B9\u51FB\u5F00\u59CBAI\u7814\u5224", onClick: () => onStart(row), style: { ...aiResultBadgeStyle, ...palette, cursor: "pointer" }, children: status === "failed" ? "\u91CD\u65B0\u7814\u5224" : aiLabel(row) });
  }
  return /* @__PURE__ */ jsx("span", { style: { ...aiResultBadgeStyle, ...palette }, children: aiLabel(row) });
}
function Icon({ name, size = 18 }) {
  const paths = {
    activity: /* @__PURE__ */ jsxs(Fragment2, { children: [
      /* @__PURE__ */ jsx("rect", { x: "3", y: "4", width: "18", height: "16", rx: "4", fill: "currentColor", fillOpacity: ".15" }),
      /* @__PURE__ */ jsx("path", { d: "M6 12h3l2-4 2.5 7 1.5-3H18" })
    ] }),
    bot: /* @__PURE__ */ jsxs(Fragment2, { children: [
      /* @__PURE__ */ jsx("rect", { x: "4", y: "7", width: "16", height: "13", rx: "5", fill: "currentColor", fillOpacity: ".15" }),
      /* @__PURE__ */ jsx("path", { d: "M12 4v3m-3 6h.1m5.8 0h.1m-5 3q2 1.5 4 0" }),
      /* @__PURE__ */ jsx("circle", { cx: "12", cy: "3.5", r: "1", fill: "currentColor" })
    ] }),
    chart: /* @__PURE__ */ jsxs(Fragment2, { children: [
      /* @__PURE__ */ jsx("rect", { x: "3", y: "4", width: "18", height: "16", rx: "4", fill: "currentColor", fillOpacity: ".13" }),
      /* @__PURE__ */ jsx("path", { d: "M7 16v-4m5 4V8m5 8v-6" })
    ] }),
    clock: /* @__PURE__ */ jsxs(Fragment2, { children: [
      /* @__PURE__ */ jsx("path", { d: "M12 3a9 9 0 1 0 9 9h-9Z", fill: "currentColor", fillOpacity: ".14" }),
      /* @__PURE__ */ jsx("path", { d: "M15 3v6h6a8 8 0 0 0-6-6Z" })
    ] }),
    download: /* @__PURE__ */ jsxs(Fragment2, { children: [
      /* @__PURE__ */ jsx("path", { d: "M4 14h4l2 2h4l2-2h4v5H4Z", fill: "currentColor", fillOpacity: ".14" }),
      /* @__PURE__ */ jsx("path", { d: "M12 4v9m-3-3 3 3 3-3" })
    ] }),
    calendar: /* @__PURE__ */ jsxs(Fragment2, { children: [
      /* @__PURE__ */ jsx("rect", { x: "3", y: "5", width: "18", height: "16", rx: "2" }),
      /* @__PURE__ */ jsx("path", { d: "M8 3v4M16 3v4M3 10h18" })
    ] }),
    check: /* @__PURE__ */ jsx(Fragment2, { children: /* @__PURE__ */ jsx("path", { d: "M5 12l4 4L19 6" }) }),
    "chevron-down": /* @__PURE__ */ jsx(Fragment2, { children: /* @__PURE__ */ jsx("path", { d: "M6 9l6 6 6-6" }) }),
    "chevron-left": /* @__PURE__ */ jsx(Fragment2, { children: /* @__PURE__ */ jsx("path", { d: "M15 18l-6-6 6-6" }) }),
    "chevron-right": /* @__PURE__ */ jsx(Fragment2, { children: /* @__PURE__ */ jsx("path", { d: "M9 18l6-6-6-6" }) }),
    refresh: /* @__PURE__ */ jsxs(Fragment2, { children: [
      /* @__PURE__ */ jsx("path", { d: "M20 12a8 8 0 0 1-14 5M4 12a8 8 0 0 1 14-5" }),
      /* @__PURE__ */ jsx("path", { d: "M18 3v4h-4M6 21v-4h4" })
    ] }),
    shield: /* @__PURE__ */ jsxs(Fragment2, { children: [
      /* @__PURE__ */ jsx("path", { d: "M12 3 20 6v5c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6Z", fill: "currentColor", fillOpacity: ".15" }),
      /* @__PURE__ */ jsx("path", { d: "m8.5 12 2.5 2.5 4.5-5" })
    ] }),
    spark: /* @__PURE__ */ jsxs(Fragment2, { children: [
      /* @__PURE__ */ jsx("path", { d: "M11 3c.5 4 3 6.5 7 7-4 .5-6.5 3-7 7-.5-4-3-6.5-7-7 4-.5 6.5-3 7-7Z", fill: "currentColor", fillOpacity: ".25" }),
      /* @__PURE__ */ jsx("path", { d: "M18 15v6m-3-3h6" })
    ] }),
    play: /* @__PURE__ */ jsx(Fragment2, { children: /* @__PURE__ */ jsx("path", { d: "m8 5 11 7-11 7Z", fill: "currentColor", fillOpacity: ".2" }) }),
    pause: /* @__PURE__ */ jsx(Fragment2, { children: /* @__PURE__ */ jsx("path", { d: "M8 6v12m8-12v12" }) }),
    x: /* @__PURE__ */ jsx(Fragment2, { children: /* @__PURE__ */ jsx("path", { d: "M6 6l12 12M18 6L6 18" }) })
  };
  return /* @__PURE__ */ jsx("svg", { width: size, height: size, viewBox: "0 0 24 24", "aria-hidden": "true", style: { display: "block" }, children: /* @__PURE__ */ jsx("g", { fill: "none", stroke: "currentColor", strokeWidth: "1.75", strokeLinecap: "round", strokeLinejoin: "round", children: paths[name] || paths.activity }) });
}
function TrendChart({ trend }) {
  const [hovered, setHovered] = useState(null);
  const labels = trend.labels || [];
  const values = (trend.tdp || []).map((value) => Math.max(0, Number(value) || 0));
  const sum = values.reduce((a, b) => a + b, 0);
  const peak = Math.max(0, ...values);
  const W = 720, H = 250, L = 32, R = 24, T = 28, B = 34;
  const chartH = H - T - B;
  const limit = Math.max(4, Math.ceil(peak / 4) * 4);
  const step = (W - L - R) / Math.max(1, labels.length);
  const x = (index) => L + step * (index + 0.5);
  const y = (value) => T + chartH * (1 - value / limit);
  const active = hovered !== null && hovered < values.length ? hovered : null;
  const points = values.map((value, index) => ({ x: x(index), y: y(value) }));
  const smoothPath = points.map((point, index) => {
    if (!index) return "M " + point.x + " " + point.y;
    const previous = points[index - 1];
    const before = points[Math.max(0, index - 2)];
    const after = points[Math.min(points.length - 1, index + 1)];
    const clampY = (value) => Math.max(T, Math.min(T + chartH, value));
    return "C " + (previous.x + (point.x - before.x) / 6) + " " + clampY(previous.y + (point.y - before.y) / 6) + " " + (point.x - (after.x - previous.x) / 6) + " " + clampY(point.y - (after.y - previous.y) / 6) + " " + point.x + " " + point.y;
  }).join(" ");
  return /* @__PURE__ */ jsxs("div", { className: "dt-trend-body", children: [
    /* @__PURE__ */ jsxs("div", { style: { minWidth: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 20 }, children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("div", { style: { color: C.textDim, fontSize: 12 }, children: "\u544A\u8B66\u603B\u91CF" }),
        /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 5, alignItems: "baseline", marginTop: 8 }, children: [
          /* @__PURE__ */ jsx("strong", { style: { color: C.text, fontSize: 42, lineHeight: 1, fontWeight: 720 }, children: sum.toLocaleString() }),
          /* @__PURE__ */ jsx("span", { style: { color: C.textMuted, fontSize: 14 }, children: "\u6B21" })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 18, paddingTop: 14, borderTop: "1px solid " + C.border }, children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("div", { style: { color: C.textMuted, fontSize: 11 }, children: "\u5CF0\u503C" }),
          /* @__PURE__ */ jsx("strong", { style: { display: "block", marginTop: 5, fontSize: 16 }, children: peak })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("div", { style: { color: C.textMuted, fontSize: 11 }, children: "\u5747\u503C" }),
          /* @__PURE__ */ jsx("strong", { style: { display: "block", marginTop: 5, fontSize: 16 }, children: values.length ? (sum / values.length).toFixed(1) : "0" })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("span", { style: { alignSelf: "start", display: "inline-flex", gap: 6, alignItems: "center", padding: "5px 8px", borderRadius: 4, fontSize: 11, color: C.textMid, background: C.panel }, children: [
        /* @__PURE__ */ jsx("span", { style: { width: 5, height: 5, background: C.green, borderRadius: "50%" } }),
        "\u5F53\u524D\u65F6\u95F4\u8303\u56F4"
      ] })
    ] }),
    labels.length && values.length ? /* @__PURE__ */ jsxs("svg", { role: "img", "aria-label": "\u544A\u8B66\u8D8B\u52BF\u67F1\u72B6\u56FE", viewBox: "0 0 " + W + " " + H, width: "100%", height: "250", onPointerLeave: () => setHovered(null), style: { display: "block", minWidth: 0 }, children: [
      /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsxs("pattern", { id: "tdpHatch", width: "7", height: "7", patternUnits: "userSpaceOnUse", patternTransform: "rotate(40)", children: [
        /* @__PURE__ */ jsx("rect", { width: "7", height: "7", fill: C.green, opacity: ".68" }),
        /* @__PURE__ */ jsx("line", { x1: "0", y1: "0", x2: "0", y2: "7", stroke: C.greenLight, strokeWidth: "1.4", opacity: ".38" })
      ] }) }),
      [0, 0.5, 1].map((ratio) => /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("line", { x1: L, x2: W - R, y1: y(limit * ratio), y2: y(limit * ratio), stroke: C.borderLight, strokeDasharray: "2 5" }),
        /* @__PURE__ */ jsx("text", { x: L - 8, y: y(limit * ratio) + 4, textAnchor: "end", fill: C.textMuted, fontSize: "10", children: limit * ratio })
      ] }, ratio)),
      values.map((value, index) => /* @__PURE__ */ jsxs("g", { children: [
        /* @__PURE__ */ jsx("rect", { className: "dt-trend-bar", style: { animationDelay: Math.min(index * 18, 220) + "ms" }, x: x(index) - Math.min(14, step * 0.27), y: y(value), width: Math.min(28, step * 0.54), height: Math.max(2, y(0) - y(value)), rx: "4", fill: value ? "url(#tdpHatch)" : C.borderLight }),
        value === peak && value > 0 && /* @__PURE__ */ jsxs(Fragment2, { children: [
          /* @__PURE__ */ jsx("line", { x1: x(index), x2: x(index), y1: y(0), y2: y(value), stroke: C.line, strokeWidth: "1.5" }),
          /* @__PURE__ */ jsx("circle", { cx: x(index), cy: y(value), r: "4", stroke: C.line, strokeWidth: "2", fill: C.panel })
        ] }),
        (index % Math.max(1, Math.ceil(labels.length / 6)) === 0 || index === labels.length - 1) && /* @__PURE__ */ jsx("text", { x: x(index), y: H - 9, textAnchor: "middle", fontSize: "10", fill: C.textMuted, children: labels[index] }),
        /* @__PURE__ */ jsx("rect", { x: L + step * index, y: T, width: step, height: chartH, fill: "transparent", onPointerEnter: () => setHovered(index), onPointerMove: () => setHovered(index) })
      ] }, index)),
      /* @__PURE__ */ jsx("path", { className: "dt-trend-curve", pathLength: "1", "data-trend-curve": true, d: smoothPath, fill: "none", stroke: C.line, strokeWidth: "1.6", strokeLinejoin: "round", strokeLinecap: "round", pointerEvents: "none" }),
      points.map((point, index) => /* @__PURE__ */ jsx("circle", { cx: point.x, cy: point.y, r: "2.8", fill: C.panel, stroke: C.line, strokeWidth: "1.5", pointerEvents: "none" }, "curve-point-" + index)),
      active !== null && /* @__PURE__ */ jsxs("g", { pointerEvents: "none", children: [
        /* @__PURE__ */ jsx("line", { x1: x(active), x2: x(active), y1: T, y2: y(0), stroke: C.textMuted, strokeDasharray: "3 4" }),
        /* @__PURE__ */ jsx("circle", { cx: x(active), cy: y(values[active]), r: "5", fill: C.panel, stroke: C.line, strokeWidth: "2" }),
        /* @__PURE__ */ jsx("rect", { x: Math.max(L, Math.min(W - 154, x(active) - 70)), y: Math.max(5, y(values[active]) - 62), width: "138", height: "49", rx: "6", fill: C.panel, stroke: C.borderLight }),
        /* @__PURE__ */ jsx("text", { x: Math.max(L, Math.min(W - 154, x(active) - 70)) + 12, y: Math.max(5, y(values[active]) - 62) + 18, fill: C.textDim, fontSize: "11", children: labels[active] }),
        /* @__PURE__ */ jsxs("text", { x: Math.max(L, Math.min(W - 154, x(active) - 70)) + 12, y: Math.max(5, y(values[active]) - 62) + 36, fill: C.text, fontSize: "12", fontWeight: "650", children: [
          "\u544A\u8B66\u3000",
          values[active],
          " \u6B21"
        ] })
      ] })
    ] }) : /* @__PURE__ */ jsx("div", { style: { minHeight: 250, display: "grid", placeItems: "center", color: C.textMuted }, children: "\u6682\u65E0\u8D8B\u52BF\u6570\u636E" })
  ] });
}
function AttackTypePie({ rows, threats }) {
  const [active, setActive] = useState(null);
  const [cursor, move] = useState(0);
  const [paused, pause] = useState(false);
  const entries = useMemo(() => {
    const counts = /* @__PURE__ */ new Map();
    const add = (label, n) => {
      const key = label.trim() || "\u5176\u4ED6";
      counts.set(key, (counts.get(key) || 0) + Math.max(0, Number(n) || 0));
    };
    if (threats?.length) threats.forEach(([k, v]) => add(k, v));
    else rows.forEach((row) => add(row.threat_name || threatTypeLabel(row.threat_type), row.count));
    return Array.from(counts).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
  }, [rows, threats]);
  const sum = entries.reduce((total, [, value]) => total + value, 0);
  const palette = [C.green, C.blue, C.orange, C.cyan, C.red, C.line];
  const selected = entries.find(([label]) => label === active);
  const ticks = Array.from({ length: 72 }, (_, index) => {
    const position = (index + 0.5) / 72 * sum;
    let accumulated = 0;
    const category = entries.findIndex(([, value]) => {
      accumulated += value;
      return position < accumulated;
    });
    const angle = index * Math.PI * 2 / 72 - Math.PI / 2;
    return { index, category, angle };
  });
  const [ringOverride, setRingOverride] = useState(null);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);
  useEffect(() => {
    const media = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media?.matches ?? false);
    media?.addEventListener?.("change", update);
    return () => media?.removeEventListener?.("change", update);
  }, []);
  const breathe = ringOverride ?? !reducedMotion;
  const length = entries.length;
  useEffect(() => {
    move(0);
    setActive(null);
  }, [length]);
  useEffect(() => {
    if (length <= 3 || paused || active || !breathe) return;
    const id = window.setInterval(() => {
      if (!document.hidden) move((n) => (n + 1) % length);
    }, 3200);
    return () => window.clearInterval(id);
  }, [length, paused, active, breathe]);
  const visible = Array.from({ length: Math.min(3, length) }, (_, n) => (cursor + n) % length);
  return /* @__PURE__ */ jsxs("div", { className: "dt-ring-body", children: [
    /* @__PURE__ */ jsxs("div", { className: "dt-ring-visual", children: [
      sum > 0 && /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          className: "dt-ring-motion",
          "aria-label": reviewEnglish() ? "Toggle rotation and animation" : "\u5207\u6362\u8F6E\u64AD\u4E0E\u547C\u5438\u52A8\u6548",
          "aria-pressed": breathe,
          title: breathe ? "\u6682\u505C\u8F6E\u64AD\u4E0E\u547C\u5438\u52A8\u6548" : "\u64AD\u653E\u8F6E\u64AD\u4E0E\u547C\u5438\u52A8\u6548",
          onClick: () => setRingOverride(!breathe),
          children: /* @__PURE__ */ jsx(Icon, { name: breathe ? "pause" : "play", size: 13 })
        }
      ),
      /* @__PURE__ */ jsxs("svg", { role: "img", "aria-label": "\u653B\u51FB\u7C7B\u578B\u5360\u6BD4\u523B\u5EA6\u73AF", viewBox: "0 0 240 240", width: "100%", height: "156", onPointerLeave: () => setActive(null), style: { minWidth: 0, display: "block" }, children: [
        /* @__PURE__ */ jsx("g", { className: "dt-ring-ticks", "data-breathing": sum > 0 && breathe && !active ? "on" : "off", children: ticks.map(({ index, category, angle }) => /* @__PURE__ */ jsx(
          "line",
          {
            x1: 120 + Math.cos(angle) * 87,
            y1: 120 + Math.sin(angle) * 87,
            x2: 120 + Math.cos(angle) * (index % 6 === 0 ? 105 : 101),
            y2: 120 + Math.sin(angle) * (index % 6 === 0 ? 105 : 101),
            stroke: category < 0 ? C.borderLight : palette[category % palette.length],
            strokeWidth: "2.5",
            strokeLinecap: "round",
            opacity: active && entries[category]?.[0] !== active ? 0.22 : 1,
            onPointerEnter: () => setActive(entries[category]?.[0] || null)
          },
          index
        )) }),
        /* @__PURE__ */ jsx("text", { x: "120", y: "118", textAnchor: "middle", fill: C.text, fontSize: "29", fontWeight: "720", children: (selected ? selected[1] : sum).toLocaleString() }),
        /* @__PURE__ */ jsx("text", { x: "120", y: "141", textAnchor: "middle", fill: C.textMuted, fontSize: "11", children: selected ? selected[0].length > 12 ? selected[0].slice(0, 11) + "\u2026" : selected[0] : ui("\u544A\u8B66\u603B\u91CF") })
      ] })
    ] }),
    /* @__PURE__ */ jsxs(
      "div",
      {
        className: "rv-roll",
        "aria-label": reviewEnglish() ? "Threats by count. Use up and down arrows to browse." : "\u6309\u68C0\u51FA\u6B21\u6570\u6392\u5E8F\uFF0C\u6309\u4E0A\u4E0B\u65B9\u5411\u952E\u5207\u6362\u5A01\u80C1\u540D\u79F0",
        onPointerEnter: () => pause(true),
        onPointerLeave: () => {
          pause(false);
          setActive(null);
        },
        onFocus: () => pause(true),
        onBlur: () => pause(false),
        tabIndex: length > 3 ? 0 : void 0,
        onKeyDown: (e) => {
          if (length > 3 && ["ArrowUp", "ArrowDown"].includes(e.key)) {
            e.preventDefault();
            move((n) => (n + (e.key === "ArrowDown" ? 1 : length - 1)) % length);
          }
        },
        children: [
          /* @__PURE__ */ jsx("style", { children: `.rv-roll{height:78px;overflow:hidden;min-width:0}.rv-roll-line{height:26px;display:grid;grid-template-columns:minmax(75px,1.5fr) minmax(28px,1fr) 84px;align-items:center;gap:8px;font-size:12px}.rv-roll-line>span:first-child{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.rv-roll-line b{font-variant-numeric:tabular-nums;text-align:right;white-space:nowrap}.rv-roll-line small{font-size:10px;font-weight:400;color:var(--dt-text-mid)}@keyframes rv-roll-in{from{transform:translateY(26px)}to{transform:translateY(0)}}` }),
          !length && /* @__PURE__ */ jsx("small", { children: reviewEnglish() ? "No alerts" : "\u6682\u65E0\u7C7B\u578B\u6570\u636E" }),
          /* @__PURE__ */ jsx("div", { style: { animation: length > 3 && breathe && !paused ? "rv-roll-in .36s ease-out" : "none" }, children: visible.map((index) => {
            const [label, value] = entries[index];
            const percent = (value / sum * 100).toFixed(1);
            return /* @__PURE__ */ jsxs("div", { className: "rv-roll-line", title: `${label} \xB7 ${value} (${percent}%)`, onPointerEnter: () => setActive(label), onPointerLeave: () => setActive(null), children: [
              /* @__PURE__ */ jsx("span", { children: label }),
              /* @__PURE__ */ jsx("div", { role: "progressbar", "aria-label": label, "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": Number(percent), style: { height: 7, background: C.panelSoft, borderRadius: 5 }, children: /* @__PURE__ */ jsx("div", { style: { height: "100%", width: percent + "%", borderRadius: 5, background: palette[index % palette.length] } }) }),
              /* @__PURE__ */ jsxs("b", { children: [
                value,
                /* @__PURE__ */ jsxs("small", { children: [
                  " \xB7 ",
                  percent,
                  "%"
                ] })
              ] })
            ] }, label);
          }) }, cursor)
        ]
      }
    )
  ] });
}
function downloadCsv(rows) {
  const quote = (v) => {
    const text = String(v ?? "");
    return `"${/^\s*[=+@-]/.test(text) ? "'" : ""}${text.replace(/"/g, '""')}"`;
  };
  const columns = [
    ["#", (_r, i) => i + 1],
    ["\u6700\u8FD1\u53D1\u73B0\u65F6\u95F4", (r) => fmtTime(r.last_time || r.first_time)],
    ["\u5382\u5546\u8BBE\u5907", (r) => {
      const d = deviceOf(r, reviewEnglish());
      return `${d.vendor} \xB7 ${d.name}`;
    }],
    ["\u7C7B\u578B", (r) => threatTypeLabel(r.threat_type)],
    ["\u653B\u51FB\u8005IP/IOC", (r) => r.ioc || r.ip],
    ["\u5A01\u80C1\u540D\u79F0", (r) => r.threat_name || ""],
    ["AI\u7814\u5224\u5EFA\u8BAE", (r) => decisionLabel(r)],
    ["AI\u7814\u5224\u7ED3\u679C", (r) => r.syslog_peer ? "\u4EBA\u5DE5\u590D\u6838" : aiLabel(r)],
    ["\u4E25\u91CD\u7EA7\u522B", (r) => severityLabel(r.severity)],
    ["\u68C0\u51FA\u6B21\u6570", (r) => r.count],
    ["AI\u7ED3\u8BBA", (r) => r.ai_verdict || ""]
  ];
  const csv = "\uFEFF" + [columns.map(([h]) => quote(h)).join(","), ...rows.map((r, i) => columns.map(([, g]) => quote(g(r, i))).join(","))].join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `AegisOps_AI_${Date.now()}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
function pageTokens(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  let start = Math.max(2, current - 2);
  let end = Math.min(total - 1, current + 2);
  if (current <= 4) end = 5;
  if (current >= total - 3) start = total - 4;
  const result = [1];
  if (start > 2) result.push("left-ellipsis");
  for (let value = start; value <= end; value += 1) result.push(value);
  if (end < total - 1) result.push("right-ellipsis");
  result.push(total);
  return result;
}
function StyledSelect({ value, options, onChange, ariaLabel, placement = "bottom", buttonStyle }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const selected = options.find((option) => option.value === value) || options[0];
  useEffect(() => {
    if (!open) return;
    const close = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);
  return /* @__PURE__ */ jsxs("div", { ref: rootRef, style: { position: "relative", minWidth: 0 }, children: [
    /* @__PURE__ */ jsxs("button", { type: "button", "aria-label": ariaLabel, "aria-haspopup": "listbox", "aria-expanded": open, onClick: () => setOpen((value2) => !value2), style: { width: "100%", minHeight: 34, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, padding: "0 11px", color: C.text, background: C.panelSoft, border: `1px solid ${C.border}`, borderRadius: 5, cursor: "pointer", fontFamily: "inherit", fontSize: 13, fontWeight: 700, ...buttonStyle }, children: [
      /* @__PURE__ */ jsx("span", { style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: selected?.label || "--" }),
      /* @__PURE__ */ jsx("span", { style: { color: C.textDim, transform: open ? "rotate(180deg)" : "none", transition: "transform .16s ease" }, children: /* @__PURE__ */ jsx(Icon, { name: "chevron-down", size: 15 }) })
    ] }),
    open && /* @__PURE__ */ jsx("div", { role: "listbox", "aria-label": ariaLabel, style: { position: "absolute", left: 0, right: 0, ...placement === "top" ? { bottom: "calc(100% + 7px)" } : { top: "calc(100% + 7px)" }, zIndex: 160, minWidth: 132, maxHeight: 224, overflowY: "auto", padding: 5, background: C.panel, border: `1px solid ${C.borderLight}`, borderRadius: 6, boxShadow: C.shadow, scrollbarGutter: "stable" }, children: options.map((option) => /* @__PURE__ */ jsxs("button", { type: "button", role: "option", "aria-selected": option.value === value, onClick: () => {
      onChange(option.value);
      setOpen(false);
    }, style: { width: "100%", minHeight: 36, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, padding: "0 10px", border: "none", borderRadius: 4, background: option.value === value ? C.blueDark : "transparent", color: option.value === value ? C.blueLight : C.textMid, cursor: "pointer", fontFamily: "inherit", fontSize: 13, fontWeight: option.value === value ? 750 : 550, textAlign: "left" }, children: [
      /* @__PURE__ */ jsx("span", { children: option.label }),
      option.value === value && /* @__PURE__ */ jsx(Icon, { name: "check", size: 14 })
    ] }, option.value)) })
  ] });
}
var HOUR_OPTIONS = Array.from({ length: 24 }, (_, value) => ({ value, label: String(value).padStart(2, "0") }));
var MINUTE_OPTIONS = Array.from({ length: 60 }, (_, value) => ({ value, label: String(value).padStart(2, "0") }));
function DateTimeField({ label, value, onChange }) {
  const parsed = new Date(value);
  const selected = Number.isNaN(parsed.getTime()) ? /* @__PURE__ */ new Date() : parsed;
  const [open, setOpen] = useState(false);
  const [viewMonth, setViewMonth] = useState(() => new Date(selected.getFullYear(), selected.getMonth(), 1));
  const rootRef = useRef(null);
  useEffect(() => {
    if (!open) return;
    const close = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);
  const first = new Date(viewMonth.getFullYear(), viewMonth.getMonth(), 1);
  const mondayOffset = (first.getDay() + 6) % 7;
  const gridStart = new Date(first.getFullYear(), first.getMonth(), 1 - mondayOffset);
  const days = Array.from({ length: 42 }, (_, index) => new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + index));
  const updateDate = (day) => {
    const next = new Date(selected);
    next.setFullYear(day.getFullYear(), day.getMonth(), day.getDate());
    onChange(toDatetimeLocal(next));
  };
  const updateTime = (hour, minute) => {
    const next = new Date(selected);
    next.setHours(hour, minute, 0, 0);
    onChange(toDatetimeLocal(next));
  };
  const sameDay = (left, right) => left.getFullYear() === right.getFullYear() && left.getMonth() === right.getMonth() && left.getDate() === right.getDate();
  return /* @__PURE__ */ jsxs("div", { ref: rootRef, style: { position: "relative" }, children: [
    /* @__PURE__ */ jsx("span", { style: { display: "block", marginBottom: 6, color: C.textDim, fontSize: 11, fontWeight: 650 }, children: label }),
    /* @__PURE__ */ jsxs("button", { type: "button", "aria-label": label, "aria-haspopup": "dialog", "aria-expanded": open, onClick: () => {
      setViewMonth(new Date(selected.getFullYear(), selected.getMonth(), 1));
      setOpen((value2) => !value2);
    }, style: { width: "100%", minHeight: 38, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, padding: "0 10px", color: C.text, background: C.panelSoft, border: `1px solid ${open ? C.blue : C.border}`, borderRadius: 5, cursor: "pointer", fontFamily: "inherit", fontSize: 12, fontWeight: 650 }, children: [
      /* @__PURE__ */ jsx("span", { children: value ? value.replace("T", " ") : "--" }),
      /* @__PURE__ */ jsx("span", { style: { color: C.blueLight }, children: /* @__PURE__ */ jsx(Icon, { name: "calendar", size: 16 }) })
    ] }),
    open && /* @__PURE__ */ jsxs("div", { role: "dialog", "aria-label": `${label}\u65E5\u671F\u65F6\u95F4\u9009\u62E9`, style: { position: "absolute", right: 0, top: "calc(100% + 7px)", zIndex: 150, width: "min(318px, calc(100vw - 64px))", boxSizing: "border-box", padding: 12, background: C.panel, border: `1px solid ${C.borderLight}`, borderRadius: 7, boxShadow: C.shadow }, children: [
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }, children: [
        /* @__PURE__ */ jsx("button", { type: "button", "aria-label": "\u4E0A\u4E2A\u6708", onClick: () => setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1)), style: calendarNavButtonStyle, children: /* @__PURE__ */ jsx(Icon, { name: "chevron-left", size: 17 }) }),
        /* @__PURE__ */ jsxs("strong", { style: { color: C.text, fontSize: 14 }, children: [
          viewMonth.getFullYear(),
          "\u5E74",
          viewMonth.getMonth() + 1,
          "\u6708"
        ] }),
        /* @__PURE__ */ jsx("button", { type: "button", "aria-label": "\u4E0B\u4E2A\u6708", onClick: () => setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1)), style: calendarNavButtonStyle, children: /* @__PURE__ */ jsx(Icon, { name: "chevron-right", size: 17 }) })
      ] }),
      /* @__PURE__ */ jsxs("div", { style: { display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 3 }, children: [
        ["\u4E00", "\u4E8C", "\u4E09", "\u56DB", "\u4E94", "\u516D", "\u65E5"].map((day) => /* @__PURE__ */ jsx("div", { style: { height: 26, display: "grid", placeItems: "center", color: C.textMuted, fontSize: 11, fontWeight: 700 }, children: day }, day)),
        days.map((day) => {
          const currentMonth = day.getMonth() === viewMonth.getMonth();
          const active = sameDay(day, selected);
          const today = sameDay(day, /* @__PURE__ */ new Date());
          return /* @__PURE__ */ jsx("button", { type: "button", onClick: () => updateDate(day), style: { height: 32, display: "grid", placeItems: "center", padding: 0, border: `1px solid ${active ? C.blue : today ? C.borderLight : "transparent"}`, borderRadius: 4, background: active ? C.blue : "transparent", color: active ? "#fff" : currentMonth ? C.textMid : C.textMuted, cursor: "pointer", fontFamily: "inherit", fontSize: 12, fontWeight: active || today ? 750 : 500 }, children: day.getDate() }, toDatetimeLocal(day).slice(0, 10));
        })
      ] }),
      /* @__PURE__ */ jsxs("div", { style: { display: "grid", gridTemplateColumns: "1fr 14px 1fr", alignItems: "center", gap: 7, marginTop: 11, paddingTop: 11, borderTop: `1px solid ${C.border}` }, children: [
        /* @__PURE__ */ jsx(StyledSelect, { ariaLabel: `${label}\u5C0F\u65F6`, value: selected.getHours(), options: HOUR_OPTIONS, onChange: (hour) => updateTime(hour, selected.getMinutes()), placement: "top" }),
        /* @__PURE__ */ jsx("span", { style: { color: C.textDim, textAlign: "center", fontWeight: 800 }, children: ":" }),
        /* @__PURE__ */ jsx(StyledSelect, { ariaLabel: `${label}\u5206\u949F`, value: selected.getMinutes(), options: MINUTE_OPTIONS, onChange: (minute) => updateTime(selected.getHours(), minute), placement: "top" })
      ] }),
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", justifyContent: "space-between", gap: 8, marginTop: 11 }, children: [
        /* @__PURE__ */ jsx("button", { type: "button", onClick: () => {
          const now = /* @__PURE__ */ new Date();
          onChange(toDatetimeLocal(now));
          setViewMonth(new Date(now.getFullYear(), now.getMonth(), 1));
        }, style: { ...secondaryButton, minHeight: 32 }, children: "\u4ECA\u5929" }),
        /* @__PURE__ */ jsx("button", { type: "button", onClick: () => setOpen(false), style: { ...primaryButton, minHeight: 32 }, children: "\u786E\u5B9A" })
      ] })
    ] })
  ] });
}
function Pager({ current, total, totalItems, pageSize, onChange, onPageSizeChange }) {
  const [jumpPage, setJumpPage] = useState("");
  const applyJump = () => {
    const target = Math.max(1, Math.min(total, Number.parseInt(jumpPage, 10) || current));
    onChange(target);
    setJumpPage("");
  };
  return /* @__PURE__ */ jsxs("div", { style: paginationStyle, children: [
    /* @__PURE__ */ jsxs("span", { style: { color: C.textMid, whiteSpace: "nowrap" }, children: [
      "\u5171\u6709 ",
      totalItems,
      " \u6761\u4FE1\u606F"
    ] }),
    /* @__PURE__ */ jsx("button", { "aria-label": "\u4E0A\u4E00\u9875", disabled: current <= 1, onClick: () => onChange(current - 1), style: { ...pagerStyle, opacity: current <= 1 ? 0.45 : 1 }, children: "\u2039" }),
    pageTokens(current, total).map((token) => typeof token === "number" ? /* @__PURE__ */ jsx("button", { "aria-label": `\u7B2C${token}\u9875`, onClick: () => onChange(token), style: { ...pagerStyle, background: token === current ? "var(--dt-control)" : C.panel, color: token === current ? "var(--dt-control-text)" : C.textDim }, children: token }, `page-${token}`) : /* @__PURE__ */ jsx("span", { style: { minWidth: 30, textAlign: "center", color: C.textMuted }, children: "\u2026" }, token)),
    /* @__PURE__ */ jsx("button", { "aria-label": "\u4E0B\u4E00\u9875", disabled: current >= total, onClick: () => onChange(current + 1), style: { ...pagerStyle, opacity: current >= total ? 0.45 : 1 }, children: "\u203A" }),
    /* @__PURE__ */ jsx(StyledSelect, { ariaLabel: ui("\u6BCF\u9875\u6761\u6570"), value: pageSize, options: [{ value: 10, label: "\u6BCF\u9875/10\u6761" }, { value: 20, label: "\u6BCF\u9875/20\u6761" }, { value: 50, label: "\u6BCF\u9875/50\u6761" }], onChange: onPageSizeChange, placement: "top", buttonStyle: { width: 132, height: 40, background: C.panel } }),
    /* @__PURE__ */ jsxs("label", { style: { display: "inline-flex", alignItems: "center", gap: 7, color: C.textMid, whiteSpace: "nowrap" }, children: [
      "\u8DF3\u81F3",
      /* @__PURE__ */ jsx("input", { "aria-label": "\u8DF3\u8F6C\u9875\u7801", inputMode: "numeric", value: jumpPage, onChange: (event) => setJumpPage(event.target.value.replace(/\D/g, "")), onKeyDown: (event) => {
        if (event.key === "Enter") applyJump();
      }, onBlur: applyJump, style: jumpInputStyle }),
      "\u9875"
    ] })
  ] });
}
function Page() {
  const admin = useCurrentUser()?.role === "admin";
  return /* @__PURE__ */ jsx(Dashboard, { admin }, String(admin));
}
function Dashboard({ admin }) {
  const [warning, setWarning] = useState("");
  useReviewLanguage();
  const { isDark, viewportWidth } = useAegisOpsHostState();
  const brandLogo = useBrandLogo("datang-ai-v2-custom-brand-logo-v1");
  const brandNameKey = "tdp-custom-platform-name";
  const [brandName, setBrandName] = useState(() => {
    try {
      return localStorage.getItem(brandNameKey) || "AI \u7814\u5224\u5E73\u53F0";
    } catch {
      return "AI \u7814\u5224\u5E73\u53F0";
    }
  });
  const renamePlatform = () => {
    const value = window.prompt("\u8BBE\u7F6E\u5E73\u53F0\u540D\u79F0\uFF08\u7559\u7A7A\u6062\u590D\u9ED8\u8BA4\uFF09", brandName);
    if (value === null) return;
    const name = value.trim().slice(0, 60) || "AI \u7814\u5224\u5E73\u53F0";
    try {
      localStorage.setItem(brandNameKey, name);
    } catch {
    }
    setBrandName(name);
  };
  const isMobile = viewportWidth < 760;
  const isCompact = viewportWidth < 1080;
  const themeVars = isDark ? DARK_THEME_VARS : LIGHT_THEME_VARS;
  const initialNow = useRef(Date.now()).current;
  const initialTimeSetting = useRef(readTimeSetting(initialNow)).current;
  const [minutes, setMinutes] = useState(initialTimeSetting.minutes);
  const [timeMode, setTimeMode] = useState(initialTimeSetting.mode);
  const [timePickerOpen, setTimePickerOpen] = useState(false);
  const [customStart, setCustomStart] = useState(initialTimeSetting.customStart);
  const [customEnd, setCustomEnd] = useState(initialTimeSetting.customEnd);
  const [draftStart, setDraftStart] = useState(customStart);
  const [draftEnd, setDraftEnd] = useState(customEnd);
  const [refreshMs, setRefreshMs] = useState(6e4);
  const [autoJudge, setAutoJudge] = useState(() => localStorage.getItem("datang-ai-v2-auto") === "1");
  const [tdp, setTdp] = useState({ rows: [], start_time: 0, end_time: 0 });
  const [trend, setTrend] = useState({});
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(PAGE_SIZE);
  const [detailIp, setDetailIp] = useState(null);
  const [outputOpen, setOutputOpen] = useState(false);
  const [vulnImports, setVulnImports] = useState({});
  const importLocks = useRef(/* @__PURE__ */ new Set());
  const importAlive = useRef(true);
  useEffect(() => {
    importAlive.current = true;
    return () => {
      importAlive.current = false;
    };
  }, []);
  const askAlertAI = async () => {
    try {
      const host = window.parent !== window ? window.parent : window;
      const ready = await new Promise((resolve) => {
        const id = crypto.randomUUID();
        const done2 = (ok) => {
          clearTimeout(timer);
          window.removeEventListener("message", receive);
          resolve(ok);
        };
        const receive = (event) => {
          if (event.origin === location.origin && event.source === host && event.data?.type === "aegis:scene-assistant-ready" && event.data.id === id) done2(true);
        };
        const timer = setTimeout(() => done2(false), 1800);
        window.addEventListener("message", receive);
        host.postMessage({ type: "aegis:scene-assistant-ping", id }, location.origin);
      });
      if (!ready) {
        const last = Number(host.sessionStorage.getItem("aegis-onboarding-reload") || 0);
        if (Date.now() - last < 6e4) throw Error("Atlas \u63A5\u5165\u9762\u677F\u672A\u80FD\u52A0\u8F7D\uFF0C\u8BF7\u5237\u65B0\u9875\u9762\u540E\u91CD\u8BD5\u3002");
        host.sessionStorage.setItem("aegis-onboarding-reload", String(Date.now()));
        host.sessionStorage.setItem("aegis-onboarding-pending", String(Date.now()));
        host.location.reload();
        return;
      }
      const assistant = await loadSceneAssistant();
      assistant.open({ kind: "onboarding", title: "Atlas\u5FEB\u901F\u63A5\u5165\u4F7F\u7528", context: { environment: "production", visible_rows: rows.slice((page - 1) * pageSize, page * pageSize).map((row) => ({ ip: row.ip, ioc: row.ioc, threat_name: row.threat_name, threat_type: row.threat_type, severity: row.severity, count: row.count, first_time: row.first_time, last_time: row.last_time, dst_ip: row.dst_ip, ai_status: row.ai_status })), scope: "\u4EC5\u5F53\u524D\u5206\u9875\u53EF\u89C1\u6570\u636E", time_range: { start: tdp.start_time, end: tdp.end_time } } });
    } catch (e) {
      alert(e.message || "AI \u52A9\u624B\u6682\u4E0D\u53EF\u7528");
    }
  };
  const [irBusy, setIrBusy] = useState(false);
  const [irMessage, setIrMessage] = useState("");
  const [irUrl, setIrUrl] = useState("");
  const transferIncident = async (row) => {
    if (irBusy || !confirm("\u786E\u8BA4\u6B64\u544A\u8B66\u653B\u51FB\u6210\u529F\u5E76\u4E0B\u53D1\u5E94\u6025\u54CD\u5E94\uFF1F\u5E73\u53F0\u5C06\u81EA\u52A8\u67E5\u8BE2\u5173\u8054 IP \u7684\u8BBE\u5907\u65E5\u5FD7\u3002\u8FDC\u7A0B\u4E0A\u673A\u4E0E\u6837\u672C\u5916\u53D1\u9700\u8981\u53E6\u884C\u786E\u8BA4\u3002")) return;
    setIrBusy(true);
    setIrMessage("");
    setIrUrl("");
    try {
      const response = await fetch("/api/scenes/incident/from-alert", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ row_key: rowKey(row), first_time: row.first_time, confirmed: true }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.detail || "\u4E0B\u53D1\u5931\u8D25");
      setIrUrl(result.url);
      window.location.assign(result.url);
    } catch (e) {
      setIrMessage(e.message || "\u5E94\u6025\u4E0B\u53D1\u5931\u8D25");
    } finally {
      setIrBusy(false);
    }
  };
  const transferVulnerability = async (row) => {
    const key = rowKey(row);
    if (importLocks.current.has(key)) return;
    importLocks.current.add(key);
    const update = (state) => {
      if (importAlive.current) setVulnImports((prev) => ({ ...prev, [key]: state }));
    };
    update({ status: "pending" });
    try {
      const response = await fetch("/api/scenes/tdp/vulnerability-imports", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ source: "ai", row_key: key, first_time: row.first_time, confirmed: true }) });
      let result = await response.json();
      if (!response.ok) throw new Error(result.detail || result.message || "\u8F6C\u5165\u5931\u8D25");
      for (let attempt = 0; result.status === "pending" && attempt < 100; attempt++) {
        await new Promise((resolve) => setTimeout(resolve, 1500));
        if (!importAlive.current) return;
        const poll = await fetch("/api/scenes/tdp/vulnerability-imports/" + result.id, { credentials: "same-origin" });
        const next = await poll.json();
        if (!poll.ok) throw new Error(next.detail || next.message || "\u65E0\u6CD5\u83B7\u53D6\u5199\u5165\u8FDB\u5EA6");
        result = next;
      }
      if (result.status === "pending") throw new Error("AI \u4ECD\u5728\u540E\u53F0\u5904\u7406\uFF0C\u53EF\u518D\u6B21\u70B9\u51FB\u67E5\u770B\u7ED3\u679C\uFF0C\u4E0D\u4F1A\u91CD\u590D\u5EFA\u6863\u3002");
      if (result.status === "failed") throw new Error(result.error || "AI \u5EFA\u6863\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5");
      update({ status: "completed", url: result.url });
    } catch (error2) {
      update({ status: "failed", error: error2 instanceof Error ? error2.message : "\u8F6C\u5165\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5" });
    } finally {
      importLocks.current.delete(key);
    }
  };
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatedAt, setUpdatedAt] = useState(0);
  const [reviewTarget, selectReviewTarget] = useReviewTarget(false);
  const [currentModel, setCurrentModel] = useState({ providerId: "", modelId: "", error: "" });
  const requestSeq = useRef(0);
  const lastTrendRangeRef = useRef("");
  const launchingRef = useRef(/* @__PURE__ */ new Set());
  const loadDashboard = useCallback(async (quiet = false) => {
    const seq = ++requestSeq.current;
    if (!quiet) setLoading(true);
    try {
      const params = { auto: autoJudge ? 1 : 0, _: Date.now() };
      if (timeMode === "custom") {
        params.start_time = Math.floor(new Date(customStart).getTime() / 1e3);
        params.end_time = Math.floor(new Date(customEnd).getTime() / 1e3);
      } else {
        params.minutes = minutes;
      }
      const trendRangeKey = timeMode === "custom" ? `custom:${customStart}:${customEnd}` : `preset:${minutes}`;
      params.trend_refresh = lastTrendRangeRef.current === trendRangeKey ? timeMode === "preset" ? "current" : "none" : "range";
      const payload = await unifiedAlerts(params, admin, reviewEnglish());
      if (seq !== requestSeq.current) return;
      const latest = payload.data.tdp;
      setTdp((current) => {
        const prior = new Map(current.rows.map((row) => [rowKey(row), row]));
        return {
          ...latest,
          totalRows: payload.pagination.total,
          filterKey: trendRangeKey,
          rows: latest.rows.map((row) => row.syslog_peer ? row : mergeDashboardRow(row, prior.get(rowKey(row))))
        };
      });
      setWarning(payload.warning);
      setTrend(payload.trend || {});
      setUpdatedAt(payload.fetched_at || Math.floor(Date.now() / 1e3));
      lastTrendRangeRef.current = trendRangeKey;
      setError("");
    } catch (e) {
      if (seq === requestSeq.current) setError(e instanceof Error ? e.message : "\u770B\u677F\u6570\u636E\u83B7\u53D6\u5931\u8D25");
    } finally {
      if (seq === requestSeq.current) setLoading(false);
    }
  }, [minutes, timeMode, customStart, customEnd, autoJudge, admin]);
  useEffect(() => {
    setPage(1);
    void loadDashboard();
  }, [loadDashboard]);
  useEffect(() => {
    if (!refreshMs) return;
    const timer = window.setInterval(() => void loadDashboard(true), refreshMs);
    return () => window.clearInterval(timer);
  }, [refreshMs, loadDashboard]);
  useEffect(() => {
    let seq = 0;
    const loadModel = async () => {
      const request = ++seq;
      try {
        const response = await api.get("/api/default-model/resolved");
        if (request !== seq) return;
        setCurrentModel({
          providerId: String(response.data?.provider_id || ""),
          modelId: String(response.data?.model_id || ""),
          error: ""
        });
      } catch {
        if (request === seq) setCurrentModel({ providerId: "", modelId: "", error: "\u672A\u914D\u7F6E" });
      }
    };
    void loadModel();
    const event = "aegisops:default-model-changed";
    const refresh = () => {
      if (!document.hidden) void loadModel();
    };
    window.addEventListener(event, refresh);
    window.addEventListener("focus", refresh);
    const timer = window.setInterval(refresh, 6e4);
    return () => {
      seq++;
      window.clearInterval(timer);
      window.removeEventListener(event, refresh);
      window.removeEventListener("focus", refresh);
    };
  }, []);
  const launchJudgement = useCallback(async (row, secondRound = false) => {
    if (row.syslog_peer) return;
    const launchKey = `${rowKey(row)}:${secondRound ? 2 : 1}`;
    if (launchingRef.current.has(launchKey)) return;
    launchingRef.current.add(launchKey);
    try {
      const prepared = await api.page.post("/judgement/prepare", {
        ip: row.ip,
        start_time: tdp.start_time,
        end_time: tdp.end_time,
        alert_time: row.last_time || tdp.end_time,
        alert_context: {
          threat_name: row.threat_name || "",
          ioc: row.ioc || row.ip,
          severity: row.severity || "",
          count: row.count,
          threat_type: row.threat_type || "",
          is_cdn: Boolean(row.is_cdn),
          is_exit: Boolean(row.is_exit),
          geo_data: row.geo_data || {},
          src_ip_geo_data: row.src_ip_geo_data || {},
          distributed_scan_campaign: Boolean(row.distributed_scan_campaign),
          scan_campaign_family: row.scan_campaign_family || "",
          scan_campaign_source_count: row.scan_campaign_source_count || 0,
          scan_campaign_event_count: row.scan_campaign_event_count || 0,
          scan_campaign_target_count: row.scan_campaign_target_count || 0,
          scan_campaign_same_target_source_count: row.scan_campaign_same_target_source_count || 0,
          scan_campaign_window_seconds: row.scan_campaign_window_seconds || 0,
          scan_campaign_start_time: row.scan_campaign_start_time || 0,
          scan_campaign_end_time: row.scan_campaign_end_time || 0,
          scan_campaign_source_ips: row.scan_campaign_source_ips || [],
          aggregation_type: row.aggregation_type || "",
          aggregation_key: row.aggregation_key || "",
          grouped_row_count: row.grouped_row_count || 0,
          grouped_ips: row.grouped_ips || [],
          grouped_targets: row.grouped_targets || [],
          grouped_ports: row.grouped_ports || []
        },
        second_round: secondRound,
        first_judgement: secondRound ? {
          verdict: row.ai_verdict,
          ban_decision: row.ai_ban_decision,
          confidence: row.ai_confidence,
          summary: row.ai_summary,
          evidence: row.ai_evidence || [],
          severity: row.ai_severity || "\u672A\u77E5",
          attack_outcome: row.ai_attack_outcome || "\u5C1D\u8BD5/\u672A\u77E5",
          compromise_status: row.ai_compromise_status || "\u65E0\u6CD5\u786E\u8BA4",
          supporting_evidence: row.ai_supporting_evidence || [],
          contradicting_evidence: row.ai_contradicting_evidence || [],
          missing_information: row.ai_missing_information || [],
          affected_targets: row.ai_affected_targets || [],
          key_iocs: row.ai_key_iocs || [],
          human_checkpoints: row.ai_human_checkpoints || []
        } : void 0
      });
      if (!prepared.data?.ok) throw new Error(prepared.data?.error || "\u7814\u5224\u51C6\u5907\u5931\u8D25");
      const workflowId = String(prepared.data.workflow_id || "");
      if (!workflowId || !prepared.data.inputs) throw new Error("\u56FA\u5B9A\u7814\u5224\u5DE5\u4F5C\u6D41\u914D\u7F6E\u7F3A\u5931");
      const execution = await api.post(`/api/workflow/${encodeURIComponent(workflowId)}/run`, {
        inputs: reviewTarget ? {
          ...prepared.data.inputs,
          review_provider_id: reviewTarget.providerId,
          review_model_id: reviewTarget.modelId
        } : prepared.data.inputs,
        timeoutS: 900,
        trace: false,
        agent: prepared.data.agent
      });
      const executionId = execution.data?.id;
      if (!executionId) throw new Error("AegisOps \u5DE5\u4F5C\u6D41\u542F\u52A8\u5931\u8D25");
      await api.page.post("/judgement/register", {
        task_key: prepared.data.task_key,
        workflow_id: workflowId,
        execution_id: executionId
      });
      setTdp((current) => ({ ...current, rows: current.rows.map((item) => rowKey(item) === rowKey(row) ? mergeAi(item, {
        status: "pending",
        phase: "queued",
        label: "\u961F\u5217\u4E2D",
        progress: "\u7B49\u5F85\u56FA\u5B9A\u5DE5\u4F5C\u6D41\u6267\u884C",
        task_key: prepared.data.task_key,
        workflow_id: workflowId,
        execution_id: executionId
      }) : item) }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "\u7814\u5224\u63D0\u4EA4\u5931\u8D25");
    } finally {
      launchingRef.current.delete(launchKey);
    }
  }, [tdp.start_time, tdp.end_time, reviewTarget]);
  const pendingRows = useMemo(() => tdp.rows.filter((row) => row.ai_status === "pending" && row.ai_task_key), [tdp.rows]);
  useEffect(() => {
    if (!pendingRows.length) return;
    const poll = async () => {
      const updates = await Promise.all(pendingRows.slice(0, MAX_AI_CONCURRENCY).map(async (row) => {
        try {
          const status = await api.page.get("/judgement/status", { params: { task_key: row.ai_task_key, _: Date.now() } });
          if (status.data?.ai?.status !== "pending") {
            return status.data?.ok ? { key: rowKey(row), ai: status.data.ai } : null;
          }
          const workflowId = String(status.data?.ai?.workflow_id || row.ai_workflow_id || "");
          const executionId = String(status.data?.ai?.execution_id || row.ai_execution_id || "");
          if (workflowId && executionId) {
            const run = await api.get(`/api/workflow/${encodeURIComponent(workflowId)}/history/${encodeURIComponent(executionId)}`);
            const runStatus = String(run.data?.status || "running");
            if (runStatus === "success" && run.data?.outputResults?.judgement) {
              const completed = await api.page.post("/judgement/complete", {
                task_key: row.ai_task_key,
                result: run.data.outputResults.judgement,
                raw_output: run.data.outputResults.judgement.raw_output || ""
              });
              return completed.data?.ok ? { key: rowKey(row), ai: {
                status: "done",
                phase: "done",
                label: "\u5DF2\u5B8C\u6210",
                ...completed.data.result,
                task_key: row.ai_task_key,
                workflow_id: workflowId,
                execution_id: executionId
              } } : null;
            }
            if (["error", "timeout", "cancelled"].includes(runStatus)) {
              const failed = await api.page.post("/judgement/fail", {
                task_key: row.ai_task_key,
                error: run.data?.errorMessage || `\u56FA\u5B9A\u5DE5\u4F5C\u6D41\u6267\u884C${runStatus}`
              });
              return failed.data?.ok ? { key: rowKey(row), ai: failed.data.ai } : null;
            }
          }
          return status.data?.ok ? { key: rowKey(row), ai: status.data.ai } : null;
        } catch {
          return null;
        }
      }));
      setTdp((current) => ({ ...current, rows: current.rows.map((row) => {
        const update = updates.find((item) => item?.key === rowKey(row));
        return update ? mergeAi(row, update.ai) : row;
      }) }));
    };
    const timer = window.setInterval(() => void poll(), 3e3);
    return () => window.clearInterval(timer);
  }, [pendingRows.map((row) => `${rowKey(row)}:${row.ai_task_key}:${row.ai_execution_id}`).join("|")]);
  useEffect(() => {
    if (!autoJudge || !tdp.start_time || !tdp.end_time) return;
    const active = tdp.rows.filter((row) => row.ai_status === "pending").length + launchingRef.current.size;
    const available = Math.max(0, MAX_AI_CONCURRENCY - active);
    if (!available) return;
    const candidates = tdp.rows.filter((row) => !row.syslog_peer && (!row.ai_status || row.ai_status === "none") && row.count >= 1).filter((row) => !launchingRef.current.has(`${rowKey(row)}:1`)).slice(0, available);
    candidates.forEach((row) => {
      void launchJudgement(row, false);
    });
  }, [autoJudge, tdp.start_time, tdp.end_time, tdp.rows, launchJudgement]);
  const startJudge = async (row) => {
    await launchJudgement(row, false);
  };
  const openDetail = async (row) => {
    setDetailIp(rowKey(row));
    if (row.syslog_peer) return;
    if (row.ai_status !== "done" && row.ai_status !== "pending") return;
    try {
      const response = await api.page.get("/judgement/status", { params: { task_key: row.ai_task_key || "", ip: row.ip, _: Date.now() } });
      if (!response.data?.ok || !response.data?.ai) return;
      setTdp((current) => ({ ...current, rows: current.rows.map((item) => rowKey(item) === rowKey(row) ? mergeAi(item, response.data.ai) : item) }));
    } catch {
    }
  };
  const openWorkbench = async (row) => {
    try {
      if (row.ai_workflow_id) {
        window.location.assign(`/workflows/${encodeURIComponent(row.ai_workflow_id)}`);
        return;
      }
      if (row.ai_session_id) {
        window.location.assign(`/sessions?session=${encodeURIComponent(row.ai_session_id)}`);
        return;
      }
      const prefix = `TDP-judgement-${row.ip}-`;
      const response = await api.get("/api/session", {
        params: { view: "list", status: "all", search: prefix, limit: 100 }
      });
      const sessions = Array.isArray(response.data) ? response.data : [];
      const matches2 = sessions.filter((item) => String(item?.title || "").startsWith(prefix)).sort((a, b) => Number(b?.time?.updated || b?.time?.created || 0) - Number(a?.time?.updated || a?.time?.created || 0));
      if (!matches2.length || !matches2[0]?.id) throw new Error("\u672A\u627E\u5230\u8BE5 IP \u7684 AegisOps \u7814\u5224\u4F1A\u8BDD");
      window.location.assign(`/sessions?session=${encodeURIComponent(matches2[0].id)}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "\u7814\u5224\u5DE5\u4F5C\u53F0\u6253\u5F00\u5931\u8D25");
    }
  };
  const rows = useMemo(() => [...tdp.rows || []].sort((left, right) => {
    const rightTime = Number(right.last_time || right.first_time || 0);
    const leftTime = Number(left.last_time || left.first_time || 0);
    if (rightTime !== leftTime) return rightTime - leftTime;
    return String(left.ip).localeCompare(String(right.ip));
  }), [tdp.rows]);
  const brand = reviewBrand(reviewTarget || currentModel);
  const activeRangeKey = timeMode === "custom" ? `custom:${customStart}:${customEnd}` : `preset:${minutes}`;
  const { matches, toolbar, active: searching } = useAlertSearch(rows, reviewEnglish(), () => setPage(1), downloadCsv, threatTypeLabel, severityLabel, tdp.totalRows ?? rows.length);
  const pages = Math.max(1, Math.ceil(matches.length / pageSize));
  const pageRows = matches.slice((page - 1) * pageSize, page * pageSize);
  const done = rows.filter((r) => r.ai_status === "done").length;
  const pending = rows.filter((r) => r.ai_status === "pending").length;
  const detail = detailIp ? rows.find((r) => rowKey(r) === detailIp) : void 0;
  const eligible = rows.filter((r) => !r.syslog_peer).length;
  const cards = [
    ["\u6C47\u603B\u653B\u51FB", tdp.event_total ?? rows.reduce((s, r) => s + Number(r.count || 0), 0)],
    ["\u8BBE\u5907\u544A\u8B66", tdp.event_total ?? 0],
    ["\u653B\u51FB IP \u6570", new Set(rows.flatMap((r) => r.grouped_ips?.length ? r.grouped_ips : [r.src_ip || r.ip]).filter((ip) => ip && ip !== "\u2014")).size],
    ["AI \u5DF2\u7814\u5224", done],
    ["AI \u7814\u5224\u4E2D", pending],
    ["AI \u7814\u5224\u7387", eligible ? `${(done / eligible * 100).toFixed(1)}%` : "0.0%"]
  ];
  const metricCards = [
    { label: "\u6C47\u603B\u653B\u51FB", value: cards[0][1], icon: "activity", accent: C.blue, soft: C.blueDark },
    { label: "\u8BBE\u5907\u544A\u8B66", value: cards[1][1], icon: "shield", accent: C.cyan, soft: C.cyanDark },
    { label: "\u653B\u51FB IP \u6570", value: cards[2][1], icon: "chart", accent: C.red, soft: C.redDark },
    { label: "AI \u5DF2\u7814\u5224", value: cards[3][1], icon: "bot", accent: C.green, soft: C.greenDark },
    { label: "AI \u7814\u5224\u4E2D", value: cards[4][1], icon: "spark", accent: C.orange, soft: C.orangeDark },
    { label: "AI \u7814\u5224\u7387", value: cards[5][1], icon: "clock", accent: C.blue, soft: C.blueDark }
  ];
  const timeControlValue = timeMode === "custom" ? "\u81EA\u5B9A\u4E49\u65F6\u95F4" : TIME_PRESETS.find((item) => item.minutes === minutes)?.label || "\u6700\u8FD12\u5C0F\u65F6";
  const displayError = error ? ui(error) : warning;
  const syncText = warning && !error ? reviewEnglish() ? "Partial" : "\u90E8\u5206\u540C\u6B65" : error ? "\u8FDE\u63A5\u5F02\u5E38" : loading ? "\u540C\u6B65\u4E2D" : refreshMs ? "\u5DF2\u540C\u6B65" : "\u624B\u52A8\u5237\u65B0";
  useEffect(() => {
    if (page > pages) setPage(pages);
  }, [page, pages]);
  return /* @__PURE__ */ jsxs("div", { "data-aegisops-theme": isDark ? "dark" : "light", "data-layout": isMobile ? "mobile" : isCompact ? "compact" : "desktop", style: { ...themeVars, background: C.pageBg, width: "100%", height: "100vh", minHeight: 0, color: C.text, fontFamily: FONT, margin: isCompact ? -12 : -16, transition: "background-color .18s ease, color .18s ease", overflowX: "hidden", overflowY: "auto", scrollbarGutter: "stable" }, children: [
    /* @__PURE__ */ jsx("style", { children: `[data-aegisops-theme] { -webkit-font-smoothing: antialiased; letter-spacing: 0; scrollbar-width: thin; scrollbar-color: var(--dt-border-strong) transparent; }
      [data-aegisops-theme] button { font-family: inherit; transition: background .16s ease, box-shadow .16s ease; }
      [data-aegisops-theme] button:enabled:hover { filter: brightness(.97); }
      [data-aegisops-theme] .dt-detail-button:hover { background: var(--dt-blue-bg) !important; }
      [data-aegisops-theme] button:disabled { cursor: not-allowed; }
      [data-aegisops-theme] button:focus-visible { outline: 2px solid var(--dt-blue); outline-offset: 3px; }
      [data-aegisops-theme] tbody tr:hover { background: var(--dt-blue-bg) !important; }
      [data-aegisops-theme] svg { flex-shrink: 0; }
      [data-aegisops-theme] { --dt-ease: cubic-bezier(.16,1,.3,1); }
      [data-aegisops-theme] .dt-metric { animation: dt-enter .55s var(--dt-ease) backwards; transition: box-shadow .22s ease, border-color .22s ease; }
      [data-aegisops-theme] .dt-metric:hover { border-color: var(--dt-border-strong); box-shadow: 0 4px 16px rgba(46,58,62,.07); }
      [data-aegisops-theme] button { transition: background .18s ease, color .18s ease, box-shadow .22s ease, transform .22s var(--dt-ease) !important; }
      [data-aegisops-theme] button:enabled:active { transform: translateY(1px); }
      [data-aegisops-theme] button:disabled { transform: none; }
      .dt-trend-bar { transform-box: fill-box; transform-origin: center bottom; animation: dt-bar-grow .7s var(--dt-ease) backwards; }
      .dt-trend-curve { animation: dt-curve-draw .9s var(--dt-ease) .12s backwards; }
      .dt-report-dialog { animation: dt-dialog-open .3s var(--dt-ease) both; }
      .dt-report-content { animation: dt-panel-enter .23s var(--dt-ease); }
      .dt-report-tabs button { transition: color .16s ease, border-color .2s ease !important; }
      [data-aegisops-theme] [role=progressbar] > span { animation: dt-progress-grow .65s var(--dt-ease) backwards; transform-origin: left center; }
      @keyframes dt-enter { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
      @keyframes dt-bar-grow { from { opacity: .15; transform: scaleY(.08); } to { opacity: 1; transform: none; } }
      @keyframes dt-progress-grow { from { opacity: .2; transform: scaleX(.06); } to { opacity: 1; transform: none; } }
      @keyframes dt-curve-draw { from { stroke-dasharray: 1; stroke-dashoffset: 1; opacity: 0; } to { stroke-dasharray: 1; stroke-dashoffset: 0; opacity: 1; } }
      @keyframes dt-dialog-open { from { opacity: 0; transform: translateY(10px) scale(.99); } to { opacity: 1; transform: none; } }
      @keyframes dt-panel-enter { from { opacity: .3; transform: translateY(4px); } to { opacity: 1; transform: none; } }
      @media (prefers-reduced-motion: reduce) { [data-aegisops-theme] *, [data-aegisops-theme] *::before, [data-aegisops-theme] *::after { animation: none !important; transition: none !important; transform: none !important; scroll-behavior: auto !important; } }
      @media (hover:hover) { [data-aegisops-theme] button:enabled:hover { box-shadow: 0 3px 10px rgba(46,58,62,.08); } }
      .dt-report-dialog, .dt-report-dialog * { font-family: "Microsoft YaHei", "PingFang SC", "Segoe UI", sans-serif !important; letter-spacing: 0 !important; font-synthesis: none; }
      .dt-report-dialog { font-size: 13px; line-height: 1.7; font-weight: 400; font-variant-numeric: tabular-nums; }
      .dt-report-dialog button { font-size: 13px; font-weight: 600; }
      .dt-report-dialog .dt-report-content { font-size: 13px; font-weight: 400; }
      .dt-report-dialog .dt-report-heading { font-size: 15px; font-weight: 650; }
      .dt-report-dialog code { font-size: 12px !important; font-weight: 500 !important; }
      .dt-report-dialog pre { font-size: 12px !important; font-weight: 400 !important; line-height: 1.7 !important; }
      .dt-report-dialog strong { font-weight: 650; }
      .dt-report-summary { display: grid; grid-template-columns: minmax(180px, 1fr) minmax(0, 1.7fr); gap: 24px; padding: 22px 28px; border-bottom: 1px solid var(--dt-border); background: var(--dt-panel); }
      .dt-report-metrics { display: grid; grid-template-columns: repeat(4,minmax(0,1fr)); gap: 16px; }
      .dt-report-tabs { flex: 0 0 auto; display: flex; padding: 0 28px; background: var(--dt-panel-soft); border-bottom: 1px solid var(--dt-border); }
      .dt-report-content { flex: 1 1 auto; min-height: 0; overflow: auto; padding: 24px 28px; scrollbar-gutter: stable; }
      .dt-report-columns { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 24px; }
      .dt-report-heading { margin: 0; font-size: 15px; line-height: 1.4; font-weight: 700; color: var(--dt-text); }
      .dt-report-section { padding-top: 22px; margin-top: 22px; border-top: 1px solid var(--dt-border); }
      .dt-overview-fields { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 0 28px; margin: 12px 0 0; }
      @media (max-width:1080px) { .dt-report-summary { grid-template-columns: minmax(0,1fr); gap: 18px; } .dt-report-columns { grid-template-columns: minmax(0,1fr); } }
      @media (max-width:760px) { .dt-report-summary { padding: 16px; } .dt-report-metrics { grid-template-columns: repeat(2,minmax(0,1fr)); } .dt-report-content { padding: 18px 16px; } .dt-report-tabs { padding: 0 16px; } .dt-overview-fields { grid-template-columns: minmax(0,1fr); } }
      .dt-trend-body { display: grid; grid-template-columns: 140px minmax(0, 1fr); gap: 18px; align-items: center; padding: 12px; min-width: 0; }
      .dt-ring-visual { position: relative; min-width: 0; }
      .dt-ring-motion { position:absolute; z-index:1; top:0; right:0; display:grid; place-items:center; width:26px; height:26px;
        color:var(--dt-text-dim); background:var(--dt-panel-soft); border:1px solid var(--dt-border); border-radius:8px; cursor:pointer; }
      .dt-ring-motion:focus-visible { outline:2px solid var(--dt-blue); outline-offset:2px; }
      .dt-ring-ticks { transform-origin:120px 120px; }
      .dt-ring-ticks[data-breathing="on"] { animation:dt-alert-ring-breathe 3.2s ease-in-out infinite; }
      @keyframes dt-alert-ring-breathe { 0%,100% { opacity:.34; transform:scale(.98); } 50% { opacity:1; transform:scale(1.045); } }
      .dt-ring-body { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; align-items: center; min-width: 0; }
      [data-aegisops-theme] * { font-family: inherit; }
      [data-aegisops-theme] code, [data-aegisops-theme] pre { font-family: Consolas, monospace; }
      @media (max-width: 760px) { .dt-trend-body { grid-template-columns: minmax(0, 1fr); } .dt-trend-body > div:first-child { flex-direction: row !important; flex-wrap: wrap; align-items: center; justify-content: space-between !important; } }
      [data-layout="mobile"] [data-tdp-controls] { gap: 8px !important; }
      [data-layout="mobile"] header { padding: 16px 12px !important; }
      [data-layout="mobile"] h1 { font-size: 18px !important; }
      @media (prefers-reduced-motion: reduce) { [data-aegisops-theme] * { transition: none !important; } }

 .review-atlas-entry,.review-refresh{background:linear-gradient(120deg,#b6e583,#9dd464)!important;color:#314e20!important;border:1px solid #9bc967!important;border-radius:10px!important;min-height:38px!important;font-size:13px!important;font-weight:600!important;box-shadow:0 3px 9px #648c351a!important;transition:background .18s,box-shadow .18s,transform .18s}
 .review-atlas-entry:hover,.review-refresh:hover{background:linear-gradient(120deg,#a8dc71,#90c956)!important;box-shadow:0 4px 12px #648c3529!important;transform:translateY(-1px)}
 .review-atlas-entry:active,.review-refresh:active{transform:translateY(0)}
 .review-atlas-entry:focus-visible,.review-refresh:focus-visible{outline:3px solid #99c96766;outline-offset:3px}
 .review-sync-chip{background:#f0f6e9!important;border-color:#dfe9d3!important;color:#6a844b!important;font-size:12px!important;font-weight:600;min-height:34px!important;border-radius:8px!important}
 .review-time-chip{background:#f5f7f7!important;border-color:#e4e9e9!important;color:#7c898f!important;font-size:12px!important;font-weight:500;font-variant-numeric:tabular-nums;min-height:34px!important;border-radius:8px!important}
 [data-tdp-stat]{min-height:48px!important;background:linear-gradient(115deg,#f2f7ec,#fff)!important;border-color:#e1ead9!important;border-radius:10px!important;box-shadow:none!important;padding:9px 13px!important}
 [data-tdp-stat]>[data-review-mark]{flex:none}
 [data-tdp-stat]>span:last-child>span{color:#4f5e57!important;font-size:13px!important;font-weight:600!important;line-height:1.4!important}
 [data-tdp-stat] small{color:#839087!important;font-size:12px!important;font-weight:400!important;line-height:1.5!important}

    ` }),
    /* @__PURE__ */ jsxs("nav", { "aria-label": ui("\u7814\u5224\u73AF\u5883\u5207\u6362"), style: { display: "flex", gap: 8, padding: "12px 24px", borderBottom: `1px solid ${C.border}`, background: C.panel }, children: [
      /* @__PURE__ */ jsx("a", { href: "/contracts/webui/workspaces/tdp_ai/ai", "aria-current": "page", style: { padding: "7px 18px", borderRadius: 10, textDecoration: "none", fontSize: 13, fontWeight: 600, background: "#edf4e5", color: "#526e3d" }, children: ui("\u6B63\u5F0F\u7814\u5224") }),
      /* @__PURE__ */ jsx("a", { href: "/contracts/webui/workspaces/tdp_ai/ai-demo", "aria-current": void 0, style: { padding: "7px 18px", borderRadius: 10, textDecoration: "none", fontSize: 13, fontWeight: 600, background: "transparent", color: C.textMuted }, children: ui("\u6F14\u793A\u5E73\u53F0") })
    ] }),
    /* @__PURE__ */ jsx("style", { children: reviewStyles }),
    /* @__PURE__ */ jsx("style", { children: `.rv-summary-strip{container:overview / inline-size;min-width:0}.rv-top{display:grid;grid-template-columns:minmax(0,2.45fr) minmax(280px,1fr) minmax(340px,1.25fr);gap:12px}.rv-top>section{background:var(--dt-panel);border:1px solid var(--dt-border);border-radius:15px;box-shadow:var(--dt-shadow);padding:14px;min-width:0}.rv-top h2{display:flex;align-items:center;gap:8px;margin:0 0 10px;color:var(--dt-text);font-size:14px;font-weight:700}.rv-top h2 small{min-width:0;max-width:68%;margin-left:auto;font-size:11px;font-weight:500;color:var(--dt-text-mid);font-variant-numeric:tabular-nums;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.rv-top-grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:3px}.rv-top .dt-metric{min-height:69px!important;min-width:0;box-shadow:none!important;border:none!important;padding:8px!important;border-radius:10px!important;display:flex!important;flex-direction:column;justify-content:space-between;gap:4px!important}.rv-top .dt-metric>div:first-child{gap:2px!important;font-size:12px}.rv-top .dt-metric>div:first-child>div{font-size:12px!important}.rv-top .dt-metric>div:last-child>div:first-child{font-size:clamp(19px,1.6cqw,27px)!important;line-height:1.2;letter-spacing:-.03em;font-variant-numeric:tabular-nums}.rv-top .rv-mark{width:22px;height:22px;border-radius:7px}.rv-top .rv-mark svg{width:16px;height:16px}.rv-controls{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:stretch;min-height:69px}.rv-ai-controls{grid-template-columns:minmax(124px, .72fr) minmax(0,1.33fr)}.rv-controls>div,.rv-controls>button{min-width:0;border:none!important;background:none!important;border-radius:0!important;padding:6px 10px!important}.rv-controls>:first-child{padding-left:0!important}.rv-controls>:last-child:not(dialog){border-left:1px solid var(--dt-border)!important;padding-right:0!important}.rv-controls [data-current-model-brand]{flex-direction:row!important;align-items:center!important;gap:8px!important}.rv-controls [data-current-model-brand]>span:first-child{width:34px!important;height:34px!important}
.rv-top>section.rv-brand-panel{
 --brand-ink:color-mix(in srgb,var(--model-hue) 72%,var(--dt-text));
 --brand-muted:color-mix(in srgb,var(--model-hue) 42%,var(--dt-text));
 --brand-edge:color-mix(in srgb,var(--model-hue) 32%,var(--dt-panel));
 background:linear-gradient(112deg,color-mix(in srgb,var(--model-hue) 15%,var(--dt-panel)),color-mix(in srgb,var(--model-hue) 6%,var(--dt-panel)));
 border-color:var(--brand-edge);box-shadow:0 4px 14px color-mix(in srgb,var(--model-hue) 9%,transparent);
}
[data-aegisops-theme=dark] .rv-top>section.rv-brand-panel{
 --brand-ink:color-mix(in srgb,var(--model-hue) 48%,white);
 --brand-muted:color-mix(in srgb,var(--model-hue) 28%,var(--dt-text));
 background:linear-gradient(112deg,color-mix(in srgb,var(--model-hue) 24%,var(--dt-panel)),color-mix(in srgb,var(--model-hue) 10%,var(--dt-panel)));
}
.rv-brand-panel h2{color:var(--brand-ink)}.rv-brand-panel h2 small{color:var(--brand-muted)}
.rv-brand-panel .rv-mark{background:color-mix(in srgb,var(--model-hue) 16%,var(--dt-panel))!important}
.rv-brand-panel .rv-mark stop:first-child{stop-color:color-mix(in srgb,var(--model-hue) 62%,white)}
.rv-brand-panel .rv-mark stop:last-child{stop-color:var(--model-hue)}
.rv-brand-panel [role=switch]>span:first-child>span:first-child{color:var(--brand-muted)!important}
.rv-brand-panel [role=switch]>span:first-child>span:last-child{color:var(--brand-ink)!important}
.rv-brand-panel [role=switch]>span:last-child{background:var(--brand-edge)!important}
.rv-brand-panel [role=switch][aria-checked=true]>span:last-child{background:var(--model-hue)!important;box-shadow:0 2px 8px var(--brand-edge)}
.rv-brand-panel [role=switch]:focus-visible{outline:2px solid var(--brand-ink);outline-offset:2px}

.rv-controls [data-current-model-brand]{background:color-mix(in srgb,var(--model-hue) 4%,var(--dt-panel))!important;border:1px solid var(--brand-edge)!important;border-radius:12px!important;padding:8px!important;min-height:0;align-self:center;margin-left:5px}
.rv-controls [data-current-model-brand]>span:first-child{background:white!important;border-radius:10px!important}
.rv-controls [role=switch]>span:nth-child(2){flex-shrink:0;transform:scale(.83);transform-origin:right}.rv-controls [role=switch]>span:first-child{white-space:nowrap}.rv-controls [aria-haspopup=listbox]{max-width:100%}.rv-top .rv-settings{position:relative;z-index:4}.rv-settings:focus-within{z-index:16}
@container overview (max-width:1499px){.rv-top{grid-template-columns:1fr 1.2fr}.rv-top>section:first-child{grid-column:1/-1}.rv-top .dt-metric>div:last-child>div:first-child{font-size:23px!important}}
@container overview (max-width:780px){.rv-top{grid-template-columns:minmax(0,1fr)}.rv-top-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.rv-controls{min-height:64px}.rv-settings [aria-expanded]+div{max-width:calc(100vw - 74px)}}
@container overview (max-width:490px){.rv-top-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.rv-top .dt-metric{min-height:66px!important}.rv-ai-controls{grid-template-columns:1fr}.rv-ai-controls>:last-child:not(dialog){border-left:none!important;border-top:1px solid var(--dt-border)!important;padding-left:0!important}}
[data-tdp-table-scroll] table :is(th,td){text-align:center!important;vertical-align:middle!important;padding-inline:10px!important;font-variant-numeric:tabular-nums}[data-tdp-table-scroll] table :is(th,td):is(:nth-child(2),:nth-child(4),:nth-child(5)){text-align:left!important;padding-inline:15px!important}[data-tdp-table-scroll] .rv-device{display:inline-flex;max-width:100%;text-align:left;vertical-align:middle;width:min(148px,100%)}[data-tdp-table-scroll] .rv-device>div{flex:1}[data-tdp-table-scroll] .rv-time{vertical-align:middle;justify-items:center}[data-tdp-table-scroll] td button{vertical-align:middle}[data-tdp-table-scroll] tr[data-vendor] td>div{overflow:hidden;text-overflow:ellipsis}
` }),
    /* @__PURE__ */ jsxs("header", { style: topbarStyle, children: [
      /* @__PURE__ */ jsxs("div", { style: brandStyle, children: [
        /* @__PURE__ */ jsxs("div", { style: { position: "relative" }, children: [
          /* @__PURE__ */ jsx("button", { type: "button", "aria-label": ui("\u66F4\u6362 Logo"), title: ui("\u70B9\u51FB\u66F4\u6362 Logo"), onClick: brandLogo.chooseLogo, style: brandLogoStyle, children: brandLogo.logo ? /* @__PURE__ */ jsx("img", { src: brandLogo.logo, alt: "\u5DE5\u4F5C\u53F0 Logo", style: { maxWidth: isMobile ? 160 : 220, height: isMobile ? 24 : 28, objectFit: "contain" } }) : /* @__PURE__ */ jsx("img", { "data-scene-logo": "review", src: "/api/scenes/assistant/logos/review.svg", alt: "\u6001\u52BF\u611F\u77E5 AI \u7814\u5224 Logo", style: { width: 48, height: 48, objectFit: "contain" } }) }),
          /* @__PURE__ */ jsx("input", { ref: brandLogo.inputRef, type: "file", accept: "image/png,image/jpeg,image/webp,image/svg+xml", onChange: brandLogo.onLogoChange, style: { display: "none" } }),
          brandLogo.logo && /* @__PURE__ */ jsx("button", { type: "button", "aria-label": ui("\u6062\u590D\u9ED8\u8BA4 Logo"), title: ui("\u6062\u590D\u9ED8\u8BA4 Logo"), onClick: brandLogo.resetLogo, style: resetLogoButtonStyle, children: "\xD7" })
        ] }),
        /* @__PURE__ */ jsxs("div", { style: { minWidth: 0 }, children: [
          /* @__PURE__ */ jsx("div", { style: { color: C.textDim, fontSize: 10, letterSpacing: ".16em", fontWeight: 700, lineHeight: 1.4 }, children: "AI ALERT TRIAGE" }),
          /* @__PURE__ */ jsx("h1", { style: brandTitleStyle, children: /* @__PURE__ */ jsx("button", { type: "button", onClick: renamePlatform, title: ui("\u70B9\u51FB\u81EA\u5B9A\u4E49\u5E73\u53F0\u540D\u79F0"), "aria-label": ui("\u4FEE\u6539\u5E73\u53F0\u540D\u79F0"), style: { font: "inherit", color: "inherit", background: "none", border: 0, padding: 0, cursor: "pointer", textAlign: "left" }, children: brandName === "AI \u7814\u5224\u5E73\u53F0" ? ui(brandName) : brandName }) })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", justifyContent: isMobile ? "flex-start" : "flex-end" }, children: [
        admin && /* @__PURE__ */ jsx(SyslogBar, { refresh: () => void loadDashboard(), en: reviewEnglish() }),
        /* @__PURE__ */ jsx(DailyButton, { en: reviewEnglish(), demo: false, warning, disabled: loading || !!error || tdp.filterKey !== activeRangeKey, rows, start: tdp.start_time, end: tdp.end_time, events: Number(cards[0][1]), total: tdp.totalRows ?? rows.length }),
        /* @__PURE__ */ jsxs("button", { type: "button", className: "review-atlas-entry", onClick: () => void askAlertAI(), style: { ...secondaryButton, color: "#526d42", borderColor: "#d8e4cc", background: "#f3f7ee" }, children: [
          /* @__PURE__ */ jsx(Icon, { name: "spark", size: 15 }),
          ui("Atlas\u5FEB\u901F\u63A5\u5165\u4F7F\u7528")
        ] }),
        /* @__PURE__ */ jsxs("span", { className: "review-sync-chip", style: chipStyle, children: [
          /* @__PURE__ */ jsx("span", { style: { ...statusDotStyle, background: error ? C.red : warning ? C.orange : loading ? C.orange : C.green } }),
          ui(syncText)
        ] }),
        /* @__PURE__ */ jsxs("button", { type: "button", className: "review-refresh", title: ui("\u7ACB\u5373\u5237\u65B0"), onClick: () => void loadDashboard(), style: primaryButton, children: [
          /* @__PURE__ */ jsx(Icon, { name: "refresh", size: 16 }),
          ui(loading ? "\u5237\u65B0\u4E2D" : "\u5237\u65B0")
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsx("div", { style: { display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 16, padding: isMobile ? 12 : "20px 28px 32px", alignItems: "start", minHeight: "calc(100vh - 68px)" }, children: /* @__PURE__ */ jsxs("main", { className: "dt-dashboard-main", style: { display: "grid", gap: 14, minWidth: 0 }, children: [
      /* @__PURE__ */ jsx("div", { className: "rv-summary-strip", children: /* @__PURE__ */ jsxs("div", { className: "rv-top", children: [
        /* @__PURE__ */ jsxs("section", { children: [
          /* @__PURE__ */ jsxs("h2", { children: [
            /* @__PURE__ */ jsx(ReviewMark, { kind: "chart" }),
            reviewEnglish() ? "Overview" : "\u6001\u52BF\u6982\u89C8"
          ] }),
          /* @__PURE__ */ jsx("div", { className: "rv-top-grid", children: metricCards.map((card, index) => /* @__PURE__ */ jsxs("div", { className: "dt-metric", style: { ...metricStyle, animationDelay: index * 45 + "ms", background: index === 0 ? "var(--dt-accent-soft)" : C.panel }, children: [
            /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }, children: [
              /* @__PURE__ */ jsx("div", { style: { ...labelStyle, color: C.textDim, fontWeight: 600 }, children: ui(card.label) }),
              /* @__PURE__ */ jsx(ReviewMark, { kind: card.icon === "clock" ? "rate" : card.icon })
            ] }),
            /* @__PURE__ */ jsx("div", { style: { minWidth: 0 }, children: /* @__PURE__ */ jsx("div", { style: metricValueStyle, children: String(card.value) }) })
          ] }, card.label)) })
        ] }),
        /* @__PURE__ */ jsxs("section", { className: "rv-settings", children: [
          /* @__PURE__ */ jsxs("h2", { children: [
            /* @__PURE__ */ jsx(ReviewMark, { kind: "clock" }),
            reviewEnglish() ? "Monitoring" : "\u76D1\u63A7\u8BBE\u7F6E"
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "rv-controls", "data-tdp-controls": true, children: [
            /* @__PURE__ */ jsxs("div", { style: { ...syncFieldStyle, position: "relative", padding: 0 }, children: [
              /* @__PURE__ */ jsxs("button", { type: "button", "aria-label": ui("\u65F6\u95F4\u8303\u56F4"), "aria-expanded": timePickerOpen, onClick: () => {
                setDraftStart(customStart);
                setDraftEnd(customEnd);
                setTimePickerOpen((open) => !open);
              }, style: { width: "100%", height: "100%", minHeight: 58, border: "none", background: "transparent", color: C.text, textAlign: "left", cursor: "pointer", padding: "10px 12px" }, children: [
                /* @__PURE__ */ jsx("span", { style: syncLabelStyle, children: ui("\u65F6\u95F4\u8303\u56F4") }),
                /* @__PURE__ */ jsxs("span", { style: syncValueStyle, children: [
                  /* @__PURE__ */ jsx("span", { children: ui(timeControlValue) }),
                  /* @__PURE__ */ jsx("small", { children: "\u25BE" })
                ] })
              ] }),
              timePickerOpen && /* @__PURE__ */ jsxs("div", { style: { position: "absolute", right: isMobile ? "auto" : 0, left: isMobile ? 0 : "auto", top: "calc(100% + 8px)", zIndex: 80, width: isMobile ? "min(340px, calc(100vw - 42px))" : 360, boxSizing: "border-box", padding: 14, background: C.panel, border: `1px solid ${C.borderLight}`, borderRadius: 8, boxShadow: C.shadow }, children: [
                /* @__PURE__ */ jsx("div", { style: { color: C.textMid, fontSize: 12, fontWeight: 650, marginBottom: 8 }, children: ui("\u5FEB\u6377\u65F6\u95F4") }),
                /* @__PURE__ */ jsx("div", { style: { display: "flex", flexWrap: "wrap", gap: 7, marginBottom: 13 }, children: TIME_PRESETS.map((item) => /* @__PURE__ */ jsx("button", { type: "button", onClick: () => {
                  setMinutes(item.minutes);
                  setTimeMode("preset");
                  saveTimeSetting("preset", item.minutes, customStart, customEnd);
                  setTimePickerOpen(false);
                }, style: { padding: "7px 10px", borderRadius: 6, fontSize: 11, cursor: "pointer", background: timeMode === "preset" && minutes === item.minutes ? C.blueDark : C.panelSoft, color: timeMode === "preset" && minutes === item.minutes ? C.blueLight : C.textMid, border: `1px solid ${timeMode === "preset" && minutes === item.minutes ? C.blue : C.border}` }, children: ui(item.label) }, item.minutes)) }),
                /* @__PURE__ */ jsx("div", { style: { color: C.textMid, fontSize: 12, fontWeight: 650, marginBottom: 8 }, children: ui("\u81EA\u5B9A\u4E49\u65F6\u95F4") }),
                /* @__PURE__ */ jsx(DateTimeField, { label: ui("\u5F00\u59CB\u65F6\u95F4"), value: draftStart, onChange: setDraftStart }),
                /* @__PURE__ */ jsx("div", { style: { marginTop: 9 }, children: /* @__PURE__ */ jsx(DateTimeField, { label: ui("\u7ED3\u675F\u65F6\u95F4"), value: draftEnd, onChange: setDraftEnd }) }),
                /* @__PURE__ */ jsxs("div", { style: { display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 13 }, children: [
                  /* @__PURE__ */ jsx("button", { type: "button", onClick: () => setTimePickerOpen(false), style: secondaryButton, children: ui("\u53D6\u6D88") }),
                  /* @__PURE__ */ jsx("button", { type: "button", onClick: () => {
                    const nextStart = draftStart;
                    const nextEnd = draftEnd;
                    const start = new Date(nextStart).getTime();
                    const end = new Date(nextEnd).getTime();
                    if (!nextStart || !nextEnd || Number.isNaN(start) || Number.isNaN(end) || end <= start) {
                      setError("\u81EA\u5B9A\u4E49\u7ED3\u675F\u65F6\u95F4\u5FC5\u987B\u665A\u4E8E\u5F00\u59CB\u65F6\u95F4");
                      return;
                    }
                    setCustomStart(nextStart);
                    setCustomEnd(nextEnd);
                    setTimeMode("custom");
                    saveTimeSetting("custom", minutes, nextStart, nextEnd);
                    setTimePickerOpen(false);
                  }, style: primaryButton, children: ui("\u5E94\u7528") })
                ] })
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { style: syncFieldStyle, children: [
              /* @__PURE__ */ jsx("span", { style: syncLabelStyle, children: ui("\u5237\u65B0\u9891\u7387") }),
              /* @__PURE__ */ jsx(StyledSelect, { ariaLabel: ui("\u5237\u65B0\u9891\u7387"), value: refreshMs, options: [{ value: 5e3, label: "5\u79D2" }, { value: 3e4, label: "30\u79D2" }, { value: 6e4, label: "1\u5206\u949F" }, { value: 0, label: "\u5DF2\u5173\u95ED" }], onChange: setRefreshMs, buttonStyle: { minHeight: 24, padding: 0, background: "transparent", border: "none", color: C.text, fontSize: 15, justifyContent: "space-between" } })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("section", { className: "rv-brand-panel", style: { "--model-hue": brand.accent }, children: [
          /* @__PURE__ */ jsxs("h2", { children: [
            /* @__PURE__ */ jsx(ReviewMark, { kind: "bot" }),
            reviewEnglish() ? "AI review" : "AI \u7814\u5224",
            /* @__PURE__ */ jsx("small", { title: displayError || void 0, children: displayError || `${ui("\u6700\u8FD1\u66F4\u65B0")} ${fmtTime(updatedAt)}` })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "rv-controls rv-ai-controls", children: [
            /* @__PURE__ */ jsxs("button", { type: "button", role: "switch", "aria-label": ui("AI\u81EA\u52A8\u7814\u5224"), "aria-checked": autoJudge, onClick: () => {
              const next = !autoJudge;
              setAutoJudge(next);
              localStorage.setItem("datang-ai-v2-auto", next ? "1" : "0");
            }, style: { ...syncFieldStyle, fontFamily: "inherit", flexDirection: "row", alignItems: "center", justifyContent: "space-between", color: C.text, cursor: "pointer" }, children: [
              /* @__PURE__ */ jsxs("span", { children: [
                /* @__PURE__ */ jsx("span", { style: syncLabelStyle, children: ui("AI\u81EA\u52A8\u7814\u5224") }),
                /* @__PURE__ */ jsx("span", { style: { color: autoJudge ? C.blueLight : C.textDim, fontSize: 15, fontWeight: 700 }, children: ui(autoJudge ? "\u5DF2\u5F00\u542F" : "\u5DF2\u5173\u95ED") })
              ] }),
              /* @__PURE__ */ jsx("span", { style: { width: 48, height: 26, padding: 3, borderRadius: 999, background: autoJudge ? C.blue : C.borderLight, flex: "0 0 auto", display: "flex", justifyContent: autoJudge ? "flex-end" : "flex-start", transition: ".2s" }, children: /* @__PURE__ */ jsx("span", { style: { display: "block", width: 20, height: 20, borderRadius: "50%", background: "#fff", boxShadow: "0 3px 8px rgba(28,44,66,.18)" } }) })
            ] }),
            /* @__PURE__ */ jsx(ReviewPicker, { fallback: currentModel, choice: reviewTarget, select: selectReviewTarget, en: reviewEnglish(), demo: false })
          ] })
        ] })
      ] }) }),
      /* @__PURE__ */ jsxs("section", { style: { padding: 0 }, children: [
        /* @__PURE__ */ jsxs("div", { style: sectionHeadStyle, children: [
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("h2", { style: sectionTitleStyle, children: reviewEnglish() ? "Alert trend" : "\u544A\u8B66\u8D8B\u52BF" }),
            /* @__PURE__ */ jsxs("p", { style: sectionDescStyle, children: [
              fmtTime(tdp.start_time),
              " ~ ",
              fmtTime(tdp.end_time)
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { style: legendStyle, children: [
            /* @__PURE__ */ jsx("span", { style: { ...legendDotStyle, background: C.green } }),
            ui("\u544A\u8B66\u6B21\u6570")
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { style: { display: "grid", gridTemplateColumns: isCompact ? "1fr" : "minmax(0, 1.8fr) minmax(330px, .82fr)", gap: 14, alignItems: "stretch" }, children: [
          /* @__PURE__ */ jsx("div", { style: { ...panelStyle, background: "linear-gradient(120deg, var(--dt-accent-soft), var(--dt-panel) 68%)", minWidth: 0, minHeight: 290, display: "grid", alignItems: "center", padding: "14px 10px", overflow: "hidden" }, children: /* @__PURE__ */ jsx(TrendChart, { trend }) }),
          /* @__PURE__ */ jsxs("div", { style: { ...panelStyle, minWidth: 0, padding: "18px 20px", boxSizing: "border-box" }, children: [
            /* @__PURE__ */ jsx("div", { style: { marginBottom: 4, color: C.text, fontSize: 14, fontWeight: 800 }, children: ui("\u653B\u51FB\u7C7B\u578B\u5206\u5E03") }),
            /* @__PURE__ */ jsx("div", { style: { marginBottom: 8, color: C.textMuted, fontSize: 11 }, children: reviewEnglish() ? "Grouped by threat name" : "\u6309\u5A01\u80C1\u540D\u79F0\u805A\u5408 \xB7 \u60AC\u505C\u6682\u505C" }),
            /* @__PURE__ */ jsx(AttackTypePie, { rows: tdp.rows, threats: trend.threats })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("section", { style: { ...panelStyle, minWidth: 0, boxSizing: "border-box", padding: 0, overflow: "visible", display: "flex", flexDirection: "column" }, children: [
        toolbar,
        /* @__PURE__ */ jsx("div", { "data-tdp-table-scroll": true, style: { maxHeight: 990, overflow: "auto", flex: "1 1 auto", minHeight: 0, WebkitOverflowScrolling: "touch", scrollbarGutter: "stable" }, children: /* @__PURE__ */ jsxs("table", { style: { width: "100%", borderCollapse: "collapse", tableLayout: "fixed", minWidth: 1500 }, children: [
          /* @__PURE__ */ jsx("colgroup", { children: ["10%", "13%", "7%", "13%", "14%", "11%", "10%", "8%", "7%", "7%"].map((width, index) => /* @__PURE__ */ jsx("col", { style: { width } }, index)) }),
          /* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsx("tr", { children: ["\u6700\u8FD1\u53D1\u73B0\u65F6\u95F4", "\u5382\u5546\u8BBE\u5907", "\u7C7B\u578B", "\u653B\u51FB\u8005IP/IOC", "\u5A01\u80C1\u540D\u79F0", "AI\u7814\u5224\u5EFA\u8BAE", "AI\u7814\u5224\u7ED3\u679C", "\u4E25\u91CD\u7EA7\u522B", "\u68C0\u51FA\u6B21\u6570", "\u64CD\u4F5C"].map((h) => /* @__PURE__ */ jsx("th", { style: { ...thStyle, textAlign: "center" }, children: h === "\u5382\u5546\u8BBE\u5907" && reviewEnglish() ? "Vendor / device" : ui(h) }, h)) }) }),
          /* @__PURE__ */ jsxs("tbody", { children: [
            pageRows.map((row) => {
              const severity = severityLabel(row.severity);
              const severityColor = severity === "\u4E25\u91CD" || severity === "\u9AD8\u5371" ? C.redLight : severity === "\u4E2D\u5371" ? C.orangeLight : C.textDim;
              const device = deviceOf(row, reviewEnglish());
              return /* @__PURE__ */ jsxs("tr", { "data-vendor": device.vendor, style: { height: 93, "--rv-hue": device.color }, children: [
                /* @__PURE__ */ jsx("td", { title: fmtTime(row.last_time || row.first_time), style: { ...tdStyle, color: C.textMid, fontVariantNumeric: "tabular-nums" }, children: /* @__PURE__ */ jsx(AlertTime, { ts: row.last_time || row.first_time }) }),
                /* @__PURE__ */ jsx("td", { style: tdStyle, children: /* @__PURE__ */ jsx(DeviceCell, { row, en: reviewEnglish() }) }),
                /* @__PURE__ */ jsx("td", { style: tdStyle, children: /* @__PURE__ */ jsx("span", { style: typeBadgeStyle, children: threatTypeLabel(row.threat_type) }) }),
                /* @__PURE__ */ jsxs("td", { title: row.ioc || row.ip, style: { ...tdStyle, padding: "6px 14px", color: C.cyanLight, fontFamily: "Consolas, monospace", fontWeight: 700 }, children: [
                  /* @__PURE__ */ jsx("div", { style: { lineHeight: "14px" }, children: row.ioc || row.ip }),
                  Boolean(row.grouped_row_count && row.grouped_row_count > 1) && /* @__PURE__ */ jsxs("div", { style: { marginTop: 2, color: C.textMuted, fontFamily: FONT, fontSize: 11, lineHeight: "14px", fontWeight: 650 }, children: [
                    "\u5DF2\u805A\u5408 ",
                    row.grouped_row_count,
                    " \u4E2A\u6765\u6E90"
                  ] })
                ] }),
                /* @__PURE__ */ jsx("td", { title: row.threat_name || "--", style: { ...tdStyle, color: C.text, fontWeight: 700 }, children: row.threat_name || "--" }),
                /* @__PURE__ */ jsx("td", { title: row.ai_recommended_action || decisionLabel(row), style: { ...tdStyle, color: ["\u5EFA\u8BAE\u5C01\u7981", "\u4EC5\u963B\u65AD\u57DF\u540D", "\u51FA\u7AD9\u963B\u65AD\u57DF\u540D", "\u9694\u79BB\u5E76\u5C01\u7981"].includes(decisionLabel(row)) ? C.redLight : decisionLabel(row) === "\u4E0D\u5EFA\u8BAE\u5C01\u7981" ? C.greenLight : C.textMid, fontWeight: decisionLabel(row) === "-" ? 500 : 700, whiteSpace: "nowrap" }, children: decisionLabel(row) === "-" ? "--" : decisionLabel(row) }),
                /* @__PURE__ */ jsx("td", { style: tdStyle, children: row.syslog_peer ? reviewEnglish() ? "Manual review" : "\u4EBA\u5DE5\u590D\u6838" : /* @__PURE__ */ jsx(AIResultBadge, { row, onStart: (item) => void startJudge(item) }) }),
                /* @__PURE__ */ jsx("td", { style: { ...tdStyle, color: severityColor, fontWeight: 700, whiteSpace: "nowrap" }, children: severity === "--" ? "--" : /* @__PURE__ */ jsxs(Fragment2, { children: [
                  /* @__PURE__ */ jsx("span", { style: { color: severityColor }, children: "\u25CF" }),
                  " ",
                  severity
                ] }) }),
                /* @__PURE__ */ jsx("td", { style: { ...tdStyle, textAlign: "center", fontWeight: 750, color: row.count >= 50 ? C.redLight : C.text }, children: row.count }),
                /* @__PURE__ */ jsx("td", { style: tdStyle, children: /* @__PURE__ */ jsx("button", { type: "button", onClick: () => void openDetail(row), className: "dt-detail-button", style: detailLinkStyle, children: ui("\u67E5\u770B\u8BE6\u60C5") }) })
              ] }, rowKey(row));
            }),
            matches.length > 0 && Array.from({ length: Math.max(0, 10 - pageRows.length) }, (_, index) => /* @__PURE__ */ jsx("tr", { "aria-hidden": "true", style: { height: 93, background: (pageRows.length + index) % 2 ? C.rowAlt : "transparent" }, children: /* @__PURE__ */ jsx("td", { colSpan: 10, style: { ...tdStyle, color: "transparent" }, children: "\xA0" }) }, `empty-row-${index}`))
          ] })
        ] }) }),
        !matches.length && /* @__PURE__ */ jsx("div", { style: { padding: 38, textAlign: "center", color: C.textMuted }, children: loading ? "\u6B63\u5728\u83B7\u53D6\u8BBE\u5907\u544A\u8B66..." : searching ? reviewEnglish() ? "No matching alerts" : "\u672A\u627E\u5230\u7B26\u5408\u6761\u4EF6\u7684\u544A\u8B66" : displayError || "\u5F53\u524D\u65F6\u95F4\u8303\u56F4\u6682\u65E0\u6570\u636E" }),
        /* @__PURE__ */ jsx("div", { style: { position: "relative", zIndex: 10, display: "flex", justifyContent: "flex-end", alignItems: "center", height: 64, minHeight: 64, maxHeight: 64, boxSizing: "border-box", padding: "10px 18px", borderTop: `1px solid ${C.border}`, background: C.panel, flex: "0 0 auto", overflow: "visible" }, children: /* @__PURE__ */ jsx(Pager, { current: page, total: pages, totalItems: matches.length, pageSize, onChange: setPage, onPageSizeChange: (nextPageSize) => {
          setPageSize(nextPageSize);
          setPage(1);
        } }) })
      ] })
    ] }) }),
    detail && /* @__PURE__ */ jsx("div", { onClick: () => {
      setDetailIp(null);
      setOutputOpen(false);
    }, style: modalMask, children: /* @__PURE__ */ jsxs("div", { className: "dt-report-dialog", onClick: (e) => e.stopPropagation(), style: { ...modalCard, width: "min(1440px, calc(100vw - 32px))", height: "min(920px, calc(100dvh - 32px))", maxHeight: "calc(100dvh - 32px)", overflow: "hidden", display: "flex", flexDirection: "column" }, children: [
      /* @__PURE__ */ jsxs("div", { style: { ...modalHead, flex: "0 0 auto", background: C.panel, zIndex: 2 }, children: [
        /* @__PURE__ */ jsxs("div", { style: { minWidth: 0 }, children: [
          /* @__PURE__ */ jsx("strong", { style: { color: C.text, fontSize: 20, lineHeight: 1.25 }, children: "\u544A\u8B66\u7814\u5224\u8BE6\u60C5" }),
          /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 9, marginTop: 5, color: C.textDim, fontSize: 12, flexWrap: "wrap" }, children: [
            /* @__PURE__ */ jsx("code", { style: inlineCodeStyle, children: detail.ip }),
            /* @__PURE__ */ jsx("span", { children: detail.threat_name || "\u544A\u8B66\u7814\u5224" }),
            /* @__PURE__ */ jsx("span", { children: "\xB7" }),
            /* @__PURE__ */ jsx("span", { children: fmtTime(detail.last_time || detail.first_time) })
          ] })
        ] }),
        /* @__PURE__ */ jsx("button", { "aria-label": "\u5173\u95ED\u7814\u5224\u8BE6\u60C5", title: "\u5173\u95ED", onClick: () => {
          setDetailIp(null);
          setOutputOpen(false);
        }, style: closeStyle, children: /* @__PURE__ */ jsx(Icon, { name: "x", size: 20 }) })
      ] }),
      detail.syslog_peer ? /* @__PURE__ */ jsxs("div", { style: { padding: 24, overflowWrap: "anywhere", lineHeight: 2 }, children: [
        /* @__PURE__ */ jsx(DeviceCell, { row: detail, en: reviewEnglish() }),
        /* @__PURE__ */ jsxs("p", { children: [
          "Syslog \xB7 ",
          detail.syslog_peer
        ] }),
        /* @__PURE__ */ jsxs("p", { children: [
          detail.src_ip || "\u2014",
          " \u2192 ",
          detail.dst_ip || "\u2014"
        ] }),
        /* @__PURE__ */ jsxs("p", { children: [
          detail.threat_type,
          " \xB7 ",
          detail.threat_name,
          " \xB7 ",
          severityLabel(detail.severity)
        ] }),
        /* @__PURE__ */ jsxs("p", { children: [
          fmtTime(detail.first_time),
          " \u2014 ",
          fmtTime(detail.last_time),
          " \xB7 ",
          detail.count
        ] })
      ] }) : /* @__PURE__ */ jsxs(Fragment2, { children: [
        /* @__PURE__ */ jsx(ReviewReport, { row: detail, compact: isCompact }, rowKey(detail)),
        /* @__PURE__ */ jsx("div", { style: { padding: "10px 20px", borderTop: `1px solid ${C.border}`, background: C.panel, color: C.textDim, fontSize: 12 }, "aria-live": "polite", children: vulnImports[rowKey(detail)]?.status === "completed" ? "\u5DF2\u6839\u636E\u4EBA\u5DE5\u786E\u8BA4\uFF0C\u7531 AI \u81EA\u52A8\u5199\u5165\u6F0F\u6D1E\u8FD0\u8425\u53F0\u8D26\u3002" : vulnImports[rowKey(detail)]?.error || (vulnImports[rowKey(detail)]?.status === "pending" ? "AI \u6B63\u5728\u6574\u7406\u6F0F\u6D1E\u4FE1\u606F\u3001\u5339\u914D\u53D7\u5F71\u54CD\u8D44\u4EA7\u5E76\u5199\u5165\u53F0\u8D26\uFF0C\u8BF7\u7A0D\u5019\u2026" : "\u4EBA\u5DE5\u786E\u8BA4\u653B\u51FB\u6210\u529F\u540E\uFF0C\u70B9\u51FB\u4E0B\u65B9\u6309\u94AE\uFF0CAI \u5C06\u81EA\u52A8\u6574\u7406\u5E76\u5199\u5165\u6F0F\u6D1E\u8FD0\u8425\u3002") }),
        /* @__PURE__ */ jsxs("div", { style: { padding: "8px 20px", color: C.textDim, fontSize: 12 }, "aria-live": "polite", children: [
          irMessage,
          irUrl && /* @__PURE__ */ jsx("a", { href: irUrl, style: { color: C.greenLight, marginLeft: 12 }, children: "\u6253\u5F00\u5E94\u6025\u4E8B\u4EF6 \u2192" })
        ] }),
        /* @__PURE__ */ jsxs("div", { style: reportActionsStyle, children: [
          /* @__PURE__ */ jsx("button", { type: "button", disabled: irBusy, onClick: () => void transferIncident(detail), style: { ...primaryButton, background: "#3f6749", color: "#fff" }, children: irBusy ? "\u6B63\u5728\u4E0B\u53D1\u2026" : "\u5E94\u6025\u54CD\u5E94" }),
          vulnImports[rowKey(detail)]?.status === "completed" ? /* @__PURE__ */ jsx("a", { href: vulnImports[rowKey(detail)]?.url, style: { ...primaryButton, textDecoration: "none" }, children: "\u67E5\u770B\u6F0F\u6D1E\u8BB0\u5F55 \u2192" }) : /* @__PURE__ */ jsx("button", { type: "button", disabled: vulnImports[rowKey(detail)]?.status === "pending", onClick: () => void transferVulnerability(detail), style: { ...primaryButton, background: "#43583a", color: "#fff", opacity: vulnImports[rowKey(detail)]?.status === "pending" ? 0.6 : 1 }, children: vulnImports[rowKey(detail)]?.status === "pending" ? "AI \u6B63\u5728\u5199\u5165\u2026" : "\u8F6C\u5165\u6F0F\u6D1E\u5E93" }),
          /* @__PURE__ */ jsxs("button", { disabled: detail.ai_status === "pending", title: detail.ai_status === "done" ? "\u91CD\u65B0\u6267\u884C\u56FA\u5B9A\u5DE5\u4F5C\u6D41\u5E76\u7528\u6700\u65B0\u7ED3\u679C\u66F4\u65B0\u5F53\u524D\u8BE6\u60C5" : detail.ai_status === "pending" ? "\u7814\u5224\u6B63\u5728\u6267\u884C" : "\u5F00\u59CBAI\u7814\u5224", onClick: () => detail.ai_status === "done" ? void launchJudgement(detail, true) : detail.ai_status !== "pending" ? void startJudge(detail) : void 0, style: { ...primaryButton, opacity: detail.ai_status === "pending" ? 0.58 : 1, cursor: detail.ai_status === "pending" ? "not-allowed" : "pointer" }, children: [
            /* @__PURE__ */ jsx(Icon, { name: detail.ai_status === "done" ? "spark" : "bot", size: 15 }),
            detail.ai_status === "done" ? "\u4E8C\u6B21\u7814\u5224" : detail.ai_status === "pending" ? "\u7814\u5224\u4E2D" : "AI\u7814\u5224"
          ] })
        ] })
      ] })
    ] }) }),
    detail && outputOpen && /* @__PURE__ */ jsx("div", { onClick: () => setOutputOpen(false), style: { ...modalMask, zIndex: 1100 }, children: /* @__PURE__ */ jsxs("div", { onClick: (e) => e.stopPropagation(), style: { ...modalCard, width: "min(920px, 96vw)" }, children: [
      /* @__PURE__ */ jsxs("div", { style: modalHead, children: [
        /* @__PURE__ */ jsx("strong", { children: "AI\u8F93\u51FA\u5168\u6587" }),
        /* @__PURE__ */ jsx("button", { onClick: () => setOutputOpen(false), style: closeStyle, children: "\xD7" })
      ] }),
      /* @__PURE__ */ jsx("pre", { style: { margin: 0, padding: 18, background: C.bg, color: C.textMid, whiteSpace: "pre-wrap", maxHeight: "68vh", overflow: "auto", fontSize: 12 }, children: detail.ai_raw_output || detail.ai_progress || "\u6682\u65E0AI\u8F93\u51FA" })
    ] }) })
  ] });
}
var topbarStyle = { minHeight: 80, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 18, padding: "18px 28px", background: C.panel, borderBottom: `1px solid ${C.border}`, position: "sticky", top: 0, zIndex: 10, flexWrap: "wrap" };
var brandStyle = { display: "flex", alignItems: "center", flexWrap: "wrap", gap: 14, minWidth: 0 };
var brandTitleStyle = { margin: "2px 0 0", color: C.text, fontSize: 24, lineHeight: 1.25, fontWeight: 700, letterSpacing: ".01em" };
var brandLogoStyle = { minWidth: 44, height: 52, display: "grid", placeItems: "center", borderRadius: 0, padding: 0, background: "transparent", border: 0, boxShadow: "none" };
var resetLogoButtonStyle = { position: "absolute", top: -7, right: -7, width: 18, height: 18, display: "grid", placeItems: "center", padding: 0, border: `1px solid ${C.border}`, borderRadius: "50%", background: C.panel, color: C.textDim, cursor: "pointer", fontSize: 14, lineHeight: 1 };
var chipStyle = { minHeight: 32, maxWidth: "100%", boxSizing: "border-box", padding: "6px 10px", borderRadius: 6, border: `1px solid ${C.border}`, background: C.panelSoft, display: "inline-flex", alignItems: "center", gap: 8, overflowWrap: "anywhere", color: C.textDim, fontSize: 12 };
var statusDotStyle = { width: 7, height: 7, borderRadius: "50%", flex: "0 0 auto" };
var panelStyle = { border: `1px solid ${C.border}`, borderRadius: 8, background: C.panel, boxShadow: C.shadow };
var syncFieldStyle = { minHeight: 58, border: `1px solid ${C.border}`, borderRadius: 5, background: C.panel, padding: "10px 12px", display: "flex", flexDirection: "column", justifyContent: "center", gap: 4, textAlign: "left" };
var syncLabelStyle = { display: "block", color: C.textDim, fontSize: 12, marginBottom: 4 };
var syncValueStyle = { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, color: C.text, fontSize: 15, fontWeight: 750, lineHeight: 1.1 };
var metricStyle = { minHeight: 126, padding: "18px 16px", boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "stretch", justifyContent: "space-between", gap: 12, borderRadius: 8, border: `1px solid ${C.border}`, background: C.panel, boxShadow: C.shadow, minWidth: 0 };
var labelStyle = { color: C.textDim, fontSize: 12 };
var metricValueStyle = { fontSize: 30, lineHeight: 1.15, fontWeight: 720, fontVariantNumeric: "tabular-nums", color: C.text, marginTop: 10, overflow: "hidden", textOverflow: "ellipsis" };
var sectionHeadStyle = { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 14, flexWrap: "wrap" };
var sectionTitleStyle = { margin: 0, color: C.text, fontSize: 16, lineHeight: 1.4, fontWeight: 700, letterSpacing: 0 };
var sectionDescStyle = { margin: "5px 0 0", color: C.textDim, fontSize: 12 };
var legendStyle = { display: "flex", alignItems: "center", gap: 8, color: C.textDim, fontSize: 12, flexWrap: "wrap" };
var legendDotStyle = { width: 10, height: 10, borderRadius: 999, flex: "0 0 auto" };
var thStyle = { height: 52, boxSizing: "border-box", padding: "12px 14px", background: C.panelHead, color: C.textMid, borderBottom: `1px solid ${C.border}`, fontSize: 12, fontWeight: 750, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", position: "sticky", top: 0, zIndex: 1 };
var tdStyle = { height: 93, boxSizing: "border-box", padding: "13px 14px", borderBottom: `1px solid ${C.border}`, color: C.textMid, fontSize: 12, verticalAlign: "middle", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" };
var typeBadgeStyle = { display: "inline-flex", alignItems: "center", justifyContent: "center", minWidth: 48, height: 24, padding: "0 8px", borderRadius: 4, fontSize: 12, fontWeight: 600, color: C.textMid, background: C.panelSoft };
var aiResultBadgeStyle = { display: "inline-flex", alignItems: "center", justifyContent: "center", minWidth: 62, height: 28, padding: "0 12px", boxSizing: "border-box", border: "none", borderRadius: 6, fontFamily: "inherit", fontSize: 12, fontWeight: 750, whiteSpace: "nowrap" };
var detailLinkStyle = { minHeight: 30, padding: "4px 8px", border: "none", borderRadius: 5, background: "transparent", color: C.blueLight, fontSize: 12, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap" };
var detailBlockStyle = { minWidth: 0, lineHeight: 1.65 };
var detailLabelStyle = { color: C.textDim, fontSize: 13, fontWeight: 800 };
var reportBodyStyle = { flex: "1 1 auto", overflow: "auto", padding: "0 30px 30px", background: C.panel, fontSize: 13, scrollbarGutter: "stable" };
var reportVerdictBarStyle = { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 28, margin: "0 -30px", padding: "20px 30px", background: C.panelSoft, borderBottom: `1px solid ${C.border}`, flexWrap: "wrap" };
var reportSectionStyle = { padding: "22px 0", borderBottom: `1px solid ${C.border}` };
var reportNumberStyle = { width: 26, height: 26, display: "grid", placeItems: "center", flex: "0 0 auto", borderRadius: 4, color: C.blueLight, background: C.blueDark, fontSize: 12, fontWeight: 800 };
var reportSectionTitleStyle = { margin: 0, color: C.text, fontSize: 16, lineHeight: 1.4, fontWeight: 700 };
var conclusionStyle = { padding: "14px 16px", color: C.textMid, background: C.panelSoft, borderLeft: `3px solid ${C.blue}`, fontSize: 13, lineHeight: 1.75, fontWeight: 560, whiteSpace: "pre-wrap", overflowWrap: "anywhere" };
var overviewTableStyle = { display: "grid", gridTemplateColumns: "minmax(120px, .22fr) minmax(0, 1fr)", borderTop: `1px solid ${C.border}`, borderLeft: `1px solid ${C.border}` };
var overviewLabelStyle = { padding: "11px 13px", color: C.textDim, background: C.panelSoft, borderRight: `1px solid ${C.border}`, borderBottom: `1px solid ${C.border}`, fontSize: 12, fontWeight: 750 };
var overviewValueStyle = { minWidth: 0, padding: "11px 14px", color: C.textMid, borderRight: `1px solid ${C.border}`, borderBottom: `1px solid ${C.border}`, fontSize: 13, lineHeight: 1.55, fontWeight: 600, overflowWrap: "anywhere" };
var inlineCodeStyle = { padding: "2px 6px", borderRadius: 3, color: C.textMid, background: C.panelSoft, border: `1px solid ${C.border}`, fontFamily: 'Consolas, "Cascadia Mono", monospace', fontSize: "1em", fontWeight: 750, overflowWrap: "anywhere" };
var outcomeTableStyle = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", borderTop: `1px solid ${C.border}`, borderLeft: `1px solid ${C.border}`, marginBottom: 18 };
var recommendationStyle = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 190px), 1fr))", alignItems: "start", gap: 12, padding: "16px 18px", color: C.textMid, background: C.panelSoft, border: `1px solid ${C.border}`, borderLeft: `3px solid ${C.textDim}`, fontSize: 13, lineHeight: 1.8, overflowWrap: "anywhere" };
var reportActionsStyle = { flex: "0 0 auto", display: "flex", justifyContent: "flex-end", gap: 8, flexWrap: "wrap", padding: "12px 20px", borderTop: `1px solid ${C.border}`, background: C.panel };
var trafficFieldLabelStyle = { display: "block", marginBottom: 3, color: C.textMuted, fontSize: 11, fontWeight: 700 };
var trafficIpStyle = { display: "block", fontFamily: 'Consolas, "Cascadia Mono", monospace', fontSize: 13, lineHeight: 1.35, fontWeight: 750, overflowWrap: "anywhere" };
var packetColumnStyle = { minWidth: 0, border: `1px solid ${C.border}`, borderRadius: 5, background: C.panelSoft, overflow: "hidden" };
var packetHeadStyle = { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 9, fontSize: 13 };
var packetStatusStyle = { padding: "3px 7px", borderRadius: 4, fontSize: 11, fontWeight: 750, whiteSpace: "nowrap" };
var packetLineStyle = { display: "block", padding: "8px 10px", color: C.textMid, background: C.bg, borderRadius: 3, fontFamily: 'Consolas, "Cascadia Mono", monospace', fontSize: 12, fontWeight: 650, whiteSpace: "pre-wrap", overflowWrap: "anywhere" };
var packetBodyStyle = { margin: 0, padding: 12, color: C.textMid, background: C.bg, borderTop: `1px solid ${C.border}`, fontFamily: 'Consolas, "Cascadia Mono", monospace', fontSize: 12, lineHeight: 1.6, whiteSpace: "pre-wrap", overflowWrap: "anywhere" };
var packetEmptyStyle = { minHeight: 52, padding: 10, color: C.orangeLight, background: C.orangeDark, borderRadius: 4, fontSize: 12, lineHeight: 1.55 };
var packetByteStyle = { marginTop: 8, color: C.textMuted, fontSize: 11 };
var evidenceListStyle = { display: "grid", gap: 9, marginTop: 11 };
var stepStyle = { display: "flex", gap: 10, alignItems: "flex-start", color: C.textMid, fontSize: 13, lineHeight: 1.65, fontWeight: 540, overflowWrap: "anywhere", wordBreak: "break-word" };
var checkStyle = { width: 20, height: 20, flex: "0 0 auto", borderRadius: 3, background: C.panelSoft, border: `1px solid ${C.border}`, color: C.textDim, display: "grid", placeItems: "center", marginTop: 1, fontSize: 11, fontWeight: 800 };
var paginationStyle = { display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 8, flexWrap: "nowrap", minWidth: "max-content", fontSize: 13 };
var pagerStyle = { width: 40, height: 40, display: "grid", placeItems: "center", background: C.panel, color: C.text, border: `1px solid ${C.borderLight}`, borderRadius: 5, padding: 0, cursor: "pointer", fontSize: 14 };
var jumpInputStyle = { width: 58, height: 40, boxSizing: "border-box", border: `1px solid ${C.borderLight}`, borderRadius: 5, background: C.panel, color: C.text, outline: "none", textAlign: "center", fontSize: 13 };
var calendarNavButtonStyle = { width: 32, height: 32, display: "grid", placeItems: "center", padding: 0, color: C.textMid, background: C.panelSoft, border: `1px solid ${C.border}`, borderRadius: 5, cursor: "pointer" };
var modalMask = { position: "fixed", inset: 0, background: C.overlay, display: "grid", placeItems: "center", zIndex: 1e3, padding: 18 };
var modalCard = { width: "min(760px, 96vw)", maxHeight: "86vh", overflow: "auto", background: C.panel, border: `1px solid ${C.borderLight}`, borderRadius: 8, boxShadow: C.shadow };
var modalHead = { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "15px 18px", borderBottom: `1px solid ${C.border}` };
var closeStyle = { width: 32, height: 32, display: "grid", placeItems: "center", flex: "0 0 auto", border: "none", borderRadius: 6, background: "transparent", color: C.textDim, cursor: "pointer", padding: 0 };
var primaryButton = { minHeight: 36, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 7, background: "var(--dt-control)", color: "var(--dt-control-text)", border: "1px solid transparent", borderRadius: 8, padding: "0 14px", cursor: "pointer", fontSize: 13, fontWeight: 650, boxShadow: "0 3px 10px rgba(16,20,24,.16), inset 0 1px 0 rgba(255,255,255,.12)" };
var secondaryButton = { minHeight: 36, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 7, background: C.panel, color: C.textMid, border: `1px solid ${C.borderLight}`, borderRadius: 8, padding: "0 13px", cursor: "pointer", fontSize: 13, fontWeight: 600, boxShadow: "0 1px 2px rgba(46,58,62,.04), inset 0 1px 0 rgba(255,255,255,.12)" };
function DetailMetric({ label, value, danger = false }) {
  return /* @__PURE__ */ jsxs("div", { style: { minWidth: 0 }, children: [
    /* @__PURE__ */ jsx("div", { style: { color: C.textMuted, fontSize: 12 }, children: label }),
    /* @__PURE__ */ jsx("div", { style: { marginTop: 6, color: danger ? C.redLight : C.text, fontSize: 16, lineHeight: 1.3, fontWeight: 800, overflowWrap: "anywhere" }, children: value })
  ] });
}
function ReviewReport({ row, compact }) {
  const [tab, setTab] = useState("overview");
  const scrollRef = useRef(null);
  const paths = trafficPathsFor(row);
  const decision = decisionLabel(row);
  const dangerous = ["\u5EFA\u8BAE\u5C01\u7981", "\u9694\u79BB\u5E76\u5C01\u7981", "\u51FA\u7AD9\u963B\u65AD\u57DF\u540D", "\u4EC5\u963B\u65AD\u57DF\u540D"].includes(decision);
  const isDone = row.ai_status === "done";
  return /* @__PURE__ */ jsxs("div", { style: { flex: "1 1 auto", minHeight: 0, display: "flex", flexDirection: "column", background: C.panel }, children: [
    /* @__PURE__ */ jsxs("div", { className: "dt-report-summary", children: [
      /* @__PURE__ */ jsxs("div", { style: { minWidth: 0 }, children: [
        /* @__PURE__ */ jsx("div", { style: { color: C.textDim, fontSize: 11, marginBottom: 7 }, children: "\u7814\u5224\u7ED3\u8BBA" }),
        /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", flexWrap: "wrap", gap: 12 }, children: [
          /* @__PURE__ */ jsx("strong", { style: { fontSize: 24, fontWeight: 720, lineHeight: 1.3 }, children: isDone ? row.ai_verdict || "\u5DF2\u5B8C\u6210" : row.ai_status === "pending" ? "\u6B63\u5728\u7814\u5224" : "\u7B49\u5F85\u7814\u5224" }),
          /* @__PURE__ */ jsx("span", { style: { padding: "4px 9px", borderRadius: 4, background: dangerous ? C.redDark : C.panelSoft, color: dangerous ? C.redLight : C.textMid, fontSize: 12, fontWeight: 600 }, children: decision === "-" ? "\u5C1A\u672A\u5F62\u6210\u5EFA\u8BAE" : decision })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "dt-report-metrics", children: [
        /* @__PURE__ */ jsx(DetailMetric, { label: "\u653B\u51FB\u7ED3\u679C", value: isDone ? row.ai_attack_outcome || "\u5C1D\u8BD5/\u672A\u77E5" : "--", danger: row.ai_attack_outcome === "\u6210\u529F" }),
        /* @__PURE__ */ jsx(DetailMetric, { label: "\u4E3B\u673A\u72B6\u6001", value: isDone ? row.ai_compromise_status || "\u65E0\u6CD5\u786E\u8BA4" : "--", danger: row.ai_compromise_status === "\u5DF2\u5931\u9677" }),
        /* @__PURE__ */ jsx(DetailMetric, { label: "\u98CE\u9669\u7B49\u7EA7", value: row.ai_severity || severityLabel(row.severity), danger: ["\u4E25\u91CD", "\u9AD8\u5371", "\u9AD8"].includes(row.ai_severity || row.severity || "") }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx(DetailMetric, { label: "\u7F6E\u4FE1\u5EA6", value: isDone && row.ai_confidence !== void 0 ? row.ai_confidence + "%" : "--" }),
          /* @__PURE__ */ jsx("div", { style: { height: 3, marginTop: 8, maxWidth: 90, background: C.border, borderRadius: 2 }, children: /* @__PURE__ */ jsx("span", { style: { display: "block", width: (isDone ? Math.max(0, Math.min(100, row.ai_confidence || 0)) : 0) + "%", height: "100%", background: C.green, borderRadius: 2 } }) })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsx("div", { role: "tablist", "aria-label": ui("\u7814\u5224\u8BE6\u60C5\u5206\u7C7B"), className: "dt-report-tabs", children: [["overview", "\u7814\u5224\u6982\u89C8"], ["evidence", "\u6D41\u91CF\u8BC1\u636E"], ["additional", "\u8865\u5145\u4FE1\u606F"]].map(([id, label]) => /* @__PURE__ */ jsx("button", { id: "review-tab-" + id, type: "button", role: "tab", "aria-selected": tab === id, "aria-controls": "review-panel-" + id, onClick: () => {
      setTab(id);
      scrollRef.current?.scrollTo(0, 0);
    }, style: { minHeight: 44, padding: "0 3px", marginRight: 24, background: "transparent", border: "none", borderBottom: "2px solid " + (tab === id ? C.text : "transparent"), color: tab === id ? C.text : C.textDim, cursor: "pointer", fontSize: 13, fontWeight: tab === id ? 700 : 500 }, children: label }, id)) }),
    /* @__PURE__ */ jsxs("div", { ref: scrollRef, role: "tabpanel", id: "review-panel-" + tab, "aria-labelledby": "review-tab-" + tab, tabIndex: 0, className: "dt-report-content", children: [
      tab === "overview" && /* @__PURE__ */ jsxs(Fragment2, { children: [
        /* @__PURE__ */ jsxs("div", { className: "dt-report-columns", children: [
          /* @__PURE__ */ jsxs("section", { style: { minWidth: 0 }, children: [
            /* @__PURE__ */ jsx("h2", { className: "dt-report-heading", children: ui("\u5206\u6790\u6458\u8981") }),
            /* @__PURE__ */ jsx("p", { style: { margin: "12px 0 0", fontSize: 14, color: C.textMid, lineHeight: 1.9, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }, children: row.ai_summary || row.ai_progress || row.ai_error || "\u5F53\u524D\u6682\u65E0\u7814\u5224\u7ED3\u8BBA\u3002" }),
            /* @__PURE__ */ jsx(EvidenceSection, { title: ui("\u6838\u5FC3\u7814\u5224\u4F9D\u636E"), items: row.ai_evidence, tone: "support" })
          ] }),
          /* @__PURE__ */ jsxs("section", { style: { minWidth: 0, paddingLeft: compact ? 0 : 24, borderLeft: compact ? "none" : "1px solid " + C.border }, children: [
            /* @__PURE__ */ jsx("h2", { className: "dt-report-heading", children: ui("\u5904\u7F6E\u5EFA\u8BAE") }),
            /* @__PURE__ */ jsx("p", { style: { margin: "12px 0 0", fontSize: 14, color: C.textMid, lineHeight: 1.9, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }, children: row.ai_recommended_action || "\u8BF7\u6839\u636E\u7814\u5224\u8BC1\u636E\u8FDB\u884C\u4EBA\u5DE5\u590D\u6838\u540E\u5904\u7F6E\u3002" }),
            /* @__PURE__ */ jsx(EvidenceSection, { title: ui("\u6838\u67E5\u4E0E\u5904\u7F6E\u6E05\u5355"), items: row.ai_human_checkpoints, tone: "check" })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("section", { className: "dt-report-section", children: [
          /* @__PURE__ */ jsx("h2", { className: "dt-report-heading", children: ui("\u544A\u8B66\u4FE1\u606F") }),
          /* @__PURE__ */ jsx(OverviewTable, { row, paths })
        ] }),
        /* @__PURE__ */ jsxs("section", { className: "dt-report-section", children: [
          /* @__PURE__ */ jsx("h2", { className: "dt-report-heading", children: ui("\u8BC1\u636E\u8BC4\u4F30") }),
          /* @__PURE__ */ jsxs("div", { className: "dt-report-columns", children: [
            /* @__PURE__ */ jsx(EvidenceSection, { title: ui("\u652F\u6301\u8BC1\u636E"), items: row.ai_supporting_evidence, tone: "support" }),
            /* @__PURE__ */ jsx(EvidenceSection, { title: ui("\u53CD\u8BC1\u4E0E\u7591\u70B9"), items: row.ai_contradicting_evidence, tone: "oppose" })
          ] })
        ] })
      ] }),
      tab === "evidence" && /* @__PURE__ */ jsxs(Fragment2, { children: [
        /* @__PURE__ */ jsx("div", { style: { display: "flex", gap: 8, flexWrap: "wrap", paddingBottom: 20 }, children: [["\u8BF7\u6C42\u62A5\u6587", (row.ai_http_evidence || []).some((item) => Boolean(item.request_line || item.request_body))], ["\u54CD\u5E94\u62A5\u6587", (row.ai_http_evidence || []).some((item) => Boolean(item.response_line || item.response_body))]].map(([label, available]) => /* @__PURE__ */ jsxs("span", { style: { display: "inline-flex", gap: 7, alignItems: "center", border: "1px solid " + C.border, borderRadius: 5, padding: "7px 10px", color: C.textMid, fontSize: 12 }, children: [
          /* @__PURE__ */ jsx("span", { style: { width: 5, height: 5, borderRadius: "50%", background: available ? C.green : C.orange } }),
          label,
          " \xB7 ",
          available ? "\u5DF2\u83B7\u53D6" : "\u672A\u83B7\u53D6"
        ] }, String(label))) }),
        /* @__PURE__ */ jsx(TrafficPaths, { paths, compact }),
        /* @__PURE__ */ jsx(HttpEvidencePanel, { items: row.ai_http_evidence })
      ] }),
      tab === "additional" && /* @__PURE__ */ jsxs(Fragment2, { children: [
        /* @__PURE__ */ jsxs("section", { children: [
          /* @__PURE__ */ jsx("h2", { className: "dt-report-heading", children: ui("\u6838\u9A8C\u8303\u56F4") }),
          /* @__PURE__ */ jsx(EvidenceSection, { title: ui("\u7F3A\u5931\u4FE1\u606F\u4E0E\u53D6\u8BC1\u9650\u5236"), items: row.ai_missing_information, tone: "missing" })
        ] }),
        /* @__PURE__ */ jsx("section", { className: "dt-report-section", children: /* @__PURE__ */ jsxs("div", { className: "dt-report-columns", children: [
          /* @__PURE__ */ jsx(EvidenceSection, { title: ui("\u53D7\u5F71\u54CD\u76EE\u6807"), items: row.ai_affected_targets, tone: "target" }),
          /* @__PURE__ */ jsx(EvidenceSection, { title: ui("\u5173\u952E IOC"), items: row.ai_key_iocs, tone: "ioc" })
        ] }) })
      ] })
    ] }, tab)
  ] });
}
function OverviewTable({ row, paths }) {
  const request = (row.ai_http_evidence || []).find((item) => item.request_line)?.request_line || "--";
  const targets = [...new Set(paths.map((path) => [path.destination_ip, path.destination_port].filter(Boolean).join(":")).filter(Boolean))];
  const groupedIps = row.grouped_ips || [];
  const groupedSourceText = groupedIps.length ? `${groupedIps.slice(0, 8).join("\u3001")}${groupedIps.length > 8 ? ` \u7B49 ${groupedIps.length} \u4E2A` : ""}` : row.ip || "--";
  const entries = [
    ["\u8BF7\u6C42", request],
    ["\u5A01\u80C1\u540D\u79F0", row.threat_name || "--"],
    ["\u653B\u51FB\u8005 IP / IOC", row.ioc || row.ip || "--"],
    ["\u5173\u8054\u6765\u6E90 IP", groupedSourceText],
    ["IP \u5F52\u5C5E\u5730", row.ai_source_location?.known ? `${row.ai_source_location.display || row.ai_source_location.country || "--"}\uFF08${row.ai_source_location.is_foreign ? "\u5883\u5916" : "\u5883\u5185"}${row.ai_source_location.source ? `\uFF0C${row.ai_source_location.source}` : ""}\uFF09` : "\u672A\u77E5"],
    ["\u76EE\u6807", targets.join("\u3001") || (row.grouped_targets || []).join("\u3001") || "--"],
    ["\u544A\u8B66\u7C7B\u578B", threatTypeLabel(row.threat_type)],
    ["\u6700\u8FD1\u53D1\u73B0\u65F6\u95F4", fmtTime(row.last_time || row.first_time)],
    ["\u5382\u5546\u8BBE\u5907", [deviceOf(row, reviewEnglish()).vendor, deviceOf(row, reviewEnglish()).name].join(" \xB7 ")],
    ["\u68C0\u51FA\u6B21\u6570", `${row.count || 0} \u6B21`],
    ["\u5904\u7F6E\u5BF9\u8C61", actionScopeLabel(row)]
  ];
  return /* @__PURE__ */ jsx("dl", { className: "dt-overview-fields", children: entries.map(([label, value]) => /* @__PURE__ */ jsxs("div", { style: { minWidth: 0, display: "grid", gridTemplateColumns: "98px minmax(0,1fr)", gap: 10, padding: "11px 0", borderBottom: "1px solid " + C.border }, children: [
    /* @__PURE__ */ jsx("dt", { style: { margin: 0, color: C.textDim, fontSize: 12 }, children: label }),
    /* @__PURE__ */ jsx("dd", { style: { margin: 0, color: C.textMid, fontSize: 13, lineHeight: 1.6, overflowWrap: "anywhere" }, children: label.includes("IP") || label === "\u8BF7\u6C42" || label === "\u76EE\u6807" ? /* @__PURE__ */ jsx("code", { style: { fontFamily: "Consolas, monospace", fontSize: 12 }, children: value }) : value })
  ] }, label)) });
}
function TrafficPaths({ paths, compact }) {
  const directionPalette = {
    "\u5916\u5230\u5185": { color: C.redLight, background: C.redDark },
    "\u5185\u5230\u5185": { color: C.textMid, background: C.panelSoft },
    "\u5185\u5230\u5916": { color: C.blueLight, background: C.blueDark },
    "\u5F85\u786E\u8BA4": { color: C.textDim, background: C.panelSoft }
  };
  return /* @__PURE__ */ jsxs("div", { style: detailBlockStyle, children: [
    /* @__PURE__ */ jsx("div", { style: { ...detailLabelStyle, color: C.textMid }, children: "\u5173\u952E\u6D41\u91CF\u8DEF\u5F84" }),
    /* @__PURE__ */ jsx("div", { style: { marginTop: 9 }, children: paths.map((path, index) => {
      const palette = directionPalette[path.direction] || directionPalette["\u5F85\u786E\u8BA4"];
      const transport = [path.protocol, path.destination_port ? `\u76EE\u7684\u7AEF\u53E3 ${path.destination_port}` : ""].filter(Boolean).join(" / ");
      return /* @__PURE__ */ jsxs("div", { style: { display: "grid", gridTemplateColumns: compact ? "minmax(0, 1fr) auto minmax(0, 1fr)" : "minmax(180px, 1fr) auto minmax(180px, 1fr) minmax(0, .8fr)", alignItems: "center", gap: compact ? 8 : 14, minHeight: 54, padding: "7px 2px", borderTop: index ? `1px solid ${C.border}` : "none" }, children: [
        /* @__PURE__ */ jsxs("div", { style: { minWidth: 0 }, children: [
          /* @__PURE__ */ jsx("span", { style: trafficFieldLabelStyle, children: "\u6E90 IP" }),
          /* @__PURE__ */ jsx("strong", { style: { ...trafficIpStyle, color: C.textMid }, children: path.source_ip })
        ] }),
        /* @__PURE__ */ jsx("span", { style: { minWidth: 64, padding: "5px 10px", borderRadius: 5, textAlign: "center", color: palette.color, background: palette.background, fontSize: 12, fontWeight: 800, whiteSpace: "nowrap" }, children: path.direction }),
        /* @__PURE__ */ jsxs("div", { style: { minWidth: 0 }, children: [
          /* @__PURE__ */ jsx("span", { style: trafficFieldLabelStyle, children: "\u76EE\u7684 IP" }),
          /* @__PURE__ */ jsx("strong", { style: { ...trafficIpStyle, color: path.destination_ip === "\u5F85\u786E\u8BA4" ? C.textDim : C.textMid }, children: path.destination_ip })
        ] }),
        /* @__PURE__ */ jsx("div", { style: { minWidth: 0, gridColumn: compact ? "1 / -1" : "auto", color: C.textDim, fontSize: 12, fontWeight: transport ? 650 : 500, overflowWrap: "anywhere" }, children: transport || "\u534F\u8BAE / \u7AEF\u53E3\u5F85\u786E\u8BA4" })
      ] }, `${path.source_ip}-${path.destination_ip}-${path.destination_port || ""}-${index}`);
    }) })
  ] });
}
function HttpEvidencePanel({ items }) {
  const values = Array.isArray(items) ? items : [];
  return /* @__PURE__ */ jsxs("div", { style: { ...detailBlockStyle, marginTop: 20 }, children: [
    /* @__PURE__ */ jsx("div", { style: { ...detailLabelStyle, color: C.textMid }, children: "HTTP \u8BF7\u6C42 / \u54CD\u5E94\u8BC1\u636E" }),
    values.length ? /* @__PURE__ */ jsx("div", { style: { display: "grid", gap: 14, marginTop: 10 }, children: values.map((item, index) => {
      const requestAvailable = Boolean(item.request_line || item.request_body);
      const responseAvailable = Boolean(item.response_line || item.response_body);
      const endpoint = [item.source_ip, item.destination_ip ? `-> ${item.destination_ip}${item.destination_port ? `:${item.destination_port}` : ""}` : ""].filter(Boolean).join(" ");
      return /* @__PURE__ */ jsxs("div", { style: { minWidth: 0, paddingTop: index ? 14 : 0, borderTop: index ? `1px solid ${C.border}` : "none" }, children: [
        /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap", color: C.textDim, fontSize: 12 }, children: [
          /* @__PURE__ */ jsxs("span", { children: [
            endpoint || "\u6D41\u91CF\u7AEF\u70B9\u5F85\u786E\u8BA4",
            item.flow_id ? ` \xB7 Flow ${item.flow_id}` : ""
          ] }),
          /* @__PURE__ */ jsx("span", { children: item.occurrences && item.occurrences > 1 ? `\u540C\u62A5\u6587\u547D\u4E2D ${item.occurrences} \u6761\u544A\u8B66` : "\u5355\u6761\u544A\u8B66" })
        ] }),
        /* @__PURE__ */ jsxs("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(340px, 100%), 1fr))", gap: 12, marginTop: 9 }, children: [
          /* @__PURE__ */ jsxs("div", { style: packetColumnStyle, children: [
            /* @__PURE__ */ jsxs("div", { style: { padding: 12 }, children: [
              /* @__PURE__ */ jsxs("div", { style: packetHeadStyle, children: [
                /* @__PURE__ */ jsx("strong", { style: { color: C.text }, children: "\u8BF7\u6C42\u5305" }),
                /* @__PURE__ */ jsx("span", { style: { ...packetStatusStyle, color: requestAvailable ? C.greenLight : C.orangeLight, background: requestAvailable ? C.greenDark : C.orangeDark }, children: item.request_status || "\u539F\u59CB\u544A\u8B66\u672A\u91C7\u96C6" })
              ] }),
              requestAvailable ? /* @__PURE__ */ jsx("code", { style: packetLineStyle, children: item.request_line || "\u8BF7\u6C42\u884C\u672A\u91C7\u96C6" }) : /* @__PURE__ */ jsx("div", { style: packetEmptyStyle, children: "\u8BBE\u5907\u539F\u59CB\u544A\u8B66\u4E2D\u6CA1\u6709\u8BF7\u6C42\u884C\u548C\u8BF7\u6C42\u4F53\u3002" }),
              /* @__PURE__ */ jsxs("div", { style: packetByteStyle, children: [
                "\u5BA2\u6237\u7AEF\u5230\u670D\u52A1\u7AEF ",
                item.bytes_to_server || 0,
                " bytes"
              ] })
            ] }),
            requestAvailable && /* @__PURE__ */ jsxs("details", { children: [
              /* @__PURE__ */ jsx("summary", { style: { padding: "10px 12px", color: C.blueLight, borderTop: `1px solid ${C.border}`, cursor: "pointer", fontSize: 12, fontWeight: 750 }, children: "\u5B8C\u6574\u8BF7\u6C42\u4F53" }),
              /* @__PURE__ */ jsx("pre", { style: packetBodyStyle, children: item.request_body || "\u8BF7\u6C42\u4F53\u4E3A\u7A7A" })
            ] })
          ] }),
          /* @__PURE__ */ jsx("div", { style: packetColumnStyle, children: /* @__PURE__ */ jsxs("div", { style: { padding: 12 }, children: [
            /* @__PURE__ */ jsxs("div", { style: packetHeadStyle, children: [
              /* @__PURE__ */ jsx("strong", { style: { color: C.text }, children: "\u54CD\u5E94\u5305" }),
              /* @__PURE__ */ jsx("span", { style: { ...packetStatusStyle, color: responseAvailable ? C.greenLight : C.orangeLight, background: responseAvailable ? C.greenDark : C.orangeDark }, children: item.response_status || "\u539F\u59CB\u544A\u8B66\u672A\u91C7\u96C6" })
            ] }),
            responseAvailable ? /* @__PURE__ */ jsxs(Fragment2, { children: [
              /* @__PURE__ */ jsx("code", { style: packetLineStyle, children: item.response_line || "\u54CD\u5E94\u884C\u672A\u91C7\u96C6" }),
              /* @__PURE__ */ jsx("pre", { style: { ...packetBodyStyle, marginTop: 8, border: "none", borderRadius: 4 }, children: item.response_body || "\u54CD\u5E94\u4F53\u4E3A\u7A7A" })
            ] }) : /* @__PURE__ */ jsx("div", { style: packetEmptyStyle, children: "\u8BBE\u5907\u539F\u59CB\u544A\u8B66\u7684\u54CD\u5E94\u884C\u548C\u54CD\u5E94\u4F53\u4E3A\u7A7A\uFF0C\u4E0D\u80FD\u636E\u6B64\u5224\u65AD\u653B\u51FB\u662F\u5426\u6210\u529F\u3002" }),
            /* @__PURE__ */ jsxs("div", { style: packetByteStyle, children: [
              "\u670D\u52A1\u7AEF\u5230\u5BA2\u6237\u7AEF ",
              item.bytes_to_client || 0,
              " bytes",
              !responseAvailable && item.bytes_to_client ? "\uFF0C\u4EC5\u6709\u6D41\u91CF\u8BA1\u6570\uFF0C\u65E0\u53EF\u89E3\u6790\u54CD\u5E94\u5185\u5BB9" : ""
            ] })
          ] }) })
        ] })
      ] }, `${item.flow_id || index}-${index}`);
    }) }) : /* @__PURE__ */ jsx("div", { style: { marginTop: 10, color: C.textMuted, fontSize: 13 }, children: "\u5F53\u524D\u7814\u5224\u7ED3\u679C\u6CA1\u6709\u53EF\u5C55\u793A\u7684 HTTP \u62A5\u6587\u8BC1\u636E\u3002" })
  ] });
}
function EvidenceSection({ title, items, tone }) {
  const palette = {
    support: { color: C.greenLight, background: C.greenDark },
    oppose: { color: C.redLight, background: C.redDark },
    missing: { color: C.orangeLight, background: C.orangeDark },
    check: { color: C.blueLight, background: C.blueDark },
    target: { color: C.cyanLight, background: C.cyanDark },
    ioc: { color: C.textMid, background: C.panelSoft }
  }[tone];
  const values = Array.isArray(items) ? items : [];
  return /* @__PURE__ */ jsxs("div", { style: { ...detailBlockStyle, minWidth: 0, marginTop: 16 }, children: [
    /* @__PURE__ */ jsx("div", { style: { ...detailLabelStyle, color: C.textMid, fontWeight: 650 }, children: title }),
    /* @__PURE__ */ jsx("div", { style: evidenceListStyle, children: values.length ? values.map((item, index) => /* @__PURE__ */ jsxs("div", { style: stepStyle, children: [
      /* @__PURE__ */ jsx("span", { style: { ...checkStyle, color: C.textMuted, background: C.panelSoft }, children: index + 1 }),
      /* @__PURE__ */ jsx("span", { style: { minWidth: 0 }, children: evidenceText(item) })
    ] }, index)) : /* @__PURE__ */ jsx("div", { style: { color: C.textMuted, fontSize: 13 }, children: "\u65E0" }) })
  ] });
}

// src/index.tsx
var index_default = Page;
export {
  index_default as default
};
