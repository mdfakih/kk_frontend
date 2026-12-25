export type SizeId = 'A4' | 'A3' | 'A5' | 'cards'
export type PaperSize = { id: SizeId; label: string; paper: 'A3' | 'A4' | 'A5'; width: number; height: number }

/** Paper in millimetres. The height is a hair short, or browsers add an empty second page. */
export const paperSizes: readonly PaperSize[] = [
  { id: 'A4', label: 'Wall poster, A4', paper: 'A4', width: 210, height: 296.5 },
  { id: 'A3', label: 'Large poster, A3', paper: 'A3', width: 297, height: 419.5 },
  { id: 'A5', label: 'Counter sign, A5', paper: 'A5', width: 148, height: 209.5 },
  { id: 'cards', label: '8 cards on an A4 sheet', paper: 'A4', width: 210, height: 296.5 },
]
export const CARDS_PER_SHEET = 8
