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
import { useWindowSize } from '../hooks/useWindowSize'
import { useTheme } from '../theme/colors'
import { spacing } from '../theme/spacing'
import { typography } from '../theme/typography'
import type { Note } from '../types/note'
import type { Routes } from '../types/navigation'

type SearchNavigation = StackNavigationProp<Routes, 'Search'>

export function SearchScreen() {
  const insets = useSafeAreaInsets()
  const colors = useTheme()
  const navigation = useNavigation<SearchNavigation>()
  const { notes, toggleFavorite } = useNotes()
  const { width } = useWindowSize()
  const [query, setQuery] = useState('')
  const twoColumns = width >= 380

  const backGesture = useMemo(() => {
    const recognizer = new TapGestureRecognizer()
    recognizer.onTap = () => navigation.goBack()
    return recognizer
  }, [navigation])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (q === '') return []
    return notes.filter(
      (note) =>
        note.title.toLowerCase().includes(q) || note.content.toLowerCase().includes(q),
    )
  }, [notes, query])

  const openNote = (note: Note) => navigation.push('Editor', { noteId: note.id })

  return (
    <View layout={{ flex: 1 }} style={{ background: colors.background }}>
      <View
        layout={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingTop: insets.top + spacing.md,
          paddingHorizontal: spacing.lg,
          paddingBottom: spacing.md,
        }}
      >
        <View layout={{ paddingRight: spacing.md }} gestureRecognizers={[backGesture]}>
          <Text fontSize={28} color={colors.textPrimary} numberOfLines={1}>
            {'\u2190'}
          </Text>
        </View>
        <View layout={{ flex: 1 }}>
          <SearchBar value={query} onChange={setQuery} placeholder="Search notes" />
        </View>
      </View>

      {query.trim() === '' ? (
        <View layout={{ flex: 1, justifyContent: 'center' }}>
          <EmptyState
            symbol={'\u2315'}
            title="Search your notes"
            message="Type to find notes by title or content."
          />
        </View>
      ) : filtered.length === 0 ? (
        <View layout={{ flex: 1, justifyContent: 'center' }}>
          <EmptyState symbol={'\u2315'} title="No results" message="Try a different search." />
        </View>
      ) : (
        <ScrollView layout={{ flex: 1 }} showsVerticalScrollIndicator={false}>
          <ScrollViewContent
            layout={{
              paddingHorizontal: spacing.lg,
              paddingTop: spacing.lg,
              paddingBottom: spacing.xxxl,
            }}
          >
            <Text
              fontSize={typography.fontSize.caption}
              fontWeight="semibold"
              color={colors.textTertiary}
              layout={{ marginBottom: spacing.md }}
            >
              {`${filtered.length} ${filtered.length === 1 ? 'result' : 'results'}`}
            </Text>
            <View layout={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
              {filtered.map((note) => (
                <NoteCard
                  key={note.id}
                  note={note}
                  width={twoColumns ? '48%' : '100%'}
                  onPress={() => openNote(note)}
                  onToggleFavorite={() => toggleFavorite(note.id)}
                />
              ))}
            </View>
          </ScrollViewContent>
        </ScrollView>
      )}
    </View>
  )
}
