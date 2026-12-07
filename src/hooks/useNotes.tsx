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
import type { Note } from '../types/note'

export interface NoteInput {
  title: string
  content: string
}

interface NotesContextValue {
  notes: Note[]
  createNote: (input: NoteInput) => Note
  updateNote: (id: string, input: NoteInput) => void
  deleteNote: (id: string) => void
  togglePin: (id: string) => void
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
      createdAt: now,
      updatedAt: now,
      isPinned: false,
    }
    setNotes((previous) => [note, ...previous])
    return note
  }, [])

  const updateNote = useCallback((id: string, input: NoteInput) => {
    setNotes((previous) =>
      previous.map((note) =>
        note.id === id
          ? { ...note, title: input.title, content: input.content, updatedAt: Date.now() }
          : note,
      ),
    )
  }, [])

  const deleteNote = useCallback((id: string) => {
    setNotes((previous) => previous.filter((note) => note.id !== id))
  }, [])

  const togglePin = useCallback((id: string) => {
    setNotes((previous) =>
      previous.map((note) =>
        note.id === id ? { ...note, isPinned: !note.isPinned } : note,
      ),
    )
  }, [])

  const getNote = useCallback((id: string) => notes.find((note) => note.id === id), [notes])

  const value = useMemo<NotesContextValue>(
    () => ({ notes, createNote, updateNote, deleteNote, togglePin, getNote }),
    [notes, createNote, updateNote, deleteNote, togglePin, getNote],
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
