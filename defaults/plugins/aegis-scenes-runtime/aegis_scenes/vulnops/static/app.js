'use strict';
const sceneEnglish=()=>document.documentElement.lang.startsWith("en");
const sceneTranslations={"新增按发现日期 · 关闭按当前关闭日期":"Discoveries use the discovery date · closures use the latest close date","登记漏洞后，自动展示发现与关闭趋势":"Add records to see discoveries and closures","暂无趋势数据":"No trend data","天":"days","项":"items","日均":"Daily average","峰值":"Peak","新增":"Discovered","持续跟踪风险流入与整改产出":"Track discoveries and remediation over time","漏洞发现与关闭趋势":"Discovery and closure trend","新增漏洞总量":"Vulnerabilities discovered","整改进度":"Remediation progress","运营总览":"Overview","漏洞台账":"Vulnerability register","资产目录":"Asset inventory","操作审计":"Audit log","漏洞运营功能":"Vulnerability operations","安全工作空间":"Security workspace","掌握风险全貌，让每一项整改都有进展。":"Track risk and remediation progress.","OVERVIEW / 风险与整改":"OVERVIEW / RISK & REMEDIATION","REGISTER / 风险档案":"REGISTER / RISK RECORDS","ASSETS / 风险归属":"ASSETS / RISK OWNERSHIP","AUDIT / 操作留痕":"AUDIT / HISTORY","导出台账":"Export register","登记漏洞":"Register vulnerability","累计登记漏洞":"Registered vulnerabilities","未关闭高危 / 严重":"Open high / critical","优先推进高风险漏洞整改":"Prioritize high-risk remediation","逾期未关闭":"Overdue and open","等待安全复测":"Awaiting retest","整改已提交，等待验证结果":"Remediation submitted, awaiting verification","需要关注":"Needs attention","当前无逾期":"No overdue records","查看逾期":"View overdue","当前风险分布":"Current risk distribution","仅统计未关闭漏洞":"Open vulnerabilities only","未关闭漏洞":"Open vulnerabilities","累计关闭率":"Closure rate","平均关闭周期":"Average close time","全部日期":"All dates","不限":"Any date","按发现日期筛选":"Filter by discovery date","今天":"Today","近 7 天":"Last 7 days","近 30 天":"Last 30 days","开始日期":"Start date","结束日期":"End date","选择日期":"Choose date","清除":"Clear","上个月":"Previous month","下个月":"Next month","应用筛选":"Apply filters","北京时间 · 起止日期均包含当天，留空表示不限。":"Beijing time · Both endpoints are inclusive. Leave empty for no limit.","取消":"Cancel","关闭":"Close","保存":"Save","严重":"Critical","高危":"High","中危":"Medium","低危":"Low","待分派":"Unassigned","待整改":"Pending remediation","整改中":"Remediating","待复测":"Awaiting retest","已整改的历史漏洞":"Remediated history","所有风险等级":"All risk levels","全部风险等级":"All risk levels","全部责任人":"All owners","查询":"Search","重置":"Reset","导出当前结果":"Export results","全部记录":"All records","仅逾期":"Overdue only","分配给我":"Assigned to me","搜索漏洞名称、编号、资产或 CVE":"Search name, ID, asset or CVE","漏洞名称 / 编号":"Vulnerability / ID","风险等级":"Severity","关联资产":"Related asset","责任人":"Owner","状态":"Status","整改期限":"Due date","操作":"Actions","查看详情":"View details","暂无符合条件的漏洞":"No matching vulnerabilities","上一页":"Previous","下一页":"Next","添加资产":"Add asset","搜索资产":"Search assets","搜索资产名称、域名 / IP、所属部门":"Search name, domain / IP or department","将每一项风险关联到明确的业务系统与所属部门。":"Link each risk to its business system and department.","保留关键操作与处理说明，让漏洞整改过程可追溯。":"Keep an auditable history of key actions and decisions.","刷新记录":"Refresh records","时间 / 操作人":"Time / Actor","关联漏洞":"Related vulnerability","记录内容":"Record","重新加载":"Reload","加载失败":"Loading failed"};
const ui=label=>sceneEnglish()?(sceneTranslations[label]||label):label;
const $ = (s, root = document) => root.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const roles = {admin:'系统管理员',security:'安全运营',owner:'整改负责人',viewer:'只读观察员'};
const levels = {critical:'严重',high:'高危',medium:'中危',low:'低危'};
const states = {new:'待分派',assigned:'待整改',fixing:'整改中',retest:'待复测',closed:'已整改的历史漏洞'};
const colors = {critical:'#e3665c',high:'#e9a24a',medium:'#e3c253',low:'#78aa47'};

function linkedAsset(v){
 const a={...(assets.find(a=>a.id===v.asset_id)||{}),name:v.asset_name||'未命名资产'};
 return `<div class="linked-asset" ${assetThemeAttrs(a)}><span class="linked-asset-icon">${assetIdentity(a)}</span><span class="linked-asset-copy"><span class="linked-asset-name">${esc(a.name)}</span><small>${esc(v.department||a.department||'未设置部门')}</small></span></div>`;
}

const riskPalettes={critical:['#d94f52','#fff0ef'],high:['#cf7b23','#fff4e6'],medium:['#a88116','#fff9df'],low:['#638e35','#f0f7e8']};
function riskThemeAttrs(v){const p=riskPalettes[v.severity]||riskPalettes.low;return `data-vuln-theme="${esc(v.severity)}" style="--risk-accent:${p[0]};--risk-soft:${p[1]}"`;}

