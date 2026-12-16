import type { RepoData } from '../lib/github';
import { seeded } from '../lib/hash';
import { symbolFor } from './symbols';
import { cleanText, LIMITS } from './validate';
import {
  type Background,
  type DesignSet,
  type DesignSpec,
  type FontPair,
  type Layout,
  type PaletteName,
} from './types';

/** Palettes that suit a language's community colors, best first. */
const LANGUAGE_PALETTES: Record<string, PaletteName[]> = {
  TypeScript: ['ocean', 'midnight', 'snow'],
  JavaScript: ['gold', 'obsidian', 'sand'],
  Python: ['ocean', 'gold', 'sky'],
  Rust: ['ember', 'sand', 'crimson'],
  Go: ['ocean', 'aurora', 'sky'],
  Java: ['ember', 'paper', 'crimson'],
  Kotlin: ['nebula', 'midnight', 'blush'],
  Swift: ['ember', 'blush', 'crimson'],
  Ruby: ['crimson', 'blush', 'paper'],
  PHP: ['midnight', 'nebula', 'sky'],
  'C#': ['nebula', 'mint', 'midnight'],
  'C++': ['crimson', 'midnight', 'snow'],
  C: ['obsidian', 'snow', 'terminal'],
  Shell: ['terminal', 'obsidian', 'forest'],
  Solidity: ['nebula', 'midnight', 'obsidian'],
  Vue: ['aurora', 'mint', 'forest'],
  Svelte: ['ember', 'paper', 'crimson'],
  HTML: ['ember', 'paper', 'sand'],
  CSS: ['nebula', 'sky', 'midnight'],
  Dart: ['ocean', 'sky', 'aurora'],
  Elixir: ['nebula', 'blush', 'midnight'],
  Haskell: ['nebula', 'paper', 'midnight'],
  Zig: ['gold', 'sand', 'ember'],
  Lua: ['midnight', 'sky', 'ocean'],
  Nix: ['midnight', 'sky', 'snow'],
  'Jupyter Notebook': ['ember', 'paper', 'gold'],
  MDX: ['gold', 'paper', 'obsidian'],
};

const ALL_DARK: PaletteName[] = ['midnight', 'obsidian', 'aurora', 'ember', 'nebula', 'ocean', 'forest', 'terminal', 'crimson', 'gold'];
const ALL_LIGHT: PaletteName[] = ['paper', 'snow', 'mint', 'blush', 'sand', 'sky'];

const LAYOUT_STYLE: Record<Layout, { fonts: FontPair[]; backgrounds: Background[] }> = {
  billboard: { fonts: ['expressive', 'geometric', 'modern'], backgrounds: ['flat'] },
  lockup: { fonts: ['modern', 'geometric', 'friendly'], backgrounds: ['flat'] },
  statement: { fonts: ['modern', 'expressive', 'geometric'], backgrounds: ['flat'] },
  spotlight: { fonts: ['modern', 'geometric', 'expressive'], backgrounds: ['aurora', 'dots', 'rings'] },
  split: { fonts: ['geometric', 'friendly', 'modern'], backgrounds: ['grid', 'aurora', 'solid'] },
  editorial: { fonts: ['editorial'], backgrounds: ['solid', 'dots'] },
  terminal: { fonts: ['technical'], backgrounds: ['grid', 'dots'] },
  poster: { fonts: ['expressive', 'geometric'], backgrounds: ['diagonal', 'aurora', 'rings'] },
  minimal: { fonts: ['modern', 'friendly', 'geometric'], backgrounds: ['solid', 'dots', 'grid'] },
};

/** The fourth concept, for projects that want more detail on the card. */
const DETAIL_LAYOUTS: Layout[] = ['spotlight', 'split', 'editorial', 'terminal', 'poster', 'minimal'];

const FIELDS: PaletteName[] = ['lemon', 'tangerine', 'coral', 'bubblegum', 'lime', 'cobalt', 'violet'];


function pick<T>(items: readonly T[], rand: () => number): T {
  return items[Math.floor(rand() * items.length) % items.length]!;
}

function firstSentence(text: string): string {
  const line = text
    .split('\n')
    .map((l) => l.trim())
    .find((l) => l.length > 25 && !/^[-|>]/.test(l) && /[a-z]/i.test(l));
  if (!line) return '';
  const m = line.match(/^(.{20,}?[.!?])(\s|$)/);
  return m ? m[1]! : line;
}

/**
 * Shorten a description to something that reads well on a card: the first
 * sentence, or the clause before a colon or dash, when the whole is too long.
 */
