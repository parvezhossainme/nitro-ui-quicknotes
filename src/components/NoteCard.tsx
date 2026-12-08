import { useMemo } from 'react'
import { TapGestureRecognizer, Text, View, type LayoutLength } from 'nitro-ui-renderer'
import { categoryGradient } from '../theme/categories'
import { spacing } from '../theme/spacing'
import { typography } from '../theme/typography'
import { formatRelativeTime } from '../utils/date'
import type { Note } from '../types/note'

interface NoteCardProps {
  note: Note
  onPress: () => void
  onToggleFavorite: () => void
  width?: LayoutLength
}

const LOCK = '\uD83D\uDD12'

export function NoteCard({ note, onPress, onToggleFavorite, width }: NoteCardProps) {
  const title = note.title.trim() === '' ? 'Untitled' : note.title

  const openTitleGesture = useMemo(() => {
    const recognizer = new TapGestureRecognizer()
    recognizer.onTap = onPress
    return recognizer
  }, [onPress])

  const openPreviewGesture = useMemo(() => {
    const recognizer = new TapGestureRecognizer()
    recognizer.onTap = onPress
    return recognizer
  }, [onPress])

  const openFooterGesture = useMemo(() => {
    const recognizer = new TapGestureRecognizer()
    recognizer.onTap = onPress
    return recognizer
  }, [onPress])

  const favoriteGesture = useMemo(() => {
    const recognizer = new TapGestureRecognizer()
    recognizer.onTap = onToggleFavorite
    return recognizer
  }, [onToggleFavorite])

  return (
    <View
      layout={{ width, padding: spacing.lg, marginBottom: spacing.md, borderWidth: 1 }}
      style={{
        background: categoryGradient(note.category),
        borderColor: 'rgba(255, 255, 255, 0.55)',
        cornerRadius: 24,
        boxShadow: [{ offsetX: 0, offsetY: 4, blurRadius: 14, color: 'rgba(41, 38, 51, 0.10)' }],
      }}
    >
      <View layout={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <View layout={{ flex: 1 }} gestureRecognizers={[openTitleGesture]}>
          <Text
            fontSize={typography.fontSize.title}
            fontWeight="semibold"
            color="#292633"
            numberOfLines={2}
            ellipsizeMode="tail"
            lineHeight={24}
          >
            {note.isLocked ? `${LOCK} ${title}` : title}
          </Text>
        </View>
        <View layout={{ paddingLeft: spacing.sm }} gestureRecognizers={[favoriteGesture]}>
          <Text
            fontSize={typography.fontSize.title}
            color={note.isFavorite ? '#E8932B' : 'rgba(41, 38, 51, 0.35)'}
            numberOfLines={1}
          >
            {note.isFavorite ? '\u2605' : '\u2606'}
          </Text>
        </View>
      </View>

      {note.isLocked ? (
        <Text
          fontSize={typography.fontSize.body}
          color="#6B6477"
          numberOfLines={1}
          ellipsizeMode="tail"
          lineHeight={typography.lineHeight.body}
          layout={{ marginTop: spacing.sm }}
          gestureRecognizers={[openPreviewGesture]}
        >
          Locked
        </Text>
      ) : note.content.trim() !== '' ? (
        <Text
          fontSize={typography.fontSize.body}
          color="#6B6477"
          numberOfLines={3}
          ellipsizeMode="tail"
          lineHeight={typography.lineHeight.body}
          layout={{ marginTop: spacing.sm }}
          gestureRecognizers={[openPreviewGesture]}
        >
          {note.content}
        </Text>
      ) : null}

      <View
        layout={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: spacing.md,
        }}
        gestureRecognizers={[openFooterGesture]}
      >
        <View
          layout={{ paddingHorizontal: spacing.sm, paddingVertical: 2 }}
          style={{ background: 'rgba(255, 255, 255, 0.55)', cornerRadius: 10 }}
        >
          <Text fontSize={typography.fontSize.small} fontWeight="medium" color="#4B4457" numberOfLines={1}>
            {note.category}
          </Text>
        </View>
        <Text fontSize={typography.fontSize.small} color="#857E8F" numberOfLines={1}>
          {formatRelativeTime(note.updatedAt)}
        </Text>
      </View>
    </View>
  )
}