const paths = {
 grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 shield:'M12 3l8 3v6c0 5-8 9-8 9S4 17 4 12V6z M8 12l3 3 5-6',
 list:'M8 5h13M8 12h13M8 19h13M3 5h.01M3 12h.01M3 19h.01',
 check:'M9 11l3 3L22 4M20 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h10',
 box:'M3 7l9-4 9 4v11l-9 4-9-4z M3 7l9 4 9-4M12 11v11',
 users:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M16 3a4 4 0 0 1 0 8M22 21v-2a4 4 0 0 0-3-3.9M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 clock:'M12 8v5l3 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
 plus:'M12 5v14M5 12h14', search:'M21 21l-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
 download:'M12 3v12m-5-5 5 5 5-5M3 15v6h18v-6',
 arrow:'M5 12h14m-5-5 5 5-5 5', alert:'M12 3l10 18H2zM12 9v5m0 3h.01',
 calendar:'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4',left:'m14 6-6 6 6 6',right:'m10 6 6 6-6 6',down:'m6 10 6 6 6-6', logout:'M9 21H3V3h6m5 4 5 5-5 5M8 12h13',
 refresh:'M20 7v5h-5M4 17v-5h5M6 6a8 8 0 0 1 13 1M5 17a8 8 0 0 0 13 1',
 file:'M14 2H4v20h16V8zM14 2v6h6M8 13h8M8 17h6', lock:'M5 10h14v11H5zM8 10V6a4 4 0 0 1 8 0v4'
};
function icon(name){return actionLogo(name)|| `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name] || paths.file}"/></svg>`;}
const brand = `<div class="brand"><div class="brand-mark">V</div><div class="brand-word">VulnOps<small>漏洞运营平台</small></div></div>`;
let assetMode='cards';
let assetSearch='', me=null, users=[], assets=[], view=new URLSearchParams(location.search).get('view')||'overview', filter={}, page=1, auditPage=1, detail=null, modalReturn=null, lastFocus=null, loadVersion=0;
const canManage=()=>['admin','security'].includes(me?.role);
const canWrite=()=>me?.role!=='viewer';
const localDate=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai'}).format(new Date());
let overviewDates={};
const dateParams=dates=>new URLSearchParams(dates).toString();
const dateLabel=dates=>dates.discovered_from===dates.discovered_to?(dates.discovered_from||ui('全部日期')):`${dates.discovered_from||ui('不限')} 至 ${dates.discovered_to||ui('不限')}`;
const overviewDateFields={discovered_from:'开始日期',discovered_to:'结束日期'};
const calendarDate=value=>new Date(`${value}T00:00:00Z`);
const calendarKey=date=>date.toISOString().slice(0,10);
const calendarLabel=new Intl.DateTimeFormat('zh-CN',{dateStyle:'full',timeZone:'UTC'});
const calendarMonth=new Intl.DateTimeFormat('zh-CN',{year:'numeric',month:'long',timeZone:'UTC'});
function overviewDateForm(){
 const fields=Object.entries(overviewDateFields).map(([key,label])=>`<div class="overview-date-field"><span id="${key}-label">${ui(label)}</span><input type="hidden" name="${key}" value="${esc(overviewDates[key]||'')}"><button type="button" class="date-field-trigger" data-date-field="${key}" aria-expanded="false" aria-controls="overview-calendar" aria-labelledby="${key}-label ${key}-value">${icon('calendar')}<span id="${key}-value"></span>${icon('down')}</button></div>`).join('');
 modal(ui('按发现日期筛选'),`<div class="overview-date-shortcuts"><button type="button" class="btn" data-overview-days="1">${ui("今天")}</button><button type="button" class="btn" data-overview-days="7">${ui("近 7 天")}</button><button type="button" class="btn" data-overview-days="30">${ui("近 30 天")}</button><button type="button" class="btn" data-overview-days="all">${ui("全部日期")}</button></div><div class="overview-date-fields">${fields}</div><section id="overview-calendar" class="overview-calendar" aria-label="${ui("选择日期")}" hidden></section>`, 'overview-date-form',ui('应用筛选'),ui('北京时间 · 起止日期均包含当天，留空表示不限。'));
 bindCalendar($('#overview-date-form'),overviewDateFields);
}
function bindCalendar(form,fieldNames){
 const panel=form.querySelector('#overview-calendar');
 const limit=()=>key==='due_date'?'9999-12-31':localDate();
 const triggers=[...form.querySelectorAll('[data-date-field]')];
 let key='',cursor=localDate();
 const sync=()=>{for(const trigger of triggers){const name=trigger.dataset.dateField;trigger.querySelector(`#${name}-value`).textContent=form.elements[name].value||(name==='due_date'?ui('按风险等级自动计算'):ui('不限'));trigger.setAttribute('aria-expanded',String(key===name));}};
 const close=(focus=false)=>{const trigger=triggers.find(x=>x.dataset.dateField===key);key='';panel.hidden=true;sync();if(focus)trigger?.focus();};
 function draw(focusSelector){
  const max=limit(),month=calendarDate(cursor);month.setUTCDate(1);
  const start=month.toISOString().slice(0,7),gap=(month.getUTCDay()+6)%7,next=new Date(month);next.setUTCMonth(next.getUTCMonth()+1);
  const count=Math.round((next-month)/86400000),selected=form.elements[key].value;
  const cells=Array.from({length:count},(_,i)=>{const value=`${start}-${String(i+1).padStart(2,'0')}`;return `<button type="button" class="date-cell" data-date-value="${value}" aria-label="${esc(calendarLabel.format(calendarDate(value)))}" aria-pressed="${value===selected}" tabindex="${value===cursor?0:-1}"${value===localDate()?' aria-current="date"':''}${value>max?' disabled':''}>${i+1}</button>`;}).join('');
  panel.innerHTML=`<div class="overview-calendar-header"><div><small>${sceneEnglish()?'Select '+ui(fieldNames[key]):'选择'+fieldNames[key]}</small><strong aria-live="polite">${(sceneEnglish()?new Intl.DateTimeFormat('en-US',{year:'numeric',month:'long',timeZone:'UTC'}):calendarMonth).format(month)}</strong></div><div class="overview-calendar-nav"><button type="button" aria-label="${ui("上个月")}" data-date-month="-1"${start==='0001-01'?' disabled':''}>${icon('left')}</button><button type="button" aria-label="${ui("下个月")}" data-date-month="1"${start>=max.slice(0,7)?' disabled':''}>${icon('right')}</button></div></div><div class="overview-calendar-grid" role="group" aria-label="日期">${(sceneEnglish()?['Mon','Tue','Wed','Thu','Fri','Sat','Sun']:[...'一二三四五六日']).map(d=>`<span aria-hidden="true">${d}</span>`).join('')}${'<span aria-hidden="true"></span>'.repeat(gap)}${cells}</div><div class="overview-calendar-footer"><button type="button" data-date-value="" ${key==='discovered_at'?'hidden':''}>${ui("清除")}</button><button type="button" data-date-value="${localDate()}">${ui("今天")}</button></div>`;
  if(focusSelector) (panel.querySelector(`${focusSelector}:not(:disabled)`)||panel.querySelector('.date-cell[tabindex="0"]'))?.focus();
 }
 function moveMonth(delta){const day=calendarDate(cursor),index=day.getUTCDate();day.setUTCDate(1);day.setUTCMonth(day.getUTCMonth()+delta);const end=new Date(day);end.setUTCMonth(end.getUTCMonth()+1,0);day.setUTCDate(Math.min(index,end.getUTCDate()));return calendarKey(day);}
 for(const trigger of triggers)trigger.addEventListener('click',()=>{const name=trigger.dataset.dateField;if(key===name)return close();key=name;cursor=form.elements[key].value||localDate();panel.hidden=false;sync();draw('.date-cell[tabindex="0"]');panel.scrollIntoView({block:'nearest'});});
 panel.addEventListener('click',e=>{
  const control=e.target.closest('button');if(!control)return;
  if(control.hasAttribute('data-date-value')){form.elements[key].value=control.dataset.dateValue;close(true);}
  else if(control.dataset.dateMonth){cursor=moveMonth(Number(control.dataset.dateMonth));if(cursor>limit())cursor=limit();draw(`[data-date-month="${control.dataset.dateMonth}"]`);}
 });
 form.addEventListener('keydown',e=>{
  if(!key)return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close(true);return;}
  if(!e.target.matches('.date-cell'))return;
  const d=calendarDate(e.target.dataset.dateValue),weekday=(d.getUTCDay()+6)%7;
  if(d.getUTCFullYear()===1&&d.getUTCMonth()===0&&e.key==='PageUp')return;
  const offsets={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7,Home:-weekday,End:6-weekday};
  if(e.key==='PageUp'||e.key==='PageDown')cursor=moveMonth(e.key==='PageUp'?-1:1);
  else if(Object.hasOwn(offsets,e.key)){d.setUTCDate(d.getUTCDate()+offsets[e.key]);cursor=calendarKey(d);}
  else return;
  e.preventDefault();cursor=cursor<'0001-01-01'?'0001-01-01':cursor>limit()?limit():cursor;draw('.date-cell[tabindex="0"]');
 });
 form.addEventListener('input',()=>close());form.addEventListener('close-choices',()=>close());form.addEventListener('change',()=>close());
 sync();
}
const stamp=v=>v?new Date(v).toLocaleString('zh-CN',{hour12:false,timeZone:'Asia/Shanghai'}):'—';
function toast(message){$('#toast').textContent=message;$('#toast').classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('#toast').classList.remove('show'),3500);}
async function api(url, options={}){
 const config={...options,headers:{'X-Requested-With':'VulnOps',...options.headers}};
 if(options.body && !(options.body instanceof FormData)){config.headers['Content-Type']='application/json';config.body=JSON.stringify(options.body);}
 const res=await fetch('/api/scenes/vulnops/api'+url,config);
 if(!res.ok){let data;try{data=await res.json();}catch{data={detail:await Promise.resolve('请求失败，请稍后重试')};}
  const message=Array.isArray(data.detail)?data.detail.map(x=>`${x.loc.slice(1).join('.')}: ${x.msg}`).join('；'):data.detail || '操作失败';
  if(res.status===401&&me){me=null;closeOverlay();auth(false);}
  throw new Error(message);
 }
 return res.json();
}
function level(v){return `<span class="badge severity-${esc(v)}"><i></i>${levels[v]?ui(levels[v]):esc(v)}</span>`;}
function state(v){return `<span class="badge status-${esc(v)}">${states[v]?ui(states[v]):esc(v)}</span>`;}
function ownerCell(v){const name=v.owner_name;return `<span class="owner-label ${name?'':'is-unassigned'}"><span class="owner-monogram" aria-hidden="true">${name?esc([...name][0].toUpperCase()):'—'}</span><span>${esc(name||'待分派')}</span></span>`;}
function due(v){return `<div class="deadline ${v.overdue_days?'is-overdue':''}">${v.overdue_days?`<span class="deadline-alert">逾期 ${v.overdue_days} 天</span>`:''}<span class="deadline-date"><svg aria-hidden="true" viewBox="0 0 16 16"><rect x="2.5" y="3.5" width="11" height="10" rx="2"/><path d="M5 2v3m6-3v3M3 7h10"/></svg>${esc(v.due_date||'未设置期限')}</span>${v.status==='closed'?'<small>已完成复测</small>':''}</div>`;}

