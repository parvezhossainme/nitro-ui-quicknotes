import { useMemo } from 'react'
import { TapGestureRecognizer, Text, View } from 'nitro-ui-renderer'
import { useTheme } from '../theme/colors'
import { spacing } from '../theme/spacing'
import { typography } from '../theme/typography'

interface ConfirmDialogProps {
  visible: boolean
  title: string
  message: string
  confirmLabel: string
  cancelLabel: string
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const colors = useTheme()

  const confirmGesture = useMemo(() => {
    const gesture = new TapGestureRecognizer()
    gesture.onTap = onConfirm
    return gesture
  }, [onConfirm])

  const cancelGesture = useMemo(() => {
    const gesture = new TapGestureRecognizer()
    gesture.onTap = onCancel
    return gesture
  }, [onCancel])

  if (!visible) return null

  return (
    <View
      layout={{
        position: 'absolute',
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        justifyContent: 'center',
        alignItems: 'center',
        padding: spacing.xl,
      }}
      style={{ background: 'rgba(0, 0, 0, 0.55)' }}
    >
      <View
        layout={{ width: '100%', maxWidth: 420, padding: spacing.xl }}
        style={{ background: colors.surface, cornerRadius: 20 }}
      >
        <Text fontSize={typography.fontSize.title} fontWeight="bold" color={colors.textPrimary}>
          {title}
        </Text>
        <Text
          fontSize={typography.fontSize.body}
          color={colors.textSecondary}
          lineHeight={typography.lineHeight.body}
          layout={{ marginTop: spacing.sm }}
        >
          {message}
        </Text>
        <View
          layout={{
            flexDirection: 'row',
            justifyContent: 'flex-end',
            gap: spacing.sm,
            marginTop: spacing.xl,
          }}
        >
          <View
            layout={{ paddingVertical: spacing.sm, paddingHorizontal: spacing.lg }}
            style={{ background: colors.surfaceVariant, cornerRadius: 12 }}
            gestureRecognizers={[cancelGesture]}
          >
            <Text fontSize={typography.fontSize.body} fontWeight="medium" color={colors.textPrimary}>
              {cancelLabel}
            </Text>
          </View>
          <View
            layout={{ paddingVertical: spacing.sm, paddingHorizontal: spacing.lg }}
            style={{ background: colors.danger, cornerRadius: 12 }}
            gestureRecognizers={[confirmGesture]}
          >
            <Text fontSize={typography.fontSize.body} fontWeight="semibold" color={colors.onDanger}>
              {confirmLabel}
            </Text>
          </View>
        </View>
      </View>
    </View>
  )
}
