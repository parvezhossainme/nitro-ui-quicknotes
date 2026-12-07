import { useMemo, useState } from 'react'
import {
  ScrollView,
  ScrollViewContent,
  TapGestureRecognizer,
  Text,
  View,
  useSafeAreaInsets,
} from 'nitro-ui-renderer'
import { useNavigation, type StackNavigationProp } from 'nitro-ui-navigation'
import { EmptyState } from '../components/EmptyState'
import { NoteCard } from '../components/NoteCard'
import { SearchBar } from '../components/SearchBar'
import { useNotes } from '../hooks/useNotes'
import { useTheme } from '../theme/colors'
import { spacing } from '../theme/spacing'
import { typography } from '../theme/typography'
import type { Routes } from '../types/navigation'
import type { Note } from '../types/note'

type HomeNavigation = StackNavigationProp<Routes, 'Home'>

function SectionHeader({ text }: { text: string }) {
  const colors = useTheme()
  return (
    <Text
      fontSize={typography.fontSize.caption}
      fontWeight="semibold"
      color={colors.textTertiary}
      layout={{ marginTop: spacing.md, marginBottom: spacing.sm }}
    >
      {text}
    </Text>
  )
}

export function HomeScreen() {
  const insets = useSafeAreaInsets()
  const colors = useTheme()
  const navigation = useNavigation<HomeNavigation>()
  const { notes, togglePin } = useNotes()
  const [search, setSearch] = useState('')

  const addGesture = useMemo(() => {
    const gesture = new TapGestureRecognizer()
    gesture.onTap = () => navigation.push('Editor', {})
    return gesture
  }, [navigation])

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (query === '') return notes
    return notes.filter(
      (note) =>
        note.title.toLowerCase().includes(query) || note.content.toLowerCase().includes(query),
    )
  }, [notes, search])

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1
      return b.updatedAt - a.updatedAt
    })
  }, [filtered])

  const pinned = sorted.filter((note) => note.isPinned)
  const others = sorted.filter((note) => !note.isPinned)

  const openNote = (note: Note) => navigation.push('Editor', { noteId: note.id })

  return (
    <View layout={{ flex: 1 }} style={{ background: colors.background }}>
      <View
        layout={{
          paddingTop: insets.top + spacing.lg,
          paddingHorizontal: spacing.lg,
          paddingBottom: spacing.md,
        }}
      >
        <Text fontSize={typography.fontSize.hero} fontWeight="bold" color={colors.textPrimary}>
          Quick Notes
        </Text>
        <View layout={{ marginTop: spacing.lg }}>
          <SearchBar value={search} onChange={setSearch} />
        </View>
      </View>

      {notes.length === 0 ? (
        <EmptyState
          symbol="✎"
          title="No notes yet"
          message="Tap the + button to create your first note."
        />
      ) : filtered.length === 0 ? (
        <EmptyState symbol="∅" title="No results" message="Try a different search." />
      ) : (
        <ScrollView layout={{ flex: 1 }} showsVerticalScrollIndicator={false}>
          <ScrollViewContent
            layout={{
              paddingHorizontal: spacing.lg,
              paddingTop: spacing.xs,
              paddingBottom: insets.bottom + 96,
            }}
          >
            {pinned.length > 0 ? (
              <>
                <SectionHeader text="Pinned" />
                {pinned.map((note) => (
                  <NoteCard
                    key={note.id}
                    note={note}
                    onPress={() => openNote(note)}
                    onTogglePin={() => togglePin(note.id)}
                  />
                ))}
              </>
            ) : null}
            {others.length > 0 ? (
              <>
                <SectionHeader text="Notes" />
                {others.map((note) => (
                  <NoteCard
                    key={note.id}
                    note={note}
                    onPress={() => openNote(note)}
                    onTogglePin={() => togglePin(note.id)}
                  />
                ))}
              </>
            ) : null}
          </ScrollViewContent>
        </ScrollView>
      )}

      <View
        layout={{
          position: 'absolute',
          right: spacing.xl,
          bottom: insets.bottom + spacing.xl,
          width: 56,
          height: 56,
          justifyContent: 'center',
          alignItems: 'center',
        }}
        style={{
          background: colors.primary,
          cornerRadius: 28,
          boxShadow: [{ offsetX: 0, offsetY: 4, blurRadius: 12, color: colors.shadow }],
        }}
        gestureRecognizers={[addGesture]}
      >
        <Text color={colors.onPrimary} fontSize={30} fontWeight="medium">
          +
        </Text>
      </View>
    </View>
  )
}
