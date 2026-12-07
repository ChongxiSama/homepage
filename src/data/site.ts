export interface DisciplineSpec {
  index: string;
  name: string;
  focus: string;
  items: string[];
}

export interface CaseStudy {
  code: string;
  sector: string;
  year: string;
  title: string;
  role: string;
  context: string;
  architecture: string;
  impact: string;
  stack: string[];
}

export interface LabItem {
  code: string;
  name: string;
  kind: string;
  summary: string;
  stack: string;
  url: string;
}

export interface Principle {
  num: string;
  title: string;
  body: string;
}

export interface WritingPost {
  title: string;
  excerpt: string;
  date: string;
  category: string;
  url: string;
}

export const SITE_META = {
  name: 'Chongxi',
  handle: 'CHONGXI.US',
  organization: 'CEPATO',
  motto: 'Ad astra per aspera.',
  timezone: 'UTC-9',
  orcid: '0009-0007-9348-1534',
  email: 'qwq@chongxi.us',
  github: 'https://github.com/ChongxiSama',
  telegram: 'https://t.me/CEPATECH',
  blog: 'https://xice.cx/en/',
  steamUrl: 'https://steamcommunity.com/id/CEPATO/',
  steamHandle: 'CEPATO',
  statusUrl: 'https://status.chongxi.us/',
  sponsorUrl: 'https://xice.cx/donate/',
};

export const MANIFESTO_TEXT =
  'I build software, design architecture, and spend time studying why tools feel right and structures endure. Good work carries two opposing temperaments: disciplined as classic print, yet unforgiving as an experiment. Overthinking is my default—fortunately, drafts never stay local.';

export const DISCIPLINE_SPECS: DisciplineSpec[] = [
  {
    index: '01',
    name: 'Architecture',
    focus: 'Drawing clean boundaries before writing a single line.',
    items: [],
  },
  {
    index: '02',
    name: 'Interface',
    focus: 'Stripping away noise until only structure and feel remain.',
    items: [],
  },
  {
    index: '03',
    name: 'Research',
    focus: 'Questioning defaults, testing hypotheses, writing them down.',
    items: [],
  },
];

export const CASE_STUDIES: CaseStudy[] = [
  {
    code: 'RECORD 01',
    sector: 'AI Product & Full-Stack',
    year: '2024 — NOW',
    title: 'AI-Native Product & Architecture',
    role: 'AI Full-Stack PM & Architect',
    context: '',
    architecture:
      'Leading software from product definition through full-stack architecture—combining React and Next.js interfaces with Go backend services and AI-accelerated workflows. Operating across product strategy, structural boundaries, and production delivery as one tight loop.',
    impact: '',
    stack: ['React', 'Next.js', 'Go', 'AI', 'Product'],
  },
  {
    code: 'RECORD 02',
    sector: 'Client Delivery',
    year: '2022 — 2024',
    title: 'Zero-Handoff Web Architecture',
    role: 'Full-Stack & Product Engineer',
    context: '',
    architecture:
      'Worked directly with clients to turn ambiguous product requirements into shipped web applications. Designed the UI, API contracts, and serverless data flows inside a unified Next.js stack—keeping iteration tight and infrastructure quietly out of the way.',
    impact: '',
    stack: ['Next.js', 'TypeScript', 'Serverless', 'Product'],
  },
  {
    code: 'RECORD 03',
    sector: 'Web3 & On-Chain',
    year: '2021 — 2022',
    title: 'On-Chain Protocol Interfaces',
    role: 'Web3 Frontend Engineer',
    context: '',
    architecture:
      'Bridged decentralized protocols with usable web interfaces—integrating wallet flows, smart-contract calls, and asynchronous on-chain state directly into the frontend. Focused on hiding blockchain friction behind predictable feedback and resilient transaction handling.',
    impact: '',
    stack: ['TypeScript', 'Web3', 'Contract Integration', 'dApp'],
  },
];

export const LAB_ITEMS: LabItem[] = [
  {
    code: 'LAB 01',
    name: 'Lonetrail',
    kind: 'Astro Editorial Theme',
    summary:
      'An open-source Astro publishing theme shaped around 1980s aerospace manuals, Swiss grid discipline, and fast static reading.',
    stack: 'Astro · TypeScript',
    url: 'https://github.com/ChongxiSama/Lonetrail',
  },
  {
    code: 'LAB 02',
    name: 'Cirrus',
    kind: 'iCloud for Android',
    summary:
      'A native Android client for accessing iCloud Drive and Photos—bridging Apple cloud storage with clean mobile architecture.',
    stack: 'Kotlin · Android',
    url: 'https://github.com/ChongxiSama/Cirrus',
  },
];

