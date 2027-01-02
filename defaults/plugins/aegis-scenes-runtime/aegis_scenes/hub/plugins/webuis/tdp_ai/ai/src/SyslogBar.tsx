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
const css = `.sl-bar,.sl-bar>button,.sl-dialog header,.sl-dialog footer,.sl-dialog .sl-enabled,.sl-dialog h2,.sl-dialog [role=status]{display:flex;align-items:center;gap:9px}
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
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" width="19" height="19">
      <rect width="32" height="32" rx="10" fill="#287fe3" />
      <path fill="#41c9ed" d="M0 11Q1 0 11 0h11q9 0 10 9L0 24Z" />
      <circle cx="16" cy="16" r="3" fill="white" />
      <path
        stroke="white"
        strokeWidth="2.2"
        fill="none"
        strokeLinecap="round"
        d="M11 12q-3 4 0 8m10-8q3 4 0 8M8 8Q2 16 8 24M24 8q6 8 0 16"
      />
    </svg>
  );
}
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
      <style>{css}</style>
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
        <ReceiverMark />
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
              <div>
                <h2>
                  <ReceiverMark />
                  {tr('通用 Syslog 接入', 'Syslog receiver')}
                </h2>
                <div role="status" data-running={!!state?.running}>
                  {state?.running
                    ? `${state.transport.toUpperCase()} :${state.port} · ${tr('已接收', 'Received')} ${state.received} · ${tr('丢弃', 'Dropped')} ${state.dropped}`
                    : tr('未监听', 'Not listening')}
                </div>
              </div>{' '}
              <label className="sl-enabled">
                <input
                  type="checkbox"
                  role="switch"
                  checked={edit.enabled}
                  onChange={(e) => draft({ ...edit, enabled: e.target.checked })}
                />
                <i aria-hidden="true" />
                {tr('开启监听', 'Enable')}
              </label>
            </header>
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
