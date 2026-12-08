import { MMKV } from 'nitro-mmkv'
import { CATEGORIES, type Category, type Note, type NoteLock } from '../types/note'

const STORE_ID = 'quick-notes'
const NOTES_KEY = 'notes'

const store = new MMKV({ id: STORE_ID })

function isCategory(value: unknown): value is Category {
  return typeof value === 'string' && (CATEGORIES as readonly string[]).includes(value)
}

function normalizeLock(value: unknown): NoteLock | undefined {
  if (typeof value !== 'object' || value === null) return undefined
  const candidate = value as Record<string, unknown>
  if (
    typeof candidate.salt !== 'string' ||
    typeof candidate.iv !== 'string' ||
    typeof candidate.ciphertext !== 'string' ||
    typeof candidate.verifier !== 'string'
  ) {
    return undefined
  }
  return {
    salt: candidate.salt,
    iv: candidate.iv,
    ciphertext: candidate.ciphertext,
    verifier: candidate.verifier,
  }
}

function normalizeNote(value: unknown): Note | null {
  if (typeof value !== 'object' || value === null) return null
  const candidate = value as Record<string, unknown>
  if (
    typeof candidate.id !== 'string' ||
    typeof candidate.title !== 'string' ||
    typeof candidate.content !== 'string' ||
    typeof candidate.createdAt !== 'number' ||
    typeof candidate.updatedAt !== 'number'
  ) {
    return null
  }

  const category = isCategory(candidate.category) ? candidate.category : 'Other'
  const isFavorite =
    typeof candidate.isFavorite === 'boolean'
      ? candidate.isFavorite
      : typeof candidate.isPinned === 'boolean'
        ? candidate.isPinned
        : false
  const isLocked = candidate.isLocked === true
  const lock = normalizeLock(candidate.lock)

  return {
    id: candidate.id,
    title: candidate.title,
    content: isLocked ? '' : candidate.content,
    category,
    isFavorite,
    createdAt: candidate.createdAt,
    updatedAt: candidate.updatedAt,
    isLocked,
    ...(lock !== undefined ? { lock } : {}),
  }
}

export function loadNotes(): Note[] {
  const raw = store.getString(NOTES_KEY)
  if (raw === undefined || raw === '') return []
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .map(normalizeNote)
      .filter((note): note is Note => note !== null)
  } catch {
    return []
  }
}

export function saveNotes(notes: readonly Note[]): void {
  store.set(NOTES_KEY, JSON.stringify(notes))
}