export const PRINCIPLES: Principle[] = [
  {
    num: '01',
    title: 'Structure precedes style',
    body: 'Before picking a color or an animation curve, draw the boundaries—data flow, failure modes, and what the product refuses to do. Aesthetics only hold up when the architecture underneath is honest.',
  },
  {
    num: '02',
    title: 'AI compresses execution, not judgment',
    body: 'AI handles the boilerplate so one person can move like a full team. When code becomes cheap, taste, architectural clarity, and knowing what to delete become the entire job.',
  },
  {
    num: '03',
    title: 'Shorten the loop, ship anyway',
    body: 'Products die in translation between specs, mocks, and tickets. Keep product scope, interface craft, and backend code in one tight loop—overthink the details, then release before perfection turns into an excuse.',
  },
];

export const ENVIRONMENT_LEDGER = [
  { key: 'ENTITY', value: 'CEPATO' },
  { key: 'LANGUAGES', value: 'TypeScript, Go, Rust' },
  { key: 'WEB STACK', value: 'Astro, React, Next.js, Vite, Vanilla JS' },
  { key: 'INFRASTRUCTURE', value: 'Cloudflare, Vercel, Linux' },
  { key: 'TIMEZONE', value: 'UTC-9' },
  { key: 'STEAM', value: 'CEPATO', url: SITE_META.steamUrl },
];

const FALLBACK_POSTS: WritingPost[] = [
  {
    title: 'Why Do Programmers Wage Holy Wars Over Programming Languages? A Structural Analysis of Techno-Tribalism',
    excerpt: 'An examination of identity, tooling investment, and why technical debates so often turn tribal.',
    date: '2026.11.02',
    category: 'Development',
    url: 'https://xice.cx/en/',
  },
  {
    title: "DJI's Arrogance and Its Price: The GeekCon Police Report",
    excerpt: 'Reflections on corporate posture, security research culture, and reputational cost.',
    date: '2026.10.28',
    category: 'Commentary',
    url: 'https://xice.cx/en/',
  },
  {
    title: 'How I Write, and What I Think About AI Writing',
    excerpt: 'Notes on voice, friction, and why thinking through prose still matters.',
    date: '2026.10.26',
    category: 'Blog',
    url: 'https://xice.cx/en/',
  },
  {
    title: 'The Design Philosophy Behind My Blog',
    excerpt: 'How 1980s NASA standards manuals, Swiss grids, and Lone Trail shaped xice.cx.',
    date: '2026.10.25',
    category: 'Blog',
    url: 'https://xice.cx/en/',
  },
  {
    title: 'A Deep Dive into the Apple Ecosystem Experience Across Devices',
    excerpt: 'What actually holds together across macOS, iOS, and daily developer workflows.',
    date: '2026.09.18',
    category: 'Life',
    url: 'https://xice.cx/en/',
  },
];

const CATEGORY_MAP: Record<string, string> = {
  开发: 'Development',
  社会评论: 'Commentary',
  博客: 'Blog',
  生活: 'Life',
  技术: 'Technology',
  硬件: 'Hardware',
  随笔: 'Essays',
  站点: 'Site',
};

function decodeXmlEntities(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function formatRssDate(raw: string): string {
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return '2026';
  const year = parsed.getUTCFullYear();
  const month = String(parsed.getUTCMonth() + 1).padStart(2, '0');
  const day = String(parsed.getUTCDate()).padStart(2, '0');
  return `${year}.${month}.${day}`;
}

export async function getLatestWriting(limit = 5): Promise<WritingPost[]> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch('https://xice.cx/en/rss.xml', {
      signal: controller.signal,
      headers: { Accept: 'application/rss+xml, application/xml, text/xml' },
    });
    clearTimeout(timer);

    if (!res.ok) return FALLBACK_POSTS.slice(0, limit);
    const xml = await res.text();
    const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)];
    if (items.length === 0) return FALLBACK_POSTS.slice(0, limit);

    const parsed: WritingPost[] = items.slice(0, limit).map((match) => {
      const block = match[1];
      const title = decodeXmlEntities(block.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? 'Untitled');
      const url = decodeXmlEntities(block.match(/<link>([\s\S]*?)<\/link>/)?.[1] ?? 'https://xice.cx/en/');
      const pubDate = decodeXmlEntities(block.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1] ?? '');
      const rawCat = decodeXmlEntities(block.match(/<category>([\s\S]*?)<\/category>/)?.[1] ?? '');
      const rawDesc = decodeXmlEntities(block.match(/<description>([\s\S]*?)<\/description>/)?.[1] ?? '');
      const excerpt = rawDesc.length > 145 ? `${rawDesc.slice(0, 142).trimEnd()}…` : rawDesc;
      return {
        title,
        excerpt,
        date: formatRssDate(pubDate),
        category: CATEGORY_MAP[rawCat] ?? (rawCat || 'Journal'),
        url,
      };
    });

    return parsed.length > 0 ? parsed : FALLBACK_POSTS.slice(0, limit);
  } catch {
    return FALLBACK_POSTS.slice(0, limit);
  }
}
