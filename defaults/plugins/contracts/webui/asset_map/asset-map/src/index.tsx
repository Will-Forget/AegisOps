import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLanguage } from '@aegisops/webui-contract-sdk';

type ProviderId = 'quake' | 'zoomeye' | 'fofa' | 'shodan' | 'hunter';
/* Engines are ordered by version: v1 → v2 → v3. */
const ENGINE_IDS: ProviderId[] = ['fofa', 'shodan', 'zoomeye', 'quake', 'hunter'];
const API_BASE = '/api/contracts/webui/pages/asset-map/api';
const LOCAL_ASSETS_API = '/api/scenes/vulnops/api/assets';

type IconName =
  | 'radar'
  | 'search'
  | 'rotate-cw'
  | 'rotate-ccw'
  | 'sliders-horizontal'
  | 'chart-column'
  | 'star'
  | 'bookmark'
  | 'columns-3'
  | 'download'
  | 'x'
  | 'chevron-left'
  | 'chevron-right'
  | 'chevron-down'
  | 'circle-alert'
  | 'info'
  | 'inbox'
  | 'package'
  | 'database'
  | 'copy'
  | 'external-link'
  | 'sparkles'
  | 'settings-2'
  | 'refresh-cw'
  | 'globe'
  | 'check'
  | 'layers'
  | 'server'
  | 'filter'
  | 'save'
  | 'ellipsis';

/* Lucide-style 24px line icons (ISC), inlined so the page bundle stays dependency-free. */
const ICON_PATHS: Record<IconName, string> = {
  "radar": "<path d=\"M19.07 4.93A10 10 0 0 0 6.99 3.34\"/><path d=\"M4 6h.01\"/><path d=\"M2.29 9.62A10 10 0 1 0 21.31 8.35\"/><path d=\"M16.24 7.76A6 6 0 1 0 8.23 16.67\"/><path d=\"M12 18h.01\"/><path d=\"M17.99 11.66A6 6 0 0 1 15.77 16.67\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/><path d=\"m13.41 10.59 5.66-5.66\"/>",
  "search": "<path d=\"m21 21-4.34-4.34\"/><circle cx=\"11\" cy=\"11\" r=\"8\"/>",
  "rotate-cw": "<path d=\"M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8\"/><path d=\"M21 3v5h-5\"/>",
  "rotate-ccw": "<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\"/><path d=\"M3 3v5h5\"/>",
  "sliders-horizontal": "<path d=\"M10 5H3\"/><path d=\"M12 19H3\"/><path d=\"M14 3v4\"/><path d=\"M16 17v4\"/><path d=\"M21 12h-9\"/><path d=\"M21 19h-5\"/><path d=\"M21 5h-7\"/><path d=\"M8 10v4\"/><path d=\"M8 12H3\"/>",
  "chart-column": "<path d=\"M3 3v16a2 2 0 0 0 2 2h16\"/><path d=\"M18 17V9\"/><path d=\"M13 17V5\"/><path d=\"M8 17v-3\"/>",
  "star": "<path d=\"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z\"/>",
  "bookmark": "<path d=\"m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z\"/>",
  "columns-3": "<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M9 3v18\"/><path d=\"M15 3v18\"/>",
  "download": "<path d=\"M12 15V3\"/><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"/><path d=\"m7 10 5 5 5-5\"/>",
  "x": "<path d=\"M18 6 6 18\"/><path d=\"m6 6 12 12\"/>",
  "chevron-left": "<path d=\"m15 18-6-6 6-6\"/>",
  "chevron-right": "<path d=\"m9 18 6-6-6-6\"/>",
  "chevron-down": "<path d=\"m6 9 6 6 6-6\"/>",
  "circle-alert": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><line x1=\"12\" x2=\"12\" y1=\"8\" y2=\"12\"/><line x1=\"12\" x2=\"12.01\" y1=\"16\" y2=\"16\"/>",
  "info": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 16v-4\"/><path d=\"M12 8h.01\"/>",
  "inbox": "<polyline points=\"22 12 16 12 14 15 10 15 8 12 2 12\"/><path d=\"M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z\"/>",
  "package": "<path d=\"M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z\"/><path d=\"M12 22V12\"/><polyline points=\"3.29 7 12 12 20.71 7\"/><path d=\"m7.5 4.27 9 5.15\"/>",
  "database": "<ellipse cx=\"12\" cy=\"5\" rx=\"9\" ry=\"3\"/><path d=\"M3 5V19A9 3 0 0 0 21 19V5\"/><path d=\"M3 12A9 3 0 0 0 21 12\"/>",
  "copy": "<rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\"/><path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\"/>",
  "external-link": "<path d=\"M15 3h6v6\"/><path d=\"M10 14 21 3\"/><path d=\"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6\"/>",
  "sparkles": "<path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z\"/><path d=\"M20 2v4\"/><path d=\"M22 4h-4\"/><circle cx=\"4\" cy=\"20\" r=\"2\"/>",
  "settings-2": "<path d=\"M14 17H5\"/><path d=\"M19 7h-9\"/><circle cx=\"17\" cy=\"17\" r=\"3\"/><circle cx=\"7\" cy=\"7\" r=\"3\"/>",
  "refresh-cw": "<path d=\"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8\"/><path d=\"M21 3v5h-5\"/><path d=\"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16\"/><path d=\"M8 16H3v5\"/>",
  "globe": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20\"/><path d=\"M2 12h20\"/>",
  "check": "<path d=\"M20 6 9 17l-5-5\"/>",
  "layers": "<path d=\"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z\"/><path d=\"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12\"/><path d=\"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17\"/>",
  "server": "<rect width=\"20\" height=\"8\" x=\"2\" y=\"2\" rx=\"2\" ry=\"2\"/><rect width=\"20\" height=\"8\" x=\"2\" y=\"14\" rx=\"2\" ry=\"2\"/><line x1=\"6\" x2=\"6.01\" y1=\"6\" y2=\"6\"/><line x1=\"6\" x2=\"6.01\" y1=\"18\" y2=\"18\"/>",
  "filter": "<path d=\"M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z\"/>",
  "save": "<path d=\"M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z\"/><path d=\"M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7\"/><path d=\"M7 3v4a1 1 0 0 0 1 1h7\"/>",
  "ellipsis": "<circle cx=\"12\" cy=\"12\" r=\"1\"/><circle cx=\"19\" cy=\"12\" r=\"1\"/><circle cx=\"5\" cy=\"12\" r=\"1\"/>"
};

// Presentation-only illustrations. Controls retain their original events and labels.
const marks: Partial<Record<IconName, React.ReactNode>> = {
  'settings-2': <><path d="M3 7h18M3 17h18" stroke="currentColor" strokeWidth="3" opacity=".5"/><circle cx="8" cy="7" r="4"/><circle cx="16" cy="17" r="4"/></>,
  'rotate-ccw': <><path d="M2 2v9h9L7 7a7 7 0 1 1-1.5 8H1.4A11 11 0 1 0 4 4Z"/><path d="M12 8v5l3 2" stroke="currentColor" strokeWidth="2.4" fill="none"/></>,
  x: <><circle cx="12" cy="12" r="11"/><path d="m7 10 5 5 5-5" stroke="white" strokeWidth="2.5" fill="none"/></>,
  'sliders-horizontal': <><path d="M1 3h22l-8 10H9Z"/><path d="M9 13h6v6l-6 3Z" opacity=".7"/></>,
  search: <><circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="3.6" fill="none"/><path d="m15 15 6 6" stroke="currentColor" strokeWidth="4"/><circle cx="10" cy="10" r="4" opacity=".22"/></>,
  sparkles:<><path d="m10 3 2.7 7L20 13l-7.3 2.8L10 23l-3-7-7-3 7-3Z"/><path d="m19 0 1.5 4L24 5l-3.5 1.5L19 10l-1.5-3.5L14 5l3.5-1Z" opacity=".7"/></>,
  star:<path d="m12 1 3.4 7 7.6 1-5.5 5.4L19 22l-7-3.6L5 22l1.5-7.6L1 9l7.6-1Z"/>,
  bookmark:<path d="M4 5q0-3 3-3h10q3 0 3 3v18l-8-5-8 5Z"/>,
  download:<><path d="M10 1h4v8h5l-7 7-7-7h5Z"/><path opacity=".72" d="M1 14h4v4h14v-4h4v5q0 3-3 3H4q-3 0-3-3Z"/></>,
  save:<><path d="M2 5q0-3 3-3h11l6 6v11q0 3-3 3H5q-3 0-3-3Z"/><path fill="white" d="M7 2h8v6H7Z" opacity=".9"/><circle cx="12" cy="15" r="4" fill="white"/><circle cx="12" cy="15" r="1.7"/></>,
};

