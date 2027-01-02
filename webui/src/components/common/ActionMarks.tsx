import './sheet.css';
import type { ReactNode, SVGProps } from 'react';
import {useId} from 'react';
const ink={fill:'none',stroke:'#fff',strokeWidth:2.1,strokeLinecap:'round',strokeLinejoin:'round'} as const;
const blue=['#53C9FF','#3164D9'], purple=['#BC98FF','#7040D8'], teal=['#42DCC5','#009382'], red=['#FF9376','#DE3459'], gold=['#FFD35E','#F07C23'];
const tile=<rect x="2" y="2" width="20" height="20" rx="6"/>;
const disc=<circle cx="12" cy="12" r="10.4"/>;
function mark(key:string,colors:string[],art:ReactNode){
 function Glyph({size=18,style,...props}:SVGProps<SVGSVGElement>&{size?:number|string}){
 const id='glyph'+useId().replace(/:/g,'');return <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} data-action-mark={key} {...props} style={{...style,flexShrink:0,stroke:'none',fill:`url(#${id})`}}><defs><linearGradient id={id} x1="0" y1="0" x2=".7" y2="1"><stop stopColor={colors[0]}/><stop offset="1" stopColor={colors[1]}/></linearGradient></defs>{art}</svg>}
 Glyph.displayName=key;return Glyph
}
export const Bot=mark('atlas',teal,<><path d="M1 21 9 4q3-5 6 0l8 17h-6l-5-11-5 11Z"/><path d="M10 15h4l2 5H8Z" fill="#9aca51"/></>);
export const MessageSquare=mark('workbench',blue,<><path d="M5 2h14q4 0 4 4v10q0 4-4 4H9l-6 3v-4q-2-1-2-4V6q0-4 4-4Z"/><path d="M12 4q1 6 7 7-6 1-7 7-1-6-7-7 6-1 7-7" fill="white"/></>);
export const MessageSquarePlus=mark('new-chat',teal,<><path d="M2 2h20v17H9l-7 4Z"/><path {...ink} d="M12 6v9m-4-4.5h8"/></>);
export const GitBranch=mark('flow',purple,<><path d="M2 2h8v8H2zm0 12h8v8H2zm12-6h8v8h-8Z"/><path d="M9 5h4l4 5v4l-4 5H9" fill="none" stroke="#9278ea" strokeWidth="2.6"/></>);
export const Workflow=GitBranch;
export const Layers=mark('layers',purple,<><path d="m12 1 11 5-11 5L1 6Z"/><path d="m1 10 11 5 11-5v4l-11 5-11-5Z" fill="#4d9beb"/><path d="m1 16 11 5 11-5v3l-11 5-11-5Z"/></>);
const page=<path d="M5 1h10l6 6v13q0 3-3 3H5q-2 0-2-3V4q0-3 2-3Z"/>;
export const FileText=mark('document',blue,<>{page}<path fill="#ffffff89" d="M14 1v7h7Z"/><path {...ink} d="M7 8h3m-3 4h10m-10 4h7"/></>);
export const FileJson=mark('json',gold,<>{page}<path {...ink} d="M10 8q-2 0-2 2v1l-2 2 2 2v1q0 2 2 2m4-10q2 0 2 2v1l2 2-2 2v1q0 2-2 2"/></>);
export const Code2=mark('code',teal,<>{tile}<path {...ink} d="m8 9-3 3 3 3m8-6 3 3-3 3m-3-8-2 10"/></>);
export const Tag=mark('tag',gold,<><path d="M2 4q0-2 2-2h9l10 10-11 11L2 13Z"/><circle cx="8" cy="8" r="2.3" fill="white"/></>);
export const Calendar=mark('calendar',blue,<>{tile}<path d="M2 9V7q0-4 5-4h10q5 0 5 4v2" fill="#f27667"/><path {...ink} d="M7 2v3m10-3v3M7 13h3m4 0h3M7 17h3"/></>);
export const Clock=mark('clock',teal,<>{disc}<path {...ink} d="M12 5v7l4 3"/></>);
export const CalendarClock=mark('schedule',purple,<>{tile}<path {...ink} d="M6 8h12m-6 3v4l3 2"/></>);
export const User=mark('owner',blue,<><circle cx="12" cy="7" r="5.5"/><path d="M2 22a10 8 0 0 1 20 0Z"/></>);
export const Activity=mark('pulse',teal,<>{tile}<path {...ink} d="M4 13h4l3-7 3 12 3-6h3"/></>);
export const FlaskConical=mark('test',purple,<><path d="M7 1h10v3h-1v5l6 10q1 4-3 4H5q-4 0-3-4L8 9V4H7Z"/><path d="M7 15q3-3 6-1t4 1l3 5H4Z" fill="#68f7dc"/><circle cx="12" cy="10" r="1.5" fill="white"/></>);
export const TestTube=FlaskConical;
export const Trash2=mark('delete',red,<><path d="M3 4h5l1-3h6l1 3h5v3H3Zm1 5h16l-1 11q0 3-3 3H8q-3 0-3-3Z"/><path {...ink} d="M9 12v6m6-6v6"/></>);
export const Rocket=mark('publish',purple,<><path d="M6 13Q10 1 23 1q0 13-12 17Zm1-5L2 10l-1 5 6-2Zm9 9-2 5-5 1 2-6Z"/><circle cx="16" cy="8" r="2.5" fill="white"/><path d="m5 15 4 4-8 4Z" fill="#ff9735"/></>);
const lens=<><circle cx="10" cy="10" r="9"/><path d="m14 18 4-4 5 6-3 3Z" fill="#5364c6"/></>;
export const ZoomIn=mark('zoom-in',blue,<>{lens}<path {...ink} d="M6 10h8m-4-4v8"/></>);
export const ZoomOut=mark('zoom-out',blue,<>{lens}<path {...ink} d="M6 10h8"/></>);
export const Scan=mark('fit',teal,<><path d="M2 2h8v3H5v5H2zm12 0h8v8h-3V5h-5ZM2 14h3v5h5v3H2zm17 0h3v8h-8v-3h5Z"/><rect x="8" y="8" width="8" height="8" rx="2"/></>);
export const Maximize2=Scan;
export const RotateCcw=mark('reset',purple,<path d="M4 6A10 10 0 1 1 2 15l4-1a6 6 0 1 0 1-5l4 3H1V2Z"/>);
export const RotateCw=mark('repeat',blue,<path d="M20 6A10 10 0 1 0 22 15l-4-1a6 6 0 1 1-1-5l-4 3h10V2Z"/>);
export const Undo2=RotateCcw;
export const Plus=mark('add',teal,<>{tile}<path {...ink} d="M6 12h12m-6-6v12"/></>);
export const AlertCircle=mark('alert',gold,<>{disc}<path {...ink} d="M12 6v7m0 4v.1"/></>);
export const Info=mark('info',blue,<>{disc}<path {...ink} d="M12 7v.1m-1 4h1v6h1"/></>);
export const CheckCircle=mark('complete',teal,<>{disc}<path {...ink} d="m6 12 4 4 8-8"/></>);
export const Check=CheckCircle;
export const XCircle=mark('failed',red,<>{disc}<path {...ink} d="m8 8 8 8M8 16l8-8"/></>);
export const X=mark('close',['#9aadc1','#546983'],<path d="m4 7 3-3 5 5 5-5 3 3-5 5 5 5-3 3-5-5-5 5-3-3 5-5Z"/>);
export const Play=mark('run',teal,<>{disc}<path d="m9 6 9 6-9 6Z" fill="white"/></>);
export const StopCircle=mark('stop',red,<>{disc}<rect x="8" y="8" width="8" height="8" rx="1" fill="white"/></>);
export const Square=StopCircle;
export const Send=mark('send',blue,<path d="M1 10 23 1l-8 22-4-8 7-9-9 7Z"/>);
export const Globe=mark('web',blue,<>{disc}<path {...ink} d="M3 12h18M12 3q-9 9 0 18 9-9 0-18Z"/></>);
export const Server=mark('server',teal,<><rect x="1" y="2" width="22" height="9" rx="3"/><rect x="1" y="13" width="22" height="9" rx="3"/><path {...ink} d="M6 6h1m-1 11h1m5-11h6m-6 11h6"/></>);
export const Cpu=Server;
export const Zap=mark('trigger',gold,<path d="M12 1h9l-7 9h7L6 24l4-10H3Z"/>);
export const Sparkles=mark('spark',purple,<><path d="M10 2Q11 12 21 13 11 14 10 24 9 14 0 13 9 12 10 2Z"/><path d="m19 0 2 4 3 1-3 2-2 4-1-4-4-2 4-1Z" fill="#ffad32"/></>);
export const Wrench=mark('tools',blue,<path d="M22 6q2 10-9 9l-8 8-4-4 8-8Q7 1 18 2l-5 5 4 4Z"/>);
export const Save=mark('save',teal,<><path d="M2 2h15l5 5v15H2Z"/><path {...ink} d="M7 3v5h9V3M7 20v-6h10v6"/></>);
export const Download=mark('download',blue,<><path d="M9 1h6v9h5l-8 8-8-8h5Z"/><path d="M2 16v6h20v-6h-4v3H6v-3Z" fill="#13b491"/></>);
export const Pencil=mark('edit',gold,<path d="m2 16 11-11 6 6L8 22l-7 1Zm13-13 3-3 6 6-3 3Z"/>);
export const Copy=mark('copy',blue,<><path d="M2 1h14v4H6v11H2Z"/><rect x="8" y="7" width="14" height="16" rx="3"/></>);
export const Eye=mark('preview',teal,<><path d="M0 12q12-19 24 0-12 19-24 0"/><circle fill="white" cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="3"/></>);
export const PanelRight=mark('panel',blue,<>{tile}<path {...ink} d="M14 6v12M6 8h4m-4 4h4"/></>);
export const PanelRightClose=mark('hide-panel',purple,<>{tile}<path {...ink} d="M16 6v12M7 8l4 4-4 4"/></>);
export const GitCompare=GitBranch;
export const ArrowUpRight=mark('jump',teal,<path d="M5 3h16v16h-4v-9L6 21l-3-3L14 7H5Z"/>);
export const ExternalLink=ArrowUpRight;
export const ArrowLeft=mark('back',blue,<path d="M12 1 1 12l11 11v-7h11V8H12Z"/>);
export const ArrowRight=mark('next',teal,<path d="m12 1 11 11-11 11v-7H1V8h11Z"/>);
export const ChevronDown=mark('expand',blue,<path d="m2 9 3-3 7 7 7-7 3 3-10 10Z"/>);
export const ChevronUp=mark('collapse',blue,<path d="m2 15 3 3 7-7 7 7 3-3L12 5Z"/>);
export const ChevronRight=mark('forward',blue,<path d="m9 2-3 3 7 7-7 7 3 3 10-10Z"/>);
export const Settings2=mark('settings',purple,<>{tile}<path {...ink} d="M6 9h12M6 15h12m-8-8v4m5 2v4"/></>);

export const ManualEntry = mark('manual-entry', gold, <>
  <rect x="2" y="3" width="17" height="20" rx="4"/>
  <rect x="6" y="1" width="9" height="5" rx="2" fill="#475982"/>
  <path d="M6 10h6m-6 4h3" stroke="white" strokeWidth="2" strokeLinecap="round"/>
  <path fill="#3379ed" stroke="white" strokeWidth="1.3" strokeLinejoin="round" d="m11 17 9-9 4 4-9 9-5 1Z"/>
</>);
