export const MAX_SHELVES_PER_PAGE = 10;

export function arrangeFeaturedCenterFirst<T>(arr: T[]): { ordered: T[]; centerIndex: number } {
  const ordered = Array.isArray(arr) ? arr : [];
  const centerIndex = Math.floor(ordered.length / 2);
  return { ordered, centerIndex };
}

export function chunkIntoShelves<T>(arr: T[], n: number = 4): T[][] {
  const list = Array.isArray(arr) ? arr : [];
  const size = Math.max(1, n);
  const res: T[][] = [];
  for (let i = 0; i < list.length; i += size) {
    res.push(list.slice(i, i + size));
  }
  return res.length > 0 ? res : [[]];
}

export function computeBooksPerShelf(_width?: number): number {
  return 4;
}

export function paginateShelves<T>(arr: T[][], _max: number = MAX_SHELVES_PER_PAGE): T[][][] {
  const list = Array.isArray(arr) ? arr : [];
  const res: T[][][] = [];
  for (let i = 0; i < list.length; i += MAX_SHELVES_PER_PAGE) {
    res.push(list.slice(i, i + MAX_SHELVES_PER_PAGE));
  }
  return res.length > 0 ? res : [[[ ]]];
}
