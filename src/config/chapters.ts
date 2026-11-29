export interface Chapter {
  id: string;
  label: string;
  threshold: number;
}

export const CHAPTERS: readonly Chapter[] = [
  { id: 'chapter-hero', label: '01. STAGE', threshold: 0.25 },
  { id: 'chapter-manuscript', label: '02. MANUSCRIPT', threshold: 0.55 },
  { id: 'chapter-archive', label: '03. ARCHIVE', threshold: 0.82 },
  { id: 'chapter-pact', label: '04. PACT', threshold: 1 },
] as const;
