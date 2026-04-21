import { type NameEntry, type NameGroup, type Submission, type AnalysisStats, type ExactNameCount } from './types';

// ─── Stats ────────────────────────────────────────────────────────────────────

export function computeStats(
  submissions: Submission[],
  nameEntries: NameEntry[],
  nameGroups: Map<string, NameGroup>
): AnalysisStats {
  const real = submissions.filter((s) => !s.is_test);
  const realEntries = nameEntries.filter((e) => !e.is_test && !e.is_flagged);

  const exactNames = new Set(realEntries.map((e) => e.display_name));
  const adviceMessages = real.filter((s) => s.has_advice);

  // Most popular exact
  const exactCounts = new Map<string, number>();
  for (const e of realEntries) {
    exactCounts.set(e.display_name, (exactCounts.get(e.display_name) ?? 0) + 1);
  }
  let topExact = { name: '', count: 0 };
  for (const [name, count] of exactCounts) {
    if (count > topExact.count) topExact = { name, count };
  }

  // Most popular group
  let topGroup = { name: '', count: 0 };
  for (const g of nameGroups.values()) {
    if (g.total_count > topGroup.count) topGroup = { name: g.canonical_name, count: g.total_count };
  }

  // Most popular weighted
  let topWeighted = { name: '', score: 0 };
  for (const g of nameGroups.values()) {
    if (g.weighted_score > topWeighted.score) topWeighted = { name: g.canonical_name, score: g.weighted_score };
  }

  // Date range
  const timestamps = real.map((s) => s.timestamp).sort();
  const earliest = timestamps[0] ?? '';
  const latest = timestamps[timestamps.length - 1] ?? '';

  // Submissions per day
  const perDay: Record<string, number> = {};
  for (const s of real) {
    const day = s.timestamp.slice(0, 10);
    perDay[day] = (perDay[day] ?? 0) + 1;
  }

  return {
    total_submissions: submissions.length,
    real_submissions: real.length,
    test_submissions: submissions.length - real.length,
    total_name_entries: realEntries.length,
    total_unique_exact_names: exactNames.size,
    total_unique_groups: nameGroups.size,
    total_advice_messages: adviceMessages.length,
    most_popular_exact: topExact,
    most_popular_group: topGroup,
    most_popular_weighted: topWeighted,
    date_range: { earliest, latest },
    submissions_per_day: perDay,
  };
}

// ─── Exact Name Counts ───────────────────────────────────────────────────────

export function getExactNameCounts(
  nameEntries: NameEntry[],
  includeTest = false,
  includeFlagged = false
): ExactNameCount[] {
  const filtered = nameEntries.filter(
    (e) => (includeTest || !e.is_test) && (includeFlagged || !e.is_flagged)
  );

  const map = new Map<string, ExactNameCount>();

  for (const e of filtered) {
    const existing = map.get(e.display_name);
    if (!existing) {
      map.set(e.display_name, {
        display_name: e.display_name,
        count: 1,
        rank1: e.rank === 1 ? 1 : 0,
        rank2: e.rank === 2 ? 1 : 0,
        rank3: e.rank === 3 ? 1 : 0,
        weighted_score: e.rank === 1 ? 3 : e.rank === 2 ? 2 : 1,
        submitters: [e.submitter_name],
        group_key: e.group_key,
        canonical_name: e.canonical_name,
      });
    } else {
      existing.count++;
      if (e.rank === 1) existing.rank1++;
      else if (e.rank === 2) existing.rank2++;
      else existing.rank3++;
      existing.weighted_score += e.rank === 1 ? 3 : e.rank === 2 ? 2 : 1;
      if (!existing.submitters.includes(e.submitter_name)) {
        existing.submitters.push(e.submitter_name);
      }
    }
  }

  return Array.from(map.values()).sort((a, b) => b.count - a.count);
}

// ─── Group Counts ─────────────────────────────────────────────────────────────

export function getGroupedNameCounts(
  nameGroups: Map<string, NameGroup>
): Array<NameGroup & { sorted_variants: string[] }> {
  return Array.from(nameGroups.values())
    .map((g) => ({
      ...g,
      sorted_variants: g.variants.slice().sort(),
    }))
    .sort((a, b) => b.total_count - a.total_count);
}

// ─── Top N ───────────────────────────────────────────────────────────────────

export function topExactNames(
  nameEntries: NameEntry[],
  limit = 20
): ExactNameCount[] {
  return getExactNameCounts(nameEntries).slice(0, limit);
}

export function topGroupedNames(
  nameGroups: Map<string, NameGroup>,
  limit = 20
): NameGroup[] {
  return getGroupedNameCounts(nameGroups).slice(0, limit);
}

