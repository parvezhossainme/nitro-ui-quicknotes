import type { Category } from './note'

export type MainTab = 'Home' | 'Categories' | 'Favorites' | 'Settings'

export type Routes = {
  Main: undefined
  Editor: { noteId?: string; category?: Category }
  Search: undefined
}
