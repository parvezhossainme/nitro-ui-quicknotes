import { useMemo } from 'react'
import {
  ScrollView,
  ScrollViewContent,
  TapGestureRecognizer,
  Text,
  View,
  useSafeAreaInsets,
} from 'nitro-ui-renderer'
import { useNotes } from '../hooks/useNotes'
import { useWindowSize } from '../hooks/useWindowSize'
import { CATEGORY_INFOS, categoryGradient } from '../theme/categories'
import { useTheme } from '../theme/colors'
import { spacing } from '../theme/spacing'
import { typography } from '../theme/typography'
import type { Category } from '../types/note'

interface CategoriesScreenProps {
  onSelectCategory: (category: Category) => void
}

function CategoryCard({
  category,
  count,
  onPress,
  width,
}: {
  category: Category
  count: number
  onPress: () => void
  width: '48%' | '100%'
}) {
  const gesture = useMemo(() => {
    const recognizer = new TapGestureRecognizer()
    recognizer.onTap = onPress
    return recognizer
  }, [onPress])

  return (
    <View
      layout={{ width, padding: spacing.xl, marginBottom: spacing.md, borderWidth: 1 }}
      style={{
        background: categoryGradient(category),
        borderColor: 'rgba(255, 255, 255, 0.55)',
        cornerRadius: 24,
        boxShadow: [{ offsetX: 0, offsetY: 4, blurRadius: 14, color: 'rgba(41, 38, 51, 0.10)' }],
      }}
      gestureRecognizers={[gesture]}
    >
      <Text fontSize={typography.fontSize.title} fontWeight="bold" color="#292633" numberOfLines={1}>
        {category}
      </Text>
      <Text fontSize={typography.fontSize.body} color="#6B6477" layout={{ marginTop: spacing.xs }}>
        {`${count} ${count === 1 ? 'note' : 'notes'}`}
      </Text>
    </View>
  )
}

export function CategoriesScreen({ onSelectCategory }: CategoriesScreenProps) {
  const insets = useSafeAreaInsets()
  const colors = useTheme()
  const { notes } = useNotes()
  const { width } = useWindowSize()
  const twoColumns = width >= 380

  const counts = useMemo(() => {
    const map: Record<Category, number> = { Personal: 0, Work: 0, Ideas: 0, Study: 0, Other: 0 }
    for (const note of notes) {
      map[note.category] += 1
    }
    return map
  }, [notes])

  const cardWidth = twoColumns ? '48%' : '100%'

  return (
    <View layout={{ flex: 1 }} style={{ background: colors.background }}>
      <View layout={{ paddingTop: insets.top + spacing.lg, paddingHorizontal: spacing.lg }}>
        <Text fontSize={typography.fontSize.hero} fontWeight="bold" color={colors.textPrimary}>
          Categories
        </Text>
        <Text fontSize={typography.fontSize.body} color={colors.textSecondary} layout={{ marginTop: spacing.xs }}>
          Browse your notes by topic.
        </Text>
      </View>

      <ScrollView layout={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        <ScrollViewContent
          layout={{
            paddingHorizontal: spacing.lg,
            paddingTop: spacing.lg,
            paddingBottom: spacing.xxxl,
          }}
        >
          <View layout={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
            {CATEGORY_INFOS.map((info) => (
              <CategoryCard
                key={info.label}
                category={info.label}
                count={counts[info.label]}
                width={cardWidth}
                onPress={() => onSelectCategory(info.label)}
              />
            ))}
          </View>
        </ScrollViewContent>
      </ScrollView>
    </View>
  )
}
