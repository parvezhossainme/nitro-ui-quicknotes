import { useMemo } from 'react'
import { TapGestureRecognizer, Text, View } from 'nitro-ui-renderer'
import { useTheme } from '../theme/colors'
import { spacing } from '../theme/spacing'
import { typography } from '../theme/typography'
import { formatRelativeTime } from '../utils/date'
import type { Note } from '../types/note'

interface NoteCardProps {
  note: Note
  onPress: () => void
  onTogglePin: () => void
}

export function NoteCard({ note, onPress, onTogglePin }: NoteCardProps) {
  const colors = useTheme()
  const title = note.title.trim() === '' ? 'Untitled' : note.title

  const openGesture = useMemo(() => {
    const gesture = new TapGestureRecognizer()
    gesture.onTap = onPress
    return gesture
  }, [onPress])

  const pinGesture = useMemo(() => {
    const gesture = new TapGestureRecognizer()
    gesture.onTap = onTogglePin
    return gesture
  }, [onTogglePin])

  return (
    <View
      layout={{
        flexDirection: 'row',
        alignItems: 'flex-start',
        padding: spacing.lg,
        marginBottom: spacing.md,
        borderWidth: 1,
      }}
      style={{
        background: colors.surface,
        borderColor: colors.border,
        cornerRadius: 16,
        boxShadow: [{ offsetX: 0, offsetY: 2, blurRadius: 6, color: colors.shadow }],
      }}
    >
      <View layout={{ flex: 1 }} gestureRecognizers={[openGesture]}>
        <Text
          fontSize={typography.fontSize.title}
          fontWeight="semibold"
          color={colors.textPrimary}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {title}
        </Text>
        {note.content.trim() !== '' ? (
          <Text
            fontSize={typography.fontSize.body}
            color={colors.textSecondary}
            numberOfLines={2}
            ellipsizeMode="tail"
            lineHeight={typography.lineHeight.body}
            layout={{ marginTop: spacing.xs }}
          >
            {note.content}
          </Text>
        ) : null}
        <Text
          fontSize={typography.fontSize.small}
          color={colors.textTertiary}
          numberOfLines={1}
          layout={{ marginTop: spacing.sm }}
        >
          {formatRelativeTime(note.updatedAt)}
        </Text>
      </View>
      <View
        layout={{ paddingLeft: spacing.md, paddingTop: spacing.xs }}
        gestureRecognizers={[pinGesture]}
      >
        <Text
          fontSize={typography.fontSize.title}
          color={note.isPinned ? colors.pin : colors.textTertiary}
          numberOfLines={1}
        >
          {note.isPinned ? '★' : '☆'}
        </Text>
      </View>
    </View>
  )
}
