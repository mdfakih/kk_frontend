export type Rgb = [number, number, number]
export type ClothColours = { warp: Rgb; weft: Rgb; figure: Rgb; gap: Rgb; calm: Rgb; dark: Rgb; accent: Rgb }

const hex = (value: string): Rgb => {
  const n = parseInt(value.slice(1), 16)
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

/** `dark` and `accent` are the two thread colours of the logo; both come from the logo's own versions. */
export const clothColours: Record<'light' | 'dark', ClothColours> = {
  light: {
    warp: hex('#f6ac3f'), weft: hex('#ee9d28'), figure: hex('#fff8ec'), gap: hex('#b8700f'), calm: hex('#f2a636'),
    dark: hex('#33302e'), accent: hex('#f2a030'),
  },
  dark: {
    warp: hex('#35322f'), weft: hex('#2b2826'), figure: hex('#f5a93a'), gap: hex('#100f0e'), calm: hex('#1b1a19'),
    dark: hex('#2b2826'), accent: hex('#fffaf0'),
  },
}
