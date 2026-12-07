import type { LinearGradientBackground } from 'nitro-ui-renderer'
import type { Category } from '../types/note'

export interface CategoryInfo {
  label: Category
  colors: [string, string]
  accent: string
}

export const CATEGORY_INFOS: CategoryInfo[] = [
  { label: 'Personal', colors: ['#FFD2C5', '#F5C7D8'], accent: '#292633' },
  { label: 'Work', colors: ['#D3E6F7', '#D8C9F2'], accent: '#292633' },
  { label: 'Ideas', colors: ['#D1EBDD', '#D3E6F7'], accent: '#292633' },
  { label: 'Study', colors: ['#D8C9F2', '#DDA8E9'], accent: '#292633' },
  { label: 'Other', colors: ['#F5C7D8', '#FFD2C5'], accent: '#292633' },
]

const FALLBACK_INFO: CategoryInfo = { label: 'Other', colors: ['#F5C7D8', '#FFD2C5'], accent: '#292633' }

export function getCategoryInfo(category: Category): CategoryInfo {
  return CATEGORY_INFOS.find((info) => info.label === category) ?? FALLBACK_INFO
}

export function categoryGradient(category: Category): LinearGradientBackground {
  const info = getCategoryInfo(category)
  return {
    type: 'linear-gradient',
    colors: info.colors,
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
  }
}
