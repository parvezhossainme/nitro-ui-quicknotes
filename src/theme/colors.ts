import { useColorScheme } from 'nitro-ui-renderer'

export interface ThemeColors {
  background: string
  surface: string
  surfaceVariant: string
  primary: string
  onPrimary: string
  textPrimary: string
  textSecondary: string
  textTertiary: string
  border: string
  danger: string
  onDanger: string
  pin: string
  shadow: string
}

export const lightColors: ThemeColors = {
  background: '#F5F6F8',
  surface: '#FFFFFF',
  surfaceVariant: '#ECEEF2',
  primary: '#2563EB',
  onPrimary: '#FFFFFF',
  textPrimary: '#111827',
  textSecondary: '#4B5563',
  textTertiary: '#9CA3AF',
  border: '#E4E7EC',
  danger: '#DC2626',
  onDanger: '#FFFFFF',
  pin: '#F59E0B',
  shadow: 'rgba(17, 24, 39, 0.14)',
}

export const darkColors: ThemeColors = {
  background: '#0B0F17',
  surface: '#161C28',
  surfaceVariant: '#1F2836',
  primary: '#60A5FA',
  onPrimary: '#0B0F17',
  textPrimary: '#F3F4F6',
  textSecondary: '#CBD5E1',
  textTertiary: '#6B7280',
  border: '#2A3442',
  danger: '#F87171',
  onDanger: '#0B0F17',
  pin: '#FBBF24',
  shadow: 'rgba(0, 0, 0, 0.5)',
}

export function useTheme(): ThemeColors {
  const colorScheme = useColorScheme()
  return colorScheme === 'dark' ? darkColors : lightColors
}