function options(values, selected, placeholder){return `${placeholder?`<option value="">${placeholder}</option>`:''}`+Object.entries(values).map(([v,t])=>`<option value="${esc(v)}" ${String(v)===String(selected)?'selected':''}>${esc(t)}</option>`).join('');}
function ownerOptions(selected, optional=true){return options(Object.fromEntries(users.filter(u=>u.active&&u.role!=='viewer').map(u=>[u.id,`${u.name} · ${u.department||roles[u.role]}`])),selected,optional?'暂不分派':null);}
function empty(title,text,button=''){return `<div class="empty"><div class="empty-icon">${icon('shield')}</div><h3>${esc(title)}</h3><p>${esc(text)}</p>${button}</div>`;}
function btn(label,action,primary=false,ic='',extra=''){return `<button class="btn ${primary?'primary':''}" data-action="${action}" ${extra}>${ic?icon(ic):''}${ui(label)}</button>`;}
function auth(setup){
 $('#app').innerHTML=`<div class="auth"><aside class="auth-aside">${brand}<div class="auth-message"><div class="eyebrow">VISIBILITY. OWNERSHIP. RESOLUTION.</div><h1>看见每一处风险，<br>推动每一次<em>修复。</em></h1><p>从发现到复测，用一份清晰的漏洞台账，连接资产、责任人与整改进展。</p><div class="auth-flow"><span>发现风险</span>→<span>跟进整改</span>→<span>复测闭环</span></div></div><footer>VULNOPS / SECURITY OPERATIONS</footer></aside><main class="auth-form-wrap"><form class="auth-form" id="auth-form" data-setup="${setup}"><div class="eyebrow">${setup?'GET STARTED':'WELCOME BACK'}</div><h2>${setup?'创建你的运营空间':'登录工作空间'}</h2><p class="subtitle">${setup?'首次使用，请设置管理员账号。':'继续跟进漏洞与整改进度。'}</p><div class="error" role="alert"></div>${setup?'<label class="field">管理员姓名<input name="name" autocomplete="name" required maxlength="60" placeholder="你的姓名"></label>':''}<label class="field">账号<input name="username" autocomplete="username" required maxlength="60" placeholder="输入账号"></label><label class="field">密码<input name="password" type="password" autocomplete="${setup?'new-password':'current-password'}" required ${setup?'minlength="10"':''} maxlength="128" placeholder="${setup?'设置至少 10 位密码':'输入密码'}"></label><button class="btn primary" type="submit">${setup?'创建并进入系统':'登录系统'} ${icon('arrow')}</button><div class="auth-foot">${setup?'管理员可创建安全运营、整改负责人和只读账号。':'账号由系统管理员分配 · 会话有效期 8 小时'}</div></form></main></div>`;
 $('#auth-form input')?.focus();
}
async function boot(){try{try{me=await api('/me');await start();}catch{auth(false);}}catch(e){$('#app').innerHTML=empty('服务暂时不可用',e.message,btn('重试','reload',true));}}
async function start(){[users,assets]=await Promise.all([api('/users'),api('/assets')]);view=new URLSearchParams(location.search).get('view')||'overview';filter={};page=1;shell();await render();const vid=Number(new URLSearchParams(location.search).get('vulnerability'));if(vid>0)await showDetail(vid);}
function shell(){
 const nav=[['overview','grid','运营总览'],['ledger','shield','漏洞台账'],['assets','box','资产目录'],...(canManage()?[['audit','clock','操作审计']]:[])];
 $('#app').innerHTML=`<div class="shell"><aside class="sidebar">${brand}<div class="nav-label">WORKSPACE</div><nav>${nav.map(([id,ic,title])=>`<button class="nav-btn ${view===id?'active':''}" data-view="${id}" title="${ui(title)}">${icon(ic)}<span>${ui(title)}</span></button>`).join('')}</nav><div class="sidebar-bottom"><div class="workspace-note"><strong><i class="status-dot"></i>风险有记录，整改有闭环</strong>发现 → 分派 → 整改 → 复测<br>所有进展，都有迹可循。</div></div></aside><main class="main"><header class="topbar"><div class="crumb">安全工作空间 <span>/</span> <span id="crumb-title">${ui("运营总览")}</span></div><div class="profile"><div class="avatar">${esc(me.name.slice(0,1))}</div><div class="profile-text">${esc(me.name)}<small>${ui(roles[me.role])}</small></div></div></header><div class="page-head ops-heading"><div class="scene-page-brand"><img class="scene-page-logo" src="/api/scenes/assistant/logos/vulnops.svg" alt=""><div><div class="ws-kicker">VULNERABILITY OPERATIONS</div><h1>${sceneEnglish()?'Vulnerability operations':'漏洞运营'}</h1></div></div><div class="actions" id="ops-actions"></div></div><div class="scene-tab-wrap"><nav class="scene-tabs" aria-label="${ui("漏洞运营功能")}">${nav.map(([id,ic,title])=>`<button type="button" class="scene-tab ${view===id?'active':''}" data-view="${id}" aria-pressed="${view===id}">${icon(ic)}<span>${ui(title)}</span></button>`).join('')}</nav></div><div class="content" id="content"></div></main></div>`;
}
function head(actions=''){return `<template id="ops-tools">${actions}</template>`;}
let trendRevealObserver;
function observeTrendReveal(series){
 trendRevealObserver?.disconnect();
 trendRevealObserver=null;
 if(!series||!('IntersectionObserver' in window))return;
 // Pause at the first frame until the plot scrolls into view, including in embedded scenes.
 series.dataset.revealPending='';
 const observer=new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting)return;
  delete series.dataset.revealPending;
  observer.disconnect();
  if(trendRevealObserver===observer)trendRevealObserver=null;
 });
 trendRevealObserver=observer;
 observer.observe(series);
}
async function render(){
 if(view==='users')view='overview';
 const token=++loadVersion;
 document.querySelectorAll('[data-view]').forEach(x=>{x.classList.toggle('active',x.dataset.view===view);x.setAttribute('aria-pressed',String(x.dataset.view===view));});
 const url=new URL(location.href);url.searchParams.set('view',view);history.replaceState(history.state,'',url);
 parent.postMessage({type:'aegis:vuln-view',view},location.origin);

 const names={overview:'运营总览',ledger:'漏洞台账',remediation:'漏洞台账',assets:'资产目录',audit:'操作审计'};
 $('#crumb-title').textContent=ui(names[view]);
 try{
  let html='';
  if(view==='overview'){const q=dateParams(overviewDates);html=overview(await api('/dashboard'+(q?'?'+q:'')));}
  if(['ledger','remediation'].includes(view)) html=ledger(await api('/vulnerabilities?'+query()));
  if(view==='assets'){[catalogAssets,businessCards]=await Promise.all([api('/assets'),api('/asset-cards')]);html=assetPage();}
  if(view==='audit') html=auditView(await api('/audit?page='+auditPage));
  if(token!==loadVersion)return;
  $('#content').innerHTML=html+(['ledger','remediation'].includes(view)?'':`<div class="footer-note"><span>VulnOps · 漏洞运营系统</span><span>统计范围：${me.role==='owner'?'分配给我的漏洞':'全部可访问漏洞'} · 业务日期按北京时间 · ${localDate()}</span></div>`);
  const tools=$('#ops-tools');$('#ops-actions').replaceChildren(tools.content);tools.remove();
  observeTrendReveal($('#content .vuln-wave-series'));
  if(view==='assets'&&assetMode==='topology')window.mountAssetTopology($('#asset-topology'),assets);
 }catch(e){if(token===loadVersion&&$('#content')){observeTrendReveal(null);$('#ops-actions').replaceChildren();$('#content').innerHTML=empty('加载失败',e.message,btn('重新加载','refresh',true));}}
}
const overviewMetricArt = {
 shield:'<path fill="#2476ee" d="M12 1 22 5v6q0 8-10 12Q2 19 2 11V5Z"/><path fill="#32bbff" d="M12 1v22Q2 19 2 11V5Z"/><path d="M8 8h8m-8 4h8m-8 4h4"/>',
 alert:'<path fill="#f13952" d="M10 3q2-3 4 0l9 16q1 3-2 3H3q-3 0-2-3Z"/><path fill="#ff7154" d="M10 3q1-1.5 2-1.5V22H3q-3 0-2-3Z"/><path d="M12 9v5m0 4v.1"/>',
 clock:'<circle cx="12" cy="12" r="11" fill="#ff9c15"/><path fill="#eb6e0a" d="M12 1a11 11 0 0 1 9.53 16.5L12 12Z"/><path d="M12 6v6l5 3"/>',
 check:'<rect x="3" y="3" width="18" height="20" rx="4" fill="#00a581"/><rect x="8" y="1" width="8" height="6" rx="2" fill="#32d6b0"/><path d="m8 14 3 3 5-6"/>',
};
function overviewMetricIcon(kind){return `<span class="metric-emblem" data-metric-icon="${kind}" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" focusable="false">${overviewMetricArt[kind]}</svg></span>`;}
function metric(label,value,foot,ic,go,featured=false){return `<button class="metric ${featured?'featured':''}" data-go="${go}"><div class="metric-label">${label}${overviewMetricIcon(ic)}</div><div class="metric-value">${value}<span>${sceneEnglish()?"items":"项"}</span></div><div class="metric-foot">${foot}</div></button>`;}
function trendChart(trend, range){
 const max=Math.max(2,Math.ceil(Math.max(0,...trend.flatMap(d=>[d.new,d.closed]))/2)*2);
 const total=trend.reduce((n,d)=>n+d.new,0),days=range?.days??trend.length;
 const peak=range?.daily_peak??Math.max(0,...trend.map(d=>d.new)),average=days?total/days:0;
 const english=sceneEnglish(),filtered=Boolean(overviewDates.discovered_from||overviewDates.discovered_to);
 const start=range?.start_date??trend[0]?.date,end=range?.end_date??trend.at(-1)?.date;
 const dateSpan=start&&end?(start===end?start:`${start} ${english?'to':'至'} ${end}`):'';
 const period=english?`${filtered?'Selected range ·':'Last'} ${days} ${days===1?'day':'days'}`:`${filtered?'所选范围 · ':'最近 '}${days} 天`;
 const bucketDays=range?.bucket_days??1;
 const grouping=bucketDays>1?(english?`Grouped in ${bucketDays}-day intervals`:`每 ${bucketDays} 天汇总`):'';
 const hasActivity=trend.some(d=>d.new||d.closed);
 const tickDate=i=>{
  const date=i===trend.length-1&&end?end:trend[i].date;
  return (start?.slice(0,4)===end?.slice(0,4)?date.slice(5):date).replaceAll('-','/');
 };
 const x=i=>trend.length===1?50:100*i/(trend.length-1), y=n=>100-100*n/max;
 // Horizontal tangents keep each segment between its measured endpoints (no negative overshoot).
 const curve=field=>trend.map((d,i)=>{
  const dx=x(i)*10,dy=y(d[field])*2;
  if(!i)return `M${dx} ${dy}`;
  const mid=(x(i-1)+x(i))*5,previous=y(trend[i-1][field])*2;
  return `C${mid} ${previous} ${mid} ${dy} ${dx} ${dy}`;
 }).join(' ');
 const ticks=[...new Set(Array.from({length:6},(_,i)=>Math.round((trend.length-1)*i/5)))];
 const mobileTicks=new Set([ticks[0],ticks[Math.floor(ticks.length/2)],ticks.at(-1)]);
 const found=curve('new'), closed=curve('closed');
 const description=english?`${dateSpan||period}: ${total} discovered, daily peak ${peak}`:`${dateSpan||period}，新增 ${total} 项，单日峰值 ${peak} 项`;
 return `<div class="vuln-trend-layout">
  <div class="vuln-trend-summary"><span>${ui('新增漏洞总量')}</span><strong>${total}<small>${ui('项')}</small></strong><div class="vuln-trend-facts"><div>${ui('峰值')}<b>${peak}</b></div><div>${ui('日均')}<b>${average.toFixed(1)}</b></div></div><span class="vuln-trend-period" title="${esc(dateSpan)}"><i></i>${period}</span></div>
  <div class="chart vuln-trend-chart">${trend.length&&(hasActivity||filtered)?`<div class="vuln-wave" role="img" aria-label="${esc(description)}">
   <div class="vuln-wave-plot">
    <svg viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true">
     <path class="vuln-wave-grid" vector-effect="non-scaling-stroke" d="M0 0H1000 M0 100H1000 M0 200H1000"/>
    </svg>
    ${[0,max/2,max].map(n=>`<span class="vuln-wave-y" aria-hidden="true" style="--at:${y(n)}%">${n}</span>`).join('')}
    ${ticks.map(i=>`<span class="vuln-wave-x${mobileTicks.has(i)?' is-mobile':''}" aria-hidden="true" style="--at:${x(i)}%">${esc(tickDate(i))}</span>`).join('')}
    ${hasActivity?`<div class="vuln-wave-series" aria-hidden="true">
     ${trend.length>1?`<svg viewBox="0 0 1000 200" preserveAspectRatio="none"><defs><linearGradient id="vuln-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="var(--trend-found)" stop-opacity=".22"/><stop offset="100%" stop-color="var(--trend-found)" stop-opacity=".015"/></linearGradient></defs>
      <path d="${found} L1000 200 L0 200Z" fill="url(#vuln-area)"/><path class="vuln-wave-line is-found" vector-effect="non-scaling-stroke" d="${found}"/><path class="vuln-wave-line is-closed" vector-effect="non-scaling-stroke" d="${closed}"/>
     </svg>`:''}
     ${trend.map((d,i)=>{
      const bucket=d.end_date&&d.end_date!==d.date?`${d.date} ${english?'to':'至'} ${d.end_date}`:d.date;
      const title=esc(english?`${bucket}: discovered ${d.new}, closed ${d.closed}`:`${bucket}：新增 ${d.new}，关闭 ${d.closed}`);
      return ['new','closed'].map(key=>`<span class="vuln-wave-dot ${key==='new'?'is-found':'is-closed'}" title="${title}" style="--x:${x(i)}%;--y:${y(d[key])}%"></span>`).join('');
     }).join('')}
    </div>`:`<span class="vuln-wave-empty">${ui('暂无趋势数据')}</span>`}
   </div>
  </div>`:`<div class="trend-empty">${ui('暂无趋势数据')}<small>${ui('登记漏洞后，自动展示发现与关闭趋势')}</small></div>`}
  <div class="chart-caption"><span>${ui('新增按发现日期 · 关闭按当前关闭日期')}${grouping?` · ${grouping}`:''}</span></div></div></div>`;
}

function remediationSummary(d){
 const pct=Math.min(100,Math.max(0,Number(d.close_rate)||0));
 const counts=sceneEnglish()?`${d.closed} of ${d.total} closed`:`已关闭 ${d.closed} / 共 ${d.total} 项`;
 const cycle=d.avg_days==null?'—':`${d.avg_days} ${ui('天')}`;
 return `<section class="risk-remediation" aria-label="${ui('整改进度')}">
  <div class="risk-remediation-head"><div><h3>${ui('整改进度')}</h3><span>${counts}</span></div><strong>${pct}%</strong></div>
  <progress class="risk-remediation-meter" max="100" value="${pct}" aria-label="${ui('累计关闭率')}">${pct}%</progress>
  <dl class="risk-remediation-facts"><div><dt>${ui('逾期未关闭')}</dt><dd>${d.overdue}</dd></div><div><dt>${ui('等待安全复测')}</dt><dd>${d.retest}</dd></div><div><dt>${ui('平均关闭周期')}</dt><dd>${cycle}</dd></div></dl>
 </section>`;
}

