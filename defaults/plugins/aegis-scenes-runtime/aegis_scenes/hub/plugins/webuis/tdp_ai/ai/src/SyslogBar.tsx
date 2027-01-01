import { useEffect, useState, useRef } from 'react';
import { api } from '@aegisops/webui-contract-sdk';

type Receiver = {
  enabled: boolean;
  transport: 'udp' | 'tcp';
  host: string;
  port: number;
  allowed: string[];
  vendor: string;
  running: boolean;
  received: number;
  dropped: number;
  error: string;
  last?: number;
};
const css = `.sl-bar,.sl-dialog header,.sl-dialog footer{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.sl-bar{padding:10px 14px;background:var(--dt-panel);border:1px solid var(--dt-border);border-radius:12px;color:var(--dt-text-mid);font-size:12px}.sl-bar button,.sl-dialog button,.sl-dialog input,.sl-dialog select{border-radius:8px;border:1px solid var(--dt-border-strong);color:var(--dt-text);background:var(--dt-panel);padding:8px 12px;font-size:13px;min-width:0}.sl-bar button,.sl-dialog button{cursor:pointer;font-weight:600}.sl-bar button[aria-pressed=true],.sl-dialog .sl-save{background:var(--skin-selected,var(--dt-accent-soft));border-color:var(--skin-accent,var(--dt-accent));color:var(--dt-text)}.sl-dialog{width:min(550px,94vw);border:1px solid var(--dt-border);background:var(--dt-panel);color:var(--dt-text);border-radius:18px;margin:auto;padding:22px;font-size:13px;max-height:90dvh;overflow:auto}.sl-dialog::backdrop{background:#0a172866;backdrop-filter:blur(4px)}.sl-dialog form{display:grid;gap:15px}.sl-fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,170px),1fr));gap:12px}.sl-dialog label:not(.sl-enabled){display:grid;gap:5px}.sl-dialog .sl-enabled{display:flex;gap:6px;align-items:center}.sl-dialog header,.sl-dialog footer{justify-content:space-between}.sl-dialog p,.sl-dialog summary{color:var(--dt-text-mid);line-height:1.7}.sl-dialog code{white-space:pre-wrap;overflow-wrap:anywhere}.sl-dialog [role=alert]{color:var(--dt-red-text)}.sl-dialog .sl-help{background:var(--dt-panel-soft);border-radius:10px;padding:12px}.sl-dialog h2{font-size:18px;font-weight:650}`;
export function SyslogBar({ refresh, en }: { refresh: () => void; en: boolean }) {
  const tr = (cn: string, english: string) => (en ? english : cn);
  const [state, set] = useState<Receiver>();
  const [edit, draft] = useState<Receiver>();
  const [allowed, list] = useState('');
  const [busy, save] = useState(false);
  const [error, fail] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  const path = '/api/review/syslog/settings';
  useEffect(() => {
    let live = true;
    async function read() {
      try {
        const r = await api.get(path);
        if (live && typeof r.data?.running === 'boolean') {
          set(r.data);
          fail('');
        }
      } catch {
        if (live) fail(tr('无法读取接收状态', 'Status unavailable'));
      }
    }
    void read();
    const id = setInterval(() => {
      if (!document.hidden) void read();
    }, 15000);
    return () => {
      live = false;
      clearInterval(id);
    };
  }, [en]);
  async function submit() {
    if (!edit) return;
    const { enabled, transport, host, port, vendor } = edit;
    save(true);
    fail('');
    try {
      const r = await api.put(path, {
        enabled,
        transport,
        host,
        port,
        vendor,
        allowed: allowed
          .trim()
          .split(/[,，\s]+/)
          .filter(Boolean),
      });
      set(r.data);
      dialog.current?.close();
      refresh();
    } catch (e: any) {
      const msg = e.response?.data?.detail;
      fail(
        typeof msg === 'string'
          ? msg
          : tr('请核对监听地址、端口和允许来源。', 'Check bind address, port and sender list.'),
      );
    } finally {
      save(false);
    }
  }
  return (
    <div className="sl-bar">
      <style>
        {css}
        {`.sl-bar{padding:0;border:none;background:none}.sl-bar>button{display:flex;align-items:center;gap:7px;height:36px}.sl-bar>button:hover{border-color:var(--dt-accent);background:var(--dt-accent-soft)}`}
      </style>
      <button
        title={
          error ||
          state?.error ||
          (state?.running
            ? `${state.transport.toUpperCase()} :${state.port} · ${state.received}`
            : tr('未监听', 'Not listening'))
        }
        disabled={!state}
        onClick={() => {
          if (!state) return;
          draft(state);
          list(state.allowed.join(', '));
          fail('');
          dialog.current?.showModal();
        }}
      >
        {' '}
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke={state?.running ? '#14b886' : '#508eea'}
          strokeWidth="2.3"
          strokeLinecap="round"
        >
          <circle cx="12" cy="12" r="2" fill="currentColor" />
          <path d="M7 8q-3 4 0 8m10-8q3 4 0 8M4 4Q-2 12 4 20M20 4q6 8 0 16" />
        </svg>
        {tr('Syslog 接入', 'Syslog settings')}
      </button>
      <dialog
        ref={dialog}
        className="sl-dialog"
        aria-label="Syslog"
        onClose={() => draft(undefined)}
        onCancel={(e) => {
          if (busy) e.preventDefault();
        }}
      >
        {edit && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void submit();
            }}
          >
            <header>
              <h2>{tr('通用 Syslog 接入', 'Syslog receiver')}</h2>
              <label className="sl-enabled">
                <input
                  type="checkbox"
                  checked={edit.enabled}
                  onChange={(e) => draft({ ...edit, enabled: e.target.checked })}
                />
                {tr('开启监听', 'Enable')}
              </label>
            </header>
            <div role="status">
              {state?.running
                ? `${state.transport.toUpperCase()} :${state.port} · ${tr('已接收', 'Received')} ${state.received} · ${tr('丢弃', 'Dropped')} ${state.dropped}`
                : tr('未监听', 'Not listening')}
            </div>
            <div className="sl-fields">
              {(['host', 'port', 'transport', 'vendor'] as const).map((k, i) => (
                <label key={k}>
                  {
                    (en
                      ? ['Local IP', 'Port', 'Transport', 'Fallback vendor']
                      : ['本机监听 IP', '监听端口', '接收协议', '默认厂商（可选）'])[i]
                  }
                  {k === 'transport' ? (
                    <select
                      value={edit.transport}
                      onChange={(e) => draft({ ...edit, transport: e.target.value as Receiver['transport'] })}
                    >
                      <option value="udp">UDP</option>
                      <option value="tcp">TCP · {tr('换行分隔', 'newline')}</option>
                    </select>
                  ) : (
                    <input
                      required={k !== 'vendor'}
                      type={k === 'port' ? 'number' : 'text'}
                      min={1024}
                      max={65535}
                      maxLength={k === 'vendor' ? 48 : 45}
                      value={edit[k]}
                      onChange={(e) =>
                        draft({ ...edit, [k]: k === 'port' ? Number(e.target.value) : e.target.value })
                      }
                    />
                  )}
                </label>
              ))}
            </div>
            <label>
              {tr('允许来源 IP / CIDR，逗号分隔', 'Allowed sender IPs / CIDRs, comma separated')}
              <input required value={allowed} maxLength={1500} onChange={(e) => list(e.target.value)} />
            </label>
            <div className="sl-help">
              <p>
                {tr(
                  '只绑定本机回环或内网地址。明文接收，仅限可信网络；远程设备请填写主机实际可达的内网 IP。',
                  'Use loopback or a reachable local private address. Plaintext: trusted networks only.',
                )}
              </p>
              <p>
                {tr(
                  '支持 RFC 3164、5424，消息体可用 JSON 或 key=value。仅保存标准化字段，最多 5 万条，不自动触发 AI 或处置。',
                  'RFC 3164/5424 with JSON or key=value. Keeps 50k normalized records. No automatic actions.',
                )}
              </p>
              <details>
                <summary>{tr('消息体示例', 'Example payload')}</summary>
                <code>
                  {
                    'vendor="Example" device_name="GW-1" src_ip=192.0.2.8 threat_type="Access" threat_name="Login denied" severity=medium'
                  }
                </code>
              </details>
            </div>
            {error && <div role="alert">{error}</div>}
            <footer>
              <span>
                {state?.last
                  ? `${tr('最近接收', 'Last received')} ${new Date(state.last * 1000).toLocaleString()}`
                  : ''}
              </span>
              <button type="button" disabled={busy} onClick={() => dialog.current?.close()}>
                {tr('取消', 'Cancel')}
              </button>
              <button className="sl-save" disabled={busy}>
                {tr('保存配置', 'Save')}
              </button>
            </footer>
          </form>
        )}
      </dialog>
    </div>
  );
}
