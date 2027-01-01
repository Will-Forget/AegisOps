import { useEffect, useRef, useState } from 'react';
import { api, useCurrentUser } from '@aegisops/webui-contract-sdk';
import { modelBrand } from './model-brands';
type Target = { providerId: string; modelId: string; error?: string };
type Definition = { id: string; provider_id: string; name?: string; model_type: string; enabled?: boolean };
export function reviewBrand(model: Target) {
  const family = modelBrand(model.modelId);
  return family.id === 'custom' ? modelBrand(model.providerId) : family;
}
export function useReviewTarget(demo: boolean) {
  const user = useCurrentUser();
  const key = `review-model:${demo ? 'demo' : 'live'}:${user?.id || user?.username || ''}`;
  const [choice, update] = useState<{ key: string; target: Target | null }>(() => ({ key, target: null }));
  useEffect(() => {
    let target: Target | null = null;
    try {
      const saved = JSON.parse(sessionStorage.getItem(key) || 'null');
      if (
        typeof saved?.providerId === 'string' &&
        saved.providerId &&
        typeof saved.modelId === 'string' &&
        saved.modelId
      )
        target = { modelId: saved.modelId, providerId: saved.providerId };
    } catch {}
    update({ key, target });
  }, [key]);
  function select(target: Target | null) {
    update({ key, target });
    try {
      if (target) sessionStorage.setItem(key, JSON.stringify(target));
      else sessionStorage.removeItem(key);
    } catch {}
  }
  return [choice.key === key ? choice.target : null, select] as const;
}
function Logo({ model }: { model: Target }) {
  const brand = reviewBrand(model);
  const [failed, setFailed] = useState('');
  return (
    <span className="rm-logo">
      {brand.asset && failed !== brand.asset ? (
        <img
          src={'/model-logos/' + brand.asset + '.svg'}
          alt=""
          onError={() => setFailed(brand.asset || '')}
        />
      ) : (
        <svg viewBox="0 0 32 32" fill={brand.accent} width="24" height="24">
          <path d="M16 2 29 9v14l-13 7L3 23V9Zm0 6-8 4v8l8 4 8-4v-8Z" fillRule="evenodd" />
          <path d="m16 11 5 3v5l-5 3-5-3v-5Z" />
        </svg>
      )}
    </span>
  );
}
const styles = `
.rv-controls button.rm-pick{cursor:pointer;display:flex;min-width:0;justify-content:flex-start;color:var(--brand-ink);font:inherit;text-align:left;gap:6px!important;transition:box-shadow .18s}
.rm-pick:hover,.rm-pick:focus-visible{box-shadow:0 0 0 3px var(--brand-edge)}.rm-pick strong{font-size:13px;line-height:1.4;min-width:0;overflow-wrap:anywhere;flex:1}.rm-pick svg{flex:none}
.rm-logo{flex:none;display:grid;place-items:center;width:34px;height:34px;background:white;border-radius:10px;padding:6px;box-sizing:border-box}.rm-logo img{width:100%;height:100%;object-fit:contain}
.rm-dialog{box-sizing:border-box;width:min(520px,94vw);max-height:85dvh;border:1px solid var(--dt-border-strong);background:var(--dt-panel);color:var(--dt-text);border-radius:20px;padding:20px;box-shadow:0 22px 80px #0003;margin:auto;font-size:13px}.rm-dialog[open]{display:flex;flex-direction:column;gap:13px}.rm-dialog::backdrop{background:#0d182c63;backdrop-filter:blur(4px)}.rm-title{display:flex;align-items:center;justify-content:space-between;font-size:18px;font-weight:700}.rm-title button,.rm-list button,.rm-dialog input{background:var(--dt-panel-soft);color:inherit;border:1px solid var(--dt-border);border-radius:11px;padding:10px 12px;font:inherit}.rm-title button{padding:1px 9px;font-size:20px}.rm-dialog button{cursor:pointer}.rm-dialog input:focus{outline:2px solid var(--brand-edge)}.rm-list{overflow:auto;min-height:0;scrollbar-width:thin;display:flex;flex-direction:column;gap:6px}.rm-list button{display:flex;align-items:center;width:100%;gap:12px;text-align:left;flex:none;background:color-mix(in srgb,var(--tone) 6%,var(--dt-panel))}.rm-list button:is(:hover,:focus-visible,[aria-pressed=true]){background:color-mix(in srgb,var(--tone) 14%,var(--dt-panel));border-color:color-mix(in srgb,var(--tone) 66%,var(--dt-panel))}.rm-list strong{color:color-mix(in srgb,var(--tone) 62%,var(--dt-text));overflow-wrap:anywhere;font-size:14px}.rm-list small{display:block;margin-top:3px;color:var(--dt-text-mid);overflow-wrap:anywhere;font-size:12px}.rm-dialog footer{font-size:12px;color:var(--dt-text-mid)}.rm-list p{padding:10px;text-align:center}.rm-list b{margin-left:auto;color:var(--dt-text-mid)}
`;
export function ReviewPicker({
  choice,
  select,
  fallback,
  en,
  demo,
}: {
  choice: Target | null;
  select: (m: Target | null) => void;
  fallback: Target;
  en: boolean;
  demo: boolean;
}) {
  const tr = (zh: string, english: string) => (en ? english : zh);
  const current = choice || fallback;
  const dialog = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<Definition[]>([]);
  const [query, search] = useState('');
  const [state, status] = useState('');
  const seq = useRef(0);
  async function open() {
    const request = ++seq.current;
    search('');
    setItems([]);
    status('loading');
    dialog.current?.showModal();
    field.current?.focus();
    try {
      const res = await api.get('/api/model/v2/definitions', {
        params: { enabled_only: true, model_type: 'llm' },
      });
      if (request !== seq.current) return;
      const defs: Definition[] = res.data.models;
      if (!Array.isArray(defs)) throw Error();
      const seen = new Set<string>();
      setItems(
        defs.filter((m) => {
          const key = JSON.stringify([m.provider_id, m.id]);
          if (!m.provider_id || !m.id || m.model_type !== 'llm' || m.enabled === false || seen.has(key))
            return false;
          seen.add(key);
          return true;
        }),
      );
      status('ready');
    } catch {
      if (request === seq.current) status('error');
    }
  }
  function option(model: Target | null) {
    const m = model || fallback;
    const brand = reviewBrand(m);
    const selected = model ? choice?.providerId === m.providerId && choice?.modelId === m.modelId : !choice;
    return (
      <button
        type="button"
        key={model ? JSON.stringify([m.providerId, m.modelId]) : 'default'}
        style={{ '--tone': brand.accent } as React.CSSProperties}
        aria-pressed={selected}
        onClick={() => {
          select(model);
          dialog.current?.close();
        }}
      >
        <Logo model={m} />
        <span>
          <strong>{model ? m.modelId : tr('跟随系统默认', 'Use system default')}</strong>
          <small>
            {model
              ? m.providerId
              : [m.providerId, m.modelId].filter(Boolean).join(' / ') || tr('未配置', 'Not configured')}
          </small>
        </span>
        {selected && <b>✓</b>}
      </button>
    );
  }
  const q = query.trim().toLowerCase();
  const filtered = items.filter((m) =>
    [m.id, m.provider_id, m.name, reviewBrand({ modelId: m.id, providerId: m.provider_id }).name]
      .join(' ')
      .toLowerCase()
      .includes(q),
  );
  const label = tr('切换研判模型', 'Switch review model');
  return (
    <>
      <style>{styles}</style>
      <button
        className="rm-pick"
        type="button"
        data-current-model-brand={reviewBrand(current).id}
        aria-label={label}
        title={`${label} · ${current.providerId} / ${current.modelId}`}
        aria-haspopup="dialog"
        onClick={open}
      >
        <Logo model={current} />
        <strong>{current.modelId || label}</strong>
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
          <path d="m3 5 4 4 4-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
        </svg>
      </button>
      <dialog ref={dialog} className="rm-dialog" aria-label={label} onClose={() => seq.current++}>
        <div className="rm-title">
          {label}
          <button aria-label={tr('关闭', 'Close')} type="button" onClick={() => dialog.current?.close()}>
            ×
          </button>
        </div>
        <input
          ref={field}
          type="search"
          placeholder={tr('搜索已配置的模型或供应商', 'Search configured models or providers')}
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <div className="rm-list">
          {!q && option(null)}
          {filtered.map((m) => option({ modelId: m.id, providerId: m.provider_id }))}
          {!filtered.length && (
            <p role="status">
              {state === 'loading'
                ? tr('正在读取…', 'Loading…')
                : state === 'error'
                  ? tr('读取失败，请重新打开重试', 'Could not load models. Reopen to retry.')
                  : q
                    ? tr('没有匹配的模型', 'No matches')
                    : tr('请先在模型清单配置并启用模型', 'Enable a model in Models first.')}
            </p>
          )}
        </div>
        <footer>
          {demo
            ? tr('演示环境仅预览切换，不调用模型。', 'Demo preview only. No model calls.')
            : tr(
                '仅用于此标签页新发起的研判，不更改系统默认模型。',
                'Only new reviews in this tab. The system default is unchanged.',
              )}
        </footer>
      </dialog>
    </>
  );
}