export function topWeightedNames(
  nameEntries: NameEntry[],
  limit = 20
): ExactNameCount[] {
  return getExactNameCounts(nameEntries)
    .sort((a, b) => b.weighted_score - a.weighted_score)
    .slice(0, limit);
}

export function topFirstChoiceNames(
  nameEntries: NameEntry[],
  limit = 20
): ExactNameCount[] {
  return getExactNameCounts(nameEntries)
    .filter((n) => n.rank1 > 0)
    .sort((a, b) => b.rank1 - a.rank1)
    .slice(0, limit);
}

// ─── Interesting Findings ────────────────────────────────────────────────────

export interface Finding {
  type: string;
  label: string;
  detail: string;
  value?: string | number;
}

export function computeFindings(
  submissions: Submission[],
  nameEntries: NameEntry[],
  nameGroups: Map<string, NameGroup>
): Finding[] {
  const findings: Finding[] = [];
  const realEntries = nameEntries.filter((e) => !e.is_test && !e.is_flagged);
  const realSubmissions = submissions.filter((s) => !s.is_test);

  // Names that only appear once
  const singletons = getExactNameCounts(nameEntries).filter((n) => n.count === 1);
  if (singletons.length > 0) {
    findings.push({
      type: 'singletons',
      label: 'Unique one-off names',
      detail: `${singletons.length} names were suggested by exactly one person`,
      value: singletons.length,
    });
  }

  // Names appearing in multiple rank positions
  const multiRank = getExactNameCounts(nameEntries).filter(
    (n) => (n.rank1 > 0 ? 1 : 0) + (n.rank2 > 0 ? 1 : 0) + (n.rank3 > 0 ? 1 : 0) >= 2
  );
  if (multiRank.length > 0) {
    findings.push({
      type: 'multi_rank',
      label: 'Names crossing multiple rank positions',
      detail: `${multiRank.length} names appeared as both a #1 and #2 or #3 choice`,
      value: multiRank.length,
    });
  }

  // Multiple submissions from same person
  const submitterCounts = new Map<string, number>();
  for (const s of realSubmissions) {
    const key = s.submitter_name.toLowerCase().replace(/\s*\(again\)\s*/i, '').trim();
    submitterCounts.set(key, (submitterCounts.get(key) ?? 0) + 1);
  }
  const multiSubmitters = Array.from(submitterCounts.entries()).filter(([, c]) => c > 1);
  if (multiSubmitters.length > 0) {
    findings.push({
      type: 'multi_submit',
      label: 'Multiple submissions from same person',
      detail: multiSubmitters.map(([n, c]) => `${n} (${c}×)`).join(', '),
    });
  }

  // Most common first letter
  const letterCounts = new Map<string, number>();
  for (const e of realEntries) {
    const l = e.display_name[0]?.toUpperCase() ?? '?';
    letterCounts.set(l, (letterCounts.get(l) ?? 0) + 1);
  }
  const topLetter = [...letterCounts.entries()].sort((a, b) => b[1] - a[1])[0];
  if (topLetter) {
    findings.push({
      type: 'top_letter',
      label: 'Most common first letter',
      detail: `"${topLetter[0]}" — ${topLetter[1]} names start with this letter`,
      value: topLetter[0],
    });
  }

  // Someone suggested their own name
  const suggestedOwnName = realSubmissions.filter((s) =>
    s.all_names.some(
      (n) => n.display_name.toLowerCase() === s.submitter_name.toLowerCase().split(' ')[0].toLowerCase()
    )
  );
  if (suggestedOwnName.length > 0) {
    findings.push({
      type: 'own_name',
      label: 'Suggested their own name',
      detail: suggestedOwnName.map((s) => s.submitter_name).join(', '),
    });
  }

  return findings;
}

// ─── First-letter Distribution ───────────────────────────────────────────────

export function getLetterDistribution(nameEntries: NameEntry[]): Array<{ letter: string; count: number }> {
  const map = new Map<string, number>();
  for (const e of nameEntries.filter((e) => !e.is_test && !e.is_flagged)) {
    const l = e.display_name[0]?.toUpperCase() ?? '?';
    map.set(l, (map.get(l) ?? 0) + 1);
  }
  return Array.from(map.entries())
    .map(([letter, count]) => ({ letter, count }))
    .sort((a, b) => a.letter.localeCompare(b.letter));
}

// ─── Timeline ────────────────────────────────────────────────────────────────

export function getTimeline(submissions: Submission[]): Array<{ date: string; count: number; cumulative: number }> {
  const real = submissions.filter((s) => !s.is_test);
  const map = new Map<string, number>();
  for (const s of real) {
    const d = s.timestamp.slice(0, 10);
    map.set(d, (map.get(d) ?? 0) + 1);
  }
  const sorted = Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  let cum = 0;
  return sorted.map(([date, count]) => {
    cum += count;
    return { date, count, cumulative: cum };
  });
}
