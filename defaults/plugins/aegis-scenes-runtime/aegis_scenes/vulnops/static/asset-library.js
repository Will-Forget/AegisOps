const assetPalettes = [
  { id: 'identity', accent: '#8b72ad', soft: '#f5effa', pattern: /认证|身份|账号|auth|identity|sso/i },
  {
    id: 'database',
    accent: '#ad8b4e',
    soft: '#faf5e9',
    pattern: /数据库|数据仓库|数据库|mysql|postgres|redis|database/i,
  },
  {
    id: 'network',
    accent: '#5198a5',
    soft: '#edf8fa',
    pattern: /网关|网络|防火墙|交换机|vpn|gateway|firewall/i,
  },
  { id: 'web', accent: '#5c88ba', soft: '#eef5fc', pattern: /门户|网站|web|portal|官网/i },
  {
    id: 'server',
    accent: '#7680b4',
    soft: '#f1f2fb',
    pattern: /服务器|主机|集群|云平台|server|host|cluster/i,
  },
  { id: 'business', accent: '#599b8c', soft: '#edf8f4', pattern: /业务|订单|支付|办公|应用|app|oa|erp/i },
];
function assetPalette(a) {
  const selected = assetPalettes.find((p) => p.id === a.icon);
  if (selected) return selected;
  const text = String(a.name || '');
  const matched = assetPalettes.find((p) => p.pattern.test(text));
  if (matched) return matched;
  let hash = 0;
  for (const ch of text) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return assetPalettes[hash % assetPalettes.length];
}
const assetIconColors = {
  identity: '#7c3aed',
  database: '#e99a08',
  network: '#009bc1',
  web: '#2474ef',
  server: '#5554e8',
  business: '#00a578',
};
function assetThemeAttrs(a) {
  const p = assetPalette(a);
  return `data-asset-theme="${p.id}" style="--asset-accent:${p.accent};--asset-soft:${p.soft};--asset-icon-color:${assetIconColors[p.id]}"`;
}

