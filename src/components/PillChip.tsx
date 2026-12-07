import { useMemo } from 'react'
import { TapGestureRecognizer, Text, View } from 'nitro-ui-renderer'
import { useTheme } from '../theme/colors'
import { linearGradient } from '../theme/gradients'
import { spacing } from '../theme/spacing'
import { typography } from '../theme/typography'

interface PillChipProps {
  label: string
  selected: boolean
  onPress: () => void
}

export function PillChip({ label, selected, onPress }: PillChipProps) {
  const colors = useTheme()
  const gesture = useMemo(() => {
    const recognizer = new TapGestureRecognizer()
    recognizer.onTap = onPress
    return recognizer
  }, [onPress])

  return (
    <View
      layout={{
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.sm,
        marginRight: spacing.sm,
        marginBottom: spacing.sm,
        borderWidth: selected ? 0 : 1,
      }}
      style={
        selected
          ? {
              background: linearGradient([colors.primary, colors.lavender], { x: 0, y: 0 }, { x: 1, y: 1 }),
              cornerRadius: 20,
            }
          : { background: colors.surface, borderColor: colors.border, cornerRadius: 20 }
      }
      gestureRecognizers={[gesture]}
    >
      <Text
        fontSize={typography.fontSize.caption}
        fontWeight={selected ? 'semibold' : 'medium'}
        color={selected ? colors.onPrimary : colors.textSecondary}
        numberOfLines={1}
      >
        {label}
      </Text>
    </View>
  )
}
