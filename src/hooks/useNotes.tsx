import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { loadNotes, saveNotes } from '../storage/noteStorage'
import { createId } from '../utils/id'
import type { Category, Note, NoteLock } from '../types/note'

export interface NoteInput {
  title: string
  content: string
  category: Category
  isFavorite: boolean
  isLocked: boolean
  lock?: NoteLock
}

interface NotesContextValue {
  notes: Note[]
  createNote: (input: NoteInput) => Note
  updateNote: (id: string, input: NoteInput) => void
  deleteNote: (id: string) => void
  toggleFavorite: (id: string) => void
  clearAllNotes: () => void
  getNote: (id: string) => Note | undefined
}

const NotesContext = createContext<NotesContextValue | null>(null)

export function NotesProvider({ children }: { children: ReactNode }) {
  const [notes, setNotes] = useState<Note[]>(() => loadNotes())

  useEffect(() => {
    try {
      saveNotes(notes)
    } catch (error) {
      console.error('[QuickNotes] Failed to persist notes', error)
    }
  }, [notes])

  const createNote = useCallback((input: NoteInput): Note => {
    const now = Date.now()
    const note: Note = {
      id: createId(),
      title: input.title,
      content: input.content,
      category: input.category,
      isFavorite: input.isFavorite,
      isLocked: input.isLocked,
      ...(input.lock !== undefined ? { lock: input.lock } : {}),
      createdAt: now,
      updatedAt: now,
    }
    setNotes((previous) => [note, ...previous])
    return note
  }, [])

  const updateNote = useCallback((id: string, input: NoteInput) => {
    setNotes((previous) =>
      previous.map((note) => {
        if (note.id !== id) return note
        const updated: Note = {
          ...note,
          title: input.title,
          content: input.content,
          category: input.category,
          isFavorite: input.isFavorite,
          isLocked: input.isLocked,
          updatedAt: Date.now(),
        }
        if (input.lock !== undefined) {
          updated.lock = input.lock
        } else {
          delete updated.lock
        }
        return updated
      }),
    )
  }, [])

  const deleteNote = useCallback((id: string) => {
    setNotes((previous) => previous.filter((note) => note.id !== id))
  }, [])

  const toggleFavorite = useCallback((id: string) => {
    setNotes((previous) =>
      previous.map((note) =>
        note.id === id ? { ...note, isFavorite: !note.isFavorite } : note,
      ),
    )
  }, [])

  const clearAllNotes = useCallback(() => {
    setNotes([])
  }, [])

  const getNote = useCallback((id: string) => notes.find((note) => note.id === id), [notes])

  const value = useMemo<NotesContextValue>(
    () => ({
      notes,
      createNote,
      updateNote,
      deleteNote,
      toggleFavorite,
      clearAllNotes,
      getNote,
    }),
    [notes, createNote, updateNote, deleteNote, toggleFavorite, clearAllNotes, getNote],
  )

  return <NotesContext.Provider value={value}>{children}</NotesContext.Provider>
}

export function useNotes(): NotesContextValue {
  const context = useContext(NotesContext)
  if (context === null) {
    throw new Error('useNotes must be used within a NotesProvider.')
  }
  return context
}