function overview(d){
 let angle=0;const stops=Object.entries(d.severity).map(([s,n])=>{const start=angle;angle+=d.open?n/d.open*100:0;return `${colors[s]} ${start}% ${angle}%`;}).join(',');
 return head(`<button type="button" class="btn overview-date-trigger" data-action="overview-dates" aria-haspopup="dialog" aria-label="${ui('按发现日期筛选')}: ${esc(dateLabel(overviewDates))}">${icon('calendar')}${esc(dateLabel(overviewDates))}</button>${btn('导出台账','export',false,'download')}${canManage()?btn('登记漏洞','new-vuln',true,'plus'):''}`)+
 `<div class="metric-grid">${metric(ui('累计登记漏洞'),d.total,`<b>${d.closed} 项已归档</b> 覆盖全生命周期`,'shield','all',true)}${metric(ui('未关闭高危 / 严重'),d.critical_high,'优先推进高风险漏洞整改','alert','high')}${metric(ui('逾期未关闭'),d.overdue,`<b class="warn">${ui(d.overdue?'需要关注':'当前无逾期')}</b> 超过整改截止日`,'clock','overdue')}${metric(ui('等待安全复测'),d.retest,'整改已提交，等待验证结果','check','retest')}</div>`+
 (d.overdue?`<div class="attention">${icon('alert')}<span>有 <b>${d.overdue}</b> 项漏洞已超过整改期限，请及时跟进责任人；待复测漏洞仍计入未关闭风险。</span><button data-go="overdue">查看逾期 ${icon('arrow')}</button></div>`:'')+
 (!d.total?`<div class="attention">${icon('shield')}<span>${canManage()?'从添加资产和整改负责人开始，再登记第一条漏洞。系统不会预填示例数据。':'当前暂无可访问的漏洞记录。'}</span>${canManage()?'<button data-action="new-asset">添加资产 →</button>':''}</div>`:'')+
 `<div class="overview-content"><section class="panel vuln-trend-panel"><div class="panel-head"><div><h2>${ui("漏洞发现与关闭趋势")}</h2><div class="panel-sub">${ui("持续跟踪风险流入与整改产出")}</div></div><div class="legend"><span><i class="trend-legend-found"></i>${ui("新增")}</span><span><i class="trend-legend-closed"></i>${sceneEnglish()?"Closed":"关闭"}</span></div></div>${trendChart(d.trend,d.trend_range)}</section><section class="panel risk-overview-panel"><div class="panel-head"><div><h2>${ui("当前风险分布")}</h2><div class="panel-sub">${ui("仅统计未关闭漏洞")}</div></div><span class="badge overview-summary-badge">${d.open} 项风险</span></div><div class="risk-body"><div class="donut" style="background:${d.open?'conic-gradient('+stops+')':'#eef2e9'}"><div class="donut-value">${d.open}<small>${ui("未关闭漏洞")}</small></div></div><div class="risk-legend">${Object.entries(d.severity).map(([s,n])=>`<div class="risk-row"><i style="background:${colors[s]}"></i>${ui(levels[s])}<b>${n}</b><small>${d.open?Math.round(n/d.open*100):0}%</small></div>`).join('')}</div></div>${remediationSummary(d)}</section>`+
 `<section class="panel priority-panel"><div class="panel-head"><div><h2>优先跟进</h2><div class="panel-sub">按整改期限排序，先处理临近与逾期风险</div></div><button class="table-link" data-go="all">全部漏洞 →</button></div>${d.urgent.length?`<div class="table-wrap"><table><thead><tr><th>漏洞 / 资产</th><th>${ui("风险等级")}</th><th>${ui("责任人")}</th><th>${ui("整改期限")}</th></tr></thead><tbody>${d.urgent.map(v=>`<tr ${riskThemeAttrs(v)}><td><button class="vuln-title" data-detail="${v.id}">${esc(v.title)}</button><small>${esc(v.code)} · ${esc(v.asset_name)}</small></td><td>${level(v.severity)}</td><td>${ownerCell(v)}</td><td>${due(v)}</td></tr>`).join('')}</tbody></table></div>`:empty('暂无待跟进风险','新增漏洞后，可在这里查看优先整改事项。')}</section><section class="panel"><div class="panel-head"><div><h2>部门整改进展</h2><div class="panel-sub">按资产所属部门统计</div></div><span class="badge overview-summary-badge">关闭 / 总量</span></div><div class="departments">${d.departments.length?d.departments.slice(0,5).map(x=>`<div class="department"><div class="department-top"><span>${esc(x.name)}</span><small>${x.closed} / ${x.total}</small></div><div class="progress"><span style="width:${x.total?x.closed/x.total*100:0}%"></span></div><div class="department-foot"><span>关闭率 ${Math.round(x.closed/x.total*100)}%</span><span>${x.overdue?'逾期 '+x.overdue+' 项':'无逾期'}</span></div></div>`).join(''):empty('暂无部门数据','登记资产时设置所属部门。')}</div></section></div>`;
}
function query(){return new URLSearchParams({...filter,page,page_size:10}).toString();}
function ledger(d){
 const remedy=false;
 const activeAsset=filter.asset_id?assets.find(a=>String(a.id)===String(filter.asset_id)):null;
 return head(`${btn('导出当前结果','export',false,'download')}${canManage()?btn('登记漏洞','new-vuln',true,'plus'):''}`)+
 (filter.discovered_from||filter.discovered_to?`<div class="attention"><span>发现日期：${esc(dateLabel(filter))}</span><button type="button" data-action="clear-discovered">清除日期筛选</button></div>`:'')+
 (activeAsset?`<div class="attention"><span>当前资产：${esc(activeAsset.name)}</span><button data-action="reset-filter">清除资产筛选</button></div>`:'')+
 `<section class="panel"><div class="tabs"><button class="tab ${!filter.status?'active':''}" data-status="">${ui("全部记录")}</button>${Object.entries(states).map(([s,n])=>`<button class="tab ${filter.status===s?'active':''}" data-status="${s}">${ui(n)}</button>`).join('')}</div><form class="toolbar" id="filter-form"><label class="search">${icon('search')}<input name="q" value="${esc(filter.q||'')}" placeholder="${ui("搜索漏洞名称、编号、资产或 CVE")}" aria-label="搜索漏洞"></label><select name="severity" aria-label="${ui("风险等级")}">${options(Object.fromEntries(Object.entries({...levels,critical_high:'未关闭高危 / 严重'}).map(([id,name])=>[id,ui(name)])),filter.severity,ui('全部风险等级'))}</select><select name="owner_id" aria-label="${ui("责任人")}">${options(Object.fromEntries(users.map(u=>[u.id,u.name])),filter.owner_id,ui('全部责任人'))}</select><label class="check-label"><input type="checkbox" name="overdue" ${filter.overdue?'checked':''}>${ui("仅逾期")}</label>${me.role!=='owner'?`<label class="check-label"><input type="checkbox" name="mine" ${filter.mine?'checked':''}>${ui("分配给我")}</label>`:''}<button class="btn small" type="submit">${ui("查询")}</button><button class="text-btn" type="button" data-action="reset-filter">${ui("重置")}</button></form><div class="table-wrap ledger-scroll"><table><thead><tr><th>${ui("漏洞名称 / 编号")}</th><th>${ui("风险等级")}</th><th>${ui("关联资产")}</th><th>${ui("责任人")}</th><th>${ui("状态")}</th><th>${ui("整改期限")}</th><th>${ui("操作")}</th></tr></thead><tbody>${d.items.map(v=>`<tr ${riskThemeAttrs(v)}><td><button class="vuln-title" data-detail="${v.id}">${esc(v.title)}</button><small>${v.code} · ${esc(v.category)}</small></td><td>${level(v.severity)}</td><td>${linkedAsset(v)}</td><td>${ownerCell(v)}</td><td>${state(v.status)}</td><td>${due(v)}</td><td><button type="button" class="table-link detail-entry" data-detail="${v.id}"><span>${ui("查看详情")}</span><svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10h12m-5-5 5 5-5 5"/></svg></button></td></tr>`).join('')}</tbody></table>${!d.items.length?empty('暂无符合条件的漏洞','调整筛选条件，或登记一条新漏洞。'):''}</div><div class="pagination"><span>共 ${d.total} 条 · 每页 10 条</span><div class="actions"><button class="btn small" data-page="${page-1}" ${page<=1?'disabled':''}>${ui("上一页")}</button><span>${page} / ${Math.max(1,Math.ceil(d.total/10))}</span><button class="btn small" data-page="${page+1}" ${page*10>=d.total?'disabled':''}>${ui("下一页")}</button></div></div></section>`;
}
let businessCards = [],
  catalogAssets = [];
function assetPage() {
  const q = assetSearch.trim().toLowerCase();
  const matches = (a) => [a.name,a.department,a.address,...endpointsOf(a).map(endpointTitle)].join(' ').toLowerCase().includes(q);
  const groups = cardGroups(businessCards, catalogAssets).filter(
    (g) => matches(g) || g.members.some(matches),
  );
  const visible = new Set(groups.flatMap((g) => g.members.map((a) => a.id)));
  assets = catalogAssets.filter((a) => visible.has(a.id));
  const tabs = `<div class="asset-view-switch">${[
    ['cards', '卡片目录'],
    ['topology', '资产拓扑'],
  ]
    .map(
      ([key, label]) =>
        `<button type="button" data-asset-mode="${key}" aria-pressed="${assetMode === key}" class="${assetMode === key ? 'active' : ''}">${ui(label)}</button>`,
    )
    .join('')}</div>`;
  const controls = canManage()
    ? btn('添加卡片', 'new-card', false, 'card') + btn('添加资产', 'new-asset', true, 'plus')
    : '';
  return (
    head(controls) +
    `<form id="asset-filter-form" class="asset-search-bar"><label class="field"><span>搜索资产</span><div class="asset-search-input">${icon('search')}<input type="search" name="q" maxlength="200" value="${esc(assetSearch)}" placeholder="卡片、资产名称、域名 / IP、所属部门" aria-label="搜索资产"></div></label><button class="btn primary">${icon('search')}查询</button><button type="button" class="btn" data-action="reset-assets">${icon('refresh')}重置</button><span class="asset-result-count">${groups.filter((g) => !g.solo).length} 张业务卡片 · ${assets.length} 项资产</span></form>` +
    tabs +
    (assetMode === 'topology'
      ? '<section id="asset-topology" class="asset-topology"></section>'
      : `<div class="asset-grid">${groups.map((g) => (g.solo ? singleAsset(g) : businessCard(g))).join('')}</div>` +
        (!groups.length ? empty(q ? '未找到匹配资产' : '创建业务卡片或添加资产', '', '') : ''))
  );
}
function businessCard(g) {
  return `<article class="ac-card" ${assetThemeAttrs(g)}><header>${cardHeading(g, `${g.members.length} 项资产 · ${g.members.reduce((n, a) => n + a.open_count, 0)} 项未关闭`)}${canManage() ? `<button class="ac-link" data-edit-card="${g.id}">编辑卡片</button>` : ''}</header><div class="ac-members">${g.members.map((a) => `<div class="ac-member">${cardHeading(a, addressSummary(a))}<div class="ac-ops">${canManage() ? `<button data-edit-asset="${a.id}">编辑</button>` : ''}<button data-asset="${a.id}">漏洞 ${a.total} →</button></div></div>`).join('') || '<small>暂无关联资产</small>'}</div><footer>${canManage() ? `<button class="ac-link" data-new-member="${g.id}">${actionLogo('plus')} 添加资产</button><button class="ac-link" data-edit-card="${g.id}">关联已有资产</button>` : ''}${g.members.length ? `<button class="ac-main" data-products-card="${g.id}">产品与版本 →</button>` : ''}</footer></article>`;
}
function editBusinessCard(card) {
  const chosen = new Set(card?.asset_ids || []);
  modal(
    card?.id ? '编辑业务卡片' : '添加业务卡片',
    `
<input type="hidden" name="cid" value="${card?.id || ''}"><input type="hidden" name="revision" value="${card?.revision || 0}">
${field('卡片名称', 'name', card?.name || '', 'required maxlength="100" placeholder="如：企业 Web 门户"')}
<div class="ac-icons">${Object.entries({
      auto: '自动',
      web: '门户',
      business: '应用',
      server: '服务器',
      database: '数据库',
      network: '网关',
      identity: '认证',
    })
      .map(
        ([icon, label]) =>
          `<label><input type="radio" name="icon" value="${icon}" ${icon === (card?.icon || 'auto') ? 'checked' : ''}>${icon === 'auto' ? '<span>✦</span>' : cardEmblem({ icon })}${label}</label>`,
      )
      .join('')}</div>
<label class="field">关联已有资产 · 可多选<input type="search" data-member-search placeholder="按资产名称或地址查找"></label>
<div class="ac-choices">${catalogAssets.map((a) => `<label><input type="checkbox" name="members" value="${a.id}" ${chosen.has(a.id) ? 'checked' : ''}>${cardHeading(a, addressSummary(a))}</label>`).join('') || '保存卡片后可新建资产'}</div>
${card?.id ? `<button type="button" class="ac-danger" data-dissolve="${card.id}">解散卡片，保留资产</button>` : ''}`,
    'business-card-form',
    '保存卡片',
  );
  document.querySelector('[data-member-search]').oninput = (e) =>
    document
      .querySelectorAll('.ac-choices label')
      .forEach(
        (l) => (l.hidden = !l.textContent.toLowerCase().includes(e.target.value.trim().toLowerCase())),
      );
}

