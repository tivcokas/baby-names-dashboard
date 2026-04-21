import { type RawResponse } from '@/data/rawData';
import { type NameEntry, type NameGroup, type Submission, ADVICE_THEMES } from './types';

// ─── Title Case ──────────────────────────────────────────────────────────────

function toTitleCase(s: string): string {
  return s
    .toLowerCase()
    .split(' ')
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
    .join(' ')
    .trim();
}

// ─── Variant Groups ───────────────────────────────────────────────────────────
// Conservative grouping: only merge names that are clear transliteration variants.
// Different names (e.g. Safiya ≠ Sofia) are NOT merged.

const VARIANT_GROUPS: Array<{ group_key: string; canonical: string; members: string[] }> = [
  { group_key: 'aaliyah',  canonical: 'Aaliyah',  members: ['aaliyah', 'aliyah', 'aliya', 'aaliya', 'alyah'] },
  { group_key: 'layla',    canonical: 'Layla',    members: ['layla', 'laila', 'leila', 'leyla', 'laylah'] },
  { group_key: 'leah',     canonical: 'Leah',     members: ['leah', 'lea', 'leya', 'leeya'] },
  { group_key: 'inaya',    canonical: 'Inaya',    members: ['inaya', 'inaiya', 'inayah'] },
  { group_key: 'noor',     canonical: 'Noor',     members: ['noor', 'nour', 'nur'] },
  { group_key: 'sofia',    canonical: 'Sofia',    members: ['sofia', 'sophia'] },
  { group_key: 'safiya',   canonical: 'Safiya',   members: ['safiya', 'safia', 'safiyah', 'saffiyah'] },
  { group_key: 'zahra',    canonical: 'Zahra',    members: ['zahra', 'zarah'] },
  { group_key: 'maryam',   canonical: 'Maryam',   members: ['maryam', 'mariyam', 'mariyah'] },
  { group_key: 'liyana',   canonical: 'Liyana',   members: ['liyana', 'liana'] },
  { group_key: 'aisha',    canonical: 'Aisha',    members: ['aisha', 'aysha'] },
  { group_key: 'aya',      canonical: 'Aya',      members: ['aya', 'ayah'] },
  { group_key: 'layaan',   canonical: 'Layaan',   members: ['layaan', 'layan'] },
  { group_key: 'maya',     canonical: 'Maya',     members: ['maya', 'maia'] },
  { group_key: 'kamilla',  canonical: 'Kamilla',  members: ['kamilla', 'camilla'] },
  { group_key: 'dua',      canonical: 'Dua',      members: ['dua', 'duwa', 'duaa'] },
  { group_key: 'mehak',    canonical: 'Mehak',    members: ['mehak', 'mehek'] },
  { group_key: 'ayla',     canonical: 'Ayla',     members: ['ayla'] },
  { group_key: 'aminah',   canonical: 'Aminah',   members: ['aminah', 'amina'] },
  { group_key: 'amelia',   canonical: 'Amelia',   members: ['amelia'] },
  { group_key: 'nora',     canonical: 'Nora',     members: ['nora', 'noura'] },
  // Keep these separate by default (conservative):
  // Lana, Maysa, Anaya, Leeya, etc. each get their own group
];

// Build lookup map: normalizedName → {group_key, canonical}
const variantLookup = new Map<string, { group_key: string; canonical: string }>();
for (const group of VARIANT_GROUPS) {
  for (const m of group.members) {
    variantLookup.set(m.toLowerCase().trim(), {
      group_key: group.group_key,
      canonical: group.canonical,
    });
  }
}

// ─── Name Extraction ─────────────────────────────────────────────────────────

export function extractDisplayName(raw: string): {
  display: string;
  alts: string[];
  flagged?: boolean;
  flagReason?: string;
} {
  if (!raw || raw.trim() === '') return { display: '', alts: [] };

  let s = raw.trim();

  // Flag non-name entries
  if (/^anything but/i.test(s)) {
    return { display: s, alts: [], flagged: true, flagReason: 'Not a name suggestion' };
  }
  if (/still loving your og names/i.test(s)) {
    // Extract first name from "Still loving your OG names XYZ and ..."
    const match = s.match(/names?\s+([A-Za-z]+)/i);
    return {
      display: match ? toTitleCase(match[1]) : s,
      alts: [],
      flagged: true,
      flagReason: 'Extracted from commentary',
    };
  }

  // Remove parenthetical notes: "Inaya (love this name)" → "Inaya"
  s = s.replace(/\s*\([^)]*\)/g, '').trim();

  // Remove "meaning/means X" suffix: "Aaliyah means high, exalted" → "Aaliyah"
  s = s.replace(/\s+(?:meaning|means)\s+.*/i, '').trim();

  // Remove "- description" suffix (where description looks like prose, not a name)
  s = s.replace(/\s*[-–]\s+.+$/, (match) => {
    const desc = match.replace(/^\s*[-–]\s+/, '').trim();
    // Keep if it's a single capitalised word (could be a name variant)
    if (/^[A-Z][a-z]+$/.test(desc)) return match;
    return '';
  });
  s = s.trim();

  // Handle "X or Y" variants
  if (/\sor\s/i.test(s)) {
    const parts = s.split(/\sor\s/i).map((p) => p.trim()).filter(Boolean);
    return { display: toTitleCase(parts[0]), alts: parts.slice(1).map(toTitleCase) };
  }

  // Handle "X / Y" or "X/Y" — only if all parts look like names (short, alphabetic)
  if (s.includes('/')) {
    const parts = s.split('/').map((p) => p.trim()).filter(Boolean);
    const allLookLikeNames = parts.every(
      (p) => p.length > 0 && p.length < 25 && /^[A-Za-z\s]+$/.test(p) && p.split(' ').length <= 3
    );
    if (allLookLikeNames) {
      return { display: toTitleCase(parts[0]), alts: parts.slice(1).map(toTitleCase) };
    }
  }

  return { display: toTitleCase(s), alts: [] };
}

