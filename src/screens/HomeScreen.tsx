import { useMemo } from 'react'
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
import { PillChip } from '../components/PillChip'
import { useNotes } from '../hooks/useNotes'
import { useWindowSize } from '../hooks/useWindowSize'
import { useTheme } from '../theme/colors'
import { linearGradient } from '../theme/gradients'
import { spacing } from '../theme/spacing'
import { typography } from '../theme/typography'
import { CATEGORIES, type Category, type Note } from '../types/note'
import type { Routes } from '../types/navigation'

type HomeNavigation = StackNavigationProp<Routes, 'Main'>

function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning!'
  if (hour < 17) return 'Good afternoon!'
  return 'Good evening!'
}

interface HomeScreenProps {
  selectedCategory: Category | null
  onSelectCategory: (category: Category | null) => void
}

export function HomeScreen({ selectedCategory, onSelectCategory }: HomeScreenProps) {
  const insets = useSafeAreaInsets()
  const colors = useTheme()
  const navigation = useNavigation<HomeNavigation>()
  const { notes, toggleFavorite } = useNotes()
  const { width } = useWindowSize()
  const twoColumns = width >= 380

  const addGesture = useMemo(() => {
    const recognizer = new TapGestureRecognizer()
    recognizer.onTap = () => navigation.push('Editor', {})
    return recognizer
  }, [navigation])

  const searchGesture = useMemo(() => {
    const recognizer = new TapGestureRecognizer()
    recognizer.onTap = () => navigation.push('Search')
    return recognizer
  }, [navigation])

  const heroGesture = useMemo(() => {
    const recognizer = new TapGestureRecognizer()
    recognizer.onTap = () => navigation.push('Editor', {})
    return recognizer
  }, [navigation])

  const filtered = useMemo(() => {
    if (selectedCategory === null) return notes
    return notes.filter((note) => note.category === selectedCategory)
  }, [notes, selectedCategory])

  const sorted = useMemo(() => [...filtered].sort((a, b) => b.updatedAt - a.updatedAt), [filtered])

  const openNote = (note: Note) => navigation.push('Editor', { noteId: note.id })

  const cardWidth = twoColumns ? '48%' : '100%'

  return (
    <View layout={{ flex: 1 }} style={{ background: colors.background }}>
      <ScrollView layout={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        <ScrollViewContent
          layout={{
            paddingTop: insets.top + spacing.lg,
            paddingHorizontal: spacing.lg,
            paddingBottom: spacing.xxxl,
          }}
        >
          <View layout={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View layout={{ flexDirection: 'row', alignItems: 'center' }}>
              <View
                layout={{ width: 42, height: 42, justifyContent: 'center', alignItems: 'center' }}
                style={{
                  background: linearGradient([colors.primary, colors.lavender], { x: 0, y: 0 }, { x: 1, y: 1 }),
                  cornerRadius: 15,
                }}
              >
                <Text color={colors.onPrimary} fontSize={20} fontWeight="bold" numberOfLines={1}>
                  Q
                </Text>
              </View>
              <Text
                fontSize={typography.fontSize.title}
                fontWeight="bold"
                color={colors.textPrimary}
                layout={{ marginLeft: spacing.sm }}
              >
                QuickNotes
              </Text>
            </View>
          </View>

          <Text fontSize={typography.fontSize.hero} fontWeight="bold" color={colors.textPrimary} layout={{ marginTop: spacing.xl }}>
            {getGreeting()}
          </Text>
          <Text fontSize={typography.fontSize.body} color={colors.textSecondary} layout={{ marginTop: spacing.xs }}>
            What's on your mind today?
          </Text>

          <View
            layout={{
              flexDirection: 'row',
              alignItems: 'center',
              marginTop: spacing.lg,
              paddingHorizontal: spacing.lg,
              height: 52,
              borderWidth: 1,
            }}
            style={{ background: colors.surface, borderColor: colors.border, cornerRadius: 18 }}
            gestureRecognizers={[searchGesture]}
          >
            <Text color={colors.textTertiary} fontSize={typography.fontSize.body} numberOfLines={1}>
              {'\u2315'}
            </Text>
            <Text
              color={colors.textTertiary}
              fontSize={typography.fontSize.body}
              numberOfLines={1}
              layout={{ marginLeft: spacing.sm }}
            >
              Search notes
            </Text>
          </View>

          <View layout={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: spacing.lg }}>
            <PillChip label="All" selected={selectedCategory === null} onPress={() => onSelectCategory(null)} />
            {CATEGORIES.map((category) => (
              <PillChip
                key={category}
                label={category}
                selected={selectedCategory === category}
                onPress={() => onSelectCategory(category)}
              />
            ))}
          </View>

          <View
            layout={{ marginTop: spacing.xl, padding: spacing.xl }}
            style={{
              background: linearGradient([colors.peach, colors.lavender, colors.lightBlue], { x: 0, y: 0 }, { x: 1, y: 1 }),
              cornerRadius: 26,
            }}
            gestureRecognizers={[heroGesture]}
          >
            <Text fontSize={typography.fontSize.title} fontWeight="bold" color="#292633" numberOfLines={1}>
              Capture your thoughts
            </Text>
            <Text fontSize={typography.fontSize.body} color="#6B6477" layout={{ marginTop: spacing.xs }}>
              Tap to write a new note
            </Text>
          </View>

          <Text
            fontSize={typography.fontSize.caption}
            fontWeight="semibold"
            color={colors.textTertiary}
            layout={{ marginTop: spacing.xl, marginBottom: spacing.md }}
          >
            Recent Notes
          </Text>

          {sorted.length === 0 ? (
            <EmptyState
              symbol={'\u270E'}
              title={selectedCategory === null ? 'No notes yet' : `No ${selectedCategory} notes`}
              message={
                selectedCategory === null
                  ? 'Tap the + button to capture your first thought.'
                  : 'Try another category or create a new note.'
              }
            />
          ) : (
            <View layout={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
              {sorted.map((note) => (
                <NoteCard
                  key={note.id}
                  note={note}
                  width={cardWidth}
                  onPress={() => openNote(note)}
                  onToggleFavorite={() => toggleFavorite(note.id)}
                />
              ))}
            </View>
          )}
        </ScrollViewContent>
      </ScrollView>

      <View
        layout={{
          position: 'absolute',
          right: spacing.xl,
          bottom: spacing.xl,
          width: 60,
          height: 60,
          justifyContent: 'center',
          alignItems: 'center',
        }}
        style={{
          background: linearGradient([colors.primary, colors.lavender], { x: 0, y: 0 }, { x: 1, y: 1 }),
          cornerRadius: 30,
          boxShadow: [{ offsetX: 0, offsetY: 6, blurRadius: 18, color: colors.shadow }],
        }}
        gestureRecognizers={[addGesture]}
      >
        <Text color={colors.onPrimary} fontSize={32} fontWeight="medium" numberOfLines={1}>
          +
        </Text>
      </View>
    </View>
  )
}
