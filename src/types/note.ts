export const CATEGORIES = ['Personal', 'Work', 'Ideas', 'Study', 'Other'] as const

export type Category = (typeof CATEGORIES)[number]

export interface NoteLock {
  salt: string
  iv: string
  ciphertext: string
  verifier: string
}

export interface Note {
  id: string
  title: string
  content: string
  category: Category
  isFavorite: boolean
  createdAt: number
  updatedAt: number
  isLocked: boolean
  lock?: NoteLock
}
