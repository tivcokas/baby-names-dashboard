'use client';
import { submissions, nameEntries, nameGroups, stats } from '@/lib/data';

const FLAGGED = nameEntries.filter((e) => e.is_flagged && !e.is_test);
const COMPLEX = submissions.filter((s) => s.parsing_notes && !s.is_test);

const VARIANT_GROUPS_DISPLAY = [
  { canonical: 'Aaliyah', members: ['Aaliyah', 'Aliyah', 'Aliya', 'Aaliya'] },
  { canonical: 'Layla', members: ['Layla', 'Laila', 'Leila', 'Leyla'] },
  { canonical: 'Leah', members: ['Leah', 'Lea', 'Leya', 'Leeya'] },
  { canonical: 'Inaya', members: ['Inaya', 'Inaiya', 'Inayah'] },
  { canonical: 'Noor', members: ['Noor', 'Nour', 'Nur'] },
  { canonical: 'Sofia', members: ['Sofia', 'Sophia'] },
  { canonical: 'Safiya', members: ['Safiya', 'Safia', 'Safiyah', 'Saffiyah'] },
  { canonical: 'Zahra', members: ['Zahra', 'Zarah'] },
  { canonical: 'Maryam', members: ['Maryam', 'Mariyam', 'Mariyah'] },
  { canonical: 'Liyana', members: ['Liyana', 'Liana'] },
  { canonical: 'Aisha', members: ['Aisha', 'Aysha'] },
  { canonical: 'Aya', members: ['Aya', 'Ayah'] },
  { canonical: 'Layaan', members: ['Layaan', 'Layan'] },
  { canonical: 'Maya', members: ['Maya', 'Maia'] },
  { canonical: 'Kamilla', members: ['Kamilla', 'Camilla'] },
  { canonical: 'Dua', members: ['Dua', 'Duwa', 'Duaa'] },
  { canonical: 'Mehak', members: ['Mehak', 'Mehek'] },
];