function Icon({ name, size = 16, className }: { name: IconName; size?: number; className?: string }) {
  const artwork = marks[name];
  if (artwork && (name !== 'x' || className === 'am-fold')) {
    return <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} fill="currentColor" strokeLinecap="round" strokeLinejoin="round" className={`am-art am-i-${name} ${className || ''}`}>{artwork}</svg>;
  }
  return (
    <svg
      className={className ? `am-i-${name} ${className}` : `am-i-${name}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: ICON_PATHS[name] }}
    />
  );
}

/* Vendor marks fetched from each engine's public favicon, embedded as data URIs. */
const LOGOS: Record<ProviderId, string> = {
  "fofa": "data:image/png;base64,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",
  "zoomeye": "data:image/png;base64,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",
  "quake": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAYAAABXAvmHAAAGUUlEQVR42u2aX2hcVR7HP2cmE8cE1zO7jCYV4UZMxUHoKIqSxWZifFD3IQk12RfBCfRRSPLmRiEz0EbfTN4LSUDY3WRl0oe6K7ttJlTzotQbhBTM2t5QTKoRcsqadMikc3y4Mzbp3HvnzkyqFfY8DcO955zv73x/f873d+E3PsShzDI7GiegDXTAAC2LUyu0VgS0InifSV/KurcAzI4mCdCDFonbm/ZcSiGYR4sZ+k9lfx0AmbcNbgXGgAQao45lFehJGhon6EupXwbA3GgKxJA/a/9yQIRPqy/UZ/GKu7DQgcFaqOUNYO7dBOhMyeqJaBuJaBvHZCtGU4S4bP35UWt7C2tHYaoNzq6vkN28WguUNP3jqcMBMDuaRDAFMNzewdDjHRjNEd8Tq3yOydXPmFhdQuVzVexITBMMjfillHC3fGEBIBXrZiz2Us3sUPkcI+Y5ptcuVfOaSf/4034eDDpyviAWgHC9mwcIBxvofSRGIvoYi5tX/J5GCwPHJXMXP6n0YKDsn73gFGg53N5R9+b3j0S0jYXOkySibT7f0MN25KuGQnPvDIP+IC5b+fLlt+5a0BlZPsfE6pK/hxsKbfS9b1WmUCYlKRQyMhQOL3SeRDbeX9PmrO0tzBsbmDc2yN3aoyX8QNkzr7QcRYC/SKVFL7MXJ13x3abO7jAgh9urizYHYuDKeVIrFxypc+cYi3XzYOh+RpbPVQCAwexokoHxaXcfyKQkiCEZCjPU/seao82dm6do5ezmFcd3hts7mHr2BDIUruSpY95OvJdPlhy34mRuAHZv1vRe0njG1bmNpghPPBA10Rh2aHenUA9Qs/XrHXHZykLnSaztrZ/9wmiOkIi28c/rX8vXPp0BUXgTyJYDyKQke7uJRLStZuuXKOQ2ZMhfQDCaIyTv8L9XW44WayXRCwyWUyi/2wvQcyRWlxVV/qYHgHA9UxuvthwFtHSiUQAhjpWixb06+h95qlgX6biDD+hE6fj8hsr59ctlTutFoa7FM66UmXr2RMW1Y797yL6DCN0JTBwEoJFGs/R1zKbacAyVFZPbjnL9P71ygannTni+//zvH1XFpCYdKIThN+uaauPQ6WHe8DWnUby9Scc8UKeT1ef8/vKHRGuFRlauRr1maTx8oLXWXPsACOX3xhR/sBWjSR4qgN4jT/o6KISQCJRTFLKs7a2430ST6XiDmbVLqN1cWR6YX7/sssmYI007o20kjWcqrruVv2nnAYFVDkBgqXwurvI5X74Ql63E5Z8cirYrrgA+OPZazRUuwNf/+0HZfiCscgpplu0Is37PJrLFzas2b7VedvCBQBbgrIv1fOf7pohHHtiqa+5/f/eN/SPUmC0H0H8qC0LNf7tyT1pf5XP85/tvQGM5CcQNxRQ9b+2oZHbzCkZThMn/LqF2c8jGMD1HYr9qnTR77StVdOBJ9/uADsxAITmy/HFZtp1YXcJokkw997onEKM5gtEkHcsGL3pVGn+9tiyLl3uPK2X/qSwCy61UsHYUXYtnmLa8xalMxxsH5EajKUIq1l1zBLKvo1cBkXVTJm5f6gukS1Ki2xj84iPWdrYYi3W7htgvX34Llc+hdm/WFTpL8ktR/UlXllXmLpoMHE/YhZO3VQSQiD7mqcbVWyKkV87zt2tfgWCa/tOT/pS5hluDfiZPrVxg8POPqhNtq6SOXbYLRbCQxrc2+vdPFQMvCiDhpwz+5LtVXnm4vW5r3ymM9S19WDSO+Asn3vtXdeLu3MUsfz5uABXro+u5H5lZu0Q4GOKFPzx6KJvvWjxTjGRigv7T6erFXYBgaARE1rd8vnyOrsUztTY1HDaPSUMoTd0dmn+8M4XWSapUocdi3b6Tn7W9xfz6ZdIr50s+ZdLQ2AU5O/57CLv+emRFxbrqi0ooTO+RGMdkKzIUxmiW+66m11nbsUWsg7lHTNiWz0m7LyckiD6v3pnw38gmc/cafULZ/bHTE8y9m0AUpg6uJbIg0k5AqusT341Wq2CaYCFN3/tWsaEx5t0s11k0y2gswKy+U59JSVsMpqekKdW98RJVtR5CVDrlIogCZxkYn67vW4lMymAv31sUh+MVTsZEYFJgkVDjvGsXMpOS5HcNAtqgsE8HEgELXVAMjJuH/7HH/sVBsrd324oOi/5/7Bs/AUEnkQnT9CFgAAAAAElFTkSuQmCC",
  "shodan": "data:image/png;base64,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",
  "hunter": "data:image/png;base64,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"
};

type EngineMeta = {
  id: ProviderId;
  name: string;
  version: string;
  desc: string;
  color: string;
  color2: string;
  defaultBase: string;
  keyPlaceholder: string;
  placeholder: string;
  nlPlaceholder: string;
  queryHint: string;
  defaultFields: string;
  fieldPresets: [string, string][];
  fullOption?: { label: string; hint: string };
  selectOption?: { label: string; choices: [string, string][] };
  sizeHint: string;
};

const ENGINES: Record<ProviderId, EngineMeta> = {
  quake: {
    id: 'quake',
    name: '360 Quake',
    version: 'v3',
    desc: '360 网络空间测绘引擎',
    color: '#0fa9a0',
    color2: '#0891b2',
    defaultBase: 'https://quake.360.net/api/v3/search/quake_service',
    keyPlaceholder: '输入 Quake API Key',
    placeholder: '例如：service.name:"http" AND country_cn:"中国"',
    nlPlaceholder: '例如：找中国的 HTTP 服务，标题包含登录',
    queryHint: 'Quake 使用 Lucene/DSL 风格查询，常见形式是 field:"value"，逻辑运算符通常使用 AND、OR、NOT。',
    defaultFields:
      'ip,port,service.name,service.http.title,service.http.server,location.country_cn,location.province_cn,location.city_cn',
    fieldPresets: [
      ['最小字段', 'ip,port,service.name'],
      ['Web 常用', 'ip,port,hostname,service.name,service.http.title,service.http.server,location.country_cn,location.city_cn'],
      [
        '情报增强',
        'ip,port,hostname,transport,asn,org,service.name,service.http.title,service.http.server,location.country_cn,location.province_cn,location.city_cn',
      ],
    ],
    fullOption: { label: '最新数据', hint: '向 Quake 传 latest=true，优先查询最新数据，会消耗更多积分。' },
    sizeHint: 'Quake size 会消耗积分，建议按需控制每页条数。',
  },
  zoomeye: {
    id: 'zoomeye',
    name: 'ZoomEye',
    version: 'v2',
    desc: '知道创宇网络空间搜索引擎',
    color: '#7c5cff',
    color2: '#6366f1',
    defaultBase: 'https://api.zoomeye.ai/v2/search',
    keyPlaceholder: '输入 ZoomEye API Key',
    placeholder: '例如：app="Apache" && country="CN"',
    nlPlaceholder: '例如：找中国的 SSH 服务，排除蜜罐',
    queryHint: 'ZoomEye 支持 app、title、service、domain、ip、port、country 等语法，使用 AND / OR / NOT 组合。',
    defaultFields: 'ip,port,domain,hostname,title,service,app,country,city',
    fieldPresets: [
      ['最小字段', 'ip,port,domain,hostname'],
      ['Web 常用', 'ip,port,domain,hostname,title,service,app,country,city'],
      ['情报增强', 'ip,port,domain,hostname,title,service,app,country,city,org,isp,ssl'],
    ],
    sizeHint: 'ZoomEye pagesize 最高支持到 10000，实际额度以账号为准。',
  },
  fofa: {
    id: 'fofa',
    name: 'FOFA',
    version: 'v1',
    desc: '白帽汇网络空间资产搜索引擎',
    color: '#2563eb',
    color2: '#3b82f6',
    defaultBase: 'https://fofa.info/api/v1/search/all',
    keyPlaceholder: '输入 FOFA API Key',
    placeholder: '例如：app="Apache" && country="CN"',
    nlPlaceholder: '例如：找美国 Missouri 的 Apache 站点，标题包含 Home',
    queryHint: 'FOFA 使用 field="value" 精确匹配，支持 &&、||、! 和括号组合；字符串建议用双引号包裹。',
    defaultFields: 'host,ip,port,domain,title,protocol,country,city,server',
    fieldPresets: [
      ['最小字段', 'host,ip,port,domain'],
      ['Web 常用', 'host,title,ip,port,domain,protocol,server,country,city'],
      [
        '情报增强',
        'host,ip,port,domain,title,protocol,country,city,server,header,banner',
      ],
    ],
    fullOption: { label: '完整模式', hint: '向 FOFA 传 full=true，返回更完整/更实时的数据，可能消耗更多额度。' },
    sizeHint: 'FOFA 返回数量上限与账号权限相关，建议按需控制每页条数。',
  },
  shodan: {
    id: 'shodan',
    name: 'Shodan',
    version: 'v1',
    desc: '互联网设备与 Banner 搜索引擎',
    color: '#e0524a',
    color2: '#f97316',
    defaultBase: 'https://api.shodan.io',
    keyPlaceholder: '输入 Shodan API Key',
    placeholder: '例如：product:nginx country:CN',
    nlPlaceholder: '例如：找中国的 nginx 资产，端口 443',
    queryHint: 'Shodan 默认搜索 banner data；精确条件使用 filter:value，值含空格时用双引号，多个过滤器并列表示收窄结果。',
    defaultFields: 'ip_str,port,hostnames,domains,org,isp,location.country_name,location.city,product,transport',
    fieldPresets: [
      ['最小字段', 'ip_str,port,hostnames,domains'],
      ['Web 常用', 'ip_str,port,hostnames,domains,product,org,location.country_name,location.city'],
      [
        '情报增强',
        'ip_str,port,hostnames,domains,org,isp,asn,location.country_name,location.city,product,transport,ssl.cert.subject.cn',
      ],
    ],
    sizeHint: 'Shodan 官方每页 100 条，由引擎合并翻页，单次最多 1000 条。',
  },
  hunter: {
    id: 'hunter',
    name: '鹰图 Hunter',
    version: 'v3',
    desc: '奇安信鹰图网络空间测绘平台',
    color: '#e8930c',
    color2: '#f59e0b',
    defaultBase: 'https://hunter.qianxin.com/openApi/search',
    keyPlaceholder: '输入 Hunter API Key',
    placeholder: '例如：web.title="登录" && ip="1.1.1.1"',
    nlPlaceholder: '例如：找中国的 OA 登录页面，使用 nginx',
    queryHint: 'Hunter 查询语法（HQL）支持 ip="1.1.1.1"、web.title="后台"、port="443"、country="CN" 等字段，逻辑运算符为 &&、||、!。',
    defaultFields: 'ip,port,url,domain,web_title,protocol,status_code,country,province,city,isp,as_org,os',
    fieldPresets: [
      ['最小字段', 'ip,port,url,domain'],
      ['Web 常用', 'ip,port,url,domain,web_title,protocol,status_code,country,province,city,isp,as_org'],
      [
        '情报增强',
        'ip,port,url,domain,web_title,protocol,status_code,country,province,city,isp,as_org,os',
      ],
    ],
    selectOption: {
      label: '资产类型',
      choices: [
        ['3', '全部资产'],
        ['1', 'Web 资产'],
        ['2', '非 Web 资产'],
      ],
    },
    sizeHint: 'Hunter 每页最多 100 条；单次查询时间范围为最近 29 天，超出近 30 天会消耗积分。',
  },
};

/* Default accent: light lime/sage green matching the AegisOps console theme. */
const THEME_ACCENT = {
  color: '#4f7d2f',
  color2: '#6b9a3f',
  fill: '#d5e8a8',
  fill2: '#c0d98f',
  ink: '#243318',
};
const ENGINE_INK: Record<ProviderId, string> = {
  quake: '#032b28',
  zoomeye: '#ffffff',
  fofa: '#ffffff',
  shodan: '#ffffff',
  hunter: '#2b1902',
};

type MappedAsset = {
  key: string;
  provider: ProviderId;
  uid: string;
  host: string;
  port: string;
  address: string;
  url: string;
  title: string;
  domain: string;
  service: string;
  products: string[];
  country: string;
  province: string;
  city: string;
  org: string;
  status: number;
  sources: ProviderId[];
};

type EngineOutcome = {
  provider: ProviderId;
  total: number;
  count: number;
  assets: MappedAsset[];
  error?: string;
  warning?: string;
};

type SearchResult = {
  query: string;
  providers: ProviderId[];
  size: number;
  page: number;
  scope: 'all' | 'cn';
  dedupe: boolean;
  at: number;
  cached: boolean;
  outcomes: Partial<Record<ProviderId, EngineOutcome>>;
  assets: MappedAsset[];
  totalHits: number;
};

type CacheEntry = {
  at: number;
  query: string;
  providers: ProviderId[];
  size: number;
  page: number;
  scope: 'all' | 'cn';
  dedupe: boolean;
  outcomes: Partial<Record<ProviderId, EngineOutcome>>;
  assets: MappedAsset[];
  totalHits: number;
};

type EngineOpts = { fields: string; full: boolean; extra: string };
type ProviderInfo = { configured: boolean; base_url: string };

const CACHE_KEY = 'asset-map.engine-cache.v1';
const OPTS_KEY = 'asset-map.engine-opts.v1';
const ENABLED_KEY = 'asset-map.engine-enabled.v1';
const FAV_KEY = 'asset-map.favorites.v1';

const readStore = <T,>(key: string, fallback: T): T => {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};
const writeStore = (key: string, value: unknown) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage may be full or disabled; the page still works without persistence */
  }
};

const textOf = (value: unknown): string => {
  if (value === null || value === undefined) return '';
  if (Array.isArray(value)) return value.map(textOf).filter(Boolean).join(', ');
  if (typeof value === 'object') return '';
  return String(value).trim();
};

const listOf = (value: unknown): string[] => {
  if (Array.isArray(value)) return value.flatMap((item) => listOf(item));
  const text = textOf(value);
  if (!text) return [];
  return text
    .split(/[,;|]/)
    .map((item) => item.trim())
    .filter(Boolean);
};

const isIpv4 = (value: string) => /^\d{1,3}(\.\d{1,3}){3}$/.test(value);

function normalizeAsset(provider: ProviderId, row: Record<string, unknown>, index: number): MappedAsset | null {
  const pick = (...keys: string[]): unknown => {
    for (const key of keys) {
      const value = row[key];
      if (value !== undefined && value !== null && !(typeof value === 'string' && !value.trim())) return value;
    }
    return undefined;
  };
  const pickText = (...keys: string[]) => textOf(pick(...keys));

  let port = pickText('port');
  let host = pickText('ip', 'ip_str', 'host');
  let explicitUrl = pickText('url');
  if (explicitUrl && !/^https?:\/\//i.test(explicitUrl)) explicitUrl = '';
  if (/^https?:\/\//i.test(host)) {
    explicitUrl = host;
    try {
      const parsed = new URL(host);
      host = parsed.hostname;
      if (!port && parsed.port) port = parsed.port;
    } catch {
      /* keep the raw host when the URL is malformed */
    }
  }

  const hostnames = listOf(pick('hostnames', 'hostname'));
  const domains = listOf(pick('domains', 'domain'));
  let domain = pickText('domain').split(',')[0].trim() || domains[0] || hostnames[0] || '';
  if (!host) host = domain || hostnames[0] || '';
  if (host && !domain && !isIpv4(host) && host.includes('.')) domain = host;
  if (!host && !domain) return null;

  const address = port ? `${host}:${port}` : host;
  const scheme = port === '443' || /:443$/.test(address) ? 'https' : 'http';
  const url = explicitUrl || `${scheme}://${address}`;
  const title = pickText('title', 'web_title', 'service.http.title', 'http.title');

  let service = pickText('service.name', 'service', 'protocol');
  if (!service) {
    const transport = pickText('transport');
    if (transport && !/^(tcp|udp)$/i.test(transport)) service = transport;
  }

  const products: string[] = [];
  const pushProducts = (value: unknown) => {
    for (const item of listOf(value)) {
      const clean = item.slice(0, 64);
      if (clean && !products.includes(clean)) products.push(clean);
    }
  };
  pushProducts(pick('app', 'product', 'server', 'service.http.server', 'component'));

  const country = pickText('country', 'location.country_cn', 'location.country_name', 'country_name');
  const province = pickText('province', 'location.province_cn', 'province_name');
  const city = pickText('city', 'location.city_cn', 'location.city', 'location.city_name');
  const org = pickText('org', 'isp', 'company', 'as_org', 'as_organization', 'organization');

  let status = 0;
  const statusRaw = pickText('status_code', 'http.status', 'service.http.status_code', 'http_status');
  if (/^\d{3}$/.test(statusRaw)) status = Number(statusRaw);
  if (!status) {
    const header = pickText('header', 'banner', 'service.http.response.header', 'http.banner');
    const match = header.match(/HTTP\/[\d.]+\s+(\d{3})/i);
    if (match) status = Number(match[1]);
  }

  const uid = `${host.toLowerCase()}:${port || '0'}`;
  return {
    key: `${provider}|${uid}|${index}`,
    provider,
    uid,
    host,
    port,
    address,
    url,
    title,
    domain,
    service,
    products: products.slice(0, 6),
    country,
    province,
    city,
    org,
    status,
    sources: [provider],
  };
}

function mergeAssets(
  outcomes: Partial<Record<ProviderId, EngineOutcome>>,
  order: ProviderId[],
  dedupe: boolean,
): MappedAsset[] {
  const lists = order.map((id) => outcomes[id]?.assets ?? []);
  const merged: MappedAsset[] = [];
  const seen = new Map<string, MappedAsset>();
  let cursor = 0;
  let added = true;
  while (added) {
    added = false;
    for (const list of lists) {
      const item = list[cursor];
      if (!item) continue;
      added = true;
      if (!dedupe) {
        merged.push({ ...item });
        continue;
      }
      const hit = seen.get(item.uid);
      if (!hit) {
        const copy: MappedAsset = { ...item, sources: [item.provider], products: [...item.products] };
        seen.set(item.uid, copy);
        merged.push(copy);
        continue;
      }
      if (!hit.sources.includes(item.provider)) hit.sources.push(item.provider);
      if (!hit.title && item.title) hit.title = item.title;
      if (!hit.domain && item.domain) hit.domain = item.domain;
      if (!hit.service && item.service) hit.service = item.service;
      if (!hit.country && item.country) hit.country = item.country;
      if (!hit.province && item.province) hit.province = item.province;
      if (!hit.city && item.city) hit.city = item.city;
      if (!hit.org && item.org) hit.org = item.org;
      if (!hit.status && item.status) hit.status = item.status;
      for (const product of item.products) {
        if (!hit.products.includes(product)) hit.products.push(product);
      }
    }
    cursor += 1;
  }
  return merged;
}

const geoLine = (a: MappedAsset) =>
  [a.country, a.province, a.city].filter((value, index, arr) => value && arr.indexOf(value) === index).join(' · ');

const stampNow = () => new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14);

