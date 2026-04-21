import { type Submission } from './types';

// Escape a CSV cell value
function csvCell(value: string | number | undefined | null): string {
  const s = String(value ?? '');
  // Wrap in quotes if contains comma, newline, or quote
  if (s.includes(',') || s.includes('\n') || s.includes('"')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

// Export submissions to CSV string
export function submissionsToCSV(submissions: Submission[]): string {
  const headers = ['ID', 'Timestamp', 'Submitter', 'Name #1', 'Name #2', 'Name #3', 'Advice'];
  const rows = submissions.map((s) => [
    s.id,
    s.timestamp,
    s.submitter_name,
    s.name_1?.display_name ?? '',
    s.name_2?.display_name ?? '',
    s.name_3?.display_name ?? '',
    s.advice,
  ]);
  return [headers, ...rows].map((r) => r.map(csvCell).join(',')).join('\n');
}

// Trigger browser download of a CSV file
export function downloadCSV(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