export default function DataNotesPage() {
  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Data Notes</h1>
        <p className="text-slate-400 mt-1 text-sm">
          How the data was parsed, normalised, and grouped
        </p>
      </div>

      {/* Data Source */}
      <section className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
        <h2 className="font-semibold text-slate-700 text-base">Data Source</h2>
        <p className="text-slate-500 text-sm leading-relaxed">
          Data was parsed from the PDF export of the Google Form responses spreadsheet:{' '}
          <em className="text-slate-600">"Baby name (Responses).xlsx – Form Responses 1.pdf"</em>.
          Columns: Timestamp, Your Name, Baby Name #1, Baby Name #2, Baby Name #3, Advice.
        </p>
        <div className="grid grid-cols-3 gap-3 text-center">
          {[
            ['Total rows', stats.total_submissions],
            ['Real submissions', stats.real_submissions],
            ['Test entries excluded', stats.test_submissions],
          ].map(([label, val]) => (
            <div key={label as string} className="bg-violet-50 rounded-xl p-3 border border-violet-100">
              <div className="text-xl font-bold text-violet-700">{val}</div>
              <div className="text-slate-500 text-xs mt-0.5">{label as string}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Normalization Rules */}
      <section className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
        <h2 className="font-semibold text-slate-700 text-base">Normalisation Rules</h2>
        <div className="space-y-3 text-sm text-slate-500 leading-relaxed">
          {[
            ['Trim & title-case', 'All names are trimmed of whitespace and converted to Title Case (e.g. "aaliyah" → "Aaliyah").'],
            ['Parenthetical notes stripped', 'Content in parentheses is removed for the display name (e.g. "Inaya (love this name)" → "Inaya"). Raw text always preserved.'],
            ['Meaning descriptions stripped', '"Aaliyah means high, exalted" → "Aaliyah". Also handles "Amisha – beautiful/truthful" where the part after "–" is prose.'],
            ['"X or Y" variants', '"Kamilla or Camilla" → primary "Kamilla", alt "Camilla". Both are recorded.'],
            ['Slash variants', '"Layaan/Layan" → primary "Layaan", alt "Layan". Only splits if both parts look like names (alphabetic, short). Avoids splitting "beautiful/truthful".'],
            ['Proposed surnames stripped', 'Shabana\'s entries included "Shan" as an apparent surname suffix (e.g. "Ziyana Shan"). The first name is extracted for grouping.'],
          ].map(([title, desc], i) => (
            <div key={i} className="flex gap-3">
              <span className="text-violet-400 font-bold mt-0.5 shrink-0">{i + 1}.</span>
              <div><strong className="text-slate-600">{title}:</strong> {desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Variant Grouping */}
      <section className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
        <h2 className="font-semibold text-slate-700 text-base">Variant Grouping</h2>
        <p className="text-sm text-slate-500 leading-relaxed">
          Grouping is <strong className="text-slate-600">conservative</strong> — only clear transliteration variants of the same name
          are merged. Similar but distinct names (e.g. <em>Safiya</em> ≠ <em>Sofia</em>, <em>Maya</em> ≠ <em>Maysa</em>) are kept separate.
        </p>
        <div className="flex flex-wrap gap-2">
          {VARIANT_GROUPS_DISPLAY.filter((g) => g.members.length > 1).map((g) => (
            <div key={g.canonical} className="flex items-center gap-1.5 bg-violet-50 rounded-lg px-3 py-2 text-sm border border-violet-100">
              <span className="font-semibold text-violet-700">{g.canonical}:</span>
              <span className="text-slate-500">{g.members.join(' · ')}</span>
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-400">
          <strong>Deliberately kept separate:</strong> Amelia/Emilia; Aleea/Aleena; Safiya/Sofia; Maya/Maysa; Nora/Noor; Aminah/Rania.
        </p>
      </section>

      {/* Flagged entries */}
      {FLAGGED.length > 0 && (
        <section className="bg-white rounded-2xl border border-amber-100 shadow-sm p-6 space-y-3">
          <h2 className="font-semibold text-amber-700 text-base">Flagged Entries</h2>
          <p className="text-sm text-slate-500">
            These name fields were flagged during parsing as non-genuine suggestions. Excluded from popularity counts and grouping.
          </p>
          <div className="space-y-2">
            {FLAGGED.map((e) => (
              <div key={e.id} className="flex gap-3 text-sm bg-amber-50 rounded-lg px-3 py-2.5 border border-amber-100">
                <span className="text-amber-600 font-medium shrink-0">{e.submitter_name} #{e.rank}:</span>
                <span className="text-slate-500 italic">"{e.raw_name}"</span>
                <span className="text-amber-400 text-xs ml-auto shrink-0">{e.flag_reason}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Complex rows */}
      {COMPLEX.length > 0 && (
        <section className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-3">
          <h2 className="font-semibold text-slate-700 text-base">Parsing Notes by Submission</h2>
          <p className="text-sm text-slate-500">
            The following submissions required manual interpretation or have notable characteristics:
          </p>
          <div className="space-y-2">
            {COMPLEX.map((s) => (
              <div key={s.id} className="text-sm bg-slate-50 rounded-lg px-4 py-3 border border-slate-100">
                <div className="font-medium text-slate-700 mb-0.5">{s.submitter_name}</div>
                <div className="text-slate-400 text-xs">{s.parsing_notes}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Bonus names */}
      <section className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-3">
        <h2 className="font-semibold text-slate-700 text-base">Bonus Names (not counted)</h2>
        <p className="text-sm text-slate-500 leading-relaxed">
          <strong className="text-slate-600">Miriam</strong> mentioned "Dina (love/faith)" and "Aria (melody)" in the advice field as bonus names. Not entered in name columns — not counted.
        </p>
        <p className="text-sm text-slate-500 leading-relaxed">
          <strong className="text-slate-600">Natasha</strong> mentioned "Lana" and "Zarah" informally in name #3 as OG favourites. Only "Saffiyah" was extracted as the formal #3 suggestion.
        </p>
      </section>

      {/* Test entries */}
      <section className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-3">
        <h2 className="font-semibold text-slate-700 text-base">Test Entries</h2>
        <p className="text-sm text-slate-500">
          Two rows appear to be test submissions ("Test" and "Don Tester"). Marked{' '}
          <code className="bg-slate-100 px-1.5 py-0.5 rounded text-xs font-mono">is_test: true</code> and excluded from all analysis by default.
          Toggle on in the Submissions page.
        </p>
      </section>
    </div>
  );
}