let assetMarkId = 0;
function assetIdentity(a) {
  const kind = assetPalette(a).id,
    id = 'asset-mark-' + ++assetMarkId;
  const tones = {
    identity: ['#b965ff', '#6028d9'],
    database: ['#ffc243', '#ed7900'],
    network: ['#26d7dc', '#007fae'],
    web: ['#51b4ff', '#2053e8'],
    server: ['#9581ff', '#4334d5'],
    business: ['#39d9a1', '#00956c'],
  };
  const t = tones[kind] || tones.business,
    paint = `url(#${id})`;
  const shapes = {
    business: `<circle cx="16" cy="16" r="5.2" fill="#1455a5"/><path d="M16 1c9 0 15 8 14 15-2-5-7-8-13-7-4 0-7-2-7-4s3-4 6-4Z" fill="${paint}"/><path d="M29 19c-3 9-12 14-19 10 6 0 10-4 11-10 1-4 4-6 6-5s3 3 2 5Z" fill="#55b746"/><path d="M8 28C0 23-1 13 4 7c-1 6 1 11 7 14 3 2 4 5 3 7s-4 2-6 0Z" fill="#008d82"/><path d="M17 3c5 0 9 3 11 7-4-3-8-4-12-3Z" fill="#a3e981"/>`,
    server: `<path d="M2 7 16 1l14 6-14 7Z" fill="${paint}"/><path d="M2 12 16 19l14-7v6l-14 7-14-7Z" fill="#3532a3"/><path d="m2 22 14 7 14-7v5l-14 5-14-5Z" fill="#7270e9"/><path d="m16 1 14 6-14 7-7-3 14-5Z" fill="#b4a4ff"/><path d="m16 19 14-7v6l-14 7Z" fill="#20bcd4"/>`,
    web: `<circle cx="16" cy="16" r="12.5" fill="#144db5"/><path d="M5 10C11 0 24 1 29 10c-8-4-16-4-24 0Z" fill="#4ac2fa"/><path d="M1 15c7-7 21-8 30-2l-2 5c-8-5-19-4-26 1Z" fill="${paint}"/><path d="M3 22c8 4 17 3 25-1-5 12-20 14-25 1Z" fill="#1878dd"/><path d="M21 3c5 7 4 19-3 26 3-10 3-18-1-26Z" fill="#a6edff" opacity=".9"/><path d="M3 17c8-5 19-5 27-1" fill="none" stroke="#fff" stroke-width="1.3"/>`,
    network: `<path d="m12 3 6 4-8 5v9l-7-4V8Z" fill="#123b72"/><path d="m20 29-6-4 8-5v-9l7 4v9Z" fill="#12b5cd"/><path d="m3 20 9 6 8-5-6-4-3 2-8-5Z" fill="#00a3bf"/><path d="m29 12-9-6-8 5 6 4 3-2 8 5Z" fill="#50daec"/><path d="m12 3 6 4-4 3-6-4Z" fill="#72e8eb"/><path d="m20 29-6-4 4-3 6 4Z" fill="#176ba5"/>`,
    database: `<path d="M3 10c0-8 26-8 26 0v12c0 10-26 10-26 0Z" fill="#173a68"/><ellipse cx="16" cy="9" rx="13" ry="6" fill="${paint}"/><ellipse cx="16" cy="8" rx="8" ry="3" fill="#fff4c9"/><path d="M3 14c6 5 20 5 26 0v5c-6 5-20 5-26 0Z" fill="#ffae20"/><path d="M3 23c6 5 20 5 26 0v4c-6 6-20 6-26 0Z" fill="#f18b10"/><path d="M24 5c3 2 4 5 1 7v14l4-3V10Z" fill="#ffd75e" opacity=".8"/>`,
    identity: `<path d="m16 1 13 6v9c0 7-13 15-13 15S3 23 3 16V7Z" fill="#39247f"/><path d="m16 1 13 6v9c0 7-13 15-13 15V9L7 5Z" fill="${paint}"/><path d="m6 8 6-3 4 2-6 3v7c0 3 3 6 6 9v3C10 25 6 21 6 17Z" fill="#c9b6ff"/><circle cx="18" cy="12" r="4" fill="#ffd56a"/><path d="m17 14-5 8 3 2 2-3 2 1 2-3-2-2 1-2Z" fill="#ffd56a"/>`,
  };
  const labels = {
    identity: '身份认证系统',
    database: '数据库',
    network: '网络网关',
    web: 'Web 门户',
    server: '服务器集群',
    business: '业务应用',
  };
  return `<svg class="asset-system-icon asset-brand-mark" data-asset-icon="${kind}" viewBox="0 0 32 32" fill="none" role="img" aria-label="${labels[kind] || '资产系统'}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${t[0]}"/><stop offset="1" stop-color="${t[1]}"/></linearGradient></defs>${shapes[kind] || shapes.business}</svg>`;
}

function cardMembers(card, assets) {
  const ids = new Set(card.asset_ids);
  return assets.filter((a) => ids.has(a.id));
}
function cardEmblem(a) {
  return `<span class="ac-emblem">${assetIdentity(a)}</span>`;
}
function cardHeading(a, subtitle) {
  return `<div class="ac-head">${cardEmblem(a)}<div><strong>${esc(a.name)}</strong><small>${esc(subtitle)}</small></div></div>`;
}
function cardGroups(cards, assets) {
  const linked = new Set(cards.flatMap((c) => c.asset_ids));
  return [
    ...cards.map((c) => ({ ...c, members: cardMembers(c, assets) })),
    ...assets.filter((a) => !linked.has(a.id)).map((a) => ({ ...a, solo: true, members: [a] })),
  ];
}