export function conciseTagline(text: string, max = 90): string {
  const t = text
    .replace(/:[a-z0-9_+-]+:/g, ' ')
    .replace(/^[^\p{L}\p{N}]+/u, '')
    .replace(/\s*\[[^\]]*(\]|$)/g, '')
    .replace(/\s*\((note|see|wip|beta|alpha|deprecated)[^)]*(\)|$)/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (t.length <= max) return t;
  const sentence = t.match(/^(.{20,}?[.!?])(\s|$)/)?.[1];
  if (sentence && sentence.length <= max) return sentence;
  const clause = t.match(/^(.{20,}?)(\s*[:;]\s|\s[–—-]\s|,\s)/)?.[1];
  if (clause && clause.length <= max) return clause;
  return cleanText(t, max);
}

/** Longest line the feed layouts can set large enough to read in a feed. */
export const FEED_LINE = 48;

/** Words a phrase can stop in front of and still be a whole phrase. */
const JOINTS = new Set(['with', 'for', 'that', 'which', 'to', 'in', 'on', 'and', 'using', 'via', 'by', 'from', 'through', 'without', 'so', 'when', 'written', 'built', 'based', 'powered', 'including', 'featuring', 'plus', 'or', 'as', 'at', 'where', 'while', 'across', 'inside', 'into', '&', '+']);

/**
 * Cut a tagline down to one phrase that is short enough to set large. It always
 * ends on a whole phrase: a card that trails off in "…" looks broken.
 */
