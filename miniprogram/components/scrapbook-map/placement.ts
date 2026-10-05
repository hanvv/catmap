import type { Cat } from '../../types/cat';

export interface ScrapbookPosition { left: string; top: string; rotation: string; }
export interface ScrapbookMarker { id: string; cat: Cat; position: ScrapbookPosition; }

export const SCRAPBOOK_PLACEMENTS: ReadonlyMap<string, ScrapbookPosition> = new Map([
  ['1', { left: '24%', top: '38%', rotation: '-7deg' }],
  ['2', { left: '57%', top: '58%', rotation: '5deg' }],
  ['3', { left: '76%', top: '28%', rotation: '8deg' }]
]);

export function getScrapbookMarkers(cats: Cat[]): { markers: ScrapbookMarker[]; missingIds: string[] } {
  const markers: ScrapbookMarker[] = [];
  const missingIds: string[] = [];
  for (const cat of cats) {
    const position = SCRAPBOOK_PLACEMENTS.get(cat.id);
    if (!position) {
      missingIds.push(cat.id);
      continue;
    }
    markers.push({ id: cat.id, cat, position });
  }
  return { markers, missingIds };
}
