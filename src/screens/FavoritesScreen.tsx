import { useMemo } from 'react'
import {
  ScrollView,
  ScrollViewContent,
  Text,
  View,
  useSafeAreaInsets,
} from 'nitro-ui-renderer'
import { useNavigation, type StackNavigationProp } from 'nitro-ui-navigation'
import { EmptyState } from '../components/EmptyState'
import { NoteCard } from '../components/NoteCard'
import { useNotes } from '../hooks/useNotes'
import { useWindowSize } from '../hooks/useWindowSize'
import { useTheme } from '../theme/colors'
import { spacing } from '../theme/spacing'
import { typography } from '../theme/typography'
import type { Note } from '../types/note'
import type { Routes } from '../types/navigation'

type FavoritesNavigation = StackNavigationProp<Routes, 'Main'>

export function FavoritesScreen() {
  const insets = useSafeAreaInsets()
  const colors = useTheme()
  const navigation = useNavigation<FavoritesNavigation>()
  const { notes, toggleFavorite } = useNotes()
  const { width } = useWindowSize()
  const twoColumns = width >= 380

  const favorites = useMemo(
    () => notes.filter((note) => note.isFavorite).sort((a, b) => b.updatedAt - a.updatedAt),
    [notes],
  )

  const openNote = (note: Note) => navigation.push('Editor', { noteId: note.id })

  return (
    <View layout={{ flex: 1 }} style={{ background: colors.background }}>
      <View layout={{ paddingTop: insets.top + spacing.lg, paddingHorizontal: spacing.lg }}>
        <Text fontSize={typography.fontSize.hero} fontWeight="bold" color={colors.textPrimary}>
          Favorites
        </Text>
        <Text fontSize={typography.fontSize.body} color={colors.textSecondary} layout={{ marginTop: spacing.xs }}>
          Notes you marked with a star.
        </Text>
      </View>

      {favorites.length === 0 ? (
        <View layout={{ flex: 1, justifyContent: 'center' }}>
          <EmptyState
            symbol={'\u2606'}
            title="No favorites yet"
            message="Tap the star on any note to keep it here."
          />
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
            <View layout={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
              {favorites.map((note) => (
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