function singleAsset(a) {
  return `<article class="asset-card" ${assetThemeAttrs(a)}><div class="asset-top"><div class="asset-icon">${assetIdentity(a)}</div><span class="badge ${a.importance === '核心' ? 'severity-high' : 'status-new'}">${esc(a.importance)}资产</span></div><h3>${esc(a.name)}</h3><div class="asset-address" title="${esc(endpointsOf(a).map(endpointTitle).join(' / '))}">${esc(addressSummary(a))}</div><div class="asset-meta"><span>${esc(a.department || '未设置部门')}</span><span>累计 ${a.total} 项漏洞</span></div><div class="asset-stats"><span><b>${a.open_count}</b>未关闭</span><div class="asset-card-actions">${canManage() ? `<button type="button" class="table-link" data-group-asset="${a.id}">组为卡片</button><button type="button" class="table-link" data-software-asset="${a.id}">产品与版本</button><button type="button" class="table-link asset-edit" data-edit-asset="${a.id}">编辑</button><button type="button" class="table-link asset-delete" data-delete-asset="${a.id}">删除</button>` : ''}<button type="button" class="table-link" data-asset="${a.id}">查看漏洞 →</button></div></div></article>`;
}
function auditView(d){return head(btn('刷新记录','refresh',false,'refresh'))+`<section class="panel"><div class="table-wrap"><table><thead><tr><th>时间 / 操作人</th><th>操作</th><th>关联漏洞</th><th>记录内容</th></tr></thead><tbody>${d.items.map(e=>`<tr><td>${stamp(e.created_at)}<small>${esc(e.actor)}</small></td><td>${esc(e.action)}</td><td>${e.vuln_id?`<button class="table-link" data-detail="${e.vuln_id}">VUL-${String(e.vuln_id).padStart(5,'0')}</button>`:'—'}</td><td><div class="audit-note">${esc(e.note)}</div></td></tr>`).join('')}</tbody></table></div><div class="pagination"><span>共 ${d.total} 条操作记录</span><div class="actions"><button class="btn small" data-audit-page="${auditPage-1}" ${auditPage<=1?'disabled':''}>上一页</button><span>${auditPage} / ${Math.max(1,Math.ceil(d.total/30))}</span><button class="btn small" data-audit-page="${auditPage+1}" ${auditPage*30>=d.total?'disabled':''}>下一页</button></div></div></section>`;}

