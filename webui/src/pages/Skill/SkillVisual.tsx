import type { CSSProperties } from 'react';
import {
  AudioLines,
  BookOpen,
  Bot,
  Boxes,
  CalendarDays,
  ChartNoAxesCombined,
  Cloud,
  CodeXml,
  Database,
  FileText,
  Film,
  FolderOpen,
  Globe,
  GraduationCap,
  Image,
  LayoutDashboard,
  Mail,
  MapPin,
  MessagesSquare,
  Network,
  Palette,
  PenTool,
  Presentation,
  Search,
  ShieldCheck,
  Sparkles,
  Table2,
  Terminal,
  TrendingUp,
  Workflow,
  Wrench,
  type LucideIcon,
} from 'lucide-react';

type Style = [LucideIcon, string, string?];
const rules: [RegExp, ...Style][] = [
  [/^(pdf|nano-pdf|pdf-)/, FileText, '#ef3945', 'PDF'],
  [/xlsx|excel|sheets|spreadsheet/, Table2, '#0c9f60', 'X'],
  [/docx|word-doc/, FileText, '#2563eb', 'W'],
  [/ppt|powerpoint|slides/, Presentation, '#ef602b', 'P'],
  [/github/, CodeXml, '#333d56', '/vendor-logos/github.svg'],
  [/docker/, Boxes, '#167ef3', '/vendor-logos/docker.svg'],
  [/azure|microsoft-foundry/, Cloud, '#128ad9', '/vendor-logos/microsoftazure.svg'],
  [/^openai/, AudioLines, '#069b80', '/model-logos/openai.svg'],
  [/lark|feishu/, MessagesSquare, '#258df1', '/channel-feishu.png'],
  [/tencent-docs|wps-office/, FileText, '#2674f4'],
  [/calendar/, CalendarDays, '#2a75de'],
  [/mail|inbox/, Mail, '#4670ed'],
  [/chat|slack|team|collab/, MessagesSquare, '#05988b'],
  [/api|mcp|gateway|architecture|domain-model/, Network, '#7b53e7'],
  [/diagram|automation|workflow|n8n/, Workflow, '#e44986'],
  [/security|audit|vetter|auth|healthcheck|compliance/, ShieldCheck, '#0f9a78'],
  [/sql|database|mongo|prisma|supabase|firebase|convex/, Database, '#1295a6'],
  [/weather/, Cloud, '#2196dc'],
  [/map|hotel|ride/, MapPin, '#0da683'],
  [/stock|valuation|finance|financial/, TrendingUp, '#079a75'],
  [/data|chart|analysis|analytics/, ChartNoAxesCombined, '#307aea'],
  [/music|audio|voice|whisper/, AudioLines, '#dc48ab'],
  [/video|animation|hyperframes|remotion|youtube|movie/, Film, '#994aee'],
  [/image|poster|banana|media/, Image, '#de5285'],
  [/design|brand|color|polish|impeccable|shadcn/, Palette, '#e54896'],
  [/education|teach|learn/, GraduationCap, '#346fe7'],
  [/browser|website|scrape|firecrawl|playwright/, Globe, '#169bca'],
  [/search|find-|tavily|research/, Search, '#2d80ec'],
  [/debug|diagnos|test-|devops|infra|deploy/, Wrench, '#e77926'],
  [/cli|executor|terminal/, Terminal, '#417697'],
  [/coding|developer|react|frontend|code|programming/, CodeXml, '#5963ed'],
  [/ai-|agent|memory|ontology/, Bot, '#8056e6'],
  [/knowledge|summarize|read|docs|plan/, BookOpen, '#0c958e'],
  [/writing|creative|content|humanizer|marketing/, PenTool, '#ea6944'],
  [/productivity|efficiency|office/, FolderOpen, '#2472d5'],
  [/business|operations|dashboard/, LayoutDashboard, '#048873'],
];
export function skillVisual(name: string, category: string) {
  const match = rules.find(([rx]) => rx.test(name)) ?? rules.find(([rx]) => rx.test(category));
  const [Glyph, color, logo]: Style = match ? [match[1], match[2], match[3]] : [Sparkles, '#795aee'];
  const style = { '--card-hue': color } as CSSProperties;
  const mark = (
    <span className="skill-emblem" style={style} aria-hidden="true">
      {logo?.startsWith('/') ? (
        <img src={logo} alt="" />
      ) : logo ? (
        <strong>{logo}</strong>
      ) : (
        <Glyph size={21} strokeWidth={2.3} />
      )}
    </span>
  );
  return { style, mark };
}
