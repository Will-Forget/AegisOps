export function ProjectEmblem({ kind }: { kind: 'project' | 'create' | 'solo' | 'check' }) {
  const tone = { project: '#5289ef', create: '#12b58a', solo: '#8872ec', check: '#18b482' }[kind];
  return (
    <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill={tone} className="shrink-0">
      {kind === 'check' ? (
        <><circle cx="12" cy="12" r="10"/><path d="m7.5 12 3 3 6-6" fill="none" stroke="white" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"/></>
      ) : kind === 'solo' ? (
        <><path d="M12 2a10 10 0 1 1-5 18.7L2 22l1.3-5A10 10 0 0 1 12 2"/><path fill="white" d="M12 5.5Q13 11 18 12q-5 1-6 6-1-5-6-6 5-1 6-6.5"/></>
      ) : (
        <><path opacity=".55" d="M2 6a3 3 0 0 1 3-3h5l3 3h6a3 3 0 0 1 3 3v8H2Z"/><rect x="2" y="8" width="20" height="13" rx="3.5"/><path d={kind === 'project' ? 'M7 13h10m-10 3h6' : 'M12 11v7m-3.5-3.5h7'} stroke="white" strokeWidth="2" strokeLinecap="round"/></>
      )}
    </svg>
  );
}