function openOverlay(html){if(!$('#overlay').innerHTML)lastFocus=document.activeElement;$('#overlay').innerHTML=html;document.body.style.overflow='hidden';$('#app').inert=true;requestAnimationFrame(()=>$('#overlay input:not([type=hidden]),#overlay textarea,#overlay select,#overlay button')?.focus());}
function closeOverlay(){const returnId=modalReturn;modalReturn=null;$('#overlay').innerHTML='';document.body.style.overflow='';$('#app').inert=false;if(returnId&&me){showDetail(returnId);return;}lastFocus?.focus?.();if(sceneLangPending)refreshSceneLanguage();}
function modal(title,body,formId,submit='保存',subtitle=''){
 openOverlay(`<div class="backdrop"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><header class="modal-head"><div><h2 id="modal-title">${ui(title)}</h2>${subtitle?`<div class="subtitle">${subtitle}</div>`:''}</div><button class="close-btn" data-action="close" aria-label="${ui('关闭')}">×</button></header><form id="${formId}" class="modal-body"><div class="error" role="alert"></div>${body}<div class="modal-footer"><button class="btn" type="button" data-action="close">${ui('取消')}</button><button class="btn primary" type="submit">${ui(submit)}</button></div></form></section></div>`);
 attachSceneAssistant(formId);
}
function attachSceneAssistant(formId){
 const kinds={'vuln-form':'vulnerability','edit-vuln-form':'vulnerability','asset-form':'asset','edit-asset-form':'asset'};
 const kind=kinds[formId],form=document.getElementById(formId);if(!kind||!form||!window.AegisSceneAI)return;
 const shell=form.closest('.modal');shell.classList.add('scene-ai-modal');const panel=document.createElement('div');form.before(panel);
 window.AegisSceneAI.mount(panel,{kind,manual:form,context:()=>({form:Object.fromEntries(new FormData(form)),assets:assets.map(a=>({id:a.id,name:a.name,address:a.address}))}),onApply:draft=>{for(const [key,value] of Object.entries(draft)){if(kind==='asset'&&key==='address'){const line=form.querySelector('.ep-line');const value=String(draft[key]);const part=/^[0-9.]+$/.test(value)||value.includes(':')?'ip':'domain';line.querySelector(`[data-part=${part}]`).value=value;continue}const el=form.elements.namedItem(key);if(!el||el.type==='password'||el.disabled)continue;if(el.tagName==='SELECT'&&![...el.options].some(o=>o.value===String(value)))continue;el.value=String(value);el.dispatchEvent(new Event('change',{bubbles:true}));}}});
}
function field(label,name,value='',extra='',type='text'){return `<label class="field">${label}<input name="${name}" type="${type}" value="${esc(value)}" ${extra}></label>`;}
function area(label,name,value='',extra=''){return `<label class="field full">${label}<textarea name="${name}" ${extra}>${esc(value)}</textarea></label>`;}
const issueKinds = [
  ['配置缺陷', '#536adb', 'M5 8h14M5 16h14M10 5v6m5 2v6'],
  ['访问控制', '#8d50cf', 'M6 10v9h12v-9H6m3 0V7a3 3 0 0 1 6 0v3m-3 4v2'],
  ['SQL 注入', '#198ab7', 'M5 7q7-5 14 0v10q-7 5-14 0V7q7 5 14 0M5 12q7 5 14 0'],
  ['跨站脚本', '#e77a24', 'm8 8-4 4 4 4m8-8 4 4-4 4M14 5l-4 14'],
  ['组件漏洞', '#287dcd', 'm12 4 7 4v8l-7 4-7-4V8zm-7 4 7 4 7-4m-7 4v8'],
  ['信息泄露', '#d24a7c', 'M3 12q9-13 18 0-9 13-18 0m11 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0'],
  ['弱口令', '#bf851b', 'M12 9a4 4 0 1 1-8 0 4 4 0 0 1 8 0m-1 3 8 8m-4-4 3-3'],
  ['文件上传', '#149c83', 'M12 15V4m-5 5 5-5 5 5M5 15v4h14v-4'],
  ['身份认证', '#4468c8', 'M15 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0M5 19a7 6 0 0 1 14 0'],
  ['权限提升', '#9750d0', 'm5 13 7-7 7 7M5 19l7-7 7 7'],
  ['路径遍历', '#d18c28', 'M4 18V6h6l2 3h8v9Z'],
  ['业务逻辑', '#12a79a', 'M5 5h5v5H5zm9 9h5v5h-5zM10 7h7v7'],
  ['命令注入', '#e65545', 'm5 7 5 5-5 5m8 0h6'],
  ['跨站请求伪造', '#3088cd', 'M4 8h15l-4-4m5 12H5l4 4'],
  ['服务端请求伪造', '#6176df', 'M4 5h16v5H4zm0 9h16v5H4zM7 7h1m-1 9h1'],
  ['反序列化', '#894abb', 'M9 5Q6 5 7 10l-3 2 3 2q-1 5 2 5m6-14q3 0 2 5l3 2-3 2q1 5-2 5'],
  ['其他', '#71869d', 'M5 12h1m5 0h1m5 0h1'],
];
const issueSources = [
  ['人工排查', '#108e86', 'M15 10a5 5 0 1 1-10 0 5 5 0 1 1 10 0m-1 4 5 5'],
  ['漏洞扫描', '#337ce3', 'M5 9V5h4m6 0h4v4m0 6v4h-4m-6 0H5v-4m0-3h14'],
  ['渗透测试', '#8858ce', 'M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-7-9v5m0 8v5m-9-9h5m8 0h5'],
  ['代码审计', '#227da5', issueKinds[3][2]],
  ['外部通报', '#df8124', 'M5 10v5h4l10 4V5L9 10Zm4 5 1 4'],
  ['应急响应', '#e34e5c', 'M3 12h5l2-7 4 14 2-7h5'],
  ['威胁情报 / 人工核实', '#479e6a', 'm12 4 7 3v6q0 4-7 7-7-3-7-7V7Zm-3 8 2 2 4-4'],
  issueKinds.at(-1),
];
function issueMark(hue, path) {
  return `<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" style="flex:none;stroke:none"><rect x="1" y="1" width="22" height="22" rx="7" fill="${hue}"/><path d="M1 9Q1 1 9 1H16Q23 1 23 7L1 17Z" fill="white" opacity=".16"/><path d="${path}" fill="none" stroke="white" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85"/></svg>`;
}
function issueOptions(name) {
  if (name === 'asset_id')
    return assets.map((a) => ({
      id: String(a.id),
      text: a.name,
      sub: addressSummary(a),
      search: endpointsOf(a).map(endpointTitle).join(' '),
      hue: assetIconColors[assetPalette(a).id],
      art: cardEmblem(a),
    }));
  if (name === 'owner_id')
    return [
      { id: '', text: '暂不分派', hue: '#72869e', art: issueMark('#72869e', issueKinds[8][2]) },
      ...users
        .filter((u) => u.active && u.role !== 'viewer')
        .map((u) => ({
          id: String(u.id),
          text: u.name,
          sub: u.department,
          hue: '#3282c5',
          art: issueMark('#3282c5', issueKinds[8][2]),
        })),
    ];
  if (name === 'severity')
    return Object.entries(levels).map(([id, text], i) => {
      const hue = ['#cf2657', '#ea552d', '#d99419', '#2989cf'][i];
      return { id, text, hue, art: issueMark(hue, 'M12 3 20 7v5q0 5-8 9-8-4-8-9V7Zm0 5v5m0 3v.1') };
    });
  return (name === 'category' ? issueKinds : issueSources).map(([text, hue, path]) => ({
    id: text,
    text,
    hue,
    art: issueMark(hue, path),
  }));
}
function issuePicker(form, name) {
  const el = form.elements[name],
    label = el.closest('label'),
    title = label.firstChild.textContent.trim(),
    items = issueOptions(name);
  const wrap = document.createElement('div');
  wrap.className = label.className + ' issue-select';
  label.replaceWith(wrap);
  wrap.append(title, el);
  if (label.querySelector('small')) wrap.append(label.querySelector('small'));
  el.hidden = true;
  el.required = false;
  el.removeAttribute('list');
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'issue-trigger';
  trigger.disabled = el.disabled;
  trigger.dataset.issue = name;
  trigger.setAttribute('aria-haspopup', 'listbox');
  trigger.setAttribute('aria-expanded', 'false');
  el.after(trigger);
  const menu = document.createElement('div');
  menu.className = 'issue-popup';
  menu.hidden = true;
  menu.id = `issue-${name}`;
  trigger.setAttribute('aria-controls', menu.id);
  wrap.append(menu);
  function custom(text) {
    return { id: text, text, hue: '#6d7acb', art: issueMark('#6d7acb', issueKinds.at(-1)[2]) };
  }
  function row(item) {
    return item.art + `<span>${esc(item.text)}${item.sub ? `<small>${esc(item.sub)}</small>` : ''}</span>`;
  }
  function refresh() {
    const v =
      items.find((o) => o.id === el.value) ||
      (el.value
        ? custom(el.selectedOptions?.[0]?.text || el.value)
        : { text: '选择资产', art: actionLogo('box'), hue: '#5184a7' });
    trigger.innerHTML = row(v) + icon('down');
    trigger.style.setProperty('--issue', v.hue);
    trigger.title = [v.text, v.sub].filter(Boolean).join(' · ');
    trigger.setAttribute('aria-label', title + '：' + trigger.title);
  }
  function close() {
    menu.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
  }
  function show() {
    form.dispatchEvent(new Event('close-choices'));
    menu.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    const canType = ['category', 'source'].includes(name),
      searchable = canType || name === 'asset_id' || name === 'owner_id';
    menu.innerHTML =
      (searchable
        ? `<input type="search" maxlength="${canType ? 80 : 150}" aria-label="搜索${esc(title)}" placeholder="${canType ? '搜索或输入自定义选项' : '搜索名称或地址'}">`
        : '') + `<div role="listbox" aria-label="${esc(title)}"></div>`;
    const search = menu.querySelector('input'),
      list = menu.querySelector('[role=listbox]');
    function paint() {
      const q = search?.value.trim() || '';
      const matches = items.filter((o) =>
        [o.text, o.sub, o.search].join(' ').toLowerCase().includes(q.toLowerCase()),
      );
      if (canType && q && !items.some((o) => o.text === q))
        matches.push({ ...custom(q), sub: '使用自定义值' });
      list.innerHTML =
        matches
          .map(
            (o, i) =>
              `<button type="button" role="option" aria-selected="${el.value === o.id}" data-option="${i}" style="--issue:${o.hue}">${row(o)}${el.value === o.id ? '<b>✓</b>' : ''}</button>`,
          )
          .join('') || '<small>暂无匹配项</small>';
      list.onclick = (ev) => {
        const btn = ev.target.closest('button');
        if (!btn) return;
        const selected = matches[Number(btn.dataset.option)];
        if (el.tagName === 'SELECT' && ![...el.options].some((o) => o.value === selected.id))
          el.add(new Option(selected.text, selected.id));
        el.value = selected.id;
        el.dispatchEvent(new Event('change', { bubbles: true }));
        close();
        trigger.focus();
      };
    }
    paint();
    if (search) search.oninput = paint;
    menu.classList.toggle(
      'above',
      trigger.getBoundingClientRect().bottom > innerHeight - 310 && trigger.getBoundingClientRect().top > 320,
    );
    (search || list.querySelector('[aria-selected=true]') || list.querySelector('button'))?.focus({
      preventScroll: true,
    });
    menu.scrollIntoView({ block: 'nearest' });
  }
  trigger.onclick = () => (menu.hidden ? show() : close());
  el.addEventListener('change', refresh);
  form.addEventListener('close-choices', close);
  wrap.addEventListener('focusout', (e) => {
    if (e.relatedTarget && !wrap.contains(e.relatedTarget)) close();
  });
  form.addEventListener('pointerdown', (e) => {
    if (!wrap.contains(e.target)) close();
  });
  wrap.onkeydown = (e) => {
    if (e.key === 'Escape' && !menu.hidden) {
      e.preventDefault();
      e.stopPropagation();
      close();
      trigger.focus();
    } else if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
      e.preventDefault();
      if (menu.hidden) return show();
      const opts = [...menu.querySelectorAll('button')];
      const i = opts.indexOf(e.target);
      opts[(i + (e.key === 'ArrowDown' ? 1 : -1) + opts.length) % opts.length]?.focus();
    } else if (e.key === 'Enter' && e.target.type === 'search') {
      e.preventDefault();
      menu.querySelector('button')?.click();
    }
  };
  refresh();
}
function styleIssueForm(form) {
  form.classList.add('issue-editor');
  for (const n of ['severity', 'category', 'asset_id', 'source', 'owner_id']) issuePicker(form, n);
  const panel = document.createElement('section');
  panel.id = 'overview-calendar';
  panel.className = 'overview-calendar full';
  panel.hidden = true;
  for (const [name, label] of [
    ['discovered_at', '发现日期 *'],
    ['due_date', '整改截止日期'],
  ]) {
    const input = form.elements[name],
      wrapper = input.closest('label');
    input.type = 'hidden';
    const box = document.createElement('div');
    box.className = 'field overview-date-field';
    wrapper.replaceWith(box);
    box.append(label, input);
    input.insertAdjacentHTML(
      'afterend',
      `<button type="button" class="date-field-trigger" data-date-field="${name}" aria-label="${label}" aria-controls="overview-calendar">${actionLogo('calendar')}<span id="${name}-value"></span>${icon('down')}</button>`,
    );
    box.after(panel);
  }
  bindCalendar(form, { discovered_at: '发现日期', due_date: '整改截止日期' });
  const header = form.closest('.modal').querySelector('h2');
  header.insertAdjacentHTML('afterbegin', actionLogo('shield'));
  form.addEventListener('submit', (e) => {
    if (!form.elements.category.value.trim()) {
      e.preventDefault();
      e.stopPropagation();
      form.querySelector('.error').textContent = '请选择漏洞类型';
    } else if (!form.elements.asset_id.value) {
      e.preventDefault();
      e.stopPropagation();
      form.querySelector('.error').textContent = '请选择关联资产';
      form.querySelector('[data-issue=asset_id]').focus();
      form.querySelector('[data-issue=asset_id]').click();
    } else if (
      form.elements.due_date.value &&
      form.elements.due_date.value < form.elements.discovered_at.value
    ) {
      e.preventDefault();
      e.stopPropagation();
      form.querySelector('.error').textContent = '整改期限不能早于发现日期';
    }
  });
}
async function vulnForm(edit=false){
 [assets,users]=await Promise.all([api('/assets'),api('/users')]);
 if(!assets.length){toast('请先添加一个关联资产');assetForm();return;}
 const v=edit?detail:{severity:'high',category:'配置缺陷',source:'人工排查',discovered_at:localDate()};
 modalReturn=edit?v.id:null;
 modal(edit?'编辑漏洞信息':'登记漏洞',`<div class="form-grid"><div class="full">${field('漏洞名称 *','title',v.title,'required minlength="3" maxlength="160" placeholder="例如：管理后台存在未授权访问"')}</div><label class="field">风险等级 *<select name="severity">${options(levels,v.severity)}</select></label><label class="field">漏洞类型 *<input name="category" value="${esc(v.category)}" required maxlength="80"></label><label class="field">关联资产 *<select name="asset_id" required>${options(Object.fromEntries(assets.map(a=>[a.id,a.name])),v.asset_id,'选择资产')}</select></label><label class="field">发现来源 *<select name="source">${options(Object.fromEntries(issueSources.map(([name])=>name).map(s=>[s,s])),v.source)}</select></label>${field('发现日期 *','discovered_at',v.discovered_at,'required max="'+localDate()+'"','date')}${field('整改截止日期','due_date',v.due_date,'','date')}<label class="field full">整改负责人<select name="owner_id" ${edit?'disabled':''}>${ownerOptions(v.owner_id)}</select><small>${edit?'变更责任人请使用分派操作。':'可以稍后分派，未分派的漏洞进入“待分派”状态。'}</small></label>${field('CVE / 外部编号','cve',v.cve,'maxlength="100" placeholder="选填"')}${field('受影响位置 / URL','location',v.location,'maxlength="1000" placeholder="选填：路径、端口或组件版本"')}${area('漏洞描述与影响 *','description',v.description,'required minlength="3" maxlength="20000" placeholder="记录漏洞现象、影响范围和复现条件"')}${area('修复建议','recommendation',v.recommendation,'maxlength="10000" placeholder="建议的修复方式和验收标准"')}${edit?area('修改原因 *','reason','','required minlength="3" maxlength="2000" placeholder="说明本次修改的原因，变更将保留记录"'):''}</div><div class="hint">不填写截止日期时，按发现日期计算：严重 1 天、高危 7 天、中危 30 天、低危 90 天。历史漏洞可能登记时已逾期。证据附件可在保存后上传。</div>`,edit?'edit-vuln-form':'vuln-form',edit?'保存修改':'登记漏洞');
 const form=document.getElementById(edit?'edit-vuln-form':'vuln-form');
 if(v.source&&![...form.elements.source.options].some(o=>o.value===v.source))form.elements.source.add(new Option(v.source,v.source,true,true));
 styleIssueForm(form);
}
function endpointRow(e = {}) {
  return `<div class="ep-line" data-id="${esc(e.id || '')}" data-legacy="${esc(e.legacy || '')}"><label>域名<input data-part="domain" maxlength="253" autocomplete="off" placeholder="portal.example.com" value="${esc(e.domain || e.legacy || '')}"/></label><label>IP 地址<input data-part="ip" maxlength="45" autocomplete="off" placeholder="IPv4 / IPv6" value="${esc(e.ip || '')}"/></label><label>端口<input data-part="port" type="number" min="1" max="65535" step="1" placeholder="443" value="${esc(e.port || '')}"/></label><button type="button" data-remove-endpoint aria-label="移除地址" title="移除地址">×</button></div>`;
}
function addressEditor(a) {
  return `<div class="full ep-editor" data-revision="${a?.address_revision || 0}"><div class="ep-top"><b>资产地址</b><button type="button" data-add-endpoint>${actionLogo('plus')}添加地址</button></div><div class="ep-lines">${endpointsOf(a).map(endpointRow).join('')}</div><small>每行至少填写域名或 IP，端口可选。不同地址可独立登记产品与版本。</small></div>`;
}
function readEndpoints(form, data) {
  const host = form.querySelector('.ep-editor');
  data.address_revision = Number(host.dataset.revision);
  data.endpoints = Array.from(host.querySelectorAll('.ep-line'), (row, i) => {
    const parts = Object.fromEntries(
      Array.from(row.querySelectorAll('[data-part]'), (el) => [el.dataset.part, el.value.trim()]),
    );
    if (!parts.domain && !parts.ip) throw Error(`第 ${i + 1} 行请填写域名或 IP`);
    const legacy =
      row.dataset.legacy && parts.domain === row.dataset.legacy && !parts.ip && !parts.port
        ? row.dataset.legacy
        : '';
    return {
      id: row.dataset.id,
      domain: legacy ? '' : parts.domain,
      ip: parts.ip,
      port: parts.port ? Number(parts.port) : null,
      legacy,
    };
  });
  const e = data.endpoints[0];
  data.address = e.domain || e.ip || e.legacy;
}
function bindAddresses() {
  const editor = document.querySelector('.ep-editor');
  const list = editor.querySelector('.ep-lines');
  const sync = () => {
    list.querySelectorAll('button').forEach((b) => (b.disabled = list.children.length === 1));
    editor.querySelector('[data-add-endpoint]').disabled = list.children.length >= 100;
  };
  sync();
  editor.onclick = (e) => {
    if (e.target.closest('[data-add-endpoint]')) {
      list.insertAdjacentHTML('beforeend', endpointRow());
      list.lastElementChild.querySelector('input').focus();
      sync();
    }
    if (e.target.closest('[data-remove-endpoint]') && list.children.length > 1) {
      e.target.closest('.ep-line').remove();
      sync();
    }
  };
}
function assetForm(id=null,cardId=null){const a=id?assets.find(item=>item.id===id):null;if(id&&!a){toast('资产不存在，请刷新重试');return;}modal(a?'编辑资产':'添加资产',`${cardId?`<input type="hidden" name="card_id" value="${cardId}"><div class="hint">${esc(businessCards.find(c=>c.id===cardId)?.name)}</div>`:''}<div class="form-grid">${a?`<input type="hidden" name="asset_id" value="${a.id}">`:''}<div class="full">${field('资产名称 *','name',a?.name||'','required maxlength="100" placeholder="如：统一身份认证平台"')}</div>${addressEditor(a)}${field('所属部门','department',a?.department||'','maxlength="80" placeholder="如：平台研发部"')}<label class="field">业务重要性<select name="importance">${options({'普通':'普通','重要':'重要','核心':'核心'},a?.importance||'普通')}</select></label></div>${a?'<div class="hint">修改后保留原资产与所有关联漏洞。</div>':''}`,a?'edit-asset-form':'asset-form',a?'保存修改':'添加资产');bindAddresses();}