// ─── Group Key Lookup ────────────────────────────────────────────────────────

function getGroupInfo(displayName: string): { group_key: string; canonical: string } {
  const key = displayName.toLowerCase().trim();
  return variantLookup.get(key) ?? { group_key: key, canonical: displayName };
}

// ─── Advice Theme Detection ──────────────────────────────────────────────────

export function detectAdviceThemes(advice: string): string[] {
  if (!advice) return [];
  const lower = advice.toLowerCase();
  return ADVICE_THEMES.filter((theme) =>
    theme.keywords.some((kw) => lower.includes(kw.toLowerCase()))
  ).map((t) => t.id);
}

// ─── Process a single name field ────────────────────────────────────────────

function buildNameEntry(
  submissionId: number,
  submitterName: string,
  rank: 1 | 2 | 3,
  rawName: string,
  timestamp: string,
  isTest: boolean,
  displayOverride?: string,
  altsOverride?: string[]
): NameEntry | null {
  const effectiveRaw = rawName.trim();
  if (!effectiveRaw) return null;

  let display: string;
  let alts: string[];
  let flagged = false;
  let flagReason: string | undefined;

  if (displayOverride) {
    display = displayOverride;
    alts = altsOverride ?? [];
    // Check for flagged overrides
    if (displayOverride.startsWith('[')) {
      flagged = true;
      flagReason = 'Not a genuine name suggestion';
    }
  } else {
    const extracted = extractDisplayName(effectiveRaw);
    display = extracted.display;
    alts = extracted.alts;
    flagged = extracted.flagged ?? false;
    flagReason = extracted.flagReason;
  }

  if (!display) return null;

  const normalized = display.toLowerCase().trim();
  const { group_key, canonical } = getGroupInfo(display);

  return {
    id: `${submissionId}-${rank}`,
    submission_id: submissionId,
    submitter_name: submitterName,
    rank,
    raw_name: effectiveRaw,
    display_name: display,
    normalized_name: normalized,
    group_key,
    canonical_name: canonical,
    timestamp,
    alts,
    is_flagged: flagged,
    flag_reason: flagReason,
    is_test: isTest,
  };
}

// ─── Main Processing ─────────────────────────────────────────────────────────

export function processResponses(raws: RawResponse[]): {
  submissions: Submission[];
  nameEntries: NameEntry[];
  nameGroups: Map<string, NameGroup>;
} {
  const submissions: Submission[] = [];
  const allEntries: NameEntry[] = [];

  for (const raw of raws) {
    const isTest = raw.is_test ?? false;

    const n1 = buildNameEntry(
      raw.id, raw.submitter_name, 1,
      raw.name_1_raw, raw.timestamp, isTest,
      raw.name_1_display, raw.name_1_alts
    );
    const n2 = buildNameEntry(
      raw.id, raw.submitter_name, 2,
      raw.name_2_raw, raw.timestamp, isTest,
      raw.name_2_display, raw.name_2_alts
    );
    const n3 = buildNameEntry(
      raw.id, raw.submitter_name, 3,
      raw.name_3_raw, raw.timestamp, isTest,
      raw.name_3_display, raw.name_3_alts
    );

    const allNames = [n1, n2, n3].filter((n): n is NameEntry => n !== null);
    allEntries.push(...allNames);

    const advice = raw.advice?.trim() ?? '';
    submissions.push({
      id: raw.id,
      timestamp: raw.timestamp,
      submitter_name: raw.submitter_name,
      name_1: n1,
      name_2: n2,
      name_3: n3,
      all_names: allNames,
      advice,
      has_advice: advice.length > 0,
      advice_themes: detectAdviceThemes(advice),
      parsing_notes: raw.parsing_notes,
      is_test: isTest,
    });
  }

  // Build name groups
  const nameGroups = new Map<string, NameGroup>();

  for (const entry of allEntries) {
    if (entry.is_flagged || entry.is_test) continue; // skip non-name and test entries from grouping

    const gk = entry.group_key;
    if (!nameGroups.has(gk)) {
      nameGroups.set(gk, {
        group_key: gk,
        canonical_name: entry.canonical_name,
        variants: [],
        entries: [],
        total_count: 0,
        exact_counts: {},
        rank_breakdown: { rank1: 0, rank2: 0, rank3: 0 },
        weighted_score: 0,
        submitters: [],
        first_seen: entry.timestamp,
        last_seen: entry.timestamp,
      });
    }

    const group = nameGroups.get(gk)!;
    group.entries.push(entry);
    group.total_count++;

    // Track exact spelling
    const dn = entry.display_name;
    group.exact_counts[dn] = (group.exact_counts[dn] ?? 0) + 1;

    // Track variants (unique display names)
    if (!group.variants.includes(dn)) group.variants.push(dn);

    // Rank breakdown
    if (entry.rank === 1) group.rank_breakdown.rank1++;
    else if (entry.rank === 2) group.rank_breakdown.rank2++;
    else group.rank_breakdown.rank3++;

    // Weighted score: #1=3pts, #2=2pts, #3=1pt
    group.weighted_score += entry.rank === 1 ? 3 : entry.rank === 2 ? 2 : 1;

    // Submitters (unique)
    if (!group.submitters.includes(entry.submitter_name)) {
      group.submitters.push(entry.submitter_name);
    }

    // Date range
    if (entry.timestamp < group.first_seen) group.first_seen = entry.timestamp;
    if (entry.timestamp > group.last_seen) group.last_seen = entry.timestamp;
  }

  return { submissions, nameEntries: allEntries, nameGroups };
}
