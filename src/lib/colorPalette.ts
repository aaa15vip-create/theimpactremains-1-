import type { BookThemePalette } from '../types';

export const COLOR_PALETTES: Record<string, BookThemePalette> = {};
export const CURATED_BOOK_COLORS = [
  { hex: '#a77839', nameAr: 'نحاسي تراثي', themeKeyHint: 'heritage' },
  { hex: '#255296', nameAr: 'لازوردي ملكي', themeKeyHint: 'lapis' },
  { hex: '#2b6348', nameAr: 'أخضر زمردي', themeKeyHint: 'emerald' },
  { hex: '#803232', nameAr: 'أحمر قرمزي', themeKeyHint: 'crimson' },
  { hex: '#593280', nameAr: 'بنفسجي ملكي', themeKeyHint: 'royal' },
];

export function isValidHexColor(c: string | undefined): boolean {
  if (!c) return false;
  return /^#([0-9a-fA-F]{3}){1,2}$/.test(c.trim());
}

export function normalizeHexColor(c: string, fallback = '#a77839'): string {
  if (isValidHexColor(c)) return c.trim().toLowerCase();
  return fallback;
}

export function buildPaletteFromHex(hex: string, nameAr = 'لون مخصص'): BookThemePalette {
  const base = normalizeHexColor(hex);
  return {
    nameAr,
    swatchHex: base,
    light: {
      canvas: '#f5f5f3',
      canvasMid: '#ecebe8',
      canvasDeep: '#e2e0dc',
      surface: 'rgba(255, 255, 255, 0.86)',
      surfaceSolid: '#ffffff',
      surfaceElevated: '#fafaf8',
      borderHairline: 'rgba(20, 20, 18, 0.085)',
      borderStrong: 'rgba(20, 20, 18, 0.18)',
      ink: '#171614',
      inkMuted: '#5c5953',
      accent: base,
      accentBright: base,
      accentHover: base,
      accentSoft: 'rgba(138, 95, 38, 0.09)',
      brassTop: base,
      brassMid: base,
      brassBottom: base,
      paperEdge: '#f8f7f4',
      paperEdgeLine: '#d9d6cf',
    },
    dark: {
      canvas: '#111316',
      canvasMid: '#0c0e11',
      canvasDeep: '#07080a',
      surface: 'rgba(19, 22, 26, 0.84)',
      surfaceSolid: '#15181c',
      surfaceElevated: '#1c2026',
      borderHairline: 'rgba(255, 255, 255, 0.085)',
      borderStrong: 'rgba(255, 255, 255, 0.18)',
      ink: '#f3f2ef',
      inkMuted: '#9da2aa',
      accent: base,
      accentBright: base,
      accentHover: base,
      accentSoft: 'rgba(221, 180, 116, 0.13)',
      brassTop: base,
      brassMid: base,
      brassBottom: base,
      paperEdge: '#e2e0da',
      paperEdgeLine: '#a7a49c',
    },
  };
}

export function buildCoverVisualFromHex(hex: string, motif: "brass-lines" | "cedar-grid" | "lapis-arch" = 'brass-lines') {
  const base = normalizeHexColor(hex);
  return {
    bgLight: base,
    bgDark: '#15181c',
    foilTop: '#ecd09e',
    foilBottom: base,
    motif,
  };
}
