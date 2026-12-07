import { useColorScheme } from 'nitro-ui-renderer'

export interface ThemeColors {
  background: string
  surface: string
  surfaceVariant: string
  inputSurface: string
  primary: string
  onPrimary: string
  textPrimary: string
  textSecondary: string
  textTertiary: string
  border: string
  danger: string
  onDanger: string
  favorite: string
  shadow: string
  lavender: string
  peach: string
  pink: string
  mint: string
  lightBlue: string
}

export const lightColors: ThemeColors = {
  background: '#F7F5FA',
  surface: '#FFFFFF',
  surfaceVariant: '#F1EEF6',
  inputSurface: '#FFFFFF',
  primary: '#DDA8E9',
  onPrimary: '#292633',
  textPrimary: '#292633',
  textSecondary: '#85818D',
  textTertiary: '#ABA6B4',
  border: '#E9E4F0',
  danger: '#E5484D',
  onDanger: '#FFFFFF',
  favorite: '#E8932B',
  shadow: 'rgba(41, 38, 51, 0.14)',
  lavender: '#D8C9F2',
  peach: '#FFD2C5',
  pink: '#F5C7D8',
  mint: '#D1EBDD',
  lightBlue: '#D3E6F7',
}

export const darkColors: ThemeColors = {
  background: '#17141C',
  surface: '#221E29',
  surfaceVariant: '#2B2533',
  inputSurface: '#F1EEF6',
  primary: '#DDA8E9',
  onPrimary: '#17141C',
  textPrimary: '#F1EEF6',
  textSecondary: '#B7B1C0',
  textTertiary: '#7A7486',
  border: '#332D3D',
  danger: '#FF8A8E',
  onDanger: '#17141C',
  favorite: '#F6C15B',
  shadow: 'rgba(0, 0, 0, 0.45)',
  lavender: '#D8C9F2',
  peach: '#FFD2C5',
  pink: '#F5C7D8',
  mint: '#D1EBDD',
  lightBlue: '#D3E6F7',
}

export function useTheme(): ThemeColors {
  const colorScheme = useColorScheme()
  return colorScheme === 'dark' ? darkColors : lightColors
}