function passwordForm(){modal('修改密码',`${field('原密码','old_password','','required autocomplete="current-password" maxlength="128"','password')}${field('新密码','new_password','','required minlength="10" maxlength="128" autocomplete="new-password" placeholder="至少 10 位"','password')}<div class="hint">修改后会注销当前账号的全部会话，请使用新密码重新登录。</div>`,'password-form','更新密码');}
async function showDetail(id){
 const v=await api('/vulnerabilities/'+id);detail=v;modalReturn=null;
 const df=(label,value)=>`<div class="detail-field"><small>${label}</small><span>${esc(value||'—')}</span></div>`;
 const ownSubmit=v.last_submitter===me.id;
 const action=(name,label,primary=false)=>btn(label,'workflow',primary,'',`data-workflow="${name}"`);
 let actions='';
 if(canManage()&&!['closed','retest'].includes(v.status))actions+=action('assign',v.owner_id?'转派责任人':'分派责任人');
 if(canWrite()&&v.status==='assigned')actions+=action('start','开始整改',true);
 if(canWrite()&&['assigned','fixing'].includes(v.status))actions+=action('submit','提交整改 · 申请复测',true);
 if(canManage()&&v.status==='retest'&&(!ownSubmit||me.role==='admin'))actions+=action('pass','复测通过 · 归档',true)+action('reject','复测未通过');
 if(canManage()&&v.status==='closed')actions+=action('reopen','重新打开');
 if(canManage()&&v.status!=='closed')actions+=btn('编辑信息','edit-vuln');
 if(canWrite())actions+=action('comment','补充记录');
 if(me.role==='admin')actions+=`<button type="button" class="btn remove-record" data-action="delete-vuln"><svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true"><path fill="#ec5162" d="M3 4h5l1-3h6l1 3h5v3H3Zm1 5h16l-1 11q0 3-3 3H8q-3 0-3-3Z"/><path stroke="white" stroke-width="2" stroke-linecap="round" d="M9 12v6m6-6v6"/></svg>${sceneEnglish()?'Delete record':'删除漏洞'}</button>`;
 openOverlay(`<div class="backdrop drawer-wrap"><section class="drawer" role="dialog" aria-modal="true" aria-labelledby="detail-title"><header class="drawer-head"><div><span class="code">${v.code} / VULNERABILITY RECORD</span><h2 id="detail-title">${esc(v.title)}</h2><div class="detail-badges">${level(v.severity)}${state(v.status)}${v.overdue_days?`<span class="badge severity-high">逾期 ${v.overdue_days} 天</span>`:''}</div></div><button class="close-btn" data-action="close" aria-label="${ui('关闭')}">×</button></header><div class="drawer-body"><div class="detail-grid"><div class="detail-field"><small>关联资产</small>${linkedAsset(v)}</div>${df('所属部门',v.department)}${df('整改负责人',v.owner_name||'待分派')}${df('发现日期',v.discovered_at)}${df('整改期限',v.due_date)}${df('漏洞来源',v.source)}${df('漏洞类型',v.category)}${df('外部编号',v.cve)}${df('归档时间',v.closed_at?stamp(v.closed_at):'—')}</div>${v.location?`<section class="detail-section"><h3>受影响位置</h3><div class="prose">${esc(v.location)}</div></section>`:''}<section class="detail-section"><h3>漏洞描述与影响</h3><div class="prose">${esc(v.description)}</div></section><section class="detail-section"><h3>修复建议</h3><div class="prose">${esc(v.recommendation||'尚未填写修复建议')}</div></section>${actions?`<div class="detail-actions">${actions}</div>`:''}${v.status==='retest'&&ownSubmit&&canManage()&&me.role!=='admin'?'<div class="hint">你已提交本次整改，请由另一位安全运营人员或管理员完成复测。</div>':''}<section class="detail-section"><div class="actions" style="justify-content:space-between;margin-bottom:15px"><h3 style="margin:0">证据附件 <small>(${v.attachments.length})</small></h3>${canWrite()?btn('上传证据','upload',false,'plus'):''}<input type="file" id="evidence-file" class="hidden" accept=".png,.jpg,.jpeg,.webp,.pdf,.txt,.log,.csv,.docx,.xlsx,.zip"></div>${v.attachments.length?v.attachments.map(a=>`<div class="attachment"><a href="/api/scenes/vulnops/api/attachments/${a.id}" download>${icon('file')} ${esc(a.filename)}</a><small>${(a.size/1024).toFixed(1)} KB · ${esc(a.actor)}</small></div>`).join(''):'<div class="hint">尚未上传证据。可上传漏洞截图、整改说明和复测记录，单个文件最大 10 MB。</div>'}</section><section class="detail-section"><h3>处理时间线</h3><div class="timeline">${v.events.map(e=>`<div class="timeline-item"><div class="timeline-top"><b>${esc(e.action)}</b><small>${stamp(e.created_at)}</small></div><div class="timeline-actor">${esc(e.actor)}</div><div class="timeline-note">${esc(e.note)}</div></div>`).join('')}</div></section></div></section></div>`);
}
function actionForm(action){
 const labels={assign:'分派责任人',start:'开始整改',submit:'提交整改',pass:'提交复测并归档',reject:'复测未通过',reopen:'重新打开漏洞',comment:'补充处理记录'};
 const tips={assign:'记录分派原因和整改要求。',start:'确认开始处理该漏洞，状态将更新为“整改中”。',submit:'填写实际整改措施、修复范围和验证结果，可先在详情中上传证据。提交后进入“待复测”。',pass:'请填写复测方式、验证结果和复测范围。提交后归档为历史漏洞，保留原始信息、证据附件和处理时间线。',reject:'请说明仍存在的问题与补充整改要求，漏洞将退回“整改中”。',reopen:'填写重新打开的原因。原整改期限保留，需要调整时可编辑漏洞信息。',comment:'补充沟通、进展或处置记录，不改变漏洞状态。'};
 modalReturn=detail.id;
 modal(labels[action],`<input type="hidden" name="action" value="${action}"><div class="hint">${tips[action]}</div>${action==='assign'?`<label class="field">整改负责人 *<select name="owner_id" required>${ownerOptions(detail.owner_id,false)}</select></label>`:''}${area(action==='start'?'处理说明（可选）':'处理说明 *','note','',`${action==='start'?'':'required minlength="3"'} maxlength="10000" placeholder="${tips[action]}"`)}`,'action-form',labels[action]);
}
async function navigate(name){view=name==='remediation'?'ledger':name;filter={};page=1;auditPage=1;await render();window.scrollTo(0,0);}
document.addEventListener('click',async e=>{
 const el=e.target.closest('button,a');if(!el||el.disabled)return;
 try{
  if(el.dataset.action==='new-card')return editBusinessCard();
  if(el.dataset.groupAsset){const a=catalogAssets.find(a=>a.id===Number(el.dataset.groupAsset));if(a)return editBusinessCard({name:a.name,asset_ids:[a.id],icon:assetPalette(a).id})}
  if(el.dataset.editCard)return editBusinessCard(businessCards.find(c=>c.id===Number(el.dataset.editCard)));
  if(el.dataset.newMember)return assetForm(null,Number(el.dataset.newMember));
  if(el.dataset.dissolve){const card=businessCards.find(c=>c.id===Number(el.dataset.dissolve));if(!card||!confirm('解散卡片？资产和组件均会保留。'))return;await api(`/asset-cards/${card.id}?revision=${card.revision}`,{method:'DELETE'});closeOverlay();await render();return}
  if(el.dataset.productsCard){const card=businessCards.find(c=>c.id===Number(el.dataset.productsCard));window.top.location.href='/contracts/webui/workspaces/threat_intelligence/intelligence?asset='+card.asset_ids[0]+'&card='+card.id;return}
  if(el.dataset.assetMode){assetMode=el.dataset.assetMode;return await render();}
  if(el.dataset.view)return await navigate(el.dataset.view);
  if(el.dataset.detail)return await showDetail(Number(el.dataset.detail));
  if(el.dataset.go){filter=view==='overview'?{...overviewDates}:{};view='ledger';page=1;const go=el.dataset.go;if(go==='overdue')filter.overdue='true';if(go==='retest')filter.status='retest';if(go==='high')filter.severity='critical_high';return await render();}
  if(el.dataset.deleteAsset){const a=assets.find(item=>item.id===Number(el.dataset.deleteAsset));if(!a)return;modal('删除资产',`<input type="hidden" name="asset_id" value="${a.id}"><p class="asset-delete-name">${esc(a.name)}</p><p class="subtitle">${esc(a.address)}</p><div class="hint">确定删除此资产？删除后不可恢复；有关联漏洞的资产会被保护，需先将漏洞关联到其他资产。</div>`,'delete-asset-form','确认删除');return;}
  if(el.dataset.softwareAsset){window.top.location.href='/contracts/webui/workspaces/threat_intelligence/intelligence?asset='+encodeURIComponent(el.dataset.softwareAsset);return;}
  if(el.dataset.editAsset)return assetForm(Number(el.dataset.editAsset));
  if(el.dataset.asset){view='ledger';filter={asset_id:el.dataset.asset};page=1;return await render();}
  if(el.hasAttribute('data-status')){if(el.dataset.status)filter.status=el.dataset.status;else delete filter.status;page=1;return await render();}
  if(el.dataset.page){page=Number(el.dataset.page);return await render();}
  if(el.dataset.auditPage){auditPage=Number(el.dataset.auditPage);return await render();}
  if(el.dataset.overviewDays){
   const form=$('#overview-date-form'), from=form.elements.discovered_from, to=form.elements.discovered_to;
   if(el.dataset.overviewDays==='all'){from.value='';to.value='';}
   else {to.value=localDate();const start=new Date(to.value+'T00:00:00Z');start.setUTCDate(start.getUTCDate()-Number(el.dataset.overviewDays)+1);from.value=start.toISOString().slice(0,10);}
   form.dispatchEvent(new Event('input'));
   return;
  }
  switch(el.dataset.action){
   case 'reload':return location.reload();
   case 'refresh':return await render();
   case 'close':return closeOverlay();
   case 'new-vuln':return await vulnForm();
   case 'delete-vuln': {
    if(me.role!=='admin'||!detail)return;
    const en=sceneEnglish();modalReturn=detail.id;
    modal(en?'Delete vulnerability?':'确认删除漏洞？',`<input type="hidden" name="vid" value="${detail.id}"><input type="hidden" name="version" value="${detail.version}">
      <strong class="record-name">${esc(detail.code)} · ${esc(detail.title)}</strong>
      <p class="hint">${en?'This removes the record from the ledger, reports and statistics. Audit history and attachments are retained.':'删除后不再显示于台账、统计和导出。审计记录及附件保留，关联资产不受影响。'}</p>
      ${field(en?'Reason (optional)':'删除原因（选填）','reason','','maxlength="300"')}`,
      'delete-vuln-form',en?'Confirm deletion':'确认删除');return;
   }
   case 'edit-vuln':return await vulnForm(true);
   case 'new-asset':return assetForm();
   case 'reset-assets':assetSearch='';return await render();
   case 'password':return passwordForm();
   case 'logout':await api('/logout',{method:'POST'});me=null;return auth(false);
   case 'workflow':return actionForm(el.dataset.workflow);
   case 'upload':return $('#evidence-file').click();
   case 'overview-dates':return overviewDateForm();
   case 'clear-discovered':delete filter.discovered_from;delete filter.discovered_to;page=1;return await render();
   case 'reset-filter':filter={};page=1;return await render();
   case 'export':{const q=['ledger','remediation'].includes(view)?new URLSearchParams(filter).toString():view==='overview'?dateParams(overviewDates):'';const res=await fetch('/api/scenes/vulnops/api/export?'+q);if(!res.ok)throw new Error('导出失败，请重新登录后重试');const url=URL.createObjectURL(await res.blob());const a=document.createElement('a');a.href=url;a.download=`漏洞台账-${localDate()}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return toast('已导出当前权限范围内的台账');}
  }
 }catch(err){toast(err.message);}
});
document.addEventListener('submit',async e=>{
 const form=e.target;e.preventDefault();const data=Object.fromEntries(new FormData(form));const error=$('.error',form);if(error)error.textContent='';const submit=$('[type=submit]',form);if(submit)submit.disabled=true;
 try{
  if(form.id==='auth-form'){
   if(form.dataset.setup==='true')await api('/setup',{method:'POST',body:{...data,role:'admin'}});
   me=await api('/login',{method:'POST',body:{username:data.username,password:data.password}});await start();return;
  }
  if(form.id==='overview-date-form'){
   if([data.discovered_from,data.discovered_to].some(date=>date>localDate()))throw new Error('发现日期不能晚于今天');
   if(data.discovered_from&&data.discovered_to&&data.discovered_from>data.discovered_to)throw new Error('开始日期不能晚于结束日期');
   overviewDates=Object.fromEntries(Object.entries(data).filter(([,value])=>value));
   closeOverlay();await render();$('#content .overview-date-trigger')?.focus({preventScroll:true});return;
  }
  if(form.id==='filter-form'){const preserved=filter.status;const assetId=filter.asset_id;const {discovered_from,discovered_to}=filter;filter={};if(discovered_from)filter.discovered_from=discovered_from;if(discovered_to)filter.discovered_to=discovered_to;if(assetId)filter.asset_id=assetId;for(const [k,v]of Object.entries(data))if(v)filter[k]=['mine','overdue'].includes(k)?'true':v;if(preserved)filter.status=preserved;page=1;await render();return;}
  if(form.id==='asset-filter-form'){assetSearch=String(data.q||'').trim();await render();return;}
  let reopen=null,message='保存成功';
  if(form.id==='delete-vuln-form'){
   await api('/vulnerabilities/'+Number(data.vid),{method:'DELETE',body:{version:Number(data.version),confirmed:true,reason:data.reason}});
   message=sceneEnglish()?'Record deleted':'漏洞记录已删除';detail=null;page=1;
   for(const frame of new Set([window,window.top])){try{const url=new URL(frame.location.href);if(url.searchParams.get('vulnerability')===data.vid){url.searchParams.delete('vulnerability');frame.history.replaceState(frame.history.state,'',url)}}catch{}}
  }
  if(['vuln-form','edit-vuln-form'].includes(form.id)){
   data.asset_id=Number(data.asset_id);data.owner_id=data.owner_id?Number(data.owner_id):null;data.due_date=data.due_date||null;
   if(form.id==='edit-vuln-form'){data.owner_id=detail.owner_id;data.version=detail.version;await api('/vulnerabilities/'+detail.id,{method:'PUT',body:data});reopen=detail.id;}
   else{const r=await api('/vulnerabilities',{method:'POST',body:data});reopen=r.id;message='漏洞已登记';}
  }
  if(form.id==='business-card-form'){
    const id=Number(data.cid);const body={name:data.name,icon:data.icon,revision:Number(data.revision),asset_ids:new FormData(form).getAll('members').map(Number)};
    await api('/asset-cards'+(id?'/'+id:''),{method:id?'PUT':'POST',body});assetMode='cards';assetSearch='';message='业务卡片已保存';
  }
  if(['asset-form','edit-asset-form'].includes(form.id))readEndpoints(form,data);
  if(form.id==='delete-asset-form'){await api('/assets/'+Number(data.asset_id),{method:'DELETE'});message='资产已删除';}
  if(form.id==='edit-asset-form'){const id=Number(data.asset_id);delete data.asset_id;await api('/assets/'+id,{method:'PUT',body:data});assets=await api('/assets');message='资产已更新';}
  if(form.id==='asset-form'){assetSearch='';await api('/assets',{method:'POST',body:data});assets=await api('/assets');message='资产已添加，可继续登记漏洞';}
  if(form.id==='password-form'){await api('/password',{method:'POST',body:data});modalReturn=null;closeOverlay();me=null;auth(false);toast('密码已修改，请重新登录');return;}
  if(form.id==='action-form'){data.version=detail.version;if(data.owner_id)data.owner_id=Number(data.owner_id);await api('/vulnerabilities/'+detail.id+'/actions',{method:'POST',body:data});reopen=detail.id;message='处理结果已记录';}
  modalReturn=null;closeOverlay();await render();if(reopen)await showDetail(reopen);toast(message);
 }catch(err){if(error&&error.isConnected)error.textContent=err.message;else toast(err.message);}
 finally{if(submit&&submit.isConnected)submit.disabled=false;}
});
document.addEventListener('change',async e=>{
 if(e.target.id!=='evidence-file'||!e.target.files.length)return;
 const file=e.target.files[0];if(file.size>10*1024*1024){toast('单个附件不能超过 10 MB');e.target.value='';return;}
 const data=new FormData();data.append('file',file);const uploadBtn=$('[data-action=upload]');if(uploadBtn)uploadBtn.disabled=true;
 try{await api('/vulnerabilities/'+detail.id+'/attachments',{method:'POST',body:data});await showDetail(detail.id);toast('证据已上传');}catch(err){toast(err.message);}finally{if(uploadBtn?.isConnected)uploadBtn.disabled=false;e.target.value='';}
});
document.addEventListener('keydown',e=>{
 if(!$('#overlay').innerHTML)return;
 if(e.key==='Escape'){e.preventDefault();closeOverlay();}
 if(e.key==='Tab'){const items=[...$('#overlay').querySelectorAll('button:not(:disabled),a[href],input:not([type=hidden]):not(:disabled),select:not(:disabled),textarea:not(:disabled)')].filter(x=>x.tabIndex>=0&&x.offsetParent!==null);const first=items[0],last=items.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}
});
let sceneLangPending=false;
function refreshSceneLanguage(){if(!me||!$('#content'))return;if($('#overlay').innerHTML){sceneLangPending=true;return;}sceneLangPending=false;shell();void render();}
window.addEventListener('aegis:scene-language',refreshSceneLanguage);
boot();
