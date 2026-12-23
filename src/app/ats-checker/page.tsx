'use client';

import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, DragEvent, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  FileText,
  Target,
  Briefcase,
  Mic,
  Folder,
  Settings,
  ChevronRight,
  LogOut,
  Upload,
  X,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  Moon,
  Sun,
  Bell,
  FileSearch,
  RefreshCw,
  Pencil,
  Download,
  Menu,
  LoaderCircle,
  ShieldCheck,
  Copy,
  Sparkles,
  Plus,
  Lightbulb,
  ClipboardPaste,
  Bot,
  Send,
  History,
  Trash2,
} from 'lucide-react';

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

type Level = 'High' | 'Medium' | 'Low';
type Mode = 'ats' | 'job';

type Issue = {
  title: string;
  level: Level;
  detail: string;
  suggestion?: string;
};

type ScoreItem = {
  label: string;
  score: number;
  feedback: string;
};

type Analysis = {
  key?: string;
  score: number;
  summary: string;
  breakdown: ScoreItem[];
  strengths: string[];
  issues: Issue[];
  keywords: string[];
  recommendations: string[];
  formatting: string[];
  matchedKeywords: string[];
  missingKeywords: string[];
  jobMatchScore: number | null;
  jobMatchSummary: string;
  resumeText: string;
  checks: { name: string; status: 'pass' | 'warn' | 'fail' | 'info'; detail: string }[];
};

type PerMode<T> = { ats: T; job: T };
type HistoryEntry = { id: string; file: string; mode: Mode; score: number; at: string };
type ChatMessage = { role: 'user' | 'bot'; text: string };

/* ------------------------------------------------------------------ */
/* Theme – ONLY the 5 colours of the Velora palette                    */
/*   #0A3323 dark green · #839958 moss green · #F7F4D5 beige           */
/*   #D3968C rosy brown · #105666 midnight green                       */
/* ------------------------------------------------------------------ */

const C = {
  deep: '#0A3323',
  moss: '#839958',
  beige: '#F7F4D5',
  rose: '#D3968C',
  teal: '#105666',
};

const ACCENTS = {
  teal: { bg: C.teal, fg: C.beige },
  moss: { bg: C.moss, fg: C.deep },
  rose: { bg: C.rose, fg: C.deep },
  deep: { bg: C.deep, fg: C.beige },
} as const;
type Accent = keyof typeof ACCENTS;

const THEME = {
  light: {
    title: 'text-[#0A3323]',
    body: 'text-[#0A3323]/85',
    muted: 'text-[#0A3323]/70',
    inner: 'border-[#0A3323]/10 bg-[#F7F4D5]/45',
    input:
      'border-[#0A3323]/20 bg-white text-[#0A3323] placeholder:text-[#0A3323]/50 focus:border-[#105666] focus:ring-[#105666]/20',
    ghost: 'border-[#0A3323]/25 text-[#0A3323] hover:bg-[#F7F4D5]',
    divide: 'divide-[#0A3323]/10',
    rowHover: 'hover:bg-[#F7F4D5]/70',
    rowActive: 'bg-[#F7F4D5]',
    track: '#F1EEC9',
    link: 'text-[#105666]',
    bubbleBot: 'bg-[#F7F4D5] text-[#0A3323]',
  },
  dark: {
    title: 'text-[#F7F4D5]',
    body: 'text-[#F7F4D5]/90',
    muted: 'text-[#F7F4D5]/75',
    inner: 'border-white/10 bg-[#0A261C]',
    input:
      'border-white/20 bg-[#061812] text-[#F7F4D5] placeholder:text-[#F7F4D5]/50 focus:border-[#D3968C] focus:ring-[#D3968C]/20',
    ghost: 'border-white/25 text-[#F7F4D5] hover:bg-white/10',
    divide: 'divide-white/10',
    rowHover: 'hover:bg-white/5',
    rowActive: 'bg-white/10',
    track: '#1B4333',
    link: 'text-[#F7F4D5]',
    bubbleBot: 'bg-white/10 text-[#F7F4D5]',
  },
} as const;

const TONES = {
  default: { light: 'border-[#0A3323]/15 bg-[#FFFDF9]', dark: 'border-[#839958]/30 bg-[#0D2D22]' },
  good: { light: 'border-[#839958]/45 bg-[#839958]/[0.12]', dark: 'border-[#839958]/45 bg-[#839958]/[0.14]' },
  bad: { light: 'border-[#D3968C]/55 bg-[#D3968C]/[0.14]', dark: 'border-[#D3968C]/40 bg-[#D3968C]/[0.12]' },
  info: { light: 'border-[#105666]/30 bg-[#105666]/[0.08]', dark: 'border-[#105666]/70 bg-[#105666]/30' },
  warn: { light: 'border-[#0A3323]/15 bg-[#F7F4D5]', dark: 'border-[#F7F4D5]/25 bg-[#F7F4D5]/10' },
} as const;
type Tone = keyof typeof TONES;

const levelClass = (level: Level, dark: boolean) => {
  if (level === 'High') return dark ? 'bg-[#D3968C]/35 text-[#F7F4D5]' : 'bg-[#D3968C]/40 text-[#0A3323]';
  if (level === 'Medium') return dark ? 'bg-[#F7F4D5]/15 text-[#F7F4D5]' : 'bg-[#F7F4D5] text-[#0A3323] ring-1 ring-[#0A3323]/20';
  return dark ? 'bg-[#839958]/35 text-[#F7F4D5]' : 'bg-[#839958]/30 text-[#0A3323]';
};

const chipGood = (dark: boolean) => (dark ? 'bg-[#839958]/30 text-[#F7F4D5]' : 'bg-[#839958]/25 text-[#0A3323]');
const chipBad = (dark: boolean) => (dark ? 'bg-[#D3968C]/25 text-[#F7F4D5]' : 'bg-[#D3968C]/30 text-[#0A3323]');

const scoreBadge = (score: number, dark: boolean) =>
  score >= 80
    ? chipGood(dark)
    : score >= 60
      ? dark
        ? 'bg-[#F7F4D5]/15 text-[#F7F4D5]'
        : 'bg-[#F7F4D5] text-[#0A3323] ring-1 ring-[#0A3323]/20'
      : chipBad(dark);

const ringColor = (score: number, dark: boolean) =>
  score >= 80 ? C.moss : score >= 60 ? (dark ? C.beige : C.teal) : C.rose;

const primaryBtn = (dark: boolean) =>
  dark ? 'bg-[#839958] text-[#0A3323] hover:opacity-90' : 'bg-[#0A3323] text-[#F7F4D5] hover:bg-[#105666]';

const catColors = (dark: boolean) =>
  dark
    ? ['#839958', '#D3968C', '#F7F4D5', '#105666', '#B5C48A', '#E8C3BB']
    : ['#105666', '#839958', '#D3968C', '#0A3323', '#B5C48A', '#E8C3BB'];

const NAV_ITEMS = [
  { label: 'Resume Builder', icon: FileText, path: '/resume-builder', color: 'text-[#839958]' },
  { label: 'ATS Checker', icon: Target, path: '/ats-checker', color: 'text-[#D3968C]' },
  { label: 'Cover Letter Builder', icon: FileText, path: '/cover-letter', color: 'text-[#105666]' },
  { label: 'Skill Gap Analysis', icon: Briefcase, path: '/skill-gap', color: 'text-[#105666]' },
  { label: 'Portfolio Builder', icon: FileText, path: '/portfolio', color: 'text-[#105666]' },
  { label: 'Interview Prep', icon: Mic, path: '/interview-prep', color: 'text-[#839958]' },
  { label: 'My Documents', icon: Folder, path: '/document', color: 'text-[#105666]' },
  { label: 'Settings', icon: Settings, path: '/setting', color: 'text-[#0A3323]' },
];

const CHAT_SUGGESTIONS = [
  'Why is my keyword score low?',
  'Improve my project section',
  'Show me suggestions',
];

/* Fonts: kept in one place so they can match the dashboard exactly.
   If the dashboard sets a specific font family/class, put it in FONT_BODY. */
const FONT_BODY = 'font-sans'; // same as the dashboard root

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

/* Work in progress lives in sessionStorage (kept while moving between pages in the same tab,
   cleared on a full reload or a new tab). Only the history and theme are kept for good. */
const SESSION_KEY = 'velora_ats_session_v5';
const HISTORY_KEY = 'velora_ats_history_v1';
const THEME_KEY = 'velora_ats_theme';
let bootHandled = false;
const LEVEL_ORDER: Record<Level, number> = { High: 0, Medium: 1, Low: 2 };

const norm = (s: string) => s.trim().toLowerCase();