export function feedLine(text: string, name = '', max = FEED_LINE): string {
  const key = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '');
  let t = text
    .replace(/:[a-z0-9_+-]+:/g, ' ')
    .replace(/^\s*\[[^\]]*\]/, '')
    .replace(/^[^\p{L}\p{N}"'“.]+/u, '')
    .replace(/…$/, '')
    .replace(/\s+/g, ' ')
    .trim();
  // Chinese, Japanese and Korean characters are about twice as wide as Latin letters.
  const wide = t.match(/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/g)?.length ?? 0;
  if (wide > t.length / 3) {
    max = Math.round(max / 2);
    t = t.split(/[。！；，,;]/)[0]!.trim();
    return t.length > max ? t.slice(0, max) : t;
  }
  // "Name: what it does" and "Name is a thing" say the name twice on the card.
  const lead = t.match(/^(.{2,40}?)(?::|\s[–—-]|\sis)\s+(?=\S)/);
  if (lead && name && key(lead[1]!).length <= key(name).length + 6 && (key(lead[1]!).startsWith(key(name)) || key(name).startsWith(key(lead[1]!)))) t = t.slice(lead[0].length);
  t = (t.match(/^(.{12,}?(?:\?|(?=[.!;:])))[.!;:]*(\s|$)/)?.[1] ?? t).replace(/[.,;:]+$/, '');
  if (t.length > max) t = t.replace(/^(?:an?|the)\s+(?=\S+\s)/i, '');
  if (t.length > max) {
    const words = t.split(' ');
    let cut = '';
    let safe = '';
    for (const [i, w] of words.entries()) {
      const next = cut ? `${cut} ${w}` : w;
      if (i >= 2 && (JOINTS.has(w.toLowerCase()) || /[,–—-]$/.test(words[i - 1]!))) safe = cut;
      if (next.length > max) break;
      cut = next;
    }
    // With nowhere to stop, the last word is usually the noun everything else describes, so a
    // phrase that runs slightly over stays whole.
    if (safe.length < 12 && t.length <= max * 1.25) return t.charAt(0).toUpperCase() + t.slice(1);
    t = (safe.length >= 12 ? safe : cut).replace(/[\s,;:–—-]+$/, '');
    // Never stop inside a quotation.
    for (const q of ['"', '`']) if (t.split(q).length % 2 === 0) t = t.lastIndexOf(q) > 18 ? t.slice(0, t.lastIndexOf(q)).trim() : t.replace(q, '');
    while (JOINTS.has(t.split(' ').at(-1)!.toLowerCase()) || /\s(a|an|the|your|our|its|their|of)$/i.test(t)) t = t.slice(0, t.lastIndexOf(' ')).replace(/[\s,;:–—-]+$/, '');
  }
  const open = t.lastIndexOf('(');
  if (open > 11 && t.indexOf(')', open) < 0) t = t.slice(0, open).trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}

export function fallbackTagline(repo: RepoData): string {
  const fromDescription = conciseTagline(repo.description);
  if (fromDescription) return fromDescription;
  const fromReadme = cleanText(firstSentence(repo.readme), LIMITS.tagline);
  if (fromReadme) return fromReadme;
  return repo.language ? `A ${repo.language} project by ${repo.owner}.` : `An open source project by ${repo.owner}.`;
}

export function fallbackChips(repo: RepoData): string[] {
  const chips = repo.topics
    .filter((t) => t.length <= LIMITS.chip && t.toLowerCase() !== repo.name.toLowerCase())
    .slice(0, LIMITS.chips);
  if (chips.length === 0 && repo.language) chips.push(repo.language.toLowerCase());
  return chips;
}

/** A sensible single spec for a repo, used as the base for sanitizing. */
export function baseSpec(repo: RepoData): DesignSpec {
  return {
    version: 1,
    layout: 'spotlight',
    background: 'aurora',
    palette: LANGUAGE_PALETTES[repo.language ?? '']?.[0] ?? 'midnight',
    font: 'modern',
    mark: 'avatar',
    title: cleanText(repo.name, LIMITS.title),
    tagline: fallbackTagline(repo),
    chips: fallbackChips(repo),
    rationale: 'A clean, centered layout that puts the project name first.',
  };
}

/**
 * The object a feed layout is built around. An organization's avatar is nearly
 * always its logo. A person's avatar is the same on all of their repositories,
 * so those get an object drawn from the subject, or the first letter of the name.
 */
export function feedMark(repo: RepoData): Pick<DesignSpec, 'mark' | 'emoji'> {
  if (repo.ownerType === 'Organization') return { mark: 'avatar' };
  const emoji = symbolFor(repo);
  return emoji ? { mark: 'emoji', emoji } : { mark: 'monogram' };
}

/**
 * Four distinct, deterministic concepts derived from repository metadata.
 * Used when AI is disabled, unavailable, over budget, or returns unusable output.
 *
 * The first three are the feed layouts on three different fields: the project's
 * color at full strength, a plain white or black, and a second contrasting field.
 * The fourth carries more detail.
 */
export function fallbackDesigns(repo: RepoData): DesignSet {
  const rand = seeded(repo.fullName.toLowerCase());
  const base = baseSpec(repo);
  const object = feedMark(repo);
  const line = feedLine(repo.description || base.tagline, repo.name) || base.tagline;
  const field = pick(FIELDS, rand);
  const neutral: PaletteName = rand() > 0.5 ? 'snow' : 'obsidian';

  const feed = (layout: Layout, palette: PaletteName, rationale: string): DesignSpec => ({
    ...base,
    ...object,
    layout,
    palette,
    background: 'flat',
    font: pick(LAYOUT_STYLE[layout].fonts, rand),
    tagline: line,
    rationale,
  });

  const detail = pick(DETAIL_LAYOUTS, rand);
  const style = LAYOUT_STYLE[detail];
  const preferred = (LANGUAGE_PALETTES[repo.language ?? ''] ?? []).filter((p) => ALL_DARK.includes(p));
  // Every set offers a light and a dark card; the neutral concept decides which one this has to be.
  const detailPalette = neutral === 'snow' ? (detail === 'terminal' ? 'terminal' : (preferred[0] ?? pick(ALL_DARK, rand))) : pick(ALL_LIGHT, rand);

  // A personal avatar is a photo or a pattern, not a brand, so its color means nothing to the project.
  const lead: PaletteName = repo.ownerType === 'Organization' ? 'brand' : field;
  const third: PaletteName = lead === 'brand' ? (neutral === 'snow' ? 'obsidian' : 'snow') : FIELDS[(FIELDS.indexOf(field) + 3) % FIELDS.length]!;

  const concepts: DesignSpec[] = [
    feed('billboard', lead, 'One color field, one large object and the name as big as it fits, so the card still reads at feed size.'),
    feed('lockup', neutral, 'The mark and the name as a single logo-like unit on a plain background.'),
    feed('statement', third, 'What the project does is the headline, for people who do not know the name yet.'),
    {
      ...base,
      layout: detail,
      palette: detailPalette,
      font: pick(style.fonts, rand),
      background: pick(style.backgrounds, rand),
      mark: detail === 'poster' ? 'monogram' : 'avatar',
      rationale: `A ${detail} layout with topics and stats, for places where the card is shown large.`,
    },
  ];

  return { repo: repo.fullName, source: 'fallback', generatedAt: new Date().toISOString(), concepts };
}