function endpointsOf(asset) {
  return asset?.endpoints?.length
    ? asset.endpoints
    : [{ id: asset ? 'main' : '', legacy: asset?.address || '' }];
}
function endpointTitle(e) {
  const host = e.ip?.includes(':') ? `[${e.ip}]` : e.ip;
  return [e.domain, host, e.legacy].filter(Boolean).join(' · ') + (e.port ? `:${e.port}` : '');
}
function addressSummary(a) {
  const rows = endpointsOf(a);
  return endpointTitle(rows[0]) + (rows.length > 1 ? `  +${rows.length - 1} 个地址` : '');
}
function actionLogo(kind) {
  const svg = {
    grid: '<rect width="10" height="10" x="1" y="1" rx="3" fill="#416ee8"/><rect width="10" height="10" x="13" y="1" rx="3" fill="#44b5fa"/><rect width="10" height="10" x="1" y="13" rx="3" fill="#1db8aa"/><rect width="10" height="10" x="13" y="13" rx="3" fill="#795de6"/>',
    shield:
      '<path fill="#257ce6" d="M12 1 22 5v7q0 7-10 11Q2 19 2 12V5Z"/><path fill="#42c6f4" d="M12 1v22Q2 19 2 12V5Z"/><path stroke="white" stroke-width="2.4" fill="none" d="m6 11 4 4 8-7"/>',
    box: '<path fill="#22c5a6" d="m12 1 11 6-11 5L1 7Z"/><path fill="#2587dd" d="m1 9 10 5v9L1 18Z"/><path fill="#13a597" d="m23 9-10 5v9l10-5Z"/>',
    clock:
      '<circle fill="#8d63ec" cx="12" cy="12" r="11"/><path fill="#6d46d0" d="M12 1A11 11 0 0 1 23 12H12Z"/><path fill="none" stroke="white" stroke-width="2.4" stroke-linecap="round" d="M12 5v7l5 3"/>',
    refresh:
      '<path fill="#2887ec" d="M3 9A10 10 0 0 1 19 5l3-3v9h-9l3-3q-6-5-10 2Z"/><path fill="#18ac96" d="M21 15A10 10 0 0 1 5 19l-3 3v-9h9l-3 3q6 5 10-2Z"/>',
    search:
      '<path fill="#5045cd" d="m14 18 4-4 6 6-4 4z"/><circle fill="#3489f2" cx="10" cy="10" r="9"/><path fill="white" d="M10 3q1 6 7 7-6 1-7 7-1-6-7-7 6-1 7-7"/>',
    plus: '<rect fill="#168978" x="1" y="1" rx="7" width="22" height="22"/><path fill="#25b7a4" d="M1 8q0-7 7-7h9q6 0 6 6L1 17Z"/><path stroke="white" stroke-linecap="round" stroke-width="2.6" d="M6 12h12M12 6v12"/>',
    card: '<rect fill="#ad93fc" x="1" y="2" width="18" height="14" rx="4"/><rect fill="#7051d9" x="4" y="6" width="19" height="16" rx="4"/><path stroke="white" stroke-width="2.4" d="M9 14h9m-4.5-4.5v9"/>',
    download:
      '<path d="M9 1h6v9h5l-8 8-8-8h5Z" fill="#276ce0"/><path d="M2 16v6h20v-6h-4v3H6v-3Z" fill="#138c82"/>',
    calendar:
      '<rect x="2" y="3" width="20" height="19" rx="5" fill="#368bfa"/><path fill="#ec6654" d="M2 9V7q0-4 5-4h10q5 0 5 4v2Z"/><path stroke="white" stroke-width="2" stroke-linecap="round" d="M7 2v3m10-3v3M7 13h3m4 0h3M7 17h3"/>',
    impact:
      '<rect width="17" height="19" x="1" y="1" rx="4" fill="#3886eb"/><path stroke="white" stroke-width="2" d="M5 6h9M5 10h5M5 14h3"/><path stroke="#287277" stroke-width="3" d="m18 18 5 5"/><circle cx="15" cy="15" r="6" fill="#12b99e"/><path d="m12 15 2 2 4-4" fill="none" stroke="white" stroke-width="1.8"/>',
  };
  return svg[kind]
    ? `<svg class="icon ac-action" data-mark="${kind}" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" style="stroke:none">${svg[kind]}</svg>`
    : '';
}