function uniq(list: string[]) {
  const seen = new Set<string>();
  return list.filter((item) => {
    const k = norm(item);
    if (!k || seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

function simpleHash(text: string) {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

async function hashFile(file: File) {
  try {
    const buffer = await file.arrayBuffer();
    const digest = await crypto.subtle.digest('SHA-256', buffer);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  } catch {
    return `${file.name}-${file.size}-${file.lastModified}`;
  }
}

const IDB_NAME = 'velora-ats-checker';
const IDB_STORE = 'files';

function openDb() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(IDB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(IDB_STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function idbRun<T>(
  mode: IDBTransactionMode,
  fn: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T | undefined> {
  try {
    const db = await openDb();
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, mode);
      const request = fn(tx.objectStore(IDB_STORE));
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } catch {
    return undefined;
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeResult(r: any, score: number, key: string): Analysis {
  const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

  const matched = uniq(arr(r.matchedKeywords).map(String));
  const matchedSet = new Set(matched.map(norm));
  const missing = uniq(arr(r.missingKeywords).map(String)).filter((k) => !matchedSet.has(norm(k)));

  const seenTitles = new Set<string>();
  const issues: Issue[] = arr(r.issues)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .map((item: any): Issue => ({
      title: String(item?.title ?? 'Improvement needed'),
      level: item?.level === 'High' || item?.level === 'Low' ? item.level : 'Medium',
      detail: String(item?.explanation ?? item?.detail ?? ''),
      suggestion: String(item?.suggestion ?? ''),
    }))
    .filter((issue) => {
      const k = norm(issue.title);
      if (seenTitles.has(k)) return false;
      seenTitles.add(k);
      return true;
    })
    .sort((a, b) => LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const breakdown: ScoreItem[] = arr(r.categories).map((item: any) => ({
    label: String(item?.name ?? 'General'),
    score: Number(item?.score) || 0,
    feedback: String(item?.feedback ?? ''),
  }));

  const rawJob = r.jobMatchScore;
  const jobMatchScore =
    rawJob !== null && rawJob !== undefined && Number.isFinite(Number(rawJob))
      ? Math.max(0, Math.min(100, Number(rawJob)))
      : null;

  return {
    key,
    score: Math.max(0, Math.min(100, score)),
    summary: typeof r.summary === 'string' && r.summary ? r.summary : 'Your resume analysis is complete.',
    breakdown,
    strengths: uniq(arr(r.strengths).map(String)),
    issues,
    keywords: [...matched, ...missing],
    recommendations: arr(r.recommendations).map(String),
    formatting: breakdown
      .filter((b) => ['formatting', 'layout'].includes(b.label.toLowerCase()))
      .map((b) => `${b.label} (${b.score}/100): ${b.feedback}`),
    matchedKeywords: matched,
    missingKeywords: missing,
    jobMatchScore,
    jobMatchSummary: typeof r.jobMatchSummary === 'string' ? r.jobMatchSummary : '',
    checks: arr(r.checks)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .map((c: any) => ({
        name: String(c?.name ?? ''),
        status: ['pass', 'warn', 'fail', 'info'].includes(c?.status) ? c.status : 'info',
        detail: String(c?.detail ?? ''),
      }))
      .filter((c) => c.name),
    resumeText:
      typeof r.resumeText === 'string'
        ? r.resumeText
        : typeof r.extractedText === 'string'
          ? r.extractedText
          : '',
  };
}

/* Assistant answers are built from the analysis result already on screen. */
const STOP = new Set([
  'what', 'why', 'how', 'can', 'could', 'should', 'would', 'does', 'did', 'the', 'and', 'for', 'with',
  'that', 'this', 'from', 'have', 'has', 'are', 'you', 'your', 'mine', 'show', 'tell', 'about', 'please',
  'score', 'resume', 'into', 'when', 'where', 'which', 'there', 'their', 'them', 'than', 'then', 'will',
  'make', 'more', 'less', 'low', 'high', 'section',
]);

function answerQuestion(q: string, data: Analysis | null): string {
  if (!data) return 'Upload your resume and run a check first. Then I can explain your scores, issues and keywords.';
  const s = q.toLowerCase();
  const words = s.split(/[^a-z0-9+#.]+/).filter((w) => w.length > 3 && !STOP.has(w));
  const wantsList = /suggest|improv|fix|better|recommend|what should|how can i/.test(s);

  const cat = data.breakdown.find((c) => {
    const l = c.label.toLowerCase();
    return s.includes(l) || l.split(/[^a-z]+/).some((w) => w.length > 3 && s.includes(w));
  });
  const related = data.issues
    .filter((i) => {
      const blob = `${i.title} ${i.detail}`.toLowerCase();
      return words.some((w) => blob.includes(w));
    })
    .slice(0, 2);

  const parts: string[] = [];
  if (cat) parts.push(`${cat.label} is ${cat.score}/100. ${cat.feedback}`.trim());
  related.forEach((i) => parts.push(`${i.title}: ${i.detail}${i.suggestion ? `\nFix: ${i.suggestion}` : ''}`));
  if (/keyword|missing/.test(s) && data.missingKeywords.length)
    parts.push(`Keywords worth adding: ${data.missingKeywords.slice(0, 8).join(', ')}.`);

  if ((wantsList && !related.length) || (!parts.length && wantsList)) {
    const top = data.issues.slice(0, 3);
    if (top.length)
      parts.push(
        'Top things to improve:\n' +
          top.map((i, n) => `${n + 1}. ${i.title}${i.suggestion ? ` → ${i.suggestion}` : ''}`).join('\n'),
      );
  }

  if (!parts.length && /score|overall|doing|result/.test(s)) {
    const sorted = [...data.breakdown].sort((a, b) => a.score - b.score);
    parts.push(
      `Your overall score is ${data.score}/100.` +
        (sorted.length
          ? ` Strongest: ${sorted[sorted.length - 1].label} (${sorted[sorted.length - 1].score}). Weakest: ${sorted[0].label} (${sorted[0].score}).`
          : ''),
    );
  }

  if (!parts.length)
    return 'I can explain your category scores, issues and missing keywords. Try asking about Keywords, Layout, Experience & Impact or your project section.';
  return parts.join('\n\n');
}

/* ------------------------------------------------------------------ */
/* Presentational components                                           */
/* ------------------------------------------------------------------ */

function Panel({
  children,
  className = '',
  darkMode,
  tone = 'default',
  accent,
}: {
  children: ReactNode;
  className?: string;
  darkMode: boolean;
  tone?: Tone;
  accent?: string;
}) {
  const t = THEME[darkMode ? 'dark' : 'light'];
  return (
    <section
      style={accent ? { borderTopWidth: 4, borderTopColor: accent } : undefined}
      className={`rounded-2xl border shadow-xs transition-all ${TONES[tone][darkMode ? 'dark' : 'light']} ${t.title} ${className}`}
    >
      {children}
    </section>
  );
}

function SectionTitle({
  icon: Icon,
  title,
  subtitle,
  darkMode,
  accent = 'teal',
}: {
  icon: typeof FileText;
  title: string;
  subtitle?: string;
  darkMode: boolean;
  accent?: Accent;
}) {
  const t = THEME[darkMode ? 'dark' : 'light'];
  return (
    <div className="flex items-center gap-3">
      <div
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-sm"
        style={{ backgroundColor: ACCENTS[accent].bg, color: ACCENTS[accent].fg }}
      >
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0">
        <h2 className={`font-serif text-base font-bold ${t.title}`}>{title}</h2>
        {subtitle && <p className={`mt-0.5 text-xs font-medium leading-5 ${t.muted}`}>{subtitle}</p>}
      </div>
    </div>
  );
}

function ScoreRing({ score, darkMode, small = false }: { score: number; darkMode: boolean; small?: boolean }) {
  const t = THEME[darkMode ? 'dark' : 'light'];
  const safeScore = Math.max(0, Math.min(100, score));
  const radius = 43;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - safeScore / 100);

  return (
    <div className={`relative shrink-0 ${small ? 'h-24 w-24' : 'h-32 w-32'}`}>
      <svg viewBox="0 0 108 108" className="h-full w-full -rotate-90" role="img" aria-label={`Score ${safeScore} out of 100`}>
        <circle cx="54" cy="54" r={radius} fill="none" stroke={t.track} strokeWidth="10" />
        <circle
          cx="54"
          cy="54"
          r={radius}
          fill="none"
          stroke={ringColor(safeScore, darkMode)}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-700"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`${small ? 'text-2xl' : 'text-3xl'} font-bold ${t.title}`}>{safeScore}</span>
        <span className={`text-xs font-bold ${t.muted}`}>/100</span>
      </div>
    </div>
  );
}

function StatTile({
  label,
  value,
  color,
  darkMode,
}: {
  label: string;
  value: string | number;
  color: string;
  darkMode: boolean;
}) {
  const t = THEME[darkMode ? 'dark' : 'light'];
  return (
    <div className={`flex h-full flex-col justify-center rounded-xl border p-3 ${t.inner}`} style={{ borderLeftWidth: 4, borderLeftColor: color }}>
      <p className={`text-xl font-bold ${t.title}`}>{value}</p>
      <p className={`mt-0.5 text-[11px] font-semibold ${t.muted}`}>{label}</p>
    </div>
  );
}

/* The centre shows the SAME overall score as the ring; hovering shows that category's score. */
function CategoryDonut({ items, overall, darkMode }: { items: ScoreItem[]; overall: number; darkMode: boolean }) {
  const t = THEME[darkMode ? 'dark' : 'light'];
  const colors = catColors(darkMode);
  const [hovered, setHovered] = useState<number | null>(null);
  const total = 2 * Math.PI * 72;
  const safeItems = items.slice(0, 6);
  const sum = safeItems.reduce((value, item) => value + Math.max(0, Number(item.score) || 0), 0) || 1;
  let offset = 0;

  return (
    <div className="flex flex-wrap items-center justify-center gap-5">
      <div className="relative h-44 w-44 shrink-0" role="img" aria-label="ATS category score chart. Hover over a segment for its score.">
        <svg viewBox="0 0 180 180" className="h-full w-full -rotate-90 overflow-visible">
          <circle cx="90" cy="90" r="72" fill="none" stroke={t.track} strokeWidth="22" />
          {safeItems.map((item, index) => {
            const value = (Math.max(0, Number(item.score) || 0) / sum) * total;
            const currentOffset = offset;
            offset += value;
            return (
              <circle
                key={`${item.label}-${index}`}
                cx="90"
                cy="90"
                r="72"
                fill="none"
                stroke={colors[index % colors.length]}
                strokeWidth={hovered === index ? 28 : 22}
                strokeDasharray={`${value} ${total - value}`}
                strokeDashoffset={-currentOffset}
                strokeLinecap="butt"
                className="cursor-pointer transition-all duration-200"
                style={{ opacity: hovered === null || hovered === index ? 1 : 0.45 }}
                onMouseEnter={() => setHovered(index)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(index)}
                onBlur={() => setHovered(null)}
                tabIndex={0}
              >
                <title>{`${item.label}: ${item.score}/100`}</title>
              </circle>
            );
          })}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          {hovered !== null && safeItems[hovered] ? (
            <>
              <span className={`max-w-[96px] text-[11px] font-bold leading-4 ${t.body}`}>{safeItems[hovered].label}</span>
              <span className={`mt-0.5 text-2xl font-bold ${t.title}`}>{safeItems[hovered].score}</span>
              <span className={`text-[10px] font-semibold ${t.muted}`}>out of 100</span>
            </>
          ) : (
            <>
              <span className={`text-3xl font-bold ${t.title}`}>{overall}</span>
              <span className={`text-[10px] font-bold ${t.muted}`}>OVERALL SCORE</span>
            </>
          )}
        </div>
      </div>

      <div className="grid min-w-[170px] flex-1 grid-cols-1 gap-1.5">
        {safeItems.map((item, index) => (
          <button
            key={`${item.label}-${index}`}
            type="button"
            onMouseEnter={() => setHovered(index)}
            onMouseLeave={() => setHovered(null)}
            onFocus={() => setHovered(index)}
            onBlur={() => setHovered(null)}
            className={`flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-left transition ${hovered === index ? t.rowActive : t.rowHover}`}
          >
            <span className="h-3 w-3 shrink-0 rounded-full ring-1 ring-black/10" style={{ backgroundColor: colors[index % colors.length] }} />
            <span className={`min-w-0 flex-1 text-xs font-semibold ${t.body}`}>{item.label}</span>
            <span className={`text-xs font-bold ${t.title}`}>{item.score}</span>
          </button>
        ))}
      </div>
    </div>
  );
}


/* ------------------------------------------------------------------ */
/* Decorations (theme colours only)                                    */
/* ------------------------------------------------------------------ */

function FloralSprig({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 90 112" aria-hidden="true" className={`pointer-events-none select-none ${className}`}>
      <path d="M46 110 C44 88 49 66 44 44" fill="none" stroke="#839958" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M45 90 C30 88 20 78 18 64 C32 64 43 74 45 90Z" fill="#839958" opacity="0.85" />
      <path d="M46 78 C58 76 68 68 72 56 C58 56 48 64 46 78Z" fill="#839958" opacity="0.6" />
      <path d="M60 60 C63 50 69 47 75 42" fill="none" stroke="#839958" strokeWidth="2" strokeLinecap="round" />
      <circle cx="76" cy="40" r="5.5" fill="#D3968C" opacity="0.85" />
      <g transform="translate(44 36)">
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={`b${a}`} cx="0" cy="-13" rx="8.5" ry="14" fill="#D3968C" opacity="0.55" transform={`rotate(${a + 36})`} />
        ))}
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={`f${a}`} cx="0" cy="-12" rx="7.5" ry="13" fill="#D3968C" opacity="0.9" transform={`rotate(${a})`} />
        ))}
        <circle r="6.5" fill="#F7F4D5" />
        <circle r="2.6" fill="#839958" />
      </g>
    </svg>
  );
}

function Butterfly({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 34" aria-hidden="true" className={`pointer-events-none select-none ${className}`}>
      <path d="M20 17 C14 3 2 4 3 14 C4 22 14 23 20 17Z" fill="#D3968C" />
      <path d="M20 17 C26 3 38 4 37 14 C36 22 26 23 20 17Z" fill="#D3968C" />
      <path d="M20 18 C14 21 8 29 14 30 C18 30.5 20 25 20 18Z" fill="#105666" opacity="0.85" />
      <path d="M20 18 C26 21 32 29 26 30 C22 30.5 20 25 20 18Z" fill="#105666" opacity="0.85" />
      <circle cx="11" cy="13" r="2.2" fill="#F7F4D5" opacity="0.85" />
      <circle cx="29" cy="13" r="2.2" fill="#F7F4D5" opacity="0.85" />
      <rect x="19.2" y="9" width="1.6" height="17" rx="0.8" fill="#0A3323" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Quick actions (tiles that stretch evenly) + Pros / Cons row         */
/* ------------------------------------------------------------------ */

type QuickAction = { label: string; icon: typeof FileText; onClick: () => void; primary?: boolean; disabled?: boolean; spin?: boolean };

/* What was measured: every check the ATS audit ran, with its result. */
function ChecksPanel({ darkMode, checks }: { darkMode: boolean; checks: Analysis['checks'] }) {
  const t = THEME[darkMode ? 'dark' : 'light'];
  const passed = checks.filter((c) => c.status === 'pass').length;
  const attention = checks.filter((c) => c.status === 'warn' || c.status === 'fail').length;
  const tone = (status: Analysis['checks'][number]['status']) =>
    status === 'pass'
      ? darkMode ? 'border-[#839958]/45 bg-[#839958]/[0.12]' : 'border-[#839958]/45 bg-[#839958]/[0.10]'
      : status === 'info'
        ? darkMode ? 'border-white/15 bg-white/5' : 'border-[#0A3323]/15 bg-[#F7F4D5]/60'
        : darkMode ? 'border-[#D3968C]/55 bg-[#D3968C]/[0.16]' : 'border-[#D3968C]/60 bg-[#D3968C]/[0.16]';

  return (
    <Panel darkMode={darkMode} accent={C.teal} className="p-3.5 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <SectionTitle
          icon={ShieldCheck}
          title="What we checked"
          subtitle="Fonts, colours, layout, sections, dates, bullets and more are measured from your file."
          darkMode={darkMode}
          accent="teal"
        />
        <div className="flex items-center gap-2">
          <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${chipGood(darkMode)}`}>{passed} passed</span>
          <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${chipBad(darkMode)}`}>{attention} to review</span>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-2">
        {checks.map((c, i) => (
          <div key={`${c.name}-${i}`} className={`flex items-start gap-2 rounded-xl border p-2.5 ${tone(c.status)}`}>
            {c.status === 'pass' ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#839958]" />
            ) : c.status === 'info' ? (
              <FileSearch className={`mt-0.5 h-4 w-4 shrink-0 ${t.muted}`} />
            ) : (
              <AlertCircle className={`mt-0.5 h-4 w-4 shrink-0 ${darkMode ? 'text-[#D3968C]' : 'text-[#0A3323]'}`} />
            )}
            <div className="min-w-0">
              <p className={`text-xs font-semibold leading-4 ${t.title}`}>{c.name}</p>
              <p className={`mt-0.5 line-clamp-2 text-[11px] leading-4 ${t.muted}`}>{c.detail}</p>
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function QuickActionList({ darkMode, actions }: { darkMode: boolean; actions: QuickAction[] }) {
  const t = THEME[darkMode ? 'dark' : 'light'];
  return (
    <Panel darkMode={darkMode} accent={C.rose} className="p-3.5">
      <h3 className={`font-serif text-sm font-bold ${t.title}`}>Quick Actions</h3>
      <div className="mt-2.5 space-y-2">
        {actions.map((a) => {
          const Icon = a.icon;
          return (
            <button
              key={a.label}
              type="button"
              onClick={a.onClick}
              disabled={a.disabled}
              className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                a.primary ? `border-transparent shadow-sm ${primaryBtn(darkMode)}` : t.ghost
              }`}
            >
              {a.spin ? <LoaderCircle className="h-4 w-4 shrink-0 animate-spin" /> : <Icon className="h-4 w-4 shrink-0" />}
              <span>{a.label}</span>
            </button>
          );
        })}
      </div>
    </Panel>
  );
}

/* Pros (left, with Quick Actions underneath) next to Cons (right). Every detail is kept. */
function ProsConsRow({
  darkMode,
  strengths,
  issues,
  actions,
  prosTitle = "What's working",
  consTitle = 'Needs improvement',
}: {
  darkMode: boolean;
  strengths: string[];
  issues: Issue[];
  actions: QuickAction[];
  prosTitle?: string;
  consTitle?: string;
}) {
  const t = THEME[darkMode ? 'dark' : 'light'];
  return (
    <div className="grid grid-cols-1 items-stretch gap-3 xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <div className="flex min-w-0 flex-col gap-3 xl:sticky xl:top-3 xl:self-start">
        <Panel darkMode={darkMode} tone="good" accent={C.moss} className="p-3.5">
          <div className="flex items-center gap-2">
            <CheckCircle2 className={`h-5 w-5 ${darkMode ? 'text-[#F7F4D5]' : 'text-[#0A3323]'}`} />
            <h3 className={`font-serif text-base font-bold ${t.title}`}>{prosTitle}</h3>
            <span className={`ml-auto rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${chipGood(darkMode)}`}>{strengths.length}</span>
          </div>
          {strengths.length ? (
            <ul className="mt-2.5 space-y-2">
              {strengths.map((item, index) => (
                <li key={`${item}-${index}`} className={`flex items-start gap-2 text-xs leading-5 ${t.body}`}>
                  <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#839958]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className={`mt-2 text-xs leading-5 ${t.muted}`}>No specific strengths were returned.</p>
          )}
        </Panel>
        <QuickActionList darkMode={darkMode} actions={actions} />
      </div>

      <Panel darkMode={darkMode} tone="bad" accent={C.rose} className="min-w-0 p-3.5">
        <div className="flex items-center gap-2">
          <AlertCircle className={`h-5 w-5 ${darkMode ? 'text-[#D3968C]' : 'text-[#0A3323]'}`} />
          <h3 className={`font-serif text-base font-bold ${t.title}`}>{consTitle}</h3>
          <span className={`ml-auto rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${chipBad(darkMode)}`}>{issues.length}</span>
        </div>

        {issues.length ? (
          <div className="mt-2.5 columns-1 gap-3 2xl:columns-2 [column-fill:balance]">
            {issues.map((issue, index) => (
              <div
                key={`${issue.title}-${index}`}
                className={`mb-3 break-inside-avoid rounded-xl border p-3 ${darkMode ? 'border-white/10 bg-black/15' : 'border-[#D3968C]/35 bg-white/70'}`}
              >
                <div className="flex flex-wrap items-start gap-2">
                  <p className={`min-w-0 flex-1 text-xs font-semibold leading-5 ${t.title}`}>{issue.title}</p>
                  <span className={`rounded-full px-2 py-0.5 text-[9px] font-semibold ${levelClass(issue.level, darkMode)}`}>{issue.level}</span>
                </div>
                {issue.detail && <p className={`mt-1 text-xs leading-5 ${t.body}`}>{issue.detail}</p>}
                {issue.suggestion && (
                  <div
                    className={`mt-2 flex items-start gap-2 rounded-lg p-2 text-xs leading-5 ${
                      darkMode ? 'bg-[#105666]/50 text-[#F7F4D5]' : 'bg-[#105666]/10 text-[#0A3323]'
                    }`}
                  >
                    <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>
                      <strong className="font-semibold">How to fix: </strong>
                      {issue.suggestion}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className={`mt-2 text-xs leading-5 ${t.muted}`}>No major issues were identified.</p>
        )}
      </Panel>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Compact, cute inline chatbot                                         */
/* ------------------------------------------------------------------ */

function ChatCard({
  darkMode,
  name,
  messages,
  typing,
  input,
  onInput,
  onSend,
}: {
  darkMode: boolean;
  name: string;
  messages: ChatMessage[];
  typing: boolean;
  input: string;
  onInput: (v: string) => void;
  onSend: (text: string) => void;
}) {
  const t = THEME[darkMode ? 'dark' : 'light'];
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, typing]);

  return (
    <div className="relative h-[340px] xl:h-auto xl:min-h-[300px]">
      <section
        className={`flex h-full flex-col overflow-hidden rounded-3xl border p-3 shadow-xs xl:absolute xl:inset-0 ${
          darkMode ? 'border-[#D3968C]/40 bg-[#D3968C]/10 text-[#F7F4D5]' : 'border-[#D3968C]/60 bg-[#D3968C]/[0.12] text-[#0A3323]'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#D3968C] text-[#0A3323] shadow-sm">
            <Bot className="h-5 w-5" />
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#F7F4D5] bg-[#839958]" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-serif text-sm font-bold leading-4">Velora AI Assistant</p>
            <p className={`text-[10px] font-medium ${t.muted}`}>Your friendly resume buddy</p>
          </div>
          <Butterfly className="h-6 w-7 shrink-0" />
        </div>

        <div ref={scrollRef} className="mt-2.5 min-h-0 flex-1 space-y-1.5 overflow-y-auto pr-0.5">
          <div className={`rounded-2xl rounded-tl-sm px-3 py-2 ${t.bubbleBot}`}>
            <p className="text-xs font-semibold">Hello {name}! 🌸</p>
            <p className="mt-0.5 text-[11px] leading-4">I can explain your ATS results and suggest improvements.</p>
          </div>
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[90%] whitespace-pre-line rounded-2xl px-3 py-1.5 text-[11px] leading-4 ${
                  m.role === 'user' ? 'rounded-tr-sm bg-[#105666] text-[#F7F4D5]' : `rounded-tl-sm ${t.bubbleBot}`
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}
          {typing && (
            <div className={`inline-flex gap-1 rounded-2xl rounded-tl-sm px-3 py-2.5 ${t.bubbleBot}`} aria-label="Assistant is typing">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-current" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-current [animation-delay:120ms]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-current [animation-delay:240ms]" />
            </div>
          )}
        </div>

        <div className="mt-2 flex flex-wrap gap-1">
          {CHAT_SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onSend(s)}
              className={`cursor-pointer rounded-full border px-2.5 py-1 text-left text-[10px] font-medium transition ${
                darkMode ? 'border-[#D3968C]/50 hover:bg-[#D3968C]/20' : 'border-[#D3968C] hover:bg-[#D3968C]/20'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="mt-2 flex items-center gap-1.5">
          <input
            value={input}
            onChange={(e) => onInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') onSend(input);
            }}
            placeholder="Ask a question..."
            className={`min-w-0 flex-1 rounded-full border px-3 py-1.5 text-[11px] outline-none transition focus:ring-2 ${t.input}`}
          />
          <button
            type="button"
            aria-label="Send question"
            onClick={() => onSend(input)}
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#839958] text-[#0A3323] transition hover:opacity-90"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Analysis history: trend + summary + score rows                       */
/* ------------------------------------------------------------------ */

function HistoryPanel({
  darkMode,
  history: allHistory,
  onClear,
}: {
  darkMode: boolean;
  history: HistoryEntry[];
  onClear: () => void;
}) {
  const t = THEME[darkMode ? 'dark' : 'light'];
  const history = allHistory.filter((h) => h.mode === 'ats');
  const [showAll, setShowAll] = useState(false);
  const shown = showAll ? history : history.slice(0, 6);

  const scores = history.map((h) => h.score);
  const latest = scores[0] ?? 0;
  const best = scores.length ? Math.max(...scores) : 0;
  const trend = history.slice(0, 10).reverse();

  const W = 220;
  const H = 76;
  const pad = 10;
  const pts = trend.map((h, i) => {
    const x = trend.length === 1 ? W / 2 : pad + (i * (W - 2 * pad)) / (trend.length - 1);
    const y = H - pad - (h.score / 100) * (H - 2 * pad);
    return [x, y] as const;
  });
  const line = pts.map(([x, y]) => `${x},${y}`).join(' ');
  const area = pts.length > 1 ? `M${pts[0][0]},${H - pad} L${line.replace(/ /g, ' L')} L${pts[pts.length - 1][0]},${H - pad} Z` : '';

  const barColor = (s: number) => (s >= 80 ? C.moss : s >= 60 ? (darkMode ? C.beige : C.teal) : C.rose);

  return (
    <Panel darkMode={darkMode} accent={C.moss} className="relative overflow-hidden p-3.5 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SectionTitle
          icon={History}
          title="Analysis History"
          subtitle="Your past resume checks and how the ATS score changed."
          darkMode={darkMode}
          accent="moss"
        />
        {history.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[11px] font-semibold transition ${t.ghost}`}
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear history
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className={`mt-3 flex items-center gap-3 rounded-xl border p-3 ${t.inner}`}>
          <FloralSprig className="h-14 w-12 shrink-0" />
          <p className={`text-xs leading-5 ${t.muted}`}>No checks yet. Each resume check you run will be saved here with its ATS score.</p>
        </div>
      ) : (
        <div className="mt-3 grid grid-cols-1 items-stretch gap-3 lg:grid-cols-[250px_minmax(0,1fr)]">
          <div className={`flex flex-col rounded-xl border p-3 ${t.inner}`}>
            <div className="grid grid-cols-3 gap-2 text-center">
              {[
                ['Latest', latest],
                ['Best', best],
                ['Checks', history.length],
              ].map(([label, value]) => (
                <div key={label as string}>
                  <p className={`text-xl font-bold leading-6 ${t.title}`}>{value}</p>
                  <p className={`text-[10px] font-medium ${t.muted}`}>{label}</p>
                </div>
              ))}
            </div>
            <div className="mt-2 flex min-h-[84px] flex-1 flex-col justify-center">
              {pts.length > 1 ? (
                <svg viewBox={`0 0 ${W} ${H}`} className="h-full max-h-24 w-full" role="img" aria-label="ATS score trend">
                  <path d={area} fill={C.moss} opacity="0.18" />
                  <polyline points={line} fill="none" stroke={C.moss} strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
                  {pts.map(([x, y], i) => (
                    <circle key={i} cx={x} cy={y} r={i === pts.length - 1 ? 4.2 : 3} fill={i === pts.length - 1 ? (darkMode ? C.beige : C.teal) : C.rose} />
                  ))}
                </svg>
              ) : (
                <p className={`text-center text-[11px] leading-4 ${t.muted}`}>Run one more check to see your score trend.</p>
              )}
            </div>
            <p className={`mt-1 text-center text-[10px] font-medium ${t.muted}`}>Score trend · last {trend.length} checks</p>
          </div>

          <div className="min-w-0">
            <div className={`divide-y overflow-hidden rounded-xl border ${t.inner} ${t.divide}`}>
              {shown.map((h, i) => {
                const older = history.slice(i + (showAll ? 1 : 1)).find((x) => x.file === h.file);
                const idx = history.indexOf(h);
                const prev = history.slice(idx + 1).find((x) => x.file === h.file) ?? older;
                const delta = prev ? h.score - prev.score : null;
                return (
                  <div key={h.id} className="flex items-center gap-3 px-3 py-2.5">
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${scoreBadge(h.score, darkMode)}`}>{h.score}</span>
                    <div className="min-w-0 flex-1">
                      <p className={`truncate text-xs font-semibold leading-4 ${t.title}`}>{h.file}</p>
                      <p className={`mt-0.5 text-[10px] font-medium ${t.muted}`}>
                        {new Date(h.at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                      </p>
                    </div>
                    <div className="hidden w-28 shrink-0 sm:block">
                      <div className={`h-1.5 overflow-hidden rounded-full ${darkMode ? 'bg-white/10' : 'bg-[#0A3323]/10'}`}>
                        <div className="h-full rounded-full transition-all" style={{ width: `${h.score}%`, backgroundColor: barColor(h.score) }} />
                      </div>
                    </div>
                    <span
                      className={`inline-flex w-12 shrink-0 items-center justify-center gap-0.5 rounded-full px-2 py-1 text-[10px] font-semibold ${
                        delta === null ? 'opacity-0' : delta > 0 ? chipGood(darkMode) : delta < 0 ? chipBad(darkMode) : levelClass('Medium', darkMode)
                      }`}
                    >
                      {delta !== null &&
                        (delta > 0 ? <ArrowUpRight className="h-3 w-3" /> : delta < 0 ? <ArrowDownRight className="h-3 w-3" /> : <Minus className="h-3 w-3" />)}
                      {delta !== null && (delta === 0 ? '0' : Math.abs(delta))}
                    </span>
                  </div>
                );
              })}
            </div>
            {history.length > 6 && (
              <button
                type="button"
                onClick={() => setShowAll((v) => !v)}
                className={`mt-2 cursor-pointer text-xs font-semibold hover:underline ${t.link}`}
              >
                {showAll ? 'Show fewer' : `Show all ${history.length} checks`}
              </button>
            )}
          </div>
        </div>
      )}
    </Panel>
  );
}

/* ------------------------------------------------------------------ */
/* Fix with AI: before / after view + Word (.docx) download             */
/* ------------------------------------------------------------------ */

type FixResult = {
  originalText: string;
  correctedText: string;
  changes: { issue: string; change: string }[];
  needsInput: string[];
  warnings: string[];
  provider: string;
  fileName: string;
};

/* Minimal .docx writer (no library needed): a .docx is a zip of three small XML files. */
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(data: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < data.length; i++) c = CRC_TABLE[(c ^ data[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function zipStore(files: { name: string; data: Uint8Array }[]): Uint8Array {
  const enc = new TextEncoder();
  const u16 = (v: number) => [v & 255, (v >>> 8) & 255];
  const u32 = (v: number) => [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255];
  const parts: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;

  for (const file of files) {
    const name = enc.encode(file.name);
    const crc = crc32(file.data);
    const size = file.data.length;
    const local = new Uint8Array([
      0x50, 0x4b, 0x03, 0x04, ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21),
      ...u32(crc), ...u32(size), ...u32(size), ...u16(name.length), ...u16(0),
    ]);
    parts.push(local, name, file.data);
    central.push(
      new Uint8Array([
        0x50, 0x4b, 0x01, 0x02, ...u16(20), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21),
        ...u32(crc), ...u32(size), ...u32(size), ...u16(name.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0),
        ...u32(0), ...u32(offset),
      ]),
      name,
    );
    offset += local.length + name.length + size;
  }

  const centralSize = central.reduce((sum, c) => sum + c.length, 0);
  const end = new Uint8Array([
    0x50, 0x4b, 0x05, 0x06, ...u16(0), ...u16(0), ...u16(files.length), ...u16(files.length),
    ...u32(centralSize), ...u32(offset), ...u16(0),
  ]);

  const all = [...parts, ...central, end];
  const out = new Uint8Array(all.reduce((sum, c) => sum + c.length, 0));
  let pos = 0;
  for (const chunk of all) {
    out.set(chunk, pos);
    pos += chunk.length;
  }
  return out;
}

const xmlEscape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function buildDocxBytes(resumeText: string): Uint8Array {
  const lines = resumeText.replace(/\r\n/g, '\n').split('\n');
  const isHeading = (l: string) => {
    const t = l.trim();
    return t.length >= 3 && t.length <= 40 && /[A-Z]/.test(t) && t === t.toUpperCase() && !/^[•\-*]/.test(t);
  };
  const firstHeading = lines.findIndex((l) => isHeading(l));

  const run = (text: string, opts: { bold?: boolean; size?: number } = {}) =>
    `<w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>${opts.bold ? '<w:b/>' : ''}<w:sz w:val="${opts.size ?? 21}"/></w:rPr><w:t xml:space="preserve">${xmlEscape(text)}</w:t></w:r>`;

  const paragraphs: string[] = [];
  let nonBlank = 0;

  lines.forEach((raw, i) => {
    const line = raw.trim();
    if (!line) return;
    nonBlank += 1;
    const inHeader = firstHeading === -1 ? nonBlank <= 2 : i < firstHeading;

    if (inHeader) {
      const isName = nonBlank === 1;
      paragraphs.push(
        `<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="0" w:after="${isName ? 40 : 20}"/></w:pPr>${run(line, { bold: isName, size: isName ? 32 : 20 })}</w:p>`,
      );
    } else if (isHeading(line)) {
      paragraphs.push(
        `<w:p><w:pPr><w:keepNext/><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="0A3323"/></w:pBdr><w:spacing w:before="220" w:after="80"/></w:pPr>${run(line, { bold: true, size: 24 })}</w:p>`,
      );
    } else if (/^[•\-*]\s+/.test(line)) {
      paragraphs.push(
        `<w:p><w:pPr><w:ind w:left="360" w:hanging="240"/><w:spacing w:before="0" w:after="30"/></w:pPr>${run('• ' + line.replace(/^[•\-*]\s+/, ''))}</w:p>`,
      );
    } else {
      paragraphs.push(`<w:p><w:pPr><w:spacing w:before="0" w:after="40"/></w:pPr>${run(line)}</w:p>`);
    }
  });

  const enc = new TextEncoder();
  const documentXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' +
    paragraphs.join('') +
    '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1000" w:right="1100" w:bottom="1000" w:left="1100" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>';
  const contentTypes =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>';
  const rels =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>';

  return zipStore([
    { name: '[Content_Types].xml', data: enc.encode(contentTypes) },
    { name: '_rels/.rels', data: enc.encode(rels) },
    { name: 'word/document.xml', data: enc.encode(documentXml) },
  ]);
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const normLine = (line: string) => line.toLowerCase().replace(/^[•\-*\s]+/, '').replace(/\s+/g, ' ').trim();

function FixCompare({
  darkMode,
  fix,
  onClose,
  notify,
}: {
  darkMode: boolean;
  fix: FixResult;
  onClose: () => void;
  notify: (message: string) => void;
}) {
  const t = THEME[darkMode ? 'dark' : 'light'];
  const beforeLines = fix.originalText.split('\n');
  const afterLines = fix.correctedText.split('\n');
  const beforeSet = new Set(beforeLines.map(normLine).filter(Boolean));
  const afterSet = new Set(afterLines.map(normLine).filter(Boolean));
  const baseName = (fix.fileName || 'resume').replace(/\.[^.]+$/, '');

  const downloadDocx = () => {
    const bytes = buildDocxBytes(fix.correctedText);
    downloadBlob(
      new Blob([bytes as BlobPart], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }),
      `${baseName}-ai-corrected.docx`,
    );
  };
  const downloadTxt = () =>
    downloadBlob(new Blob([fix.correctedText], { type: 'text/plain;charset=utf-8' }), `${baseName}-ai-corrected.txt`);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(fix.correctedText);
      notify('Corrected resume copied.');
    } catch {
      notify('Could not copy. Select the text and copy manually.');
    }
  };

  const renderLines = (lines: string[], other: Set<string>, tint: string) =>
    lines.map((line, i) => {
      if (!line.trim()) return <div key={i} className="h-2" />;
      const changed = !other.has(normLine(line));
      return (
        <div key={i} className={`rounded px-1.5 py-0.5 ${changed ? tint : ''}`}>
          {line}
        </div>
      );
    });

  const boxClass = `h-[520px] overflow-y-auto rounded-xl border p-3 text-xs leading-5 ${t.inner} ${t.body}`;
  const btn = `inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${t.ghost}`;

  return (
    <Panel darkMode={darkMode} accent={C.teal} className="p-3.5 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SectionTitle
          icon={Sparkles}
          title="AI-corrected resume"
          subtitle="Your resume before and after the fixes from the cons were applied."
          darkMode={darkMode}
          accent="teal"
        />
        <button
          type="button"
          onClick={onClose}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[11px] font-semibold transition ${t.ghost}`}
        >
          <X className="h-3.5 w-3.5" />
          Close
        </button>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
        <div className="min-w-0">
          <div className="mb-1.5 flex items-center gap-2">
            <h3 className={`font-serif text-sm font-bold ${t.title}`}>Before</h3>
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${chipBad(darkMode)}`}>Your original</span>
          </div>
          <div className={boxClass}>
            {renderLines(beforeLines, afterSet, darkMode ? 'bg-[#D3968C]/20' : 'bg-[#D3968C]/25')}
          </div>
          <p className={`mt-1.5 text-[10px] font-medium ${t.muted}`}>Highlighted lines were changed or removed.</p>
        </div>

        <div className="min-w-0">
          <div className="mb-1.5 flex items-center gap-2">
            <h3 className={`font-serif text-sm font-bold ${t.title}`}>After</h3>
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${chipGood(darkMode)}`}>AI corrected</span>
          </div>
          <div className={boxClass}>
            {renderLines(afterLines, beforeSet, darkMode ? 'bg-[#839958]/25' : 'bg-[#839958]/25')}
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" onClick={downloadDocx} className={`flex-1 border-transparent shadow-sm ${btn} ${primaryBtn(darkMode)}`}>
              <Download className="h-4 w-4" />
              Download .docx
            </button>
            <button type="button" onClick={downloadTxt} className={`flex-1 ${btn}`}>
              <Download className="h-4 w-4" />
              Download .txt
            </button>
            <button type="button" onClick={copy} className={btn}>
              <Copy className="h-4 w-4" />
              Copy
            </button>
          </div>
        </div>
      </div>

      {(fix.changes.length > 0 || fix.needsInput.length > 0 || fix.warnings.length > 0) && (
        <div className="mt-3 grid grid-cols-1 items-start gap-3 lg:grid-cols-2">
          {fix.changes.length > 0 && (
            <div className={`rounded-xl border p-3 ${t.inner}`}>
              <h3 className={`font-serif text-sm font-bold ${t.title}`}>What the AI changed</h3>
              <ul className="mt-2 space-y-1.5">
                {fix.changes.map((c, i) => (
                  <li key={i} className={`flex items-start gap-2 text-xs leading-5 ${t.body}`}>
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#839958]" />
                    <span>
                      <strong className="font-semibold">{c.issue}: </strong>
                      {c.change}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {(fix.needsInput.length > 0 || fix.warnings.length > 0) && (
            <div className={`rounded-xl border p-3 ${darkMode ? 'border-[#D3968C]/40 bg-[#D3968C]/10' : 'border-[#D3968C]/50 bg-[#D3968C]/[0.12]'}`}>
              <h3 className={`font-serif text-sm font-bold ${t.title}`}>Needs your input</h3>
              <p className={`mt-0.5 text-[11px] font-medium ${t.muted}`}>The AI will not invent facts, so these are for you to add if they are true.</p>
              <ul className="mt-2 space-y-1.5">
                {fix.needsInput.map((n, i) => (
                  <li key={`n${i}`} className={`flex items-start gap-2 text-xs leading-5 ${t.body}`}>
                    <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{n}</span>
                  </li>
                ))}
                {fix.warnings.map((w, i) => (
                  <li key={`w${i}`} className={`flex items-start gap-2 text-xs leading-5 ${t.body}`}>
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{w}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </Panel>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function ATSCheckerPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const analysisRequestRef = useRef(0);

  const [hydrated, setHydrated] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [pageMode, setPageMode] = useState<Mode>('ats');
  const [files, setFiles] = useState<PerMode<File | null>>({ ats: null, job: null });
  const [dragging, setDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [jobAnalysis, setJobAnalysis] = useState<Analysis | null>(null);
  const [jobDescription, setJobDescription] = useState('');
  const [fix, setFix] = useState<PerMode<FixResult | null>>({ ats: null, job: null });
  const [fixLoading, setFixLoading] = useState<Mode | null>(null);
  const [fixError, setFixError] = useState<PerMode<string>>({ ats: '', job: '' });
  const [editBusy, setEditBusy] = useState<Mode | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [chat, setChat] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatTyping, setChatTyping] = useState(false);
  const [toast, setToast] = useState('');
  const [firstName, setFirstName] = useState('Sanju');

  const file = files[pageMode];
  const t = THEME[darkMode ? 'dark' : 'light'];
  const muted = t.muted;

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 3200);
  };

  const router = useRouter();
  const navigate = (path: string) => {
    try {
      router.push(path);
    } catch {
      window.location.href = path;
    }
  };

  /* ---------- Restore ----------
     Same tab: work is kept while you move between pages.
     Full reload / new tab: the page starts fresh (history and theme are kept). */
  useEffect(() => {
    let cancelled = false;
    (async () => {
      let fresh = false;
      try {
        const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
        fresh = !bootHandled && nav?.type === 'reload';
      } catch {
        /* ignore */
      }
      bootHandled = true;

      try {
        if (localStorage.getItem(THEME_KEY) === 'dark') setDarkMode(true);
        const rawHistory = localStorage.getItem(HISTORY_KEY);
        if (rawHistory) {
          const h = JSON.parse(rawHistory);
          if (Array.isArray(h)) setHistory(h);
        }
        const rawProfile = localStorage.getItem('veloraProfile');
        if (rawProfile) {
          const p = JSON.parse(rawProfile);
          const n = typeof p?.name === 'string' ? p.name.trim().split(/\s+/)[0] : '';
          if (n) setFirstName(n);
        }
      } catch {
        /* ignore */
      }

      let hasSession = false;
      try {
        if (fresh) sessionStorage.removeItem(SESSION_KEY);
        const raw = sessionStorage.getItem(SESSION_KEY);
        if (raw) {
          hasSession = true;
          const st = JSON.parse(raw);
          if (st.pageMode === 'ats' || st.pageMode === 'job') setPageMode(st.pageMode);
          if (typeof st.jobDescription === 'string') setJobDescription(st.jobDescription);
          if (st.analysis) setAnalysis(st.analysis);
          if (st.jobAnalysis) setJobAnalysis(st.jobAnalysis);
          if (st.fix) setFix({ ats: st.fix.ats ?? null, job: st.fix.job ?? null });
          if (Array.isArray(st.chat)) setChat(st.chat);
        }
      } catch {
        /* ignore corrupt state */
      }

      if (!hasSession) {
        // brand-new session: no old resumes left over
        void idbRun('readwrite', (store) => store.delete('resume-ats'));
        void idbRun('readwrite', (store) => store.delete('resume-job'));
        if (!cancelled) setHydrated(true);
        return;
      }

      const atsFile = await idbRun<File>('readonly', (store) => store.get('resume-ats') as IDBRequest<File>);
      const jobFile = await idbRun<File>('readonly', (store) => store.get('resume-job') as IDBRequest<File>);
      if (!cancelled) {
        setFiles({ ats: atsFile ?? null, job: jobFile ?? null });
        setHydrated(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  /* ---------- Save ---------- */
  useEffect(() => {
    if (!hydrated) return;
    try {
      sessionStorage.setItem(
        SESSION_KEY,
        JSON.stringify({ pageMode, jobDescription, analysis, jobAnalysis, fix, chat }),
      );
    } catch {
      /* storage full or blocked */
    }
  }, [hydrated, pageMode, jobDescription, analysis, jobAnalysis, fix, chat]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
      localStorage.setItem(THEME_KEY, darkMode ? 'dark' : 'light');
    } catch {
      /* ignore */
    }
  }, [hydrated, history, darkMode]);

  /* ---------- File handling (each tab keeps its own resume) ---------- */
  const acceptFile = async (selected: File | undefined) => {
    if (!selected) return;
    const mode = pageMode;

    setError('');

    if (!/\.(pdf|docx)$/i.test(selected.name)) {
      setError('Please choose a PDF or DOCX resume.');
      return;
    }
    if (selected.size === 0) {
      setError('This file is empty. Please choose another resume.');
      return;
    }
    if (selected.size > 10 * 1024 * 1024) {
      setError('The resume must be smaller than 10 MB.');
      return;
    }

    analysisRequestRef.current += 1;
    setFiles((f) => ({ ...f, [mode]: selected }));
    setIsAnalyzing(false);
    setFix((f) => ({ ...f, [mode]: null }));
    void idbRun('readwrite', (store) => store.put(selected, `resume-${mode}`));

    const hash = await hashFile(selected);
    const keep = (prev: Analysis | null) => (prev?.key && prev.key.startsWith(hash) ? prev : null);
    if (mode === 'ats') setAnalysis(keep);
    else setJobAnalysis(keep);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    void acceptFile(event.target.files?.[0]);
    event.target.value = '';
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    void acceptFile(event.dataTransfer.files?.[0]);
  };

  /* Clear the old resume (and its results) of the current tab only. */
  const clearResume = (mode: Mode) => {
    analysisRequestRef.current += 1;
    setFiles((f) => ({ ...f, [mode]: null }));
    if (mode === 'ats') setAnalysis(null);
    else setJobAnalysis(null);
    setFix((f) => ({ ...f, [mode]: null }));
    setFixError((e) => ({ ...e, [mode]: '' }));
    setError('');
    setIsAnalyzing(false);
    void idbRun('readwrite', (store) => store.delete(`resume-${mode}`));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  /* ---------- Analysis (Recheck always re-runs the analysis) ---------- */
  const handleAnalyze = async (description = '', isRecheck = false) => {
    if (isAnalyzing) return;
    const isJob = Boolean(description.trim());
    const mode: Mode = isJob ? 'job' : 'ats';
    const current = files[mode];

    if (!current) {
      setError(
        isJob
          ? 'Upload your resume to compare it with this job description.'
          : 'Upload your resume first, then check your ATS score.',
      );
      fileInputRef.current?.click();
      return;
    }

    const requestId = ++analysisRequestRef.current;
    setIsAnalyzing(true);
    setError('');

    try {
      const hash = await hashFile(current);
      const key = isJob ? `${hash}:${simpleHash(description.trim())}` : hash;

      const form = new FormData();
      form.append('resume', current);
      if (isJob) form.append('jobDescription', description.trim());

      const response = await fetch('/api/ats-checker', { method: 'POST', body: form });

      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.error || body?.message || 'ATS analysis failed.');
      }

      const responseData = await response.json();

      if (requestId !== analysisRequestRef.current) return;

      if (!responseData.success || !responseData.result) {
        throw new Error(responseData.error || 'The ATS analysis service could not return a result.');
      }

      const atsResult = responseData.result;
      const score = Number(atsResult.score);

      if (!Number.isFinite(score)) {
        console.error('Invalid ATS response:', responseData);
        throw new Error('The API did not return a valid ATS score.');
      }

      const nextAnalysis = normalizeResult(atsResult, score, key);

      if (isJob && nextAnalysis.issues.length === 0 && nextAnalysis.missingKeywords.length) {
        nextAnalysis.issues = nextAnalysis.missingKeywords.slice(0, 8).map((word) => ({
          title: `Missing keyword: ${word}`,
          level: 'Medium' as Level,
          detail: `The job description mentions "${word}" but your resume does not.`,
          suggestion: `Add "${word}" where it truthfully matches your experience.`,
        }));
      }

      const prev = isJob ? jobAnalysis : analysis;
      const newScore = isJob ? (nextAnalysis.jobMatchScore ?? nextAnalysis.score) : nextAnalysis.score;

      if (isJob) setJobAnalysis(nextAnalysis);
      else setAnalysis(nextAnalysis);
      setFix((f) => ({ ...f, [mode]: null }));
      setFixError((e) => ({ ...e, [mode]: '' }));

      // History is only kept for ATS checks – job comparisons are never recorded.
      if (!isJob) {
        setHistory((h) =>
          [{ id: `${Date.now()}`, file: current.name, mode: 'ats' as Mode, score: newScore, at: new Date().toISOString() }, ...h].slice(0, 30),
        );
      }

      if (isRecheck && prev) {
        const oldScore = isJob ? (prev.jobMatchScore ?? prev.score) : prev.score;
        notify(oldScore === newScore ? `Rechecked: score is still ${newScore}.` : `Rechecked: ${oldScore} → ${newScore}.`);
      }

      window.setTimeout(() => {
        if (requestId === analysisRequestRef.current) {
          document.getElementById(isJob ? 'job-results' : 'ats-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    } catch (caught) {
      if (requestId !== analysisRequestRef.current) return;
      setError(
        caught instanceof Error ? caught.message : 'The ATS analysis service could not return a result. Please try again.',
      );
    } finally {
      if (requestId === analysisRequestRef.current) {
        setIsAnalyzing(false);
      }
    }
  };

  const recheck = (mode: Mode) => void handleAnalyze(mode === 'job' ? jobDescription : '', true);

  /* ---------- Fix with AI (on this page) ---------- */
  const runFix = async (mode: Mode) => {
    const data = mode === 'ats' ? analysis : jobAnalysis;
    const current = files[mode];
    if (!data || !current) {
      notify('Run an analysis first.');
      return;
    }
    if (fixLoading) return;

    setFixLoading(mode);
    setFixError((e) => ({ ...e, [mode]: '' }));
    setFix((f) => ({ ...f, [mode]: null }));

    try {
      const form = new FormData();
      form.append('resume', current);
      form.append('action', 'fix');
      form.append('mode', mode);
      form.append(
        'issues',
        JSON.stringify(
          data.issues.map((i) => ({ title: i.title, level: i.level, explanation: i.detail, suggestion: i.suggestion ?? '' })),
        ),
      );
      if (mode === 'job') {
        form.append('jobDescription', jobDescription);
        form.append('missingKeywords', JSON.stringify(data.missingKeywords));
      }

      const response = await fetch('/api/ats-fix', { method: 'POST', body: form });
      const body = await response.json().catch(() => null);
      if (!response.ok || !body?.success) throw new Error(body?.error || 'The AI could not correct the resume.');

      setFix((f) => ({
        ...f,
        [mode]: {
          originalText: String(body.originalText ?? ''),
          correctedText: String(body.correctedText ?? ''),
          changes: Array.isArray(body.changes) ? body.changes : [],
          needsInput: Array.isArray(body.needsInput) ? body.needsInput : [],
          warnings: Array.isArray(body.warnings) ? body.warnings : [],
          provider: String(body.provider ?? ''),
          fileName: current.name,
        },
      }));
      window.setTimeout(() => document.getElementById(`fix-${mode}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : 'The AI could not correct the resume.';
      setFixError((e) => ({ ...e, [mode]: message }));
      notify(message);
    } finally {
      setFixLoading(null);
    }
  };

  /* ---------- Edit Manually: open the Resume Builder with the findings and the resume filled in ---------- */
  const editManually = async (mode: Mode) => {
    const data = mode === 'ats' ? analysis : jobAnalysis;
    const current = files[mode];
    if (!data || !current) {
      notify('Run an analysis first.');
      return;
    }
    if (editBusy) return;
    setEditBusy(mode);

    try {
      let resume: { raw: string; header: string; sections: { key: string; title: string; content: string }[] } = {
        raw: data.resumeText || '',
        header: '',
        sections: [],
      };

      const form = new FormData();
      form.append('resume', current);
      form.append('action', 'extract');
      const response = await fetch('/api/ats-fix', { method: 'POST', body: form });
      const body = await response.json().catch(() => null);
      if (response.ok && body?.success) {
        resume = { raw: String(body.text ?? ''), header: String(body.header ?? ''), sections: Array.isArray(body.sections) ? body.sections : [] };
      } else if (!resume.raw) {
        throw new Error(body?.error || 'Could not read the resume.');
      }

      const cons = data.issues.map((issue) => ({
        title: issue.title,
        level: issue.level,
        detail: issue.detail,
        suggestion: issue.suggestion ?? '',
      }));

      const context = {
        source: mode === 'job' ? 'job-comparison' : 'ats-checker',
        mode,
        fileName: current.name,
        jobDescription: mode === 'job' ? jobDescription : '',
        score: data.score,
        matchScore: data.jobMatchScore ?? data.score,
        summary: data.summary,
        pros: data.strengths,
        cons,
        categories: data.breakdown,
        matchedKeywords: data.matchedKeywords,
        missingKeywords: data.missingKeywords,
        recommendations: data.recommendations,
        resume,
        createdAt: new Date().toISOString(),
      };

      localStorage.setItem('velora_ats_edit_context', JSON.stringify(context));
      if (mode === 'job') {
        // the key the job-comparison flow already used
        localStorage.setItem('velora_job_comparison_context', JSON.stringify({ ...context, source: 'velora-job-comparison' }));
        localStorage.removeItem('velora_ats_improved_resume');
      }
      navigate(`/resume-builder?source=${mode === 'job' ? 'job-comparison' : 'ats-checker'}`);
    } catch (caught) {
      notify(caught instanceof Error ? caught.message : 'Could not open the Resume Builder.');
    } finally {
      setEditBusy(null);
    }
  };

  const downloadReport = () => {
    if (!analysis) {
      notify('Analyze your resume before downloading a report.');
      return;
    }

    const content = [
      'VELORA ATS CHECKER REPORT',
      `Resume: ${files.ats?.name ?? 'Resume'}`,
      `ATS Score: ${analysis.score}/100`,
      `Generated: ${new Date().toLocaleString()}`,
      '',
      'SUMMARY',
      analysis.summary,
      '',
      'SCORE BREAKDOWN',
      ...analysis.breakdown.map((item) => `${item.label}: ${item.score}/100`),
      '',
      'STRENGTHS',
      ...(analysis.strengths.length ? analysis.strengths.map((s) => `- ${s}`) : ['None returned.']),
      '',
      'ISSUES',
      ...(analysis.issues.length
        ? analysis.issues.map((item) => `[${item.level}] ${item.title}\n${item.detail}${item.suggestion ? `\nFix: ${item.suggestion}` : ''}`)
        : ['None.']),
      '',
      'MATCHED KEYWORDS',
      ...(analysis.matchedKeywords.length ? analysis.matchedKeywords : ['None returned.']),
      '',
      'MISSING KEYWORDS',
      ...(analysis.missingKeywords.length ? analysis.missingKeywords : ['None returned.']),
      '',
      'FORMATTING',
      ...(analysis.formatting.length ? analysis.formatting : ['No formatting suggestions returned.']),
      '',
      'RECOMMENDATIONS',
      ...(analysis.recommendations.length ? analysis.recommendations : ['No recommendations returned.']),
    ].join('\n');

    const url = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'velora-ats-report.txt';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  /* ---------- Chatbot ---------- */
  const sendChat = (text: string) => {
    const q = text.trim();
    if (!q || chatTyping) return;
    const data = analysis;
    setChat((c) => [...c, { role: 'user' as const, text: q }].slice(-40));
    setChatInput('');
    setChatTyping(true);
    window.setTimeout(() => {
      setChat((c) => [...c, { role: 'bot' as const, text: answerQuestion(q, data) }].slice(-40));
      setChatTyping(false);
    }, 450);
  };

  const ctaBtn = `mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold shadow-md transition disabled:cursor-not-allowed disabled:opacity-50 ${primaryBtn(darkMode)}`;
  const linkBtn = `cursor-pointer text-xs font-bold hover:underline ${t.link}`;
  const colors = catColors(darkMode);
  const hasResumeOrResult = pageMode === 'ats' ? Boolean(files.ats || analysis) : Boolean(files.job || jobAnalysis);

  const errorBox = error && (
    <div
      role="alert"
      className={`mt-3 flex items-start gap-2 rounded-xl border p-2.5 text-xs font-bold ${
        darkMode ? 'border-[#D3968C]/40 bg-[#D3968C]/15 text-[#F7F4D5]' : 'border-[#D3968C]/60 bg-[#D3968C]/20 text-[#0A3323]'
      }`}
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      <p>{error}</p>
    </div>
  );

  const atsActions: QuickAction[] = [
    { label: fixLoading === 'ats' ? 'Fixing with AI…' : 'Fix with AI', icon: Sparkles, onClick: () => void runFix('ats'), primary: true, disabled: Boolean(fixLoading) || !files.ats, spin: fixLoading === 'ats' },
    { label: editBusy === 'ats' ? 'Opening Resume Builder…' : 'Edit Manually', icon: Pencil, onClick: () => void editManually('ats'), disabled: Boolean(editBusy) || !files.ats, spin: editBusy === 'ats' },
    { label: isAnalyzing ? 'Rechecking…' : 'Recheck Resume', icon: RefreshCw, onClick: () => recheck('ats'), disabled: isAnalyzing || !files.ats, spin: isAnalyzing },
    { label: 'Download Report', icon: Download, onClick: downloadReport },
  ];

  const jobActions: QuickAction[] = [
    { label: fixLoading === 'job' ? 'Fixing with AI…' : 'Fix with AI', icon: Sparkles, onClick: () => void runFix('job'), primary: true, disabled: Boolean(fixLoading) || !files.job, spin: fixLoading === 'job' },
    { label: editBusy === 'job' ? 'Opening Resume Builder…' : 'Edit Manually', icon: Pencil, onClick: () => void editManually('job'), disabled: Boolean(editBusy) || !files.job, spin: editBusy === 'job' },
    { label: isAnalyzing ? 'Rechecking…' : 'Recheck Match', icon: RefreshCw, onClick: () => recheck('job'), disabled: isAnalyzing || !files.job || !jobDescription.trim(), spin: isAnalyzing },
    {
      label: 'Close Comparison',
      icon: X,
      onClick: () => {
        setJobAnalysis(null);
        setJobDescription('');
        setError('');
        setFix((f) => ({ ...f, job: null }));
      },
    },
  ];

  return (
    <main
      data-velora-theme={darkMode ? 'dark' : 'light'}
      className={`min-h-screen transition-colors ${FONT_BODY} ${darkMode ? 'bg-[#071F15] text-[#F7F4D5]' : 'bg-[#FAF8F2] text-[#0A3323]'}`}
    >
      <style jsx global>{`
        button,
        [role='button'],
        summary {
          cursor: pointer;
        }
        button:disabled {
          cursor: not-allowed;
        }
      `}</style>

      <div className="flex min-h-screen items-start gap-0 p-2 sm:p-3">
        {mobileMenuOpen && (
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          />
        )}

        {/* ================= LEFT SIDEBAR (same code as the dashboard) ================= */}
        <aside
          className={`w-56 ${
            darkMode
              ? 'bg-[#0D2D22] border-white/15'
              : 'bg-[#F2EDE2] border-[#0A3323]/15'
          } rounded-[24px] p-3 flex flex-col justify-between flex-shrink-0 border shadow-xs fixed inset-y-2 left-2 z-50 transition-transform lg:sticky lg:top-3 lg:inset-y-auto lg:left-auto lg:self-start lg:mr-3 ${
            mobileMenuOpen ? 'translate-x-0' : '-translate-x-[120%] lg:translate-x-0'
          }`}
        >
          <div className="space-y-4 flex-1 flex flex-col">
            <div
              onClick={() => navigate('/dashboard')}
              className="bg-[#0A3323] text-[#F7F4D5] p-3 rounded-2xl flex flex-col items-center text-center shadow-md border border-[#839958]/30 cursor-pointer"
            >
              <div className="w-8 h-7 mb-1 flex items-center justify-center">
                <img
                  src="/logo.png"
                  alt="Velora Logo"
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              </div>

              <h1 className="text-base font-serif font-bold tracking-widest uppercase leading-none text-[#F7F4D5]">
                Velora
              </h1>

              <p className="text-[8px] font-bold text-[#D3968C] uppercase tracking-[0.2em] mt-1">
                AI CAREER COMPANION
              </p>
            </div>

            <nav className="space-y-1.5 flex-1 flex flex-col justify-between py-1">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('/dashboard');
                }}
                className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  darkMode
                    ? 'text-white/80 hover:bg-[#163A2E] hover:text-white hover:font-bold'
                    : 'text-[#0A3323]/80 hover:bg-[#0A3323]/10 hover:text-[#0A3323] hover:font-bold'
                }`}
              >
                <LayoutDashboard className={`w-4 h-4 ${darkMode ? 'text-white' : 'text-[#105666]'}`} />
                <span>Dashboard</span>
              </button>

              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = item.label === 'ATS Checker';
                const iconColor = item.label === 'Settings' ? (darkMode ? 'text-white/90' : 'text-[#0A3323]') : item.color;

                return active ? (
                  <button
                    key={item.label}
                    className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl font-bold text-xs cursor-pointer shadow-2xs ${
                      darkMode ? 'bg-[#839958] text-white' : 'bg-[#F7F4D5] text-[#0A3323]'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${iconColor}`} />
                    <span>{item.label}</span>
                  </button>
                ) : (
                  <button
                    key={item.label}
                    onClick={() => {
                      setMobileMenuOpen(false);
                      navigate(item.path);
                    }}
                    className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      darkMode
                        ? 'text-white/80 hover:bg-[#163A2E] hover:text-white hover:font-bold'
                        : 'text-[#0A3323]/80 hover:bg-[#0A3323]/10 hover:text-[#0A3323] hover:font-bold'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${iconColor}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="space-y-2 pt-3 border-t border-current/15">
            <div
              onClick={() => navigate('/profile')}
              className="flex items-center justify-between bg-[#105666] text-white p-2.5 rounded-xl cursor-pointer hover:bg-[#105666]/90 transition-all border border-white/15"
            >
              <div className="flex items-center space-x-2.5">
                <div className="w-7 h-7 rounded-lg bg-[#839958] flex items-center justify-center text-xs font-bold overflow-hidden border border-white/20">
                  👨‍💻
                </div>

                <div className="flex flex-col text-left">
                  <span className="text-xs font-bold leading-none">{firstName}</span>
                  <span className="text-[9px] text-[#F7F4D5]/90 mt-0.5">View Profile</span>
                </div>
              </div>

              <ChevronRight className="w-4 h-4 text-[#F7F4D5]/90" />
            </div>

            <button
              onClick={() => navigate('/login')}
              className={`w-full flex items-center space-x-2 px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                darkMode ? 'text-white/80 hover:text-[#D3968C]' : 'text-[#0A3323]/80 hover:text-[#D3968C]'
              }`}
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        {/* ========================================== */}
        {/* MAIN WORKSPACE SECTION                     */}
        {/* ========================================== */}
        <div className="min-w-0 flex-1 px-1 sm:px-3 lg:px-4">
          <header className="flex items-start justify-between gap-3 px-1 py-3 sm:px-2 sm:py-3">
            <div className="flex min-w-0 items-start gap-2">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation"
                className={`mt-1 cursor-pointer rounded-lg p-2 lg:hidden ${darkMode ? 'hover:bg-white/10' : 'hover:bg-black/5'}`}
              >
                <Menu className="h-5 w-5" />
              </button>

              <div className="min-w-0">
                <h1 className={`font-serif text-2xl font-bold sm:text-3xl ${t.title}`}>ATS Resume Checker</h1>
                <p className={`mt-1 max-w-2xl text-xs font-medium leading-5 ${t.muted}`}>
                  Analyze your resume for ATS compatibility, identify improvement areas, and boost your chances of getting noticed.
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <FloralSprig className="mr-1 hidden h-14 w-12 md:block" />
              <button
                type="button"
                aria-label="Toggle theme"
                onClick={() => setDarkMode((value) => !value)}
                className={`flex h-9 w-9 items-center justify-center rounded-full border shadow-xs transition ${
                  darkMode ? 'border-white/20 bg-[#0D2D22] text-[#F7F4D5]' : 'border-[#0A3323]/20 bg-[#FFFDF9] text-[#0A3323]'
                }`}
              >
                {darkMode ? <Sun className="h-4 w-4 text-[#F7F4D5]" /> : <Moon className="h-4 w-4 text-[#0A3323]" />}
              </button>

              <button
                type="button"
                aria-label="Notifications"
                onClick={() => notify('You are all caught up.')}
                className={`hidden h-9 w-9 items-center justify-center rounded-full border shadow-xs sm:flex ${
                  darkMode ? 'border-white/20 bg-[#0D2D22] text-[#F7F4D5]' : 'border-[#0A3323]/20 bg-[#FFFDF9] text-[#0A3323]'
                }`}
              >
                <Bell className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => navigate('/resume-builder')}
                className={`hidden items-center gap-2 rounded-full border px-3 py-2 text-xs font-semibold shadow-xs sm:flex ${
                  darkMode ? 'border-white/20 bg-[#0D2D22] text-[#F7F4D5]' : 'border-[#0A3323]/20 bg-[#FFFDF9] text-[#0A3323]'
                }`}
              >
                <ShieldCheck className="h-4 w-4 text-[#839958]" />
                Resume workspace
              </button>
            </div>
          </header>

          <div className="space-y-3">
            {/* Mode tabs + Clear resume (top of both ATS and Job checks) */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                className={`inline-flex rounded-xl border p-1 ${darkMode ? 'border-white/10 bg-[#0D2D22]' : 'border-[#0A3323]/10 bg-[#F7F4D5]'}`}
                role="tablist"
                aria-label="Resume analysis mode"
              >
                {(['ats', 'job'] as Mode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    role="tab"
                    aria-selected={pageMode === m}
                    onClick={() => {
                      setPageMode(m);
                      setError('');
                    }}
                    className={`cursor-pointer rounded-lg px-5 py-2.5 text-sm font-bold transition ${
                      pageMode === m ? `${primaryBtn(darkMode)} shadow-sm` : darkMode ? 'text-[#F7F4D5] hover:bg-white/10' : 'text-[#0A3323] hover:bg-white/80'
                    }`}
                  >
                    {m === 'ats' ? 'ATS Checker' : 'Job Comparison'}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => clearResume(pageMode)}
                disabled={!hasResumeOrResult}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                  darkMode ? 'border-[#D3968C]/60 text-[#F7F4D5] hover:bg-[#D3968C]/20' : 'border-[#D3968C] text-[#0A3323] hover:bg-[#D3968C]/20'
                }`}
              >
                <Trash2 className="h-4 w-4" />
                Clear resume
              </button>
            </div>

            {(
              <>
                {/* ===================== ATS CHECK ===================== */}
                {pageMode === 'ats' && (
                  <>
                    <div className="grid grid-cols-1 items-stretch gap-3 xl:grid-cols-[minmax(0,1fr)_290px]">
                      <Panel darkMode={darkMode} accent={C.moss} className="p-3.5 sm:p-4">
                        <SectionTitle
                          icon={FileText}
                          title="Upload your resume"
                          subtitle="Choose your latest PDF or DOCX document"
                          darkMode={darkMode}
                          accent="moss"
                        />

                        <input ref={fileInputRef} type="file" accept=".pdf,.docx" onChange={handleFileChange} className="hidden" />

                        <div className="mt-3 grid grid-cols-1 items-stretch gap-3 md:grid-cols-[minmax(0,1fr)_200px]">
                          <div
                            onDragOver={(event) => {
                              event.preventDefault();
                              setDragging(true);
                            }}
                            onDragLeave={(event) => {
                              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
                            }}
                            onDrop={handleDrop}
                            className={`flex min-h-[132px] flex-col items-center justify-center rounded-xl border border-dashed px-4 py-3 text-center transition ${
                              dragging
                                ? 'border-[#D3968C] bg-[#D3968C]/20'
                                : darkMode
                                  ? 'border-[#D3968C]/50 bg-[#105666]/25'
                                  : 'border-[#105666]/40 bg-gradient-to-br from-[#F7F4D5] to-[#839958]/15'
                            }`}
                          >
                            <button
                              type="button"
                              aria-label="Browse for resume"
                              onClick={() => fileInputRef.current?.click()}
                              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#105666] text-[#F7F4D5] shadow-xs transition hover:scale-105"
                            >
                              <Upload className="h-5 w-5" />
                            </button>
                            {file ? (
                              <>
                                <p className={`mt-2 max-w-full truncate text-xs font-semibold ${t.title}`}>{file.name}</p>
                                <p className={`mt-0.5 text-[11px] font-medium ${muted}`}>{(file.size / 1024 / 1024).toFixed(2)} MB · Ready to analyze</p>
                                <button type="button" onClick={() => fileInputRef.current?.click()} className={`mt-1.5 ${linkBtn}`}>Choose another</button>
                              </>
                            ) : (
                              <>
                                <p className={`mt-2 text-xs font-semibold ${t.title}`}>Drag and drop your resume here</p>
                                <button
                                  type="button"
                                  onClick={() => fileInputRef.current?.click()}
                                  className="mt-2 cursor-pointer rounded-xl bg-[#105666] px-5 py-2 text-xs font-semibold text-[#F7F4D5] shadow-sm transition hover:opacity-90"
                                >
                                  Browse files
                                </button>
                                <p className={`mt-1.5 text-[10px] font-medium ${muted}`}>PDF, DOCX · Maximum 10 MB</p>
                              </>
                            )}
                          </div>

                          <div className={`flex flex-col justify-center rounded-xl border p-3.5 ${t.inner}`}>
                            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#D3968C]/40 text-[#0A3323]">
                              <FileText className="h-4 w-4" />
                            </span>
                            <p className={`mt-2 truncate text-xs font-semibold ${t.title}`}>{file ? file.name : 'No resume uploaded'}</p>
                            <p className={`mt-0.5 text-[10px] font-medium ${muted}`}>
                              {file ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : 'Your file will appear here'}
                            </p>
                          </div>
                        </div>

                        {errorBox}

                        <button type="button" onClick={() => handleAnalyze()} disabled={isAnalyzing} className={ctaBtn}>
                          {isAnalyzing ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Target className="h-4 w-4" />}
                          {isAnalyzing ? 'Analyzing your resume...' : analysis ? 'Check ATS Score Again' : 'Check ATS Score'}
                          {!isAnalyzing && <ArrowRight className="h-3.5 w-3.5" />}
                        </button>
                        <p className={`mt-1.5 text-center text-[10px] font-medium ${muted}`}>
                          PDF or DOCX · Maximum 10 MB · No job description required
                        </p>
                      </Panel>

                      <ChatCard darkMode={darkMode} name={firstName} messages={chat} typing={chatTyping} input={chatInput} onInput={setChatInput} onSend={sendChat} />
                    </div>

                    {analysis && (
                      <div id="ats-results" className="scroll-mt-5 space-y-3">
                        {/* Score summary */}
                        <Panel darkMode={darkMode} tone="info" accent={C.teal} className="relative overflow-hidden p-3.5 sm:p-4">
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:pr-24">
                            <ScoreRing score={analysis.score} darkMode={darkMode} />
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <h2 className={`font-serif text-lg font-bold ${t.title}`}>Your ATS Readiness Score</h2>
                                <span className={`rounded-full px-3 py-1 text-[10px] font-semibold ${scoreBadge(analysis.score, darkMode)}`}>
                                  {analysis.score >= 80 ? 'Strong' : analysis.score >= 60 ? 'Good' : 'Needs work'}
                                </span>
                              </div>
                              <p className={`mt-1.5 max-w-3xl text-xs leading-5 ${t.body}`}>{analysis.summary}</p>
                              <p className={`mt-1.5 text-[10px] font-medium ${muted}`}>Analysis for: {file?.name ?? 'Uploaded resume'}</p>
                            </div>
                          </div>
                          <FloralSprig className="absolute bottom-0 right-3 hidden h-28 w-24 sm:block" />
                        </Panel>

                        {/* Chart + category insights + "Fix these first" (fills the left column so both sides end level) */}
                        <Panel darkMode={darkMode} accent={C.moss} className="p-3.5 sm:p-4">
                          <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
                            <div className="flex min-w-0 flex-col">
                              <SectionTitle icon={Target} title="ATS Score Breakdown" subtitle="Hover over a colour to inspect its score." darkMode={darkMode} accent="moss" />
                              <div className="mt-3">
                                <CategoryDonut items={analysis.breakdown} overall={analysis.score} darkMode={darkMode} />
                              </div>

                              {analysis.issues.length > 0 && (
                                <div className="mt-3 flex flex-1 flex-col">
                                  <h3 className={`font-serif text-sm font-bold ${t.title}`}>Fix these first</h3>
                                  <div className="mt-2 grid flex-1 auto-rows-fr gap-2">
                                    {analysis.issues.slice(0, 4).map((issue, i) => (
                                      <div key={`${issue.title}-${i}`} className={`flex items-center gap-2.5 rounded-xl border p-2.5 ${t.inner}`}>
                                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#105666] text-[11px] font-bold text-[#F7F4D5]">{i + 1}</span>
                                        <div className="min-w-0 flex-1">
                                          <div className="flex items-start gap-2">
                                            <p className={`min-w-0 flex-1 text-xs font-semibold leading-4 ${t.title}`}>{issue.title}</p>
                                            <span className={`rounded-full px-2 py-0.5 text-[9px] font-semibold ${levelClass(issue.level, darkMode)}`}>{issue.level}</span>
                                          </div>
                                          {(issue.suggestion || issue.detail) && (
                                            <p className={`mt-0.5 line-clamp-2 text-[11px] leading-4 ${muted}`}>{issue.suggestion || issue.detail}</p>
                                          )}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>

                            <div className="min-w-0">
                              <SectionTitle icon={FileSearch} title="Category Insights" subtitle="Short findings from your resume." darkMode={darkMode} accent="rose" />
                              <div className={`mt-3 divide-y ${t.divide}`}>
                                {analysis.breakdown.map((item, index) => (
                                  <div key={`${item.label}-${index}`} className="flex items-start gap-3 py-2.5 first:pt-0 last:pb-0">
                                    <span className="mt-1 h-3 w-3 shrink-0 rounded-full ring-1 ring-black/10" style={{ backgroundColor: colors[index % colors.length] }} />
                                    <div className="min-w-0 flex-1">
                                      <div className="flex flex-wrap items-center justify-between gap-2">
                                        <h3 className={`text-xs font-semibold ${t.title}`}>{item.label}</h3>
                                        <span className={`text-xs font-bold ${t.title}`}>{item.score}/100</span>
                                      </div>
                                      <p className={`mt-0.5 text-xs leading-5 ${muted}`}>
                                        {(item.feedback || 'No additional feedback was returned for this category.').slice(0, 180)}
                                        {item.feedback.length > 180 ? '…' : ''}
                                      </p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </Panel>

                        {(analysis.checks ?? []).length > 0 && <ChecksPanel darkMode={darkMode} checks={analysis.checks} />}

                        {/* Pros | Cons (+ quick actions under the pros) */}
                        <ProsConsRow darkMode={darkMode} strengths={analysis.strengths} issues={analysis.issues} actions={atsActions} />
                        {fixLoading === 'ats' && (
                          <Panel darkMode={darkMode} tone="info" accent={C.teal} className="p-4">
                            <div className="flex items-center gap-3">
                              <LoaderCircle className="h-5 w-5 shrink-0 animate-spin" />
                              <div>
                                <p className={`text-sm font-semibold ${t.title}`}>The AI is correcting your resume…</p>
                                <p className={`text-xs font-medium ${muted}`}>It applies the fixes from the cons without inventing any facts. This can take up to a minute.</p>
                              </div>
                            </div>
                          </Panel>
                        )}
                        {fixError.ats && fixLoading !== 'ats' && (
                          <div role="alert" className={`flex items-start gap-2 rounded-xl border p-3 text-xs font-semibold ${darkMode ? 'border-[#D3968C]/40 bg-[#D3968C]/15 text-[#F7F4D5]' : 'border-[#D3968C]/60 bg-[#D3968C]/20 text-[#0A3323]'}`}>
                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                            <p>{fixError.ats}</p>
                          </div>
                        )}
                        {fix.ats && (
                          <div id="fix-ats" className="scroll-mt-5">
                            <FixCompare darkMode={darkMode} fix={fix.ats} onClose={() => setFix((f) => ({ ...f, ats: null }))} notify={notify} />
                          </div>
                        )}
                      </div>
                    )}

                    {/* History (ATS only) */}
                    <HistoryPanel darkMode={darkMode} history={history} onClear={() => setHistory([])} />
                  </>
                )}

                {/* ================== JOB COMPARISON ================== */}
                {pageMode === 'job' && (
                  <>
                    <Panel darkMode={darkMode} accent={C.teal} className="p-3.5 sm:p-4">
                      <SectionTitle
                        icon={FileSearch}
                        title="Job Description Comparison"
                        subtitle="Paste the job description, then upload the resume you want to compare."
                        darkMode={darkMode}
                        accent="teal"
                      />

                      <div className="mt-3 grid grid-cols-1 items-stretch gap-3 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
                        <div className={`rounded-xl border p-3.5 ${t.inner}`}>
                          <div className="mb-2 flex items-center gap-2">
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#105666] text-[10px] font-bold text-[#F7F4D5]">1</span>
                            <label htmlFor="velora-job-description" className={`text-xs font-semibold ${t.title}`}>Paste job description</label>
                          </div>
                          <textarea
                            id="velora-job-description"
                            value={jobDescription}
                            onChange={(event) => {
                              setJobDescription(event.target.value);
                              setError('');
                            }}
                            placeholder="Paste the complete job description here..."
                            rows={7}
                            maxLength={30000}
                            className={`w-full resize-y rounded-xl border p-3 text-sm leading-6 outline-none transition focus:ring-2 ${t.input}`}
                          />
                          <div className={`mt-1 text-right text-[10px] font-semibold ${muted}`}>
                            {jobDescription.length.toLocaleString()} / 30,000 characters
                          </div>
                        </div>

                        <div className={`rounded-xl border p-3.5 ${t.inner}`}>
                          <div className="mb-2 flex items-center gap-2">
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#D3968C] text-[10px] font-bold text-[#0A3323]">2</span>
                            <span className={`text-xs font-semibold ${t.title}`}>Upload your resume</span>
                          </div>
                          <input ref={fileInputRef} type="file" accept=".pdf,.docx" onChange={handleFileChange} className="hidden" />
                          <div
                            onDragOver={(event) => {
                              event.preventDefault();
                              setDragging(true);
                            }}
                            onDragLeave={() => setDragging(false)}
                            onDrop={handleDrop}
                            className={`flex min-h-[168px] flex-col items-center justify-center rounded-xl border-2 border-dashed p-4 text-center transition ${
                              dragging
                                ? 'border-[#D3968C] bg-[#D3968C]/20'
                                : darkMode
                                  ? 'border-[#D3968C]/50 bg-[#105666]/25'
                                  : 'border-[#D3968C] bg-gradient-to-br from-[#D3968C]/15 to-[#F7F4D5]'
                            }`}
                          >
                            {file ? (
                              <>
                                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#105666] text-[#F7F4D5]">
                                  <FileText className="h-5 w-5" />
                                </span>
                                <p className={`mt-2 max-w-full truncate text-sm font-semibold ${t.title}`}>{file.name}</p>
                                <p className={`mt-0.5 text-[10px] font-semibold ${muted}`}>{(file.size / 1024 / 1024).toFixed(2)} MB · Ready to compare</p>
                                <button type="button" onClick={() => fileInputRef.current?.click()} className={`mt-1.5 ${linkBtn}`}>Choose another</button>
                              </>
                            ) : (
                              <>
                                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#D3968C] text-[#0A3323]">
                                  <Upload className="h-5 w-5" />
                                </span>
                                <p className={`mt-2 text-sm font-semibold ${t.title}`}>Drag and drop your resume here</p>
                                <p className={`mt-0.5 text-xs font-semibold ${muted}`}>PDF or DOCX · Maximum 10 MB</p>
                                <button
                                  type="button"
                                  onClick={() => fileInputRef.current?.click()}
                                  className="mt-2 cursor-pointer rounded-lg bg-[#105666] px-4 py-2 text-xs font-semibold text-[#F7F4D5] transition hover:opacity-90"
                                >
                                  Browse files
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      {errorBox}

                      <button
                        type="button"
                        onClick={() => handleAnalyze(jobDescription)}
                        disabled={isAnalyzing || !jobDescription.trim() || !file}
                        className={ctaBtn}
                      >
                        {isAnalyzing ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Target className="h-4 w-4" />}
                        {isAnalyzing ? 'Comparing resume with job...' : jobAnalysis ? 'Analyze Match Again' : 'Analyze Match'}
                        {!isAnalyzing && <ArrowRight className="h-3.5 w-3.5" />}
                      </button>
                      <p className={`mt-1.5 text-center text-[10px] font-semibold ${muted}`}>Both the job description and resume are required.</p>
                    </Panel>

                    {jobAnalysis && (
                      <div id="job-results" className="scroll-mt-5 space-y-3">
                        {/* Score + keywords side by side */}
                        <div className="grid grid-cols-1 items-stretch gap-3 xl:grid-cols-2">
                          <Panel darkMode={darkMode} tone="info" accent={C.teal} className="relative overflow-hidden p-3.5 sm:p-4">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:pr-16">
                              <ScoreRing score={jobAnalysis.jobMatchScore ?? jobAnalysis.score} darkMode={darkMode} />
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h2 className={`font-serif text-lg font-bold ${t.title}`}>Job Match Score</h2>
                                  <span className={`rounded-full px-3 py-1 text-[10px] font-semibold ${scoreBadge(jobAnalysis.jobMatchScore ?? jobAnalysis.score, darkMode)}`}>
                                    {jobAnalysis.jobMatchScore ?? jobAnalysis.score}% match
                                  </span>
                                </div>
                                <p className={`mt-1.5 text-xs leading-5 ${t.body}`}>{jobAnalysis.jobMatchSummary || jobAnalysis.summary}</p>
                                <p className={`mt-1.5 text-[10px] font-medium ${muted}`}>Compared: {file?.name ?? 'Uploaded resume'}</p>
                              </div>
                            </div>
                            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                              <StatTile label="Strengths" value={jobAnalysis.strengths.length} color={C.moss} darkMode={darkMode} />
                              <StatTile label="Gaps" value={jobAnalysis.issues.length} color={C.rose} darkMode={darkMode} />
                              <StatTile label="Matched" value={jobAnalysis.matchedKeywords.length} color={C.teal} darkMode={darkMode} />
                              <StatTile label="Missing" value={jobAnalysis.missingKeywords.length} color={C.beige} darkMode={darkMode} />
                            </div>
                            <FloralSprig className="absolute right-2 top-2 hidden h-20 w-14 sm:block" />
                          </Panel>

                          <Panel darkMode={darkMode} accent={C.moss} className="p-3.5 sm:p-4">
                            <h3 className={`font-serif text-sm font-bold ${t.title}`}>Keyword match</h3>
                            <p className={`mt-2 text-[11px] font-semibold ${t.title}`}>Matched keywords</p>
                            <div className="mt-1.5 flex flex-wrap gap-1.5">
                              {jobAnalysis.matchedKeywords.length ? (
                                jobAnalysis.matchedKeywords.map((w, i) => (
                                  <span key={`${w}-${i}`} className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${chipGood(darkMode)}`}>{w}</span>
                                ))
                              ) : (
                                <span className={`text-xs ${muted}`}>No matched keywords returned.</span>
                              )}
                            </div>
                            <p className={`mt-3 text-[11px] font-semibold ${t.title}`}>Missing keywords</p>
                            <div className="mt-1.5 flex flex-wrap gap-1.5">
                              {jobAnalysis.missingKeywords.length ? (
                                jobAnalysis.missingKeywords.map((w, i) => (
                                  <span key={`${w}-${i}`} className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${chipBad(darkMode)}`}>{w}</span>
                                ))
                              ) : (
                                <span className={`text-xs ${muted}`}>No missing keywords returned.</span>
                              )}
                            </div>
                          </Panel>
                        </div>

                        <ProsConsRow
                          darkMode={darkMode}
                          strengths={jobAnalysis.strengths}
                          issues={jobAnalysis.issues}
                          actions={jobActions}
                          prosTitle="Pros"
                          consTitle="Cons / Gaps"
                        />
                        {fixLoading === 'job' && (
                          <Panel darkMode={darkMode} tone="info" accent={C.teal} className="p-4">
                            <div className="flex items-center gap-3">
                              <LoaderCircle className="h-5 w-5 shrink-0 animate-spin" />
                              <div>
                                <p className={`text-sm font-semibold ${t.title}`}>The AI is correcting your resume…</p>
                                <p className={`text-xs font-medium ${muted}`}>It applies the fixes from the cons without inventing any facts. This can take up to a minute.</p>
                              </div>
                            </div>
                          </Panel>
                        )}
                        {fixError.job && fixLoading !== 'job' && (
                          <div role="alert" className={`flex items-start gap-2 rounded-xl border p-3 text-xs font-semibold ${darkMode ? 'border-[#D3968C]/40 bg-[#D3968C]/15 text-[#F7F4D5]' : 'border-[#D3968C]/60 bg-[#D3968C]/20 text-[#0A3323]'}`}>
                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                            <p>{fixError.job}</p>
                          </div>
                        )}
                        {fix.job && (
                          <div id="fix-job" className="scroll-mt-5">
                            <FixCompare darkMode={darkMode} fix={fix.job} onClose={() => setFix((f) => ({ ...f, job: null }))} notify={notify} />
                          </div>
                        )}
                      </div>
                    )}
                  </>
                )}
              </>
            )}

            <footer className={`pb-4 text-center text-[10px] font-bold ${muted}`}>Velora ATS Checker · Build a stronger application</footer>
          </div>
        </div>
      </div>

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-[100] flex max-w-[90vw] -translate-x-1/2 items-center gap-2 rounded-xl bg-[#0A3323] px-4 py-3 text-xs font-bold text-[#F7F4D5] shadow-xl"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#D3968C]" />
          <span>{toast}</span>
          <button type="button" onClick={() => setToast('')} aria-label="Dismiss notification">
            <X className="ml-2 h-4 w-4" />
          </button>
        </div>
      )}
    </main>
  );
}