const csvCell = (value: unknown) => {
  const text = String(value ?? '');
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

const saveFile = (filename: string, mime: string, text: string) => {
  const blob = new Blob([text], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
};

const styles = `
.am{--panel:rgb(var(--ui-surface,255 255 255));--canvas:rgb(var(--ui-canvas,246 248 247));--line:rgb(var(--ui-border,226 230 228));--ink:rgb(var(--ui-text,16 20 24));--secondary:rgb(var(--ui-secondary,89 99 104));--muted:rgb(var(--ui-muted,126 136 140));--hover:rgb(var(--ui-hover,235 239 237));--soft:rgb(var(--ui-selected,232 241 221));--brand:#4f7d2f;--brand2:#6b9a3f;--brand-fill:#d5e8a8;--brand-fill2:#c0d98f;--brand-ink:#243318;height:100%;overflow:auto;padding:clamp(14px,2vw,26px) clamp(14px,2.2vw,32px) 46px;background:radial-gradient(1100px 360px at 92% -140px,color-mix(in srgb,var(--brand-fill) 42%,transparent),transparent 68%),radial-gradient(900px 340px at -8% 108%,color-mix(in srgb,var(--brand-fill2) 30%,transparent),transparent 70%),linear-gradient(180deg,color-mix(in srgb,var(--brand-fill) 24%,var(--canvas)),var(--canvas) 46%);color:var(--ink);font-size:14px;line-height:1.5;font-variant-numeric:tabular-nums;-webkit-font-smoothing:antialiased}
.am *{box-sizing:border-box}
.am button{font:inherit;cursor:pointer}
.am svg{flex:none}
.am button:focus-visible,.am a:focus-visible{outline:2px solid var(--brand);outline-offset:2px}
.am-head{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;margin-bottom:14px}
.am-brand{display:flex;align-items:center;gap:12px;min-width:0}
.am-logo{display:grid;place-items:center;flex:none;width:46px;height:46px;border-radius:14px;background:linear-gradient(150deg,#26332b,#171f1a);color:#a3e635;box-shadow:0 8px 18px -8px rgb(20 34 26/.55),inset 0 1px 0 rgb(255 255 255/.14)}
.am-logo svg{width:26px;height:26px}
.am-eyebrow{display:block;color:var(--muted);font-size:10px;font-weight:700;letter-spacing:.16em;line-height:1.4}
.am-title{margin:2px 0 0;color:var(--ink);font-size:24px;font-weight:700;letter-spacing:.01em;line-height:1.25}
.am-head-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.am-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:36px;padding:0 14px;border:1px solid var(--line);border-radius:9px;background:var(--panel);color:var(--ink);font-size:13px;font-weight:600;white-space:nowrap;transition:background .16s,border-color .16s,color .16s,box-shadow .16s}
.am-btn:hover:not(:disabled){background:var(--hover);border-color:color-mix(in srgb,var(--brand) 34%,var(--line))}
.am-btn:disabled{opacity:.48;cursor:not-allowed}
.am-btn svg{width:15px;height:15px}
.am-btn-sm{height:30px;padding:0 10px;border-radius:8px;font-size:12px}
.am-btn-sm svg{width:13px;height:13px}
.am-btn-primary{background:linear-gradient(135deg,var(--brand-fill,var(--brand)),var(--brand-fill2,var(--brand2)));border-color:color-mix(in srgb,var(--brand) 26%,transparent);color:var(--brand-ink,#fff);box-shadow:0 10px 20px -14px color-mix(in srgb,var(--brand) 62%,transparent)}
.am-btn-primary:hover:not(:disabled){background:linear-gradient(135deg,color-mix(in srgb,var(--brand-fill,var(--brand)) 90%,#000),color-mix(in srgb,var(--brand-fill2,var(--brand2)) 90%,#000));border-color:color-mix(in srgb,var(--brand) 34%,transparent)}
.am-btn[aria-pressed=true],.am-btn[aria-expanded=true]:not(.am-btn-primary){background:color-mix(in srgb,var(--brand) 12%,var(--panel));border-color:color-mix(in srgb,var(--brand) 38%,var(--line));color:color-mix(in srgb,var(--brand) 82%,var(--ink))}
.am-linkbtn{display:inline-flex;align-items:center;gap:4px;padding:0;border:0;background:transparent;color:color-mix(in srgb,var(--brand) 84%,var(--ink));font-size:12px;font-weight:600}
.am-linkbtn:hover{text-decoration:underline;text-underline-offset:3px}
.am-linkbtn svg{width:13px;height:13px}
@keyframes am-spin{to{transform:rotate(360deg)}}
.am-spinning .am-i-rotate-cw,.am-spinning svg{animation:am-spin .9s linear infinite}
@keyframes am-pulse{50%{opacity:.45}}
.am-panel{border:1px solid var(--line);border-radius:14px;background:var(--panel);box-shadow:0 14px 34px -30px rgb(var(--ui-text,16 20 24)/.55)}
.am-enginecfg{margin-bottom:14px;padding:14px 16px 16px;background:linear-gradient(158deg,color-mix(in srgb,var(--brand-fill,var(--brand)) 20%,var(--panel)),var(--panel) 44%)}
.am-cfghead{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:12px}
.am-cfgtitle{display:flex;align-items:center;gap:8px;color:var(--ink);font-size:14px;font-weight:650}
.am-cfgtitle svg{color:var(--brand)}
.am-cfghint{margin:3px 0 0;color:var(--muted);font-size:12px;line-height:1.6}
.am-cfg-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,306px),1fr));grid-auto-rows:1fr;align-items:stretch;gap:12px}
.am-ecard{--eng:#6d5efc;min-width:0;padding:13px 14px 14px;border:1px solid color-mix(in srgb,var(--line) 78%,transparent);border-radius:12px;background:linear-gradient(135deg,color-mix(in srgb,var(--eng) 8%,transparent),transparent 52%),color-mix(in srgb,var(--panel) 92%,transparent);box-shadow:inset 3px 0 0 color-mix(in srgb,var(--eng) 78%,transparent)}
.am-ecard-head{display:flex;align-items:center;gap:10px;margin-bottom:12px}
.am-ecard-logo{display:grid;place-items:center;flex:none;width:36px;height:36px;border:1px solid color-mix(in srgb,var(--eng) 26%,transparent);border-radius:10px;background:color-mix(in srgb,var(--eng) 12%,var(--panel));padding:6px}
.am-ecard-logo img{display:block;width:24px;height:24px;object-fit:contain}
.am-ecard-name{display:flex;align-items:center;gap:6px;color:var(--ink);font-size:14px;font-weight:650;line-height:1.3}
.am-ecard-ver{padding:1px 6px;border-radius:5px;background:color-mix(in srgb,var(--eng) 14%,transparent);color:color-mix(in srgb,var(--eng) 82%,var(--ink));font-size:10px;font-weight:700;letter-spacing:.02em}
.am-ecard-sub{display:block;margin-top:2px;color:var(--muted);font-size:11px;line-height:1.45}
.am-status{display:inline-flex;align-items:center;gap:5px;margin-left:auto;flex:none;padding:3px 9px;border-radius:999px;font-size:11px;font-weight:600;white-space:nowrap}
.am-status:before{content:'';width:6px;height:6px;border-radius:50%;background:currentColor}
.am-status[data-on=true]{background:color-mix(in srgb,#1fa77f 13%,transparent);color:#12805f}
.am-status[data-on=false]{background:color-mix(in srgb,#d97706 14%,transparent);color:#b45309}
.dark .am-status[data-on=true]{color:#4fd1a5}
.dark .am-status[data-on=false]{color:#f0b35e}
.am-ecard-fields{display:grid;grid-template-columns:1fr 1.25fr;gap:10px}
.am-field{display:flex;flex-direction:column;min-width:0}
.am-label{display:block;margin:0 0 6px;color:var(--secondary);font-size:11px;font-weight:600;line-height:1.4}
.am-input,.am-select{width:100%;height:36px;padding:0 10px;border:1px solid var(--line);border-radius:8px;background:var(--panel);color:var(--ink);font:inherit;font-size:12.5px;transition:border-color .16s,box-shadow .16s}
.am-select{padding-right:28px}
.am-select option{background:var(--panel);color:var(--ink)}
.am-input::placeholder{color:var(--muted)}
.am-input:hover,.am-select:hover{border-color:color-mix(in srgb,var(--brand) 30%,var(--line))}
.am-input:focus,.am-select:focus{outline:none;border-color:var(--brand);box-shadow:0 0 0 3px color-mix(in srgb,var(--brand) 15%,transparent)}
.am-ecard-opt{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:10px}
.am-toggle{display:inline-flex;align-items:center;gap:8px;height:32px;padding:0 10px;border:1px solid var(--line);border-radius:8px;background:var(--panel);color:var(--secondary);font-size:12px;font-weight:550;white-space:nowrap}
.am-toggle:hover{border-color:color-mix(in srgb,var(--eng,var(--brand)) 32%,var(--line))}
.am-toggle i{position:relative;flex:none;width:30px;height:17px;border-radius:999px;background:color-mix(in srgb,var(--muted) 40%,var(--panel));transition:background .18s}
.am-toggle i:after{content:'';position:absolute;top:2px;left:2px;width:13px;height:13px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgb(0 0 0/.25);transition:transform .18s}
.am-toggle[aria-checked=true]{color:var(--ink);border-color:color-mix(in srgb,var(--eng,var(--brand)) 40%,var(--line))}
.am-toggle[aria-checked=true] i{background:var(--eng,var(--brand))}
.am-toggle[aria-checked=true] i:after{transform:translateX(13px)}
.am-toggle-hint{flex:1 1 180px;min-width:0;color:var(--muted);font-size:11px;line-height:1.5}
.am-ecard .am-chips{margin-top:8px}
.am-chips{display:flex;flex-wrap:wrap;align-items:center;gap:6px}
.am-chip{display:inline-flex;align-items:center;gap:5px;height:25px;padding:0 9px;border:1px solid var(--line);border-radius:999px;background:var(--panel);color:var(--secondary);font-size:11.5px;font-weight:500;white-space:nowrap;transition:background .16s,border-color .16s,color .16s}
.am-chip:hover{border-color:color-mix(in srgb,var(--brand) 38%,var(--line));color:var(--ink)}
.am-chip[aria-pressed=true]{background:color-mix(in srgb,var(--brand) 12%,var(--panel));border-color:color-mix(in srgb,var(--brand) 36%,var(--line));color:color-mix(in srgb,var(--brand) 82%,var(--ink));font-weight:600}
.am-ecard-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:12px}
.am-ecard-hint{flex:1 1 180px;min-width:0;color:var(--muted);font-size:11px;line-height:1.55}
.am-btn-brand{border-color:color-mix(in srgb,var(--brand) 42%,var(--line));background:color-mix(in srgb,var(--brand) 10%,var(--panel));color:color-mix(in srgb,var(--brand) 84%,var(--ink))}
.am-btn-brand:hover:not(:disabled){background:color-mix(in srgb,var(--brand) 18%,var(--panel));border-color:color-mix(in srgb,var(--brand) 55%,var(--line))}
.am-ecard-err{flex:1 1 100%;margin:2px 0 0;color:#c2410c;font-size:11.5px;line-height:1.5}
.am-workspace{padding:14px 16px 14px;background:linear-gradient(158deg,color-mix(in srgb,var(--brand-fill,var(--brand)) 24%,var(--panel)),var(--panel) 44%)}
.am-engbar{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.am-engchips{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
.am-eng{--eng:#6d5efc;display:inline-flex;align-items:center;gap:7px;height:38px;padding:0 12px;border:1px solid var(--line);border-radius:10px;background:var(--panel);color:var(--secondary);font-size:13px;font-weight:600;white-space:nowrap;transition:background .16s,border-color .16s,color .16s,box-shadow .16s}
.am-eng img{display:block;width:18px;height:18px;border-radius:5px;object-fit:contain;opacity:.9}
.am-eng:hover{border-color:color-mix(in srgb,var(--eng) 45%,var(--line))}
.am-eng[aria-pressed=true]{border-color:color-mix(in srgb,var(--eng) 55%,var(--line));background:color-mix(in srgb,var(--eng) 12%,var(--panel));color:color-mix(in srgb,var(--eng) 80%,var(--ink));box-shadow:0 8px 18px -14px color-mix(in srgb,var(--eng) 80%,transparent)}
.am-eng[aria-pressed=true] img{opacity:1}
.am-eng-ver{padding:1px 5px;border-radius:5px;background:color-mix(in srgb,currentColor 11%,transparent);font-size:10px;font-weight:700;letter-spacing:.02em}
.am-eng-state,.am-eng-warn{padding:1px 6px;border-radius:999px;font-size:10.5px;font-weight:600;white-space:nowrap}
.am-eng-state{margin-left:2px;background:color-mix(in srgb,var(--muted) 14%,transparent);color:var(--muted)}
.am-eng-warn{margin-left:2px;background:color-mix(in srgb,#d97706 14%,transparent);color:#b45309}
.dark .am-eng-warn{color:#f0b35e}
.am-ws-opts{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.am-mini-field{display:inline-flex;align-items:center;gap:7px;color:var(--secondary);font-size:12px;white-space:nowrap}
.am-mini-field select{width:auto;height:34px;min-width:84px}
.am-querybar{display:flex;align-items:stretch;gap:8px;margin-top:12px;flex-wrap:wrap}
.am-qwrap{position:relative;flex:1 1 320px;min-width:0}
.am-qicon{position:absolute;top:50%;left:13px;color:var(--muted);transform:translateY(-50%);pointer-events:none}
.am-qinput{width:100%;height:46px;padding:0 12px 0 38px;border:1px solid var(--line);border-radius:11px;background:var(--panel);color:var(--ink);font:inherit;font-size:14px;transition:border-color .16s,box-shadow .16s}
.am-qinput::placeholder{color:var(--muted)}
.am-qinput:focus{outline:none;border-color:color-mix(in srgb,var(--brand) 60%,var(--line));box-shadow:0 0 0 3px color-mix(in srgb,var(--brand) 14%,transparent)}
.am-querybar .am-btn{height:46px;padding-inline:16px;border-radius:11px;flex:none}
.am-count-badge{display:inline-flex;align-items:center;justify-content:center;min-width:18px;height:18px;padding:0 5px;border-radius:999px;background:var(--brand-fill,var(--brand));color:var(--brand-ink,#fff);font-size:10.5px;font-weight:700}
.am-adv{margin-top:10px;padding:12px 14px;border:1px solid color-mix(in srgb,var(--line) 80%,transparent);border-radius:11px;background:color-mix(in srgb,var(--canvas) 70%,var(--panel))}
.am-adv-grid{display:grid;grid-template-columns:160px minmax(240px,1fr);gap:12px;align-items:start}
.am-adv .am-input{height:34px}
.am-adv .am-toggle{height:34px;width:100%}
.am-adv-hint{margin:6px 0 0;color:var(--muted);font-size:11.5px;line-height:1.55}
.am-adv-row{display:flex;align-items:stretch;gap:8px}
.am-adv-row .am-input{flex:1 1 auto;min-width:0}
.am-adv-row .am-btn{flex:none;height:34px;padding-inline:12px}
.am-parse-note{margin:6px 0 0;color:var(--secondary);font-size:11.5px;line-height:1.55}
.am-parse-note[data-tone=error]{color:#b45309}
.am-ai{margin-top:10px;padding:11px 12px 12px;border:1px dashed color-mix(in srgb,var(--brand) 38%,var(--line));border-radius:11px;background:linear-gradient(135deg,color-mix(in srgb,var(--brand) 6%,var(--panel)),color-mix(in srgb,var(--brand) 2%,var(--panel)))}
.am-ai-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:7px}
.am-ai-label{display:inline-flex;align-items:center;gap:6px;color:var(--ink);font-size:12.5px;font-weight:650;line-height:1.4}
.am-ai-label svg{color:var(--brand)}
.am-ai-pick{display:inline-flex;align-items:center;gap:6px;color:var(--muted);font-size:11.5px;white-space:nowrap}
.am-ai-pick select{width:auto;height:26px;padding:0 22px 0 8px;border-radius:7px;font-size:11.5px}
.am-ai-row{display:flex;align-items:stretch;gap:8px}
.am-ai-row .am-input{flex:1 1 auto;min-width:0;height:40px;font-size:13px}
.am-ai-row .am-btn{flex:none;height:40px;padding-inline:16px}
.am-ai .am-hint{margin:7px 0 0}
.am-modal{position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;padding:20px;background:rgb(8 12 20/.46);backdrop-filter:blur(2px)}
.am-dialog{width:min(640px,100%);max-height:calc(100vh - 40px);overflow:auto;padding:18px 18px 16px;border:1px solid var(--line);border-radius:16px;background:var(--panel);box-shadow:0 30px 80px -24px rgb(0 0 0/.55)}
.am-dialog-head{display:flex;align-items:center;gap:10px}
.am-dialog-icon{display:grid;place-items:center;flex:none;width:34px;height:34px;border-radius:10px;background:color-mix(in srgb,var(--brand) 12%,var(--panel));color:var(--brand)}
.am-dialog-title{margin:0;color:var(--ink);font-size:15px;font-weight:700;line-height:1.35}
.am-dialog-engine{display:inline-flex;align-items:center;gap:5px;margin-top:2px;color:color-mix(in srgb,var(--eng,var(--brand)) 80%,var(--ink));font-size:11.5px;font-weight:600}
.am-dialog-engine img{display:block;width:14px;height:14px;border-radius:4px;object-fit:contain}
.am-dialog-sub{margin:10px 0 12px;color:var(--secondary);font-size:12.5px;line-height:1.65}
.am-dialog-explain{margin-bottom:10px;padding:9px 11px;border:1px solid color-mix(in srgb,var(--line) 80%,transparent);border-radius:9px;background:var(--canvas);color:var(--secondary);font-size:12px;line-height:1.65}
.am-dialog-explain b{color:var(--ink);font-weight:650}
.am-dialog-warn{margin:0 0 10px;padding-left:18px;color:#b45309;font-size:12px;line-height:1.65}
.dark .am-dialog-warn{color:#f0b35e}
.am-dialog-textarea{display:block;width:100%;min-height:88px;resize:vertical;padding:10px 11px;border:1px solid color-mix(in srgb,var(--brand) 40%,var(--line));border-radius:10px;background:var(--canvas);color:var(--ink);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12.5px;line-height:1.65;outline:none}
.am-dialog-textarea:focus{border-color:var(--brand);box-shadow:0 0 0 3px color-mix(in srgb,var(--brand) 15%,transparent)}
.am-dialog-note{margin:7px 0 0;color:var(--muted);font-size:11.5px;line-height:1.6}
.am-dialog-foot{display:flex;justify-content:flex-end;align-items:center;gap:8px;flex-wrap:wrap;margin-top:14px}
.am-dialog-foot .am-btn-primary{height:32px;padding-inline:14px;font-size:12.5px;box-shadow:none}
@media(max-width:640px){.am-ai-row{flex-wrap:wrap}.am-ai-row .am-btn{flex:1 1 auto}}
.am-presets{display:flex;flex-wrap:wrap;align-items:flex-start;gap:7px;margin-top:12px}
.am-presets-main{display:flex;flex:1 1 520px;flex-wrap:wrap;align-items:center;gap:5px;min-width:0}
.am-presets-actions{display:flex;flex:none;align-items:center;gap:6px;margin-left:auto}
.am-presets-label{display:inline-flex;align-items:center;gap:4px;margin-right:1px;color:var(--secondary);font-size:11.5px;font-weight:600;white-space:nowrap}
.am-presets-label svg{width:14px;height:14px;color:var(--brand)}
.am-preset{display:inline-flex;align-items:center;height:28px;padding:0 9px;border:1px solid color-mix(in srgb,var(--line) 82%,transparent);border-radius:8px;background:color-mix(in srgb,var(--canvas) 55%,var(--panel));color:var(--secondary);font-size:11.5px;font-weight:500;white-space:nowrap;transition:background .16s,border-color .16s,color .16s}
.am-preset:hover{border-color:color-mix(in srgb,var(--brand) 40%,var(--line));background:color-mix(in srgb,var(--brand) 8%,var(--panel));color:var(--ink)}
.am-presets-spacer{flex:1 1 auto}
.am-alerts{display:flex;flex-direction:column;gap:7px;margin-top:12px}
.am-alert{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 11px;border:1px solid color-mix(in srgb,#d97706 36%,var(--line));border-radius:9px;background:color-mix(in srgb,#d97706 7%,var(--panel));font-size:12.5px;line-height:1.55}
.am-alert img{display:block;width:16px;height:16px;object-fit:contain;flex:none}
.am-alert[data-tone=info]{border-color:color-mix(in srgb,var(--brand) 36%,var(--line));background:color-mix(in srgb,var(--brand) 6%,var(--panel))}
.am-alert-text{flex:1 1 260px;min-width:0;color:var(--ink)}
.am-alert-text b{font-weight:650}
.am-alert-actions{display:flex;align-items:center;gap:10px;flex:none}
.am-results{margin-top:14px;overflow:hidden}
.am-summary{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:11px 16px;border-bottom:1px solid var(--line)}
.am-summary-left{display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-width:0}
.am-sumline{display:inline-flex;align-items:center;gap:6px;color:var(--secondary);font-size:13px;white-space:nowrap}
.am-sumline svg{width:15px;height:15px;color:var(--brand)}
.am-sumline b{color:var(--ink);font-size:15px;font-weight:700}
.am-pill{display:inline-flex;align-items:center;gap:6px;height:26px;padding:0 10px;border:1px solid var(--line);border-radius:999px;background:var(--canvas);color:var(--secondary);font-size:11.5px;font-weight:550;white-space:nowrap}
.am-pill:before{content:'';flex:none;width:6px;height:6px;border-radius:50%;background:var(--pill-dot,var(--muted))}
.am-pill[data-kind=live]{--pill-dot:#1fa77f}
.am-pill[data-kind=cache]{--pill-dot:#7c8da6}
.am-pill[data-kind=local]{--pill-dot:color-mix(in srgb,var(--brand) 80%,#fff)}
.am-per-engine{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.am-ecount{--eng:#6d5efc;display:inline-flex;align-items:center;gap:5px;height:25px;padding:0 9px;border:1px solid color-mix(in srgb,var(--eng) 26%,var(--line));border-radius:999px;background:color-mix(in srgb,var(--eng) 8%,var(--panel));color:color-mix(in srgb,var(--eng) 78%,var(--ink));font-size:11.5px;font-weight:600;white-space:nowrap}
.am-ecount i{flex:none;width:6px;height:6px;border-radius:50%;background:var(--eng)}
.am-ecount[data-err=true]{border-color:color-mix(in srgb,#d97706 36%,var(--line));background:color-mix(in srgb,#d97706 8%,var(--panel));color:#b45309}
.am-ecount[data-err=true] i{background:#d97706}
.dark .am-ecount[data-err=true]{color:#f0b35e}
.am-toolbar{display:flex;align-items:center;gap:7px;flex-wrap:wrap;padding:9px 16px;border-bottom:1px solid var(--line);background:color-mix(in srgb,var(--canvas) 42%,var(--panel))}
.am-tb-group{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.am-tb-label{margin-right:1px;color:var(--muted);font-size:11.5px;white-space:nowrap}
.am-tb-divider{width:1px;height:18px;margin:0 3px;background:var(--line)}
.am-tb-spacer{flex:1 1 auto}
.am-selected-pill{display:inline-flex;align-items:center;height:26px;padding:0 10px;border:1px solid color-mix(in srgb,var(--brand) 30%,var(--line));border-radius:999px;background:color-mix(in srgb,var(--brand) 8%,var(--panel));color:color-mix(in srgb,var(--brand) 82%,var(--ink));font-size:11.5px;font-weight:600;white-space:nowrap}
.am-local-note{color:var(--muted);font-size:11.5px;white-space:nowrap}
.am-local-note b{color:var(--secondary);font-weight:650}
.am-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;padding:12px 16px;border-bottom:1px solid var(--line);background:var(--canvas)}
.am-stat-card{min-width:0;padding:10px 12px 11px;border:1px solid var(--line);border-radius:11px;background:var(--panel)}
.am-stat-title{margin:0 0 8px;color:var(--secondary);font-size:12px;font-weight:650}
.am-stat-list{display:flex;flex-direction:column;gap:8px}
.am-stat-row{--eng:var(--brand);min-width:0}
.am-stat-top{display:flex;align-items:baseline;justify-content:space-between;gap:8px;font-size:11.5px}
.am-stat-name{overflow:hidden;color:var(--secondary);text-overflow:ellipsis;white-space:nowrap}
.am-stat-count{flex:none;color:var(--ink);font-weight:650}
.am-stat-track{height:5px;margin-top:5px;border-radius:999px;background:var(--hover);overflow:hidden}
.am-stat-fill{height:100%;min-width:3px;border-radius:inherit;background:linear-gradient(90deg,var(--brand),var(--brand2))}
.am-stat-row[data-engine] .am-stat-fill{background:linear-gradient(90deg,var(--eng),color-mix(in srgb,var(--eng) 55%,#fff))}
.am-stat-empty{margin:2px 0 0;color:var(--muted);font-size:11.5px}
.am-table-wrap{position:relative;max-height:min(68vh,780px);overflow:auto;background:var(--panel);scrollbar-width:thin}
.am-table{width:100%;min-width:1100px;border-collapse:separate;border-spacing:0;table-layout:fixed;font-size:13px}
.am-table th,.am-table td{padding:10px 12px;border-bottom:1px solid color-mix(in srgb,var(--line) 76%,transparent);background:var(--panel);text-align:left;vertical-align:middle}
.am-table thead th{position:sticky;top:0;z-index:2;background:var(--canvas);color:var(--secondary);font-size:11.5px;font-weight:600;white-space:nowrap;box-shadow:inset 0 -1px 0 var(--line)}
.am-table tbody tr:hover td{background:color-mix(in srgb,var(--brand) 5%,var(--panel))}
.am-table th.am-col-pick,.am-table td.am-col-pick{position:sticky;left:0;z-index:1;width:44px;padding-inline:0;text-align:center}
.am-table thead th.am-col-pick{z-index:4}
.am-table th.am-col-addr{width:19%}
.am-table th.am-col-title{width:18%}
.am-table th.am-col-fps{width:23%}
.am-table th.am-col-geo{width:14%}
.am-table th.am-col-src{width:108px}
.am-table th.am-col-act,.am-table td.am-col-act{position:sticky;right:0;z-index:1;width:152px;padding-inline:8px;border-left:1px solid color-mix(in srgb,var(--line) 76%,transparent);text-align:center}
.am-table thead th.am-col-act{z-index:4}
.am-table tbody tr:last-child td{border-bottom:0}
.am-checkbox{flex:none;width:15px;height:15px;margin:0;padding:0;accent-color:var(--brand);cursor:pointer}
.am-checkbox:disabled{cursor:not-allowed;opacity:.55}
.am-addr{display:flex;align-items:center;gap:4px;min-width:0}
.am-addr-text{overflow:hidden;color:var(--ink);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;font-weight:600;text-overflow:ellipsis;white-space:nowrap}
.am-iconbtn{display:inline-grid;place-items:center;flex:none;width:24px;height:24px;padding:0;border:0;border-radius:6px;background:transparent;color:var(--muted);text-decoration:none;cursor:pointer;transition:background .15s,color .15s}
.am-iconbtn:hover{background:color-mix(in srgb,var(--brand) 10%,transparent);color:color-mix(in srgb,var(--brand) 82%,var(--ink))}
.am-iconbtn svg{width:13px;height:13px}
.am-http{display:inline-flex;align-items:center;height:20px;margin-top:5px;padding:0 7px;border-radius:6px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:10.5px;font-weight:700;letter-spacing:.02em}
.am-http[data-tone=ok]{background:color-mix(in srgb,#1fa77f 14%,transparent);color:#12805f}
.am-http[data-tone=redirect]{background:color-mix(in srgb,#2563eb 13%,transparent);color:#1d4ed8}
.am-http[data-tone=warn]{background:color-mix(in srgb,#d97706 14%,transparent);color:#b45309}
.am-http[data-tone=bad]{background:color-mix(in srgb,#dc2626 12%,transparent);color:#b91c1c}
.dark .am-http[data-tone=ok]{color:#4fd1a5}
.dark .am-http[data-tone=redirect]{color:#93b4ff}
.dark .am-http[data-tone=warn]{color:#f0b35e}
.dark .am-http[data-tone=bad]{color:#fca5a5}
.am-title-cell,.am-geo{display:flex;flex-direction:column;gap:3px;min-width:0}
.am-site-title{display:-webkit-box;overflow:hidden;color:var(--ink);font-size:12.5px;font-weight:600;line-height:1.45;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow-wrap:anywhere}
.am-site-title[data-empty=true]{color:var(--muted);font-weight:500}
.am-site-domain{overflow:hidden;color:var(--muted);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11px;text-overflow:ellipsis;white-space:nowrap}
.am-fps{display:flex;flex-wrap:wrap;gap:4px;max-height:46px;overflow:hidden}
.am-fp{display:inline-flex;align-items:center;max-width:100%;height:21px;padding:0 7px;border:1px solid color-mix(in srgb,var(--line) 82%,transparent);border-radius:6px;background:color-mix(in srgb,var(--canvas) 60%,var(--panel));color:var(--secondary);font-size:11px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.am-fp[data-primary=true]{border-color:color-mix(in srgb,var(--brand) 28%,var(--line));background:color-mix(in srgb,var(--brand) 8%,var(--panel));color:color-mix(in srgb,var(--brand) 80%,var(--ink));font-weight:600}
.am-fp-more{display:inline-flex;align-items:center;height:21px;padding:0 6px;color:var(--muted);font-size:11px}
.am-geo-line{display:block;overflow:hidden;color:var(--ink);font-size:12px;font-weight:550;text-overflow:ellipsis;white-space:nowrap}
.am-org-line{display:block;overflow:hidden;color:var(--muted);font-size:11px;text-overflow:ellipsis;white-space:nowrap}
.am-empty-cell{color:var(--muted)}
.am-srcs{display:flex;flex-wrap:wrap;gap:4px}
.am-src{--eng:#6d5efc;display:inline-flex;align-items:center;gap:4px;height:23px;padding:0 7px 0 5px;border:1px solid color-mix(in srgb,var(--eng) 32%,var(--line));border-radius:999px;background:color-mix(in srgb,var(--eng) 11%,var(--panel));color:color-mix(in srgb,var(--eng) 80%,var(--ink));font-size:11px;font-weight:650;white-space:nowrap}
.am-src img{display:block;width:13px;height:13px;border-radius:3px;object-fit:contain}
.am-sync{width:100%;max-width:134px;height:29px;padding:0 8px;border-radius:8px;font-size:11.5px;font-weight:600}
.am-sync svg{width:13px;height:13px}
.am-sync[data-error=true]{border-color:color-mix(in srgb,#d97706 40%,var(--line));color:#b45309}
.am-synced{display:inline-flex;align-items:center;gap:4px;color:#12805f;font-size:11.5px;font-weight:650;white-space:nowrap}
.am-synced svg{width:13px;height:13px}
.dark .am-synced{color:#4fd1a5}
.am-spinner{display:inline-block;width:13px;height:13px;border:2px solid color-mix(in srgb,currentColor 25%,transparent);border-top-color:currentColor;border-radius:50%;animation:am-spin .8s linear infinite;flex:none}
.am-empty{display:flex;flex-direction:column;align-items:center;gap:8px;padding:46px 16px;color:var(--secondary);font-size:13px;text-align:center}
.am-empty svg{width:30px;height:30px;color:var(--muted);opacity:.8}
.am-empty small{color:var(--muted);font-size:12px;line-height:1.6}
.am-foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;padding:10px 16px;border-top:1px solid var(--line);background:var(--canvas);color:var(--secondary);font-size:12px}
.am-foot b{color:var(--ink);font-weight:650}
.am-pager{display:flex;align-items:center;gap:8px}
.am-pager-info{min-width:64px;color:var(--secondary);font-variant-numeric:tabular-nums;text-align:center}
.am-blank{margin-top:14px;padding:46px 20px 42px;text-align:center}
.am-blank-icon{display:inline-grid;place-items:center;width:58px;height:58px;margin-bottom:12px;border:1px solid color-mix(in srgb,var(--brand) 28%,var(--line));border-radius:18px;background:color-mix(in srgb,var(--brand) 10%,var(--panel));color:var(--brand)}
.am-blank-icon svg{width:30px;height:30px}
.am-blank-title{margin:0 0 6px;color:var(--ink);font-size:17px;font-weight:700}
.am-blank-text{max-width:560px;margin:0 auto;color:var(--secondary);font-size:12.5px;line-height:1.75}
.am-samples{display:flex;flex-wrap:wrap;justify-content:center;gap:7px;margin-top:16px}
.am-sample{display:inline-flex;align-items:center;height:29px;padding:0 11px;border:1px solid var(--line);border-radius:8px;background:var(--panel);color:var(--secondary);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11.5px;white-space:nowrap}
.am-sample:hover{border-color:color-mix(in srgb,var(--brand) 42%,var(--line));color:var(--ink)}
.am-loading{display:flex;align-items:center;justify-content:center;gap:10px;padding:50px 16px;color:var(--secondary);font-size:13px}
.am-loading .am-spinner{width:16px;height:16px}
.am-toast{position:fixed;right:22px;bottom:22px;z-index:60;max-width:min(360px,calc(100vw - 32px));padding:10px 14px;border:1px solid color-mix(in srgb,var(--line) 80%,transparent);border-radius:10px;background:color-mix(in srgb,var(--panel) 94%,transparent);color:var(--ink);box-shadow:0 14px 34px -14px rgb(0 0 0/.35);font-size:12.5px;line-height:1.55}
.am-toast[data-tone=warn]{border-color:color-mix(in srgb,#d97706 42%,var(--line))}
.am-toast[data-tone=error]{border-color:color-mix(in srgb,#dc2626 40%,var(--line))}
@media(max-width:1100px){.am-adv-grid{grid-template-columns:1fr 1fr}.am-stats{grid-template-columns:1fr}}
@media(max-width:720px){.am{padding:14px 12px 30px}.am-cfg-grid{grid-template-columns:1fr}.am-ecard-fields{grid-template-columns:1fr}.am-adv-grid{grid-template-columns:1fr}.am-querybar .am-btn{flex:1 1 auto}.am-summary{align-items:flex-start}.am-title{font-size:21px}}
@media (prefers-reduced-motion:reduce){.am *{animation-duration:.001ms!important;transition-duration:.001ms!important}}
/* Shared brand tints across the card, selected option and control states. */
.am :is(.am-ecard,.am-ai-pick select,.am-ai-pick option){
  --vendor-ink:color-mix(in srgb,var(--eng) 65%,var(--ink));
  --vendor-bg:color-mix(in srgb,var(--eng) 11%,var(--panel));
  --vendor-border:color-mix(in srgb,var(--eng) 36%,var(--line));
}
.dark .am :is(.am-ecard,.am-ai-pick select,.am-ai-pick option){--vendor-ink:color-mix(in srgb,var(--eng) 53%,white);--vendor-bg:color-mix(in srgb,var(--eng) 17%,var(--panel))}
.am .am-ecard {display:flex;flex-direction:column;gap:10px;padding:15px;min-width:0}
.dark .am .am-ecard-logo{background:color-mix(in srgb,var(--eng) 10%,white)}
.dark .am .am-ai-pick :is(select,option){background-blend-mode:normal}
.am .am-ecard-head,.am .am-ecard-opt,.am .am-ecard .am-chips{margin:0}
.am .am-ecard-head{flex-wrap:wrap;gap:8px}
.am .am-ecard-name{flex-wrap:wrap}
.am .am-ecard-fields{grid-template-columns:minmax(0,1fr) minmax(0,1.18fr)}
.am .am-ecard-opt:not([style]){min-height:50px;align-items:center}
.am .am-ecard-opt .am-toggle-hint{flex:1 1 86px;font-size:11px}
.am .am-ecard-opt[style]{margin-top:auto}
.am .am-ecard-foot{margin:0;justify-content:flex-end;gap:6px}
.am .am-ecard-foot .am-btn{min-height:32px}
.am .am-ecard :is(.am-btn-brand,.am-chip[aria-pressed=true],.am-status[data-on=true],.am-ecard-ver,.am-toggle[aria-checked=true]){background:var(--vendor-bg);color:var(--vendor-ink);border-color:var(--vendor-border)}
.am .am-ecard .am-status[data-on=false]{background:var(--panel);color:var(--secondary);border:1px dashed var(--vendor-border)}
.am .am-ecard :is(.am-btn-brand,.am-chip):hover:not(:disabled){background:color-mix(in srgb,var(--eng) 18%,var(--panel));border-color:var(--eng);color:var(--vendor-ink)}
.am .am-ecard :is(input,select,button):focus-visible,.am .am-ai-pick select:focus-visible{border-color:var(--eng);outline:2px solid var(--vendor-border);outline-offset:1px;box-shadow:none}
.am .am-ai-pick select,.am .am-ai-pick select option{color:var(--vendor-ink);border-color:var(--vendor-border);font-weight:600}
.am .am-ai-pick select{height:36px;min-width:152px;background-color:var(--vendor-bg)}
@supports (appearance:base-select){
 .am .am-ai-pick select,.am .am-ai-pick select option{background-image:var(--mark)!important;background-repeat:no-repeat!important;background-position:10px center!important;background-size:18px 18px!important;padding-inline-start:36px!important}
 .am .am-ai-pick select::picker(select){min-width:184px;background:var(--panel);border-color:var(--line)}
 .am .am-ai-pick select option{min-height:39px;background-color:transparent}
 .am .am-ai-pick select option:is(:hover,:checked,:focus-visible){background-color:var(--vendor-bg)!important;color:var(--vendor-ink)!important}
 .am .am-ai-pick select::picker-icon,.am .am-ai-pick select option::checkmark{color:var(--vendor-ink)}
}
.am .am-art:not(.am-qicon){width:17px;height:17px}
.am .am-art:is(.am-i-settings-2,.am-i-sliders-horizontal){color:#5984df}
.am .am-art:is(.am-i-sparkles,.am-i-rotate-ccw){color:#9162e8}
.am .am-art:is(.am-i-star,.am-i-bookmark){color:#dc8911}
.am .am-art.am-i-download{color:#239982}
.am .am-art.am-fold{color:#d16473}
.am .am-blank-icon{width:68px;height:68px;border-radius:21px;background:linear-gradient(145deg,color-mix(in srgb,#3fa7b2 14%,var(--panel)),color-mix(in srgb,#5685dd 6%,var(--panel)));border-color:color-mix(in srgb,#3fa7b2 22%,var(--line));box-shadow:0 5px 15px #23629d11}
.am .am-blank-icon img{display:block;width:46px;height:46px}
.dark .am .am-blank-icon img{filter:brightness(1.22)}
@media(max-width:720px){.am .am-cfg-grid{grid-auto-rows:auto}.am .am-ecard-fields{grid-template-columns:1fr}.am .am-ai-pick{flex-wrap:wrap}}

`;

const PRESETS: { id: string; label: string; query: string }[] = [
  { id: 'nginx', label: 'Nginx Web 资产', query: 'nginx' },
  { id: 'spring', label: 'Spring Boot 暴露面', query: 'spring boot' },
  { id: 'ssh', label: '开放 SSH 管理端口', query: 'ssh' },
  { id: 'redis', label: 'Redis 未授权风险面', query: 'redis' },
  { id: 'k8s', label: 'Kubernetes API Server', query: 'kubernetes' },
  { id: 'login', label: '管理后台登录页', query: 'login' },
];

const SAMPLE_QUERIES = ['app=tomcat and port=8088', 'product:nginx country:CN', 'title="登录"', 'service.name:"http" AND country_cn:"中国"'];

const HTTP_TONE = (status: number) => {
  if (status >= 200 && status < 300) return 'ok';
  if (status >= 300 && status < 400) return 'redirect';
  if (status >= 400 && status < 500) return 'warn';
  return 'bad';
};

export default function AssetMap() {
  const zh = useLanguage().startsWith('zh');
  const tr = (cn: string, en: string) => (zh ? cn : en);

  /* ---------- engine toggles, per-engine query options, config ---------- */
  const [enabled, setEnabled] = useState<Record<ProviderId, boolean>>(() => ({
    quake: true,
    zoomeye: true,
    fofa: false,
    shodan: false,
    ...readStore<Partial<Record<ProviderId, boolean>>>(ENABLED_KEY, {}),
  }));
  const [opts, setOpts] = useState<Record<ProviderId, EngineOpts>>(() => {
    const stored = readStore<Partial<Record<ProviderId, EngineOpts>>>(OPTS_KEY, {});
    // Migrate return-field templates saved before some engines dropped permission-restricted fields.
    const legacyFields: Partial<Record<ProviderId, Record<string, string>>> = {
      quake: {
        'ip,port,domain,service.name,service.http.title,location.country_cn,location.province_cn,location.city_cn':
          ENGINES.quake.defaultFields,
        'ip,port,domain': ENGINES.quake.fieldPresets[0][1],
        'ip,port,domain,service.name,service.http.title,location.country_cn,location.city_cn':
          ENGINES.quake.fieldPresets[1][1],
        'ip,port,domain,service.name,service.http.title,service.http.server,location.country_cn,location.province_cn,location.city_cn,asn':
          ENGINES.quake.fieldPresets[2][1],
      },
      fofa: {
        'host,ip,port,domain,title,protocol,country,province,city,server': ENGINES.fofa.defaultFields,
        'host,title,ip,port,domain,protocol,server,icp,country,province,city': ENGINES.fofa.fieldPresets[1][1],
        'host,ip,port,domain,title,protocol,country,province,city,server,as_number,as_organization,icp,header,banner':
          ENGINES.fofa.fieldPresets[2][1],
      },
      hunter: {
        'ip,port,url,domain,web_title,protocol,status_code,component,country,province,city,isp,company,as_org':
          ENGINES.hunter.defaultFields,
        'ip,port,url,domain,web_title,protocol,status_code,component,country,province,city':
          ENGINES.hunter.fieldPresets[1][1],
        'ip,port,url,domain,web_title,protocol,status_code,component,os,company,number,icp_exception,country,province,city,isp,as_org,updated_at':
          ENGINES.hunter.fieldPresets[2][1],
      },
    };
    const base = {} as Record<ProviderId, EngineOpts>;
    for (const id of ENGINE_IDS) {
      const item = stored[id];
      let fields = item && typeof item.fields === 'string' && item.fields.trim() ? item.fields : ENGINES[id].defaultFields;
      const migrated = legacyFields[id]?.[fields];
      if (migrated) fields = migrated;
      base[id] = {
        fields,
        full: Boolean(item && item.full),
        extra: item && typeof item.extra === 'string' ? item.extra : id === 'hunter' ? '3' : '',
      };
    }
    return base;
  });
  const [engineInfo, setEngineInfo] = useState<Record<ProviderId, ProviderInfo>>(() => {
    const base = {} as Record<ProviderId, ProviderInfo>;
    for (const id of ENGINE_IDS) base[id] = { configured: false, base_url: ENGINES[id].defaultBase };
    return base;
  });
  const [configState, setConfigState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [configError, setConfigError] = useState('');
  const [cfgOpen, setCfgOpen] = useState(false);
  const [keyDrafts, setKeyDrafts] = useState<Record<ProviderId, string>>({ quake: '', zoomeye: '', fofa: '', shodan: '', hunter: '' });
  const [baseDrafts, setBaseDrafts] = useState<Record<ProviderId, string>>({
    quake: ENGINES.quake.defaultBase,
    zoomeye: ENGINES.zoomeye.defaultBase,
    fofa: ENGINES.fofa.defaultBase,
    shodan: ENGINES.shodan.defaultBase,
    hunter: ENGINES.hunter.defaultBase,
  });
  const [saving, setSaving] = useState<Record<ProviderId, boolean>>({ quake: false, zoomeye: false, fofa: false, shodan: false, hunter: false });
  const [cfgErrors, setCfgErrors] = useState<Record<ProviderId, string>>({ quake: '', zoomeye: '', fofa: '', shodan: '', hunter: '' });

  const loadEngineConfig = async () => {
    setConfigState('loading');
    setConfigError('');
    try {
      const res = await fetch(`${API_BASE}/engines/config`, { credentials: 'same-origin', cache: 'no-store' });
      const env = await res.json().catch(() => ({}));
      if (!res.ok || !env.ok) throw new Error(env.detail || env.error || `HTTP ${res.status}`);
      const providers = env.providers || {};
      const nextInfo = {} as Record<ProviderId, ProviderInfo>;
      const nextBase = {} as Record<ProviderId, string>;
      for (const id of ENGINE_IDS) {
        const item = providers[id] || {};
        nextInfo[id] = {
          configured: Boolean(item.configured),
          base_url: String(item.base_url || ENGINES[id].defaultBase),
        };
        nextBase[id] = String(item.base_url || ENGINES[id].defaultBase);
      }
      setEngineInfo(nextInfo);
      setBaseDrafts(nextBase);
      setConfigState('ready');
    } catch (error) {
      setConfigState('error');
      setConfigError(error instanceof Error ? error.message : '读取引擎配置失败');
    }
  };

  const saveEngineConfig = async (id: ProviderId) => {
    if (saving[id]) return;
    setSaving((prev) => ({ ...prev, [id]: true }));
    setCfgErrors((prev) => ({ ...prev, [id]: '' }));
    try {
      const payload: Record<string, string> = { provider: id };
      const key = (keyDrafts[id] || '').trim();
      if (key) payload.api_key = key;
      const base = (baseDrafts[id] || '').trim();
      if (base) payload.base_url = base;
      const res = await fetch(`${API_BASE}/engines/config`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const env = await res.json().catch(() => ({}));
      if (!res.ok || !env.ok) throw new Error(env.detail || env.error || `HTTP ${res.status}`);
      const info = env.provider || {};
      setEngineInfo((prev) => ({
        ...prev,
        [id]: {
          configured: Boolean(info.configured),
          base_url: String(info.base_url || base || prev[id].base_url),
        },
      }));
      setKeyDrafts((prev) => ({ ...prev, [id]: '' }));
      if (info.applied === false && info.apply_error) {
        setCfgErrors((prev) => ({ ...prev, [id]: String(info.apply_error) }));
        notify(tr(`${ENGINES[id].name} 配置已保存，但热加载未成功`, `${ENGINES[id].name} saved, but reload failed`), 'warn');
      } else {
        notify(tr(`${ENGINES[id].name} 配置已保存并生效`, `${ENGINES[id].name} configuration saved`), 'ok');
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : '保存失败';
      setCfgErrors((prev) => ({ ...prev, [id]: message }));
    } finally {
      setSaving((prev) => ({ ...prev, [id]: false }));
    }
  };

  useEffect(() => {
    void loadEngineConfig();
  }, []);
  useEffect(() => writeStore(ENABLED_KEY, enabled), [enabled]);
  useEffect(() => writeStore(OPTS_KEY, opts), [opts]);

  /* ---------- query state / results ---------- */
  const [query, setQuery] = useState('');
  const [size, setSize] = useState(10);
  const [page, setPage] = useState(1);
  const [scope, setScope] = useState<'all' | 'cn'>('all');
  const [dedupe, setDedupe] = useState(true);
  const [advOpen, setAdvOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [result, setResult] = useState<SearchResult | null>(null);
  const [searchErrors, setSearchErrors] = useState<Partial<Record<ProviderId, string>>>({});
  const [selected, setSelected] = useState<Set<string>>(() => new Set());
  const [statsOpen, setStatsOpen] = useState(false);
  const [clock, setClock] = useState(0);
  const [cacheCount, setCacheCount] = useState(0);
  const [nlText, setNlText] = useState('');
  const [parsing, setParsing] = useState(false);
  const [parseTarget, setParseTarget] = useState<ProviderId>('quake');
  const [parseResult, setParseResult] = useState<{
    engine: ProviderId;
    query: string;
    explanation: string;
    warnings: string[];
    draft: string;
  } | null>(null);
  const [favorites, setFavorites] = useState<{ query: string; engines: ProviderId[] }[]>(() =>
    readStore<{ query: string; engines: ProviderId[] }[]>(FAV_KEY, []),
  );
  const [syncingPage, setSyncingPage] = useState(false);
  const [toast, setToast] = useState<{ text: string; tone: 'ok' | 'warn' | 'error' } | null>(null);
  const toastTimer = useRef<number | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setClock((value) => value + 1), 30000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!parseResult) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setParseResult(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [parseResult]);

  const notify = (text: string, tone: 'ok' | 'warn' | 'error' = 'ok') => {
    setToast({ text, tone });
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  };

  /* ---------- local asset registry (vulnops) for "同步到本地资产" ---------- */
  const localRef = useRef<{ addresses: Set<string>; names: Set<string>; count: number | null }>({
    addresses: new Set(),
    names: new Set(),
    count: null,
  });
  const syncedRef = useRef<Set<string>>(new Set());
  const busyRef = useRef<Set<string>>(new Set());
  const [synced, setSynced] = useState<Set<string>>(() => new Set());
  const [busy, setBusy] = useState<Set<string>>(() => new Set());
  const [syncErrors, setSyncErrors] = useState<Record<string, string>>({});
  const [localCount, setLocalCount] = useState<number | null>(null);

  const loadLocalAssets = async () => {
    try {
      const res = await fetch(LOCAL_ASSETS_API, {
        credentials: 'same-origin',
        cache: 'no-store',
        headers: { 'X-Requested-With': 'VulnOps' },
      });
      if (!res.ok) return;
      const list = await res.json();
      if (!Array.isArray(list)) return;
      const addresses = new Set<string>();
      const names = new Set<string>();
      for (const item of list) {
        if (item && typeof item.address === 'string') addresses.add(item.address.toLowerCase());
        if (item && typeof item.name === 'string') names.add(item.name);
      }
      localRef.current = { addresses, names, count: list.length };
      syncedRef.current = new Set(addresses);
      setSynced(new Set(addresses));
      setLocalCount(list.length);
    } catch {
      /* the registry being unreachable should not block mapping queries */
    }
  };
  useEffect(() => {
    void loadLocalAssets();
  }, []);

  const syncAsset = async (asset: MappedAsset): Promise<boolean> => {
    const address = asset.address.slice(0, 300);
    if (syncedRef.current.has(address.toLowerCase())) return true;
    if (busyRef.current.has(address)) return false;
    busyRef.current.add(address);
    setBusy(new Set(busyRef.current));
    const baseName = (asset.title || asset.domain || asset.host || 'mapped-asset').replace(/\s+/g, ' ').trim().slice(0, 60) || 'mapped-asset';
    const suffix = ` (${asset.host}${asset.port ? `:${asset.port}` : ''})`;
    let name = localRef.current.names.has(baseName) ? `${baseName}${suffix}`.slice(0, 100) : baseName;
    const department = (asset.org || geoLine(asset) || '外部测绘').slice(0, 80);
    try {
      for (let attempt = 0; attempt < 4; attempt += 1) {
        const res = await fetch(LOCAL_ASSETS_API, {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'VulnOps' },
          body: JSON.stringify({ name, address, department, importance: '普通' }),
        });
        if (res.ok) {
          const created = await res.json().catch(() => ({}));
          syncedRef.current.add(address.toLowerCase());
          localRef.current.addresses.add(address.toLowerCase());
          localRef.current.names.add(name);
          localRef.current.count = (localRef.current.count ?? 0) + 1;
          setSynced(new Set(syncedRef.current));
          setLocalCount(localRef.current.count);
          setSyncErrors((prev) => {
            const next = { ...prev };
            delete next[address];
            return next;
          });
          void created;
          return true;
        }
        const body = await res.json().catch(() => ({}));
        const message = String(body.detail || body.error || body.message || `同步失败 (HTTP ${res.status})`);
        if (res.status === 409 && attempt < 3) {
          name = `${baseName}${suffix}${attempt ? ` ${attempt + 1}` : ''}`.slice(0, 100);
          continue;
        }
        setSyncErrors((prev) => ({ ...prev, [address]: message }));
        return false;
      }
      return false;
    } catch {
      setSyncErrors((prev) => ({ ...prev, [address]: '网络异常，无法连接本地资产库' }));
      return false;
    } finally {
      busyRef.current.delete(address);
      setBusy(new Set(busyRef.current));
    }
  };

  const syncOne = async (asset: MappedAsset) => {
    const ok = await syncAsset(asset);
    if (ok) notify(tr(`已同步到本地资产：${asset.address}`, `Synced to local assets: ${asset.address}`), 'ok');
  };

  const syncBatch = async (assets: MappedAsset[]) => {
    if (!assets.length || syncingPage) return;
    setSyncingPage(true);
    let okCount = 0;
    for (const asset of assets) {
      // eslint-disable-next-line no-await-in-loop
      const ok = await syncAsset(asset);
      if (ok) okCount += 1;
    }
    setSyncingPage(false);
    notify(
      okCount
        ? tr(`已同步 ${okCount} 条到本地资产`, `Synced ${okCount} assets to local registry`)
        : tr('没有需要同步的新资产', 'Nothing new to sync'),
      okCount ? 'ok' : 'warn',
    );
  };

  /* ---------- result cache ---------- */
  const readCache = (): Record<string, CacheEntry> => readStore<Record<string, CacheEntry>>(CACHE_KEY, {});
  const countCache = () => {
    const all = readCache();
    return Object.values(all).reduce((sum, entry) => sum + (Array.isArray(entry.assets) ? entry.assets.length : 0), 0);
  };
  useEffect(() => setCacheCount(countCache()), []);

  const saveCache = (key: string, value: SearchResult) => {
    try {
      const all = readCache();
      const entry: CacheEntry = {
        at: value.at,
        query: value.query,
        providers: value.providers,
        size: value.size,
        page: value.page,
        scope: value.scope,
        dedupe: value.dedupe,
        outcomes: value.outcomes,
        assets: value.assets,
        totalHits: value.totalHits,
      };
      all[key] = entry;
      const keys = Object.keys(all).sort((a, b) => all[b].at - all[a].at).slice(0, 8);
      const trimmed: Record<string, CacheEntry> = {};
      for (const item of keys) trimmed[item] = all[item];
      writeStore(CACHE_KEY, trimmed);
      setCacheCount(countCache());
    } catch {
      /* ignore cache write errors */
    }
  };

  /* ---------- search ---------- */
  const relTime = (ts: number) => {
    void clock;
    const diff = Math.max(0, Date.now() - ts);
    if (diff < 60000) return tr('刚刚同步', 'just now');
    const minutes = Math.floor(diff / 60000);
    if (minutes < 60) return tr(`${minutes} 分钟前`, `${minutes}m ago`);
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return tr(`${hours} 小时前`, `${hours}h ago`);
    return new Date(ts).toLocaleString();
  };

  const runSearch = async (arg: {
    force?: boolean;
    q?: string;
    pageNo?: number;
    enabledMap?: Record<ProviderId, boolean>;
    dedupeOn?: boolean;
  } = {}) => {
    const q = (arg.q ?? query).trim();
    if (!q) {
      notify(tr('请输入查询语法，例如 app="nginx" 或 app=tomcat and port=8088', 'Enter a query, e.g. app="nginx"'), 'warn');
      return;
    }
    const activeMap = arg.enabledMap ?? enabled;
    const targets = ENGINE_IDS.filter((id) => activeMap[id]);
    if (!targets.length) {
      notify(tr('请至少启用一个测绘引擎', 'Enable at least one engine first'), 'warn');
      return;
    }
    const targetPage = Math.max(1, arg.pageNo ?? page);
    const dedupeOn = arg.dedupeOn ?? dedupe;
    const cacheKey = JSON.stringify({
      q,
      targets,
      size,
      page: targetPage,
      scope: scope === 'cn' ? 'cn' : 'all',
      fields: targets.map((id) => `${id}:${opts[id].fields}:${opts[id].full ? 1 : 0}:${opts[id].extra || ''}`),
    });
    if (!arg.force) {
      const hit = readCache()[cacheKey];
      if (hit) {
        const cached: SearchResult = { ...hit, at: hit.at, cached: true, dedupe: dedupeOn, assets: mergeAssets(hit.outcomes, hit.providers, dedupeOn) };
        setResult(cached);
        setSearchErrors({});
        setSelected(new Set());
        setPage(targetPage);
        return;
      }
    }
    setSearching(true);
    setSearchErrors({});
    const outcomes: Partial<Record<ProviderId, EngineOutcome>> = {};
    await Promise.all(
      targets.map(async (id) => {
        try {
          const engineQuery = id === 'zoomeye' && scope === 'cn' ? `(${q}) && country="CN"` : q;
          const res = await fetch(`${API_BASE}/engines/search`, {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              provider: id,
              query: engineQuery,
              size,
              page: targetPage,
              fields: opts[id].fields,
              full: Boolean(opts[id].full),
              ...(id === 'hunter' ? { is_web: Number(opts.hunter.extra || '3') } : {}),
            }),
          });
          const env = await res.json().catch(() => ({}));
          if (!res.ok) {
            outcomes[id] = { provider: id, total: 0, count: 0, assets: [], error: String(env.detail || env.error || `HTTP ${res.status}`) };
            return;
          }
          if (!env.ok) {
            outcomes[id] = { provider: id, total: 0, count: 0, assets: [], error: String(env.error || '查询失败') };
            return;
          }
          const data = env.data || {};
          const rows: Record<string, unknown>[] = Array.isArray(data.results) ? data.results : [];
          const assets = rows
            .map((row, index) => normalizeAsset(id, row, index))
            .filter((item): item is MappedAsset => Boolean(item));
          outcomes[id] = {
            provider: id,
            total: Number(data.total) || 0,
            count: assets.length,
            assets,
            warning: typeof data.warning === 'string' ? data.warning : '',
          };
        } catch {
          outcomes[id] = { provider: id, total: 0, count: 0, assets: [], error: '无法连接页面代理接口，请确认 AegisOps 服务正在运行' };
        }
      }),
    );
    const assets = mergeAssets(outcomes, targets, dedupeOn);
    const totalHits = targets.reduce((sum, id) => sum + (outcomes[id]?.total || 0), 0);
    const nextErrors: Partial<Record<ProviderId, string>> = {};
    for (const id of targets) {
      if (outcomes[id]?.error) nextErrors[id] = outcomes[id]!.error!;
    }
    const next: SearchResult = {
      query: q,
      providers: targets,
      size,
      page: targetPage,
      scope,
      dedupe: dedupeOn,
      at: Date.now(),
      cached: false,
      outcomes,
      assets,
      totalHits,
    };
    setSearching(false);
    setResult(next);
    setSelected(new Set());
    setSearchErrors(nextErrors);
    setPage(targetPage);
    if (!Object.keys(nextErrors).length) saveCache(cacheKey, next);
  };

  const toggleEngine = (id: ProviderId) => {
    setEnabled((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const applyDedupe = (value: boolean) => {
    setDedupe(value);
    setResult((prev) => (prev ? { ...prev, dedupe: value, assets: mergeAssets(prev.outcomes, prev.providers, value) } : prev));
    setSelected(new Set());
  };

  /* ---------- AI natural-language parsing ---------- */
  const runParse = async () => {
    const text = nlText.trim();
    if (!text) {
      notify(
        tr('请先用自然语言描述要测绘的资产，例如：找中国的 HTTP 服务，标题包含登录', 'Describe the assets you want in natural language first'),
        'warn',
      );
      return;
    }
    const provider = parseChoices.includes(parseTarget) ? parseTarget : parseChoices[0];
    setParsing(true);
    try {
      const res = await fetch(`${API_BASE}/engines/parse`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider, text }),
      });
      const env = await res.json().catch(() => ({}));
      if (!res.ok || !env.ok) throw new Error(String(env.detail || env.error || `HTTP ${res.status}`));
      const parsed = env.data || {};
      if (!parsed.query) throw new Error(tr('解析结果为空', 'Empty parse result'));
      setParseResult({
        engine: provider,
        query: String(parsed.query),
        explanation: String(parsed.explanation || ''),
        warnings: Array.isArray(parsed.warnings) ? parsed.warnings.map(String) : [],
        draft: String(parsed.query),
      });
    } catch (error) {
      notify(
        `${tr('AI 解析失败', 'AI parse failed')}：${error instanceof Error ? error.message : tr('请稍后重试', 'try again later')}`,
        'error',
      );
    } finally {
      setParsing(false);
    }
  };

  /* ---------- derived view data ---------- */
  const assets = result?.assets ?? [];
  const pageAssets = assets;
  const selectedAssets = useMemo(() => assets.filter((item) => selected.has(item.key)), [assets, selected]);
  const allSelected = pageAssets.length > 0 && pageAssets.every((item) => selected.has(item.key));
  const someSelected = pageAssets.some((item) => selected.has(item.key));
  const pickAllRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (pickAllRef.current) pickAllRef.current.indeterminate = someSelected && !allSelected;
  });
  const toggleRow = (key: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };
  const toggleAll = () => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (allSelected) pageAssets.forEach((item) => next.delete(item.key));
      else pageAssets.forEach((item) => next.add(item.key));
      return next;
    });
  };

  const theme = useMemo(() => {
    const active = ENGINE_IDS.filter((id) => enabled[id]);
    // A single enabled engine tints the page with its brand colour; otherwise follow the host theme colour.
    if (active.length === 1) {
      return {
        color: ENGINES[active[0]].color,
        color2: ENGINES[active[0]].color2,
        fill: ENGINES[active[0]].color,
        fill2: ENGINES[active[0]].color2,
        ink: ENGINE_INK[active[0]],
      };
    }
    return THEME_ACCENT;
  }, [enabled]);

  const parseChoices: ProviderId[] = ENGINE_IDS.filter((id) => enabled[id]);
  if (!parseChoices.length) parseChoices.push('quake');
  const activeParseId = parseChoices.includes(parseTarget) ? parseTarget : parseChoices[0];
  const parseEngine = ENGINES[activeParseId];
  const closeParseModal = () => setParseResult(null);
  const applyParsed = (run: boolean) => {
    if (!parseResult) return;
    const syntax = parseResult.draft.trim();
    if (!syntax) {
      notify(tr('查询语法不能为空，请先编辑解析结果', 'Syntax cannot be empty'), 'warn');
      return;
    }
    setQuery(syntax);
    setPage(1);
    setParseResult(null);
    if (run) void runSearch({ q: syntax, pageNo: 1 });
    else notify(tr('已填入查询框，可继续编辑后点击「聚合查询」', 'Filled into the query box'), 'ok');
  };
  const configuredCount = ENGINE_IDS.filter((id) => engineInfo[id].configured).length;
  const activeCount = ENGINE_IDS.filter((id) => enabled[id]).length;
  const enabledList = ENGINE_IDS.filter((id) => enabled[id]);
  const favKey = JSON.stringify({ query: query.trim(), engines: enabledList });
  const isFav = favorites.some((item) => JSON.stringify(item) === favKey);

  const toggleFavorite = () => {
    const q = query.trim();
    if (!q) {
      notify(tr('请先输入查询语法再收藏', 'Enter a query before saving'), 'warn');
      return;
    }
    const next = isFav
      ? favorites.filter((item) => JSON.stringify(item) !== favKey)
      : [{ query: q, engines: enabledList }, ...favorites].slice(0, 10);
    setFavorites(next);
    writeStore(FAV_KEY, next);
  };

  const applyFavorite = (fav: { query: string; engines: ProviderId[] }) => {
    const nextEnabled = {} as Record<ProviderId, boolean>;
    for (const id of ENGINE_IDS) nextEnabled[id] = fav.engines.includes(id);
    setQuery(fav.query);
    setEnabled(nextEnabled);
    setPage(1);
    void runSearch({ q: fav.query, pageNo: 1, enabledMap: nextEnabled });
  };

  const hasMore = result
    ? result.providers.some((id) => {
        const item = result.outcomes[id];
        return Boolean(item && !item.error && item.count >= result.size && item.total > result.page * result.size);
      })
    : false;

  const advCount = (dedupe ? 1 : 0) + (page > 1 ? 1 : 0) + ENGINE_IDS.filter((id) => enabled[id] && opts[id].full).length;

  const stats = useMemo(() => {
    if (!result) return null;
    const engineRows = result.providers.map((id) => ({
      label: ENGINES[id].name,
      value: result.outcomes[id]?.error ? 0 : result.outcomes[id]?.total ?? 0,
      eng: ENGINES[id].color,
    }));
    const geoMap = new Map<string, number>();
    const serviceMap = new Map<string, number>();
    for (const asset of result.assets) {
      const geo = asset.country || tr('未知地区', 'Unknown');
      geoMap.set(geo, (geoMap.get(geo) || 0) + 1);
      const service = asset.service || (asset.port ? `port ${asset.port}` : tr('未知服务', 'Unknown'));
      serviceMap.set(service, (serviceMap.get(service) || 0) + 1);
    }
    const top = (map: Map<string, number>, limit = 5) =>
      [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit).map(([label, value]) => ({ label, value }));
    return {
      engines: engineRows,
      geos: top(geoMap),
      services: top(serviceMap),
      maxGeo: Math.max(1, ...geoMap.values()),
      maxService: Math.max(1, ...serviceMap.values()),
    };
  }, [result, zh]);

  /* ---------- export ---------- */
  const exportAs = (rows: MappedAsset[], kind: 'csv' | 'json' | 'ipport', label: string) => {
    if (!rows.length) {
      notify(tr('当前没有可导出的测绘结果', 'No mapped assets to export'), 'warn');
      return;
    }
    const stamp = stampNow();
    if (kind === 'ipport') {
      saveFile(`asset-map-${stamp}-${label}.txt`, 'text/plain', rows.map((item) => item.address).join('\n'));
    } else if (kind === 'json') {
      const data = rows.map((item) => ({
        sources: item.sources.map((id) => ENGINES[id].name),
        address: item.address,
        host: item.host,
        port: item.port,
        url: item.url,
        title: item.title,
        domain: item.domain,
        service: item.service,
        products: item.products,
        country: item.country,
        province: item.province,
        city: item.city,
        org: item.org,
        status: item.status || null,
      }));
      saveFile(`asset-map-${stamp}-${label}.json`, 'application/json', JSON.stringify(data, null, 2));
    } else {
      const head = [
        tr('来源引擎', 'Engines'),
        tr('资产地址', 'Address'),
        tr('主机', 'Host'),
        tr('端口', 'Port'),
        'URL',
        tr('网站标题', 'Title'),
        tr('域名', 'Domain'),
        tr('服务', 'Service'),
        tr('组件指纹', 'Products'),
        tr('国家/地区', 'Country'),
        tr('省份', 'Province'),
        tr('城市', 'City'),
        tr('归属组织', 'Org'),
        'HTTP',
      ];
      const body = rows.map((item) => [
        item.sources.map((id) => ENGINES[id].name).join(' / '),
        item.address,
        item.host,
        item.port,
        item.url,
        item.title,
        item.domain,
        item.service,
        item.products.join(' | '),
        item.country,
        item.province,
        item.city,
        item.org,
        item.status || '',
      ]);
      const csv = [head, ...body].map((line) => line.map(csvCell).join(',')).join('\r\n');
      saveFile(`asset-map-${stamp}-${label}.csv`, 'text/csv', '\ufeff' + csv);
    }
    notify(tr(`已导出 ${rows.length} 条（${kind === 'ipport' ? 'IP:Port' : kind.toUpperCase()}）`, `Exported ${rows.length} rows`), 'ok');
  };

  const copyText = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      notify(tr(`已复制 ${value}`, `Copied ${value}`), 'ok');
    } catch {
      notify(tr('复制失败，请手动选择文本复制', 'Copy failed'), 'warn');
    }
  };

  /* ---------- render ---------- */
  const errorIds = ENGINE_IDS.filter((id) => result?.providers.includes(id) && searchErrors[id]);
  const warningIds = ENGINE_IDS.filter(
    (id) => result?.providers.includes(id) && !searchErrors[id] && Boolean(result?.outcomes[id]?.warning),
  );

  return (
    <div
      className="am"
      style={{
        '--brand': theme.color,
        '--brand2': theme.color2,
        '--brand-fill': theme.fill,
        '--brand-fill2': theme.fill2,
        '--brand-ink': theme.ink,
      } as React.CSSProperties}
    >
      <style>{styles}</style>

      <header className="am-head">
        <div className="am-brand">
          <span className="am-logo">
            <Icon name="radar" size={26} />
          </span>
          <div>
            <small className="am-eyebrow">CYBERSPACE ASSET MAPPING</small>
            <h1 className="am-title">{tr('资产测绘', 'Asset mapping')}</h1>
          </div>
        </div>
        <div className="am-head-actions">
          <button
            type="button"
            className="am-btn"
            aria-expanded={cfgOpen}
            onClick={() => {
              setCfgOpen((open) => !open);
              if (!cfgOpen && configState !== 'ready') void loadEngineConfig();
            }}
          >
            <Icon name="settings-2" /> {tr('引擎配置', 'Engines')}
            <span className="am-count-badge">{configuredCount}/{ENGINE_IDS.length}</span>
          </button>
          <button
            type="button"
            className="am-btn"
            onClick={() => {
              setQuery('');
              setPage(1);
              setResult(null);
              setSearchErrors({});
              setSelected(new Set());
              setStatsOpen(false);
              notify(tr('已重置测绘条件', 'Query cleared'), 'ok');
            }}
          >
            <Icon name="rotate-ccw" /> {tr('重置', 'Reset')}
          </button>
        </div>
      </header>

      {cfgOpen && (
        <section className="am-panel am-enginecfg" aria-label={tr('引擎配置', 'Engine configuration')}>
          <div className="am-cfghead">
            <div>
              <div className="am-cfgtitle">
                <Icon name="settings-2" size={16} /> {tr('测绘引擎配置', 'Mapping engine configuration')}
                {configState === 'loading' && <span className="am-spinner" />}
              </div>
              {configState === 'error' && <p className="am-cfghint" role="alert">{tr(`无法读取配置：${configError}`, `Cannot load settings: ${configError}`)}</p>}
            </div>
            <div className="am-head-actions">
              {configState === 'error' && (
                <button type="button" className="am-btn am-btn-sm" onClick={() => void loadEngineConfig()}>
                  <Icon name="refresh-cw" size={13} /> {tr('重试', 'Retry')}
                </button>
              )}
              <button type="button" className="am-btn am-btn-sm" onClick={() => setCfgOpen(false)}>
                <Icon name="x" className="am-fold" size={13} /> {tr('收起', 'Close')}
              </button>
            </div>
          </div>
          <div className="am-cfg-grid">
            {ENGINE_IDS.map((id) => {
              const meta = ENGINES[id];
              const info = engineInfo[id];
              const opt = opts[id];
              return (
                <section key={id} className="am-ecard" style={{ '--eng': meta.color } as React.CSSProperties}>
                  <div className="am-ecard-head">
                    <span className="am-ecard-logo">
                      <img src={LOGOS[id]} alt={`${meta.name} logo`} />
                    </span>
                    <div>
                      <div className="am-ecard-name">
                        {meta.name}
                        <span className="am-ecard-ver">{meta.version}</span>
                      </div>

                    </div>
                    <span className="am-status" data-on={info.configured}>
                      {info.configured ? tr('已配置', 'Configured') : tr('未配置', 'Not configured')}
                    </span>
                  </div>
                  <div className="am-ecard-fields">
                    <label className="am-field">
                      <span className="am-label">{tr('API Key', 'API Key')}</span>
                      <input
                        className="am-input"
                        type="password"
                        autoComplete="off"
                        value={keyDrafts[id]}
                        placeholder={info.configured ? tr('已配置，留空保持不变', 'Configured — leave blank to keep') : meta.keyPlaceholder}
                        onChange={(e) => setKeyDrafts((prev) => ({ ...prev, [id]: e.target.value }))}
                      />
                    </label>
                    <label className="am-field">
                      <span className="am-label">Base URL</span>
                      <input
                        className="am-input"
                        type="url"
                        spellCheck={false}
                        value={baseDrafts[id]}
                        placeholder={meta.defaultBase}
                        onChange={(e) => setBaseDrafts((prev) => ({ ...prev, [id]: e.target.value }))}
                      />
                    </label>
                  </div>
                  {meta.fullOption && (
                    <div className="am-ecard-opt">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={opt.full}
                        className="am-toggle"
                        onClick={() => setOpts((prev) => ({ ...prev, [id]: { ...prev[id], full: !prev[id].full } }))}
                      >
                        <i />
                        <span>{meta.fullOption.label}</span>
                      </button>
                      <span className="am-toggle-hint" title={meta.fullOption.hint}>{tr('可能消耗更多额度', 'May use extra credits')}</span>
                    </div>
                  )}
                  {meta.selectOption && (
                    <div className="am-ecard-opt">
                      <label className="am-field" style={{ flex: '0 1 200px' }}>
                        <span className="am-label">{meta.selectOption.label}</span>
                        <select
                          className="am-select"
                          value={opt.extra || '3'}
                          onChange={(e) => setOpts((prev) => ({ ...prev, [id]: { ...prev[id], extra: e.target.value } }))}
                        >
                          {meta.selectOption.choices.map(([value, label]) => (
                            <option key={value} value={value}>
                              {label}
                            </option>
                          ))}
                        </select>
                      </label>

                    </div>
                  )}
                  <div className="am-ecard-opt" style={{ display: 'block' }}>
                    <label className="am-field">
                      <span className="am-label">{tr('返回字段名（逗号分隔）', 'Return fields (comma separated)')}</span>
                      <input
                        className="am-input"
                        type="text"
                        spellCheck={false}
                        value={opt.fields}
                        onChange={(e) => setOpts((prev) => ({ ...prev, [id]: { ...prev[id], fields: e.target.value } }))}
                      />
                    </label>
                  </div>
                  <div className="am-chips">
                    {meta.fieldPresets.map(([label, value]) => (
                      <button
                        key={label}
                        type="button"
                        className="am-chip"
                        aria-pressed={opt.fields === value}
                        onClick={() => setOpts((prev) => ({ ...prev, [id]: { ...prev[id], fields: value } }))}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <div className="am-ecard-foot">

                    {cfgErrors[id] && <p className="am-ecard-err">{cfgErrors[id]}</p>}
                    <button
                      type="button"
                      className="am-btn am-btn-sm am-btn-brand"
                      disabled={saving[id]}
                      onClick={() => void saveEngineConfig(id)}
                    >
                      {saving[id] ? <span className="am-spinner" /> : <Icon name="save" size={13} />}
                      {saving[id] ? tr('保存中…', 'Saving…') : tr('保存配置', 'Save')}
                    </button>
                  </div>
                </section>
              );
            })}
          </div>
        </section>
      )}

      <section className="am-panel am-workspace" aria-label={tr('测绘查询', 'Mapping query')}>
        <div className="am-engbar">
          <div className="am-engchips" role="group" aria-label={tr('测绘引擎', 'Mapping engines')}>
            {ENGINE_IDS.map((id) => {
              const meta = ENGINES[id];
              const on = enabled[id];
              return (
                <button
                  key={id}
                  type="button"
                  className="am-eng"
                  aria-pressed={on}
                  title={
                    on
                      ? tr(`点击关闭 ${meta.name}`, `Disable ${meta.name}`)
                      : tr(`点击启用 ${meta.name}`, `Enable ${meta.name}`)
                  }
                  style={{ '--eng': meta.color } as React.CSSProperties}
                  onClick={() => toggleEngine(id)}
                >
                  <img src={LOGOS[id]} alt="" />
                  <span className="am-eng-name">{meta.name}</span>
                  <span className="am-eng-ver">{meta.version}</span>
                  {!on && <span className="am-eng-state">{tr('已关闭', 'Off')}</span>}
                  {on && configState === 'ready' && !engineInfo[id].configured && (
                    <span className="am-eng-warn" title={tr('尚未配置 API Key', 'API key not configured')}>
                      {tr('未配置', 'No key')}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <div className="am-ws-opts">
            <label className="am-mini-field">
              <span>ZoomEye {tr('范围', 'scope')}</span>
              <select className="am-select" value={scope} onChange={(e) => setScope(e.target.value as 'all' | 'cn')}>
                <option value="all">{tr('全部 (all)', 'All (all)')}</option>
                <option value="cn">{tr('中国 (CN)', 'China (CN)')}</option>
              </select>
            </label>
            <label className="am-mini-field">
              <span>{tr('每页条数', 'Page size')}</span>
              <select
                className="am-select"
                value={size}
                onChange={(e) => {
                  setSize(Number(e.target.value));
                  setPage(1);
                }}
              >
                {[10, 50, 100].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <form
          className="am-querybar"
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            void runSearch({ q: query, pageNo: 1 });
          }}
        >
          <div className="am-qwrap">
            <Icon name="search" size={17} className="am-qicon" />
            <input
              className="am-qinput"
              type="text"
              spellCheck={false}
              aria-label={tr('查询语法', 'Query syntax')}
              placeholder={tr(
                '输入测绘语法，例如 app=tomcat and port=8088，多引擎聚合查询',
                'Enter mapping syntax, e.g. app=tomcat and port=8088 — queried across enabled engines',
              )}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <button type="button" className="am-btn" aria-expanded={advOpen} onClick={() => setAdvOpen(!advOpen)}>
            <Icon name="sliders-horizontal" /> {tr('高级筛选', 'Advanced')}
            {advCount > 0 && <span className="am-count-badge">{advCount}</span>}
          </button>
          <button type="submit" className="am-btn am-btn-primary" disabled={searching}>
            {searching ? <span className="am-spinner" /> : <Icon name="search" />}
            {searching ? tr('聚合查询中…', 'Querying…') : tr('聚合查询', 'Aggregate search')}
          </button>
        </form>

        <div className="am-ai">
          <div className="am-ai-head">
            <label className="am-ai-label" htmlFor="am-nl-input">
              <Icon name="sparkles" size={14} />
              {tr(
                `自然语言查询（可选，AI 解析为 ${parseEngine.name} 语法）`,
                `Natural language (optional, AI writes ${parseEngine.name} syntax)`,
              )}
            </label>
            {parseChoices.length > 1 && (
              <label className="am-ai-pick">
                {tr('解析引擎', 'Parse as')}
                <select
                  className="am-select"
                  style={{'--eng': ENGINES[activeParseId].color, '--mark': `url("${LOGOS[activeParseId]}")`} as React.CSSProperties}
                  aria-label={tr('解析目标引擎', 'Parse target engine')}
                  value={activeParseId}
                  onChange={(e) => setParseTarget(e.target.value as ProviderId)}
                >
                  {parseChoices.map((id) => (
                    <option key={id} value={id} style={{'--eng': ENGINES[id].color, '--mark': `url("${LOGOS[id]}")`} as React.CSSProperties}>
                      {ENGINES[id].name}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
          <div className="am-ai-row">
            <input
              id="am-nl-input"
              className="am-input"
              type="text"
              value={nlText}
              aria-label={tr('自然语言查询描述', 'Natural language query')}
              placeholder={parseEngine.nlPlaceholder}
              onChange={(e) => setNlText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  void runParse();
                }
              }}
            />
            <button type="button" className="am-btn am-ai-btn" disabled={parsing} onClick={() => void runParse()}>
              {parsing ? <span className="am-spinner" /> : <Icon name="sparkles" size={14} />}
              {parsing ? tr('AI 解析中…', 'Parsing…') : tr('AI 解析', 'AI parse')}
            </button>
          </div>
          <p className="am-hint">
            {tr(
              `解析后会弹窗展示 ${parseEngine.name} 语法（可编辑），确认无误后再填入查询框并执行查询。`,
              `The parsed ${parseEngine.name} syntax opens in a dialog for editing before it fills the query box and runs.`,
            )}
          </p>
        </div>

        {advOpen && (
          <div className="am-adv">
            <div className="am-adv-grid">
              <label className="am-field">
                <span className="am-label">{tr('页码', 'Page')}</span>
                <input
                  className="am-input"
                  type="number"
                  min={1}
                  max={100}
                  value={page}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    if (Number.isFinite(n) && n >= 1) setPage(Math.min(100, Math.trunc(n)));
                  }}
                />
                <p className="am-adv-hint">{tr('修改后重新点击「聚合查询」生效', 'Re-run the search after changing')}</p>
              </label>
              <div className="am-field">
                <span className="am-label">{tr('跨引擎合并去重', 'Cross-engine dedupe')}</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={dedupe}
                  className="am-toggle"
                  onClick={() => applyDedupe(!dedupe)}
                >
                  <i />
                  <span>{dedupe ? tr('已开启', 'On') : tr('已关闭', 'Off')}</span>
                </button>
                <p className="am-adv-hint">{tr('按 主机:端口 合并重复资产，并合并组件指纹与来源引擎。', 'Merge duplicate host:port rows and union fingerprints and sources.')}</p>
              </div>
            </div>
          </div>
        )}

        <div className="am-presets">
          <div className="am-presets-main">
            <span className="am-presets-label">
              <Icon name="sparkles" size={14} /> {tr('常用条件', 'Presets')}
            </span>
            {PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                className="am-preset"
                onClick={() => {
                  setQuery(preset.query);
                  setPage(1);
                  void runSearch({ q: preset.query, pageNo: 1 });
                }}
              >
                {tr(preset.label, {
                  nginx: 'Nginx web assets',
                  spring: 'Spring Boot exposure',
                  ssh: 'Open SSH admin ports',
                  redis: 'Redis unauthenticated risk',
                  k8s: 'Kubernetes API server',
                  login: 'Admin login pages',
                }[preset.id] || preset.label)}
              </button>
            ))}
          </div>
          <div className="am-presets-actions">
            <button type="button" className="am-btn am-btn-sm" aria-pressed={isFav} onClick={toggleFavorite}>
              <Icon name={isFav ? 'bookmark' : 'star'} size={13} /> {isFav ? tr('取消收藏', 'Unsave') : tr('收藏', 'Save')}
            </button>
            <button type="button" className="am-btn am-btn-sm" disabled={!assets.length} onClick={() => exportAs(assets, 'csv', 'all')}>
              <Icon name="download" size={13} /> {tr('全部导出', 'Export all')}
            </button>
          </div>
        </div>
        {favorites.length > 0 && (
          <div className="am-presets" style={{ marginTop: 8 }}>
            <span className="am-presets-label">{tr('已收藏条件', 'Saved queries')}</span>
            {favorites.map((fav) => {
              const label = `${fav.query} · ${fav.engines.map((id) => ENGINES[id].name).join('+')}`;
              return (
                <button key={JSON.stringify(fav)} type="button" className="am-preset" title={label} onClick={() => applyFavorite(fav)}>
                  <Icon name="bookmark" size={12} />
                  {label}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {errorIds.length > 0 && (
        <div className="am-alerts" role="status">
          {errorIds.map((id) => (
            <div key={id} className="am-alert" style={{ '--eng': ENGINES[id].color } as React.CSSProperties}>
              <img src={LOGOS[id]} alt="" />
              <span className="am-alert-text">
                <b>{ENGINES[id].name}</b>：{searchErrors[id]}
              </span>
              <span className="am-alert-actions">
                {/未配置|API Key|api_key|未设置/i.test(searchErrors[id] || '') && (
                  <button
                    type="button"
                    className="am-linkbtn"
                    onClick={() => {
                      setCfgOpen(true);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  >
                    <Icon name="settings-2" size={13} /> {tr('去配置', 'Configure')}
                  </button>
                )}
                <button type="button" className="am-linkbtn" onClick={() => void runSearch({ force: true })}>
                  <Icon name="refresh-cw" size={13} /> {tr('重试', 'Retry')}
                </button>
              </span>
            </div>
          ))}
        </div>
      )}

      {warningIds.length > 0 && (
        <div className="am-alerts" role="status">
          {warningIds.map((id) => (
            <div key={id} className="am-alert" data-tone="info">
              <img src={LOGOS[id]} alt="" />
              <span className="am-alert-text">
                <b>{ENGINES[id].name}</b>：{result?.outcomes[id]?.warning}
              </span>
            </div>
          ))}
        </div>
      )}

      {searching && !result ? (
        <section className="am-panel am-results" aria-label={tr('聚合查询中', 'Searching')}>
          <div className="am-loading" role="status">
            <span className="am-spinner" />
            {tr(`正在聚合查询 ${activeCount} 个测绘引擎…`, `Querying ${activeCount} engines…`)}
          </div>
        </section>
      ) : !result ? (
        <section className="am-panel am-blank">
          <span className="am-blank-icon">
            <img src="/asset-map-mark.svg" alt="" width="42" height="42" />
          </span>
          <h2 className="am-blank-title">{tr('开始一次网络空间资产测绘', 'Start a cyberspace asset mapping query')}</h2>
          <p className="am-blank-text">
            {tr(
              '选择测绘引擎并输入查询语法，一次聚合 360 Quake、ZoomEye、FOFA、Shodan、鹰图 Hunter 的网络资产结果；命中资产可一键同步到本地资产库，也能按引擎 / 地区 / 服务做维度统计与导出。',
              'Pick engines and enter a query to aggregate results from 360 Quake, ZoomEye, FOFA, Shodan and Hunter at once; sync hits to the local asset registry, inspect breakdowns, and export.',
            )}
          </p>
          <div className="am-samples">
            {SAMPLE_QUERIES.map((sample) => (
              <button
                key={sample}
                type="button"
                className="am-sample"
                onClick={() => {
                  setQuery(sample);
                  setPage(1);
                  void runSearch({ q: sample, pageNo: 1 });
                }}
              >
                {sample}
              </button>
            ))}
          </div>
        </section>
      ) : (
        <section className="am-panel am-results" aria-label={tr('测绘结果', 'Mapping results')}>
          <div className="am-summary">
            <div className="am-summary-left">
              <span className="am-sumline">
                <Icon name="layers" size={15} /> {tr('共命中', 'Hits')} <b>{result.totalHits.toLocaleString()}</b> {tr('条', '')} ·{' '}
                {tr('本页', 'Page')} <b>{result.assets.length}</b> {tr('条', '')}
              </span>
              <span className="am-pill" data-kind={result.cached ? 'cache' : 'live'}>
                {result.cached ? tr('缓存', 'Cached') : tr('实时', 'Live')} · {relTime(result.at)}
              </span>
              <span className="am-pill" data-kind="local" title={tr('浏览器本地缓存的测绘结果条数', 'Mapped results cached in this browser')}>
                {tr(`本地已缓存 ${cacheCount} 条`, `${cacheCount} cached locally`)}
              </span>
              <button type="button" className="am-linkbtn" disabled={searching} onClick={() => void runSearch({ force: true })}>
                {searching ? <span className="am-spinner" /> : <Icon name="refresh-cw" size={13} />}
                {tr('刷新最新', 'Refresh')}
              </button>
            </div>
            <div className="am-per-engine">
              {result.providers.map((id) => {
                const outcome = result.outcomes[id];
                const failed = Boolean(outcome?.error);
                return (
                  <span
                    key={id}
                    className="am-ecount"
                    data-err={failed}
                    style={{ '--eng': ENGINES[id].color } as React.CSSProperties}
                    title={failed ? outcome?.error : tr(`${ENGINES[id].name} 命中总数`, `${ENGINES[id].name} total hits`)}
                  >
                    <i />
                    {ENGINES[id].name.toLowerCase()}: {failed ? tr('失败', 'failed') : `${(outcome?.total ?? 0).toLocaleString()} ${tr('条', '')}`}
                  </span>
                );
              })}
            </div>
          </div>

          <div className="am-toolbar">
            <div className="am-tb-group">
              <button type="button" className="am-btn am-btn-sm" aria-pressed={statsOpen} onClick={() => setStatsOpen(!statsOpen)}>
                <Icon name="chart-column" size={13} /> {tr('维度统计', 'Breakdown')}
              </button>
              <button
                type="button"
                className="am-btn am-btn-sm"
                disabled={!result.assets.length || syncingPage}
                onClick={() => void syncBatch(result.assets)}
                title={tr(`把本页 ${result.assets.length} 条资产同步到本地资产库`, `Sync the ${result.assets.length} assets on this page to the local registry`)}
              >
                {syncingPage ? <span className="am-spinner" /> : <Icon name="database" size={13} />}
                {tr('同步本页', 'Sync page')}
              </button>
              {selectedAssets.length > 0 && (
                <button
                  type="button"
                  className="am-btn am-btn-sm"
                  disabled={syncingPage}
                  onClick={() => void syncBatch(selectedAssets)}
                >
                  <Icon name="database" size={13} /> {tr(`同步所选 (${selectedAssets.length})`, `Sync selected (${selectedAssets.length})`)}
                </button>
              )}
            </div>
            <span className="am-tb-divider" />
            <div className="am-tb-group">
              <span className="am-tb-label">{tr('导出本页', 'Page')}:</span>
              <button type="button" className="am-btn am-btn-sm" disabled={!result.assets.length} onClick={() => exportAs(result.assets, 'csv', 'page')}>
                <Icon name="download" size={13} /> CSV
              </button>
              <button type="button" className="am-btn am-btn-sm" disabled={!result.assets.length} onClick={() => exportAs(result.assets, 'json', 'page')}>
                <Icon name="download" size={13} /> JSON
              </button>
              <button type="button" className="am-btn am-btn-sm" disabled={!result.assets.length} onClick={() => exportAs(result.assets, 'ipport', 'page')}>
                <Icon name="download" size={13} /> IP:Port
              </button>
            </div>
            <span className="am-tb-divider" />
            <div className="am-tb-group">
              <span className="am-tb-label">{tr('导出全部', 'All')}:</span>
              <button type="button" className="am-btn am-btn-sm" disabled={!result.assets.length} onClick={() => exportAs(result.assets, 'csv', 'all')}>
                <Icon name="download" size={13} /> CSV
              </button>
              <button type="button" className="am-btn am-btn-sm" disabled={!result.assets.length} onClick={() => exportAs(result.assets, 'json', 'all')}>
                <Icon name="download" size={13} /> JSON
              </button>
            </div>
            <span className="am-tb-spacer" />
            {selectedAssets.length > 0 && (
              <>
                <span className="am-selected-pill">{tr(`已选择 ${selectedAssets.length} 条`, `${selectedAssets.length} selected`)}</span>
                <button type="button" className="am-linkbtn" onClick={() => setSelected(new Set())}>
                  {tr('清除选择', 'Clear')}
                </button>
              </>
            )}
            <span className="am-local-note" title={tr('漏洞运营本地资产库当前登记的资产数', 'Assets currently registered in the local Vulnerability Ops registry')}>
              {tr('本地资产库', 'Local registry')} <b>{localCount ?? '—'}</b> {tr('条', '')}
            </span>
          </div>

          {statsOpen && stats && (
            <div className="am-stats">
              <div className="am-stat-card">
                <h3 className="am-stat-title">{tr('按来源引擎', 'By engine')}</h3>
                <div className="am-stat-list">
                  {stats.engines.map((row) => {
                    const max = Math.max(1, ...stats.engines.map((item) => item.value));
                    return (
                      <div key={row.label} className="am-stat-row" data-engine="true" style={{ '--eng': row.eng } as React.CSSProperties}>
                        <div className="am-stat-top">
                          <span className="am-stat-name">{row.label}</span>
                          <span className="am-stat-count">{row.value.toLocaleString()}</span>
                        </div>
                        <div className="am-stat-track">
                          <div className="am-stat-fill" style={{ width: `${(row.value / max) * 100}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="am-stat-card">
                <h3 className="am-stat-title">{tr('按国家 / 地区', 'By country / region')}</h3>
                {stats.geos.length ? (
                  <div className="am-stat-list">
                    {stats.geos.map((row) => (
                      <div key={row.label} className="am-stat-row">
                        <div className="am-stat-top">
                          <span className="am-stat-name" title={row.label}>
                            {row.label}
                          </span>
                          <span className="am-stat-count">{row.value}</span>
                        </div>
                        <div className="am-stat-track">
                          <div className="am-stat-fill" style={{ width: `${(row.value / stats.maxGeo) * 100}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="am-stat-empty">{tr('本页结果未返回地理字段', 'No geo fields in this page')}</p>
                )}
              </div>
              <div className="am-stat-card">
                <h3 className="am-stat-title">{tr('按服务 / 端口', 'By service / port')}</h3>
                {stats.services.length ? (
                  <div className="am-stat-list">
                    {stats.services.map((row) => (
                      <div key={row.label} className="am-stat-row">
                        <div className="am-stat-top">
                          <span className="am-stat-name" title={row.label}>
                            {row.label}
                          </span>
                          <span className="am-stat-count">{row.value}</span>
                        </div>
                        <div className="am-stat-track">
                          <div className="am-stat-fill" style={{ width: `${(row.value / stats.maxService) * 100}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="am-stat-empty">{tr('本页结果未返回服务字段', 'No service fields in this page')}</p>
                )}
              </div>
            </div>
          )}

          <div className="am-table-wrap">
            <table className="am-table">
              <thead>
                <tr>
                  <th className="am-col-pick">
                    <input
                      ref={pickAllRef}
                      type="checkbox"
                      className="am-checkbox"
                      aria-label={tr('选择本页全部资产', 'Select all assets on this page')}
                      checked={allSelected}
                      disabled={!result.assets.length}
                      onChange={toggleAll}
                    />
                  </th>
                  <th className="am-col-addr">{tr('资产地址 (IP:Port / URL)', 'Asset address (IP:Port / URL)')}</th>
                  <th className="am-col-title">{tr('网站标题 / 域名', 'Title / Domain')}</th>
                  <th className="am-col-fps">{tr('服务与组件指纹', 'Service & fingerprints')}</th>
                  <th className="am-col-geo">{tr('地理与归属', 'Geo & ownership')}</th>
                  <th className="am-col-src">{tr('来源引擎', 'Engine')}</th>
                  <th className="am-col-act">{tr('操作', 'Actions')}</th>
                </tr>
              </thead>
              <tbody>
                {result.assets.map((asset) => {
                  const isSynced = synced.has(asset.address.toLowerCase());
                  const isBusy = busy.has(asset.address);
                  const syncError = syncErrors[asset.address];
                  const fps = [asset.service, ...asset.products].filter(Boolean);
                  const geo = geoLine(asset);
                  return (
                    <tr key={asset.key}>
                      <td className="am-col-pick">
                        <input
                          type="checkbox"
                          className="am-checkbox"
                          aria-label={tr(`选择 ${asset.address}`, `Select ${asset.address}`)}
                          checked={selected.has(asset.key)}
                          onChange={() => toggleRow(asset.key)}
                        />
                      </td>
                      <td>
                        <div className="am-addr">
                          <span className="am-addr-text" title={asset.address}>
                            {asset.address}
                          </span>
                          <button type="button" className="am-iconbtn" title={tr('复制地址', 'Copy address')} onClick={() => void copyText(asset.address)}>
                            <Icon name="copy" size={13} />
                          </button>
                          <a className="am-iconbtn" href={asset.url} target="_blank" rel="noreferrer" title={tr('打开资产', 'Open asset')}>
                            <Icon name="external-link" size={13} />
                          </a>
                        </div>
                        {asset.status > 0 && (
                          <span className="am-http" data-tone={HTTP_TONE(asset.status)}>
                            HTTP {asset.status}
                          </span>
                        )}
                      </td>
                      <td>
                        <div className="am-title-cell">
                          <span className="am-site-title" data-empty={!asset.title} title={asset.title}>
                            {asset.title || '—'}
                          </span>
                          <span className="am-site-domain" title={asset.domain}>
                            {asset.domain || '—'}
                          </span>
                        </div>
                      </td>
                      <td>
                        {fps.length ? (
                          <div className="am-fps">
                            {fps.slice(0, 4).map((item, index) => (
                              <span key={`${item}-${index}`} className="am-fp" data-primary={index === 0} title={item}>
                                {item}
                              </span>
                            ))}
                            {fps.length > 4 && <span className="am-fp-more">+{fps.length - 4}</span>}
                          </div>
                        ) : (
                          <span className="am-empty-cell">—</span>
                        )}
                      </td>
                      <td>
                        <div className="am-geo">
                          <span className="am-geo-line" title={geo}>
                            {geo || '—'}
                          </span>
                          <span className="am-org-line" title={asset.org}>
                            {asset.org || '—'}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div className="am-srcs">
                          {asset.sources.map((id) => (
                            <span key={id} className="am-src" style={{ '--eng': ENGINES[id].color } as React.CSSProperties}>
                              <img src={LOGOS[id]} alt="" />
                              {ENGINES[id].name}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="am-col-act">
                        {isBusy ? (
                          <button type="button" className="am-btn am-btn-sm am-sync" disabled>
                            <span className="am-spinner" /> {tr('同步中…', 'Syncing…')}
                          </button>
                        ) : isSynced ? (
                          <span className="am-synced">
                            <Icon name="check" size={13} /> {tr('已同步', 'Synced')}
                          </span>
                        ) : (
                          <button
                            type="button"
                            className="am-btn am-btn-sm am-sync"
                            data-error={Boolean(syncError)}
                            title={syncError || tr('同步到本地资产库（漏洞运营 · 资产目录）', 'Sync to the local asset registry')}
                            onClick={() => void syncOne(asset)}
                          >
                            <Icon name={syncError ? 'refresh-cw' : 'database'} size={13} />
                            {syncError ? tr('重试同步', 'Retry') : tr('同步到本地资产', 'Sync to local assets')}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {!result.assets.length && (
              <div className="am-empty">
                <Icon name="inbox" size={30} />
                <span>
                  {searching
                    ? tr('正在重新查询…', 'Refreshing…')
                    : errorIds.length
                      ? tr('启用的引擎暂时都没有返回结果，请先处理上方提示或切换引擎后重试。', 'No engine returned results. Resolve the alerts above or switch engines.')
                      : tr('没有命中的资产，请调整查询语法、范围或切换引擎后重试。', 'No hits. Adjust the query, scope or engines and try again.')}
                </span>
                <small>
                  {tr('当前查询：', 'Query: ')}“{result.query}” · {tr('引擎：', 'Engines: ')}
                  {result.providers.map((id) => ENGINES[id].name).join(' / ')}
                </small>
              </div>
            )}
          </div>

          <div className="am-foot">
            <span>
              {tr('第', 'Page')} <b>{result.page}</b> {tr('页', '')} · {tr('每页', 'per page')} {result.size} {tr('条', '')} ·{' '}
              {tr('查询', 'Query')}：<b>{result.query}</b>
            </span>
            <div className="am-pager">
              <button
                type="button"
                className="am-btn am-btn-sm"
                disabled={result.page <= 1 || searching}
                onClick={() => {
                  const nextPage = result.page - 1;
                  setPage(nextPage);
                  void runSearch({ pageNo: nextPage });
                }}
              >
                <Icon name="chevron-left" size={13} /> {tr('上一页', 'Previous')}
              </button>
              <span className="am-pager-info">{result.page}</span>
              <button
                type="button"
                className="am-btn am-btn-sm"
                disabled={!hasMore || searching}
                onClick={() => {
                  const nextPage = result.page + 1;
                  setPage(nextPage);
                  void runSearch({ pageNo: nextPage });
                }}
              >
                {tr('下一页', 'Next')} <Icon name="chevron-right" size={13} />
              </button>
            </div>
          </div>
        </section>
      )}

      {parseResult && (
        <div
          className="am-modal"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeParseModal();
          }}
        >
          <div className="am-dialog" role="dialog" aria-modal="true" aria-label={tr('AI 解析结果', 'AI parse result')}>
            <div className="am-dialog-head">
              <span className="am-dialog-icon">
                <Icon name="sparkles" size={17} />
              </span>
              <div>
                <h2 className="am-dialog-title">{tr('AI 解析结果', 'AI parse result')}</h2>
                <span
                  className="am-dialog-engine"
                  style={{ '--eng': ENGINES[parseResult.engine].color } as React.CSSProperties}
                >
                  <img src={LOGOS[parseResult.engine]} alt="" />
                  {ENGINES[parseResult.engine].name} {tr('语法', 'syntax')}
                </span>
              </div>
            </div>
            <p className="am-dialog-sub">
              {tr(
                '已根据你的描述生成查询语法。可直接修改下方文本，确认无误后填入查询框并执行。',
                'Syntax generated from your description. Edit it below, then fill the query box and run.',
              )}
            </p>
            {parseResult.explanation && (
              <div className="am-dialog-explain">
                <b>{tr('解析说明：', 'Why: ')}</b>
                {parseResult.explanation}
              </div>
            )}
            {parseResult.warnings.length > 0 && (
              <ul className="am-dialog-warn">
                {parseResult.warnings.map((warning, index) => (
                  <li key={index}>{warning}</li>
                ))}
              </ul>
            )}
            <textarea
              className="am-dialog-textarea"
              aria-label={tr('解析后的查询语法', 'Parsed query syntax')}
              value={parseResult.draft}
              rows={3}
              spellCheck={false}
              autoFocus
              onChange={(e) => setParseResult({ ...parseResult, draft: e.target.value })}
            />
            <p className="am-dialog-note">
              {tr(
                `语法按 ${ENGINES[parseResult.engine].name} 生成；聚合查询时会发送给当前已启用的全部引擎，字段不兼容时可在查询框继续微调，或只保留该引擎后重试。`,
                `Generated for ${ENGINES[parseResult.engine].name}; it is sent to every enabled engine. Fine-tune the syntax or keep only that engine if fields differ.`,
              )}
            </p>
            <div className="am-dialog-foot">
              <button type="button" className="am-btn am-btn-sm" onClick={closeParseModal}>
                {tr('取消', 'Cancel')}
              </button>
              <button type="button" className="am-btn am-btn-sm" onClick={() => applyParsed(false)}>
                {tr('仅填入查询框', 'Fill only')}
              </button>
              <button type="button" className="am-btn am-btn-sm am-btn-primary" onClick={() => applyParsed(true)}>
                <Icon name="search" size={13} /> {tr('确认并查询', 'Confirm & search')}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="am-toast" role="status" data-tone={toast.tone}>
          {toast.text}
        </div>
      )}
    </div>
  );
}
