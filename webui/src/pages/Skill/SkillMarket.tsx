import { skillVisual } from './SkillVisual';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  X,
  RefreshCw,
  ShieldCheck,
  Search,
  Download,
} from 'lucide-react';
import client from '@/api/client';
import { extractErrorMessage } from '@/utils/error';
import { useAuth } from '@/contexts/AuthContext';
import './market.css';

const sources = {
  ali: {
    name: 'SkillsHub',
    site: 'https://skills.alibaba.org.cn/',
    categories: {
      agent: '智能体',
      coding: '编程开发',
      design: '设计创意',
      writing: '写作创作',
      analysis: '数据分析',
      productivity: '效率工具',
      education: '教育学习',
    },
  },
  tencent: {
    name: '腾讯 SkillHub',
    site: 'https://skillhub.cn/',
    categories: {
      'pay-skill': '付费技能',
      'office-efficiency': '办公效率',
      'content-creation': '内容创作',
      'dev-programming': '开发编程',
      'data-analysis': '数据分析',
      'design-media': '设计多媒体',
      'ai-agent': '智能体',
      'knowledge-management': '知识管理',
      'business-ops': '商业运营',
      education: '教育学习',
      professional: '行业专业',
      'it-ops-security': '运维与安全',
      'life-service': '生活服务',
    },
  },
  safe: {
    name: 'SafeSkill',
    site: 'https://safeskill.cn/skillHub',
    categories: {
      productivity: '个人效率',
      analytics: '数据分析',
      development: '软件开发',
      creation: '创意创作',
      collaboration: '团队协作',
      security_compliance: '安全合规',
      it_operations: '运维管理',
      ai_engineering: 'AI 工程',
    },
  },
  '360': {
    name: '360 SkillHub',
    site: 'https://skillhub.360.com/skills',
    categories: {
      efficiency: '效率',
      creativity: '创作',
      knowledge: '知识',
      search: '搜索',
      marketing: '营销',
      development: '开发',
      data: '数据',
      collaboration: '协作',
      automation: '自动化',
      security: '安全',
      lifestyle: '生活',
    },
  },
};
type Source = keyof typeof sources;
const brands = {
  safe: ['微步 SafeSkill', 'SafeSkill', 'THREATBOOK / SAFESKILL', '微步 · 技能广场'],
  '360': ['360 技能中心', '360 SkillHub', '360 / SKILLHUB', '360 · 安全技能中心'],
  ali: ['SkillsHub · 社区', 'SkillsHub', 'SKILLS.ALIBABA.ORG.CN', 'SkillsHub · 社区精选'],
  tencent: ['腾讯 SkillHub', 'Tencent SkillHub', 'TENCENT / SKILLHUB', '腾讯 · 技能中心'],
};
type Item = {
  id: string;
  name: string;
  title: string;
  description: string;
  version: string;
  author: string;
  source: string;
  tags: string[];
  category: string;
  count: number | null;
  score: string | number | null;
  blocked: boolean;
};
type Results = { items: Item[] };
function Logo({ source }: { source: Source }) {
  if (source === 'ali')
    return (
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
        <rect x="1" y="1" width="30" height="30" rx="9" fill="#fb7415" />
        <path d="m8 10 6 6-6 6m9-1h7" stroke="white" fill="none" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  if (source === 'tencent')
    return (
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
        <path d="M4 15 16 5l12 10-12 11Z" fill="#1682ff" />
        <path d="m16 26 12-11-8 14Z" fill="#20c6ef" />
        <path d="m4 15 12 11-5 3Z" fill="#2249e2" />
        <path d="m11 15 5-4 5 4-5 5Z" fill="white" />
      </svg>
    );
  return (
    <svg viewBox="0 0 40 40" width="32" height="32" aria-hidden="true">
      {source === 'safe' ? (
        <>
          <circle cx="20" cy="20" r="19" fill="#c63729" />
          <path fill="#ffa49b" d="M8 14 20 8l12 6-12 6Z" />
          <path fill="#fff" d="M8 14v13l12 6V20Z" />
          <path fill="#ff7063" d="M32 14v13l-12 6V20Z" />
        </>
      ) : (
        <>
          <path fill="#1bb47b" d="M37 6H13Q2 6 4 16q1 6 12 7h12L17 16h8Q34 16 37 6Z" />
          <path fill="#279bc9" d="M3 34h24q11 0 9-10-1-6-12-7H12l11 7h-8Q6 24 3 34Z" />
        </>
      )}
    </svg>
  );
}
export default function SkillMarket({
  installed,
  onClose,
  onInstalled,
}: {
  installed: string[];
  onClose: () => void;
  onInstalled: () => Promise<void>;
}) {
  const { i18n } = useTranslation();
  const zh = i18n.language.startsWith('zh');
  const tr = (a: string, b: string) => (zh ? a : b);
  const { user } = useAuth();
  const dialog = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [provider, setProvider] = useState<Source>('safe');
  const source = sources[provider];
  const categories: Record<string, string> = source.categories;
  const [word, setWord] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<Results>();
  const [error, setError] = useState('');
  const [selected, select] = useState<Item>();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [added, setAdded] = useState<string[]>([]);
  const reset = () => {
    setPage(1);
    select(undefined);
    setNotice('');
  };
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    setResult(undefined);
    setError('');
    list.current?.scrollTo(0, 0);
    client
      .get<Results>('/api/skills/online/catalog', { params: { provider }, signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) setResult(data);
      })
      .catch((e) => {
        if (!controller.signal.aborted) setError(extractErrorMessage(e));
      });
    return () => controller.abort();
  }, [provider, revision]);
  useEffect(() => {
    list.current?.scrollTo(0, 0);
  }, [page]);
  const found = (result?.items || []).filter(
    (i) =>
      (!category || category === i.category) &&
      [i.title, i.name, i.author, i.description, categories[i.category], ...i.tags]
        .join(' ')
        .toLowerCase()
        .includes(word.trim().toLowerCase()),
  );
  const pageCount = Math.max(1, Math.ceil(found.length / 12));
  const visible = found.slice((page - 1) * 12, page * 12);
  const install = async (item: Item) => {
    setBusy(true);
    setNotice('');
    try {
      const { data } = await client.post('/api/skills/online/install', { id: item.id }, { timeout: 60000 });
      setAdded((a) => [...a, data.name]);
      select(undefined);
      setNotice(
        tr(
          `${data.name} 已安装，默认停用。请在本地技能库审阅后启用。`,
          `${data.name} installed. Review before enabling.`,
        ),
      );
      await onInstalled();
    } catch (e) {
      setNotice(extractErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  const cat = (key: string) => (zh ? categories[key] || '其他' : key.replace(/_/g, ' '));
  return createPortal(
    <dialog
      className="skill-market"
      ref={dialog}
      data-vendor={provider}
      aria-label={tr('在线技能', 'Online skills')}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) {
          if (selected) select(undefined);
          else onClose();
        }
      }}
    >
      <header>
        <nav>
          {(['safe', '360', 'ali', 'tencent'] as const).map((v) => (
            <button
              key={v}
              disabled={busy}
              aria-pressed={provider === v}
              onClick={() => {
                setProvider(v);
                setWord('');
                setCategory('');
                reset();
              }}
            >
              <Logo source={v} />
              {brands[v][zh ? 0 : 1]}
            </button>
          ))}
        </nav>
        <button disabled={busy} onClick={onClose} aria-label={tr('关闭', 'Close')}>
          <X size={18} />
        </button>
      </header>
      <div className="market-body" ref={list}>
        <div className="market-banner">
          <div>
            <small>{brands[provider][2]}</small>
            <h2>{brands[provider][zh ? 3 : 1]}</h2>
          </div>
          <a href={source.site} target="_blank" rel="noreferrer">
            {tr('查看更多技能', 'More skills')}
            <ArrowUpRight size={15} />
          </a>
        </div>
        <div className="market-controls">
          <label>
            <Search size={17} />
            <input
              type="search"
              maxLength={100}
              placeholder={tr('搜索精选技能、作者或用途', 'Search featured skills, authors or uses')}
              value={word}
              disabled={busy}
              onChange={(e) => {
                setWord(e.target.value);

                reset();
              }}
            />
          </label>
          <button
            disabled={busy}
            aria-label={tr('刷新目录', 'Refresh catalog')}
            onClick={() => {
              reset();
              setRevision((v) => v + 1);
            }}
          >
            <RefreshCw size={16} />
          </button>
        </div>
        <nav className="market-cats">
          {['', ...new Set(result?.items.map((i) => i.category))].map((k) => (
            <button
              key={k}
              disabled={busy}
              aria-pressed={k === category}
              onClick={() => {
                setCategory(k);

                reset();
              }}
            >
              {k ? cat(k) : tr('全部', 'All')}
            </button>
          ))}
        </nav>
        <p className="market-note">
          {result && (
            <strong>
              {tr(
                `精选 ${result.items.length} 项 · 匹配 ${found.length} 项`,
                `${result.items.length} featured · ${found.length} matches`,
              )}{' '}
            </strong>
          )}
          {provider === 'ali'
            ? tr(
                '社区目录，安装来源为作者的 GitHub 仓库，非阿里官方背书。',
                'Community projects from author repositories.',
              )
            : provider === 'tencent'
              ? tr(
                  '安装前核验腾讯检测结果，报告缺失或可疑时阻止安装。',
                  'Checks Tencent reports before installation.',
                )
              : provider === '360'
                ? tr('仅展示来源标记安全且通用兼容的技能。', 'Portable skills marked safe by 360.')
                : tr('微步评分 ≥ 80，评分不代表安全保证。', 'SafeSkill score ≥ 80, not a safety guarantee.')}
          {tr(' 仅管理员可安装，安装后默认停用。', ' Admin install only. Disabled by default.')}
        </p>
        {notice && !selected && <p role="status">{notice}</p>}
        {error ? (
          <p role="alert">{error}</p>
        ) : !result ? (
          <p role="status">{tr('正在加载目录…', 'Loading catalog…')}</p>
        ) : (
          <>
            <div className="market-grid">
              {visible.map((i) => {
                const visual = skillVisual(i.name, i.category);
                const exists = installed.includes(i.name) || added.includes(i.name);
                return (
                  <article key={i.id} style={visual.style}>
                    <div className="market-line">
                      {visual.mark}
                      <b title={i.title}>{i.title}</b>
                      <small data-risk={i.blocked}>
                        {typeof i.score === 'number'
                          ? `${i.score}/100`
                          : i.score === 'safe'
                            ? tr('安全', 'Safe')
                            : i.blocked
                              ? tr('需注意', 'Review')
                              : provider === 'ali'
                                ? tr('社区', 'Community')
                                : tr('安装时核验', 'Check on install')}
                      </small>
                    </div>
                    <small>
                      {i.author} · {i.version}
                    </small>
                    <p>{i.description}</p>
                    <div className="market-tags">
                      {[...(i.category === 'other' ? [] : [cat(i.category)]), ...i.tags]
                        .slice(0, 3)
                        .map((t, j) => (
                          <span key={j}>{t}</span>
                        ))}
                    </div>
                    <footer>
                      <span>
                        {i.count != null
                          ? `${Number(i.count).toLocaleString()} ${tr('次安装', 'installs')}`
                          : source.name}
                      </span>
                      <button
                        onClick={() => {
                          setNotice('');
                          select(i);
                        }}
                      >
                        {exists
                          ? tr('已安装', 'Installed')
                          : i.blocked || user?.role !== 'admin'
                            ? tr('详情', 'Details')
                            : tr('安装', 'Install')}
                        <ChevronRight size={14} />
                      </button>
                    </footer>
                  </article>
                );
              })}
            </div>
            {!visible.length && <p>{tr('当前页暂无匹配技能', 'No matches on this page')}</p>}
            <footer className="market-pages">
              <button disabled={page === 1} onClick={() => setPage(page - 1)}>
                <ChevronLeft size={16} />
                {tr('上一页', 'Previous')}
              </button>
              <span>
                {page} / {pageCount}
              </span>
              <button disabled={page >= pageCount} onClick={() => setPage(page + 1)}>
                {tr('下一页', 'Next')}
                <ChevronRight size={16} />
              </button>
            </footer>
            <div style={{ textAlign: 'center' }}>
              <a href={source.site} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--hub)' }}>
                {tr('查看更多技能', 'More skills')} · {source.name}
                <ArrowUpRight size={15} />
              </a>
            </div>
          </>
        )}
      </div>
      {selected && (
        <MarketConfirm
          key={selected.id}
          item={selected}
          busy={busy}
          notice={notice}
          allowed={
            user?.role === 'admin' && !selected.blocked && ![...added, ...installed].includes(selected.name)
          }
          onBack={() => {
            select(undefined);
            setNotice('');
          }}
          onInstall={() => install(selected)}
          tr={tr}
        />
      )}
    </dialog>,
    document.body,
  );
}
function MarketConfirm({
  item,
  busy,
  notice,
  allowed,
  onBack,
  onInstall,
  tr,
}: {
  item: Item;
  busy: boolean;
  notice: string;
  allowed: boolean;
  onBack: () => void;
  onInstall: () => void;
  tr: (a: string, b: string) => string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="market-confirm"
      aria-label={item.title}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onBack();
      }}
    >
      <h3>
        {skillVisual(item.name, item.category).mark}
        {item.title}
      </h3>
      <small>
        {item.source} · {item.version}
      </small>
      <p>{item.description}</p>
      <p>
        <ShieldCheck size={17} />{' '}
        {item.blocked
          ? tr('风险标记、包格式或运行环境不符合安装要求。', 'Risk, package or compatibility check failed.')
          : tr(
              '第三方技能可能包含脚本和指令。安装不会执行脚本、安装依赖或覆盖同名技能。请审阅后再启用。',
              'Review external code before enabling. Installation runs no scripts and never replaces existing skills.',
            )}
      </p>
      {notice && <p role="alert">{notice}</p>}
      <footer>
        <button disabled={busy} onClick={onBack}>
          {tr('返回', 'Back')}
        </button>
        {allowed && (
          <button className="market-primary" disabled={busy} onClick={onInstall}>
            <Download size={16} />
            {busy ? tr('安装中…', 'Installing…') : tr('确认安装', 'Confirm install')}
          </button>
        )}
      </footer>
    </dialog>
  );
}
