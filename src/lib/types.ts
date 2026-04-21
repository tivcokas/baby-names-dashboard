// Core TypeScript types for the Baby Names Dashboard

export interface NameEntry {
  id: string; // "{submission_id}-{rank}"
  submission_id: number;
  submitter_name: string;
  rank: 1 | 2 | 3;
  raw_name: string;
  display_name: string; // cleaned, title-cased
  normalized_name: string; // lowercase, whitespace-trimmed
  group_key: string; // key for variant grouping
  canonical_name: string; // canonical display form within group
  timestamp: string;
  alts: string[]; // alternative spellings from slash/or notation
  is_flagged: boolean;
  flag_reason?: string;
  is_test: boolean;
}

export interface NameGroup {
  group_key: string;
  canonical_name: string;
  variants: string[]; // all unique display_names seen in this group
  entries: NameEntry[];
  total_count: number;
  exact_counts: Record<string, number>; // display_name → count
  rank_breakdown: { rank1: number; rank2: number; rank3: number };
  weighted_score: number; // rank1=3pts, rank2=2pts, rank3=1pt
  submitters: string[];
  first_seen: string;
  last_seen: string;
}

export interface Submission {
  id: number;
  timestamp: string;
  submitter_name: string;
  name_1: NameEntry | null;
  name_2: NameEntry | null;
  name_3: NameEntry | null;
  all_names: NameEntry[];
  advice: string;
  has_advice: boolean;
  advice_themes: string[];
  parsing_notes?: string;
  is_test: boolean;
}

export interface AnalysisStats {
  total_submissions: number;
  real_submissions: number;
  test_submissions: number;
  total_name_entries: number;
  total_unique_exact_names: number;
  total_unique_groups: number;
  total_advice_messages: number;
  most_popular_exact: { name: string; count: number };
  most_popular_group: { name: string; count: number };
  most_popular_weighted: { name: string; score: number };
  date_range: { earliest: string; latest: string };
  submissions_per_day: Record<string, number>;
}

export interface ExactNameCount {
  display_name: string;
  count: number;
  rank1: number;
  rank2: number;
  rank3: number;
  weighted_score: number;
  submitters: string[];
  group_key: string;
  canonical_name: string;
}

export type SortOrder = 'asc' | 'desc';
export type PopularityMode = 'exact' | 'grouped' | 'weighted' | 'first_choice';

export interface AdviceTheme {
  id: string;
  label: string;
  keywords: string[];
  color: string;
}

export const ADVICE_THEMES: AdviceTheme[] = [
  {
    id: 'cherish',
    label: 'Cherish every moment',
    keywords: ['every moment', 'cherish', 'soak', 'enjoy', 'precious', 'blink of an eye', 'grow so fast', 'grow so quickly', 'before you know it'],
    color: 'bg-rose-100 text-rose-700',
  },
  {
    id: 'rest',
    label: 'Rest & sleep',
    keywords: ['sleep when', 'rest', 'tired', 'exhausted', 'sleep', 'nap'],
    color: 'bg-blue-100 text-blue-700',
  },
  {
    id: 'help',
    label: 'Accept help',
    keywords: ['ask for help', 'accept help', 'ask help', "don't be afraid to ask", "lean on", 'support you'],
    color: 'bg-amber-100 text-amber-700',
  },
  {
    id: 'relationship',
    label: 'Nurture your relationship',
    keywords: ['date night', 'date nights', 'relationship', 'each other', 'together', 'partner'],
    color: 'bg-purple-100 text-purple-700',
  },
  {
    id: 'faith',
    label: 'Faith & spirituality',
    keywords: ['allah', 'god', 'pray', 'islam', 'blessing', 'blessed', 'inshallah', 'subhanallah', 'paradise', 'prophet'],
    color: 'bg-green-100 text-green-700',
  },
  {
    id: 'trust',
    label: 'Trust yourselves',
    keywords: ["you're her parents", "trust yourselves", "do what you feel", "instinct", "you know best", "you got this"],
    color: 'bg-teal-100 text-teal-700',
  },
  {
    id: 'fun',
    label: 'Have fun',
    keywords: ['have fun', 'enjoy', 'laugh', 'happiness', 'happy', 'smile', 'joy'],
    color: 'bg-orange-100 text-orange-700',
  },
  {
    id: 'milestones',
    label: 'Capture milestones',
    keywords: ['photo', 'photos', 'milestone', 'monthly', 'picture', 'memories'],
    color: 'bg-pink-100 text-pink-700',
  },
  {
    id: 'me_time',
    label: 'Self-care & me time',
    keywords: ["me time", "time for yourselves", "time out", "yourselves", "yourself", "self care"],
    color: 'bg-indigo-100 text-indigo-700',
  },
  {
    id: 'chores',
    label: 'Raise them well',
    keywords: ['chores', 'jobs', 'discipline', 'achiever', 'walk early', 'talk early', 'education'],
    color: 'bg-lime-100 text-lime-700',
  },
];
