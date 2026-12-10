export interface Chapter {
  id: string;
  index: string;
  label: string;
  shortLabel: string;
  threshold: number;
}

export const CHAPTERS: readonly Chapter[] = [
  { id: 'chapter-hero', index: '01', label: '01. Stage', shortLabel: 'Stage', threshold: 0.25 },
  { id: 'chapter-manuscript', index: '02', label: '02. Manuscript', shortLabel: 'Lore', threshold: 0.56 },
  { id: 'chapter-archive', index: '03', label: '03. Archive', shortLabel: 'Archive', threshold: 0.84 },
  { id: 'chapter-pact', index: '04', label: '04. Pact', shortLabel: 'Pact', threshold: 1 },
] as const;

export function getChapterIndexForProgress(scrollProgress: number): number {
  const clamped = Math.min(1, Math.max(0, scrollProgress));
  for (let i = 0; i < CHAPTERS.length; i++) {
    if (clamped <= CHAPTERS[i].threshold) {
      return i;
    }
  }
  return CHAPTERS.length - 1;
}
