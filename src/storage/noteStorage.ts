import { MMKV } from 'nitro-mmkv'
import type { Note } from '../types/note'

const STORE_ID = 'quick-notes'
const NOTES_KEY = 'notes'

const store = new MMKV({ id: STORE_ID })

function isNote(value: unknown): value is Note {
  if (typeof value !== 'object' || value === null) return false
  const candidate = value as Record<string, unknown>
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.title === 'string' &&
    typeof candidate.content === 'string' &&
    typeof candidate.createdAt === 'number' &&
    typeof candidate.updatedAt === 'number' &&
    typeof candidate.isPinned === 'boolean'
  )
}

export function loadNotes(): Note[] {
  const raw = store.getString(NOTES_KEY)
  if (raw === undefined || raw === '') return []
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(isNote)
  } catch {
    return []
  }
}

export function saveNotes(notes: readonly Note[]): void {
  store.set(NOTES_KEY, JSON.stringify(notes))
}
