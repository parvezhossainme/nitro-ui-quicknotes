export const CATEGORIES = ['Personal', 'Work', 'Ideas', 'Study', 'Other'] as const

export type Category = (typeof CATEGORIES)[number]

export interface Note {
  id: string
  title: string
  content: string
  category: Category
  isFavorite: boolean
  createdAt: number
  updatedAt: number
}
