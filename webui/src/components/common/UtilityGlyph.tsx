import FeatureMark from './FeatureMark';
import { useId, type ReactNode } from 'react';

export type UtilityKind = 'language' | 'theme' | 'sun' | 'moon' | 'system' | 'update' | 'bell' | 'collapse' | 'expand';
export default function UtilityGlyph({ kind }: { kind: UtilityKind }) {
 if (kind === 'language' || kind === 'theme' || kind === 'bell' || kind === 'update') {
   return <span className="sidebar-mark" data-utility-glyph={kind} aria-hidden="true"><FeatureMark kind={kind === 'theme' ? 'palette' : kind} /></span>;
 }
 const icons = {
  sun: <><path d="m12 5 5 3v7l-5 3-5-3V8zm0 3-2 1v4l2 2 2-2V9z" fillRule="evenodd"/><path d="M11 0h2v3h-2zM11 21h2v3h-2zM0 11h3v2H0zM21 11h3v2h-3zM3 2l3 3-2 2-3-3zM19 17l3 3-2 2-3-3zM18 5l3-3 2 2-3 3zM1 20l3-3 2 2-3 3z"/></>,
  moon: <path d="M14 1a10 10 0 1 0 9 14A10 10 0 0 1 14 1zm-4 4c0 7 3 11 9 12A7 7 0 1 1 10 5z" fillRule="evenodd"/>,
  system: <><path d="M1 3h22v15H1zm3 3v9h16V6z" fillRule="evenodd"/><path d="M10 18h4v3h5v2H5v-2h5zM6 11l3-3 3 3 4-4 2 2-6 6-3-3-1 1z"/></>,
  collapse: <g ><rect x="1" y="2" width="22" height="20" rx="5" fill="#388bc2"/><path fill="#35c8af" d="M6 2h3v20H6q-5 0-5-5V7q0-5 5-5Z"/><path d="m17 8-4 4 4 4" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/></g>,
  expand: <g transform="translate(24 0) scale(-1 1)"><rect x="1" y="2" width="22" height="20" rx="5" fill="#388bc2"/><path fill="#35c8af" d="M6 2h3v20H6q-5 0-5-5V7q0-5 5-5Z"/><path d="m17 8-4 4 4 4" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/></g>,
 };
 const refined: Partial<Record<UtilityKind,ReactNode>> = {
  sun: <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
    <circle cx="12" cy="12" r="4.2" fill="currentColor" fillOpacity=".09"/>
    <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M19 5l-1.4 1.4M6.4 17.6 5 19"/>
    <path d="M10.5 9.7a2.7 2.7 0 0 1 3.8 3.8" strokeOpacity=".45"/>
  </g>,
  moon: <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M20.5 14.4A8.5 8.5 0 0 1 9.6 3.5a8.5 8.5 0 1 0 10.9 10.9Z" fill="currentColor" fillOpacity=".06"/><path d="M17 3v4M15 5h4" strokeOpacity=".65"/></g>,
  system: <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="2.5" y="3.5" width="19" height="13" rx="3" fill="currentColor" fillOpacity=".05"/><path d="M9 21h6M12 17v4"/><circle cx="12" cy="10" r="3"/><path d="M12 7v6" strokeOpacity=".5"/></g>,
 };
 return <span className="aegis-utility-glyph" data-utility-glyph={kind} aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor" stroke="none">{refined[kind] || icons[kind]}</svg></span>;
}

export function IdentityAvatar({ admin }: { admin: boolean }) {
 const id=useId().replace(/:/g,'');
 return <span className="aegis-identity-avatar" data-avatar-role={admin?'admin':'member'} aria-hidden="true"><svg viewBox="0 0 48 48" fill="none">
  <defs><linearGradient id={id} x1="8" y1="42" x2="40" y2="5" gradientUnits="userSpaceOnUse"><stop stopColor={admin?'#347C63':'#457D9B'}/><stop offset="1" stopColor={admin?'#9EBF75':'#8FC4D3'}/></linearGradient></defs>
  <path d="m24 2 19 10v21L24 46 5 33V12Z" fill={`url(#${id})`}/><path d="m24 6 15 8v16L24 41 9 30V14Z" fill="white" fillOpacity=".13"/>
  <path d="m24 12 6 4v7l-6 4-6-4v-7Z" fill="white" fillOpacity=".96"/><path d="M12 34c1-10 23-10 24 0l-12 8z" fill="white" fillOpacity=".9"/>
  {admin&&<><path d="m33 3 4 3 5-2-1 6-5 3-5-4z" fill="#E5BC63"/><path d="m35 6 2 1 2-1-1 3-2 1z" fill="#FFF5D1"/></>}
 </svg></span>;
}
