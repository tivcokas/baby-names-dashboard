# 👶🌸 Baby Names Dashboard

An interactive local web app to explore baby name suggestions submitted by friends and family.

## Setup & Run

```bash
# Install dependencies
npm install

# Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Pages

| Page | URL | Description |
|------|-----|-------------|
| Overview | `/` | Stats cards, top-10 charts, timeline, findings |
| Submissions | `/submissions` | Full searchable/sortable table with CSV export |
| Name Explorer | `/names` | Browse all names, click for detail panel |
| Popularity | `/popularity` | Raw count / grouped / weighted / first-choice rankings |
| Advice | `/advice` | Searchable advice with auto-detected themes |
| Data Notes | `/data-notes` | Normalisation rules, parsing notes, flagged entries |

## Stack

- **Next.js 14** (App Router, all client components)
- **Tailwind CSS** for styling
- **Recharts** for charts
- **TypeScript** throughout

## Data Model

All data is embedded in `src/data/rawData.ts` (51 raw responses). Processing happens in:

- `src/lib/normalize.ts` — extraction, title-casing, variant detection
- `src/lib/analyze.ts` — counts, rankings, weighted scores, findings
- `src/lib/data.ts` — single export of all processed data

## Name Grouping

Grouping is **conservative**: only clear transliteration variants of the same name are merged (e.g. Layla / Laila / Leila / Leyla). Superficially similar but distinct names (Safiya ≠ Sofia, Maya ≠ Maysa) are kept separate. See `/data-notes` for the full list.

## Weighted Score

- 🥇 Name #1 = **3 points**
- 🥈 Name #2 = **2 points**
- 🥉 Name #3 = **1 point**
