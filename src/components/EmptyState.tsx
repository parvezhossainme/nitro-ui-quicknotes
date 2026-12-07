import { Text, View } from 'nitro-ui-renderer'
import { useTheme } from '../theme/colors'
import { linearGradient } from '../theme/gradients'
import { spacing } from '../theme/spacing'
import { typography } from '../theme/typography'

interface EmptyStateProps {
  symbol: string
  title: string
  message: string
}

export function EmptyState({ symbol, title, message }: EmptyStateProps) {
  const colors = useTheme()
  return (
    <View layout={{ alignItems: 'center', paddingHorizontal: spacing.xxl, paddingVertical: spacing.xxxl }}>
      <View
        layout={{ width: 96, height: 96, justifyContent: 'center', alignItems: 'center' }}
        style={{
          background: linearGradient([colors.primary, colors.lavender, colors.lightBlue], { x: 0, y: 0 }, { x: 1, y: 1 }),
          cornerRadius: 48,
        }}
      >
        <Text color={colors.onPrimary} fontSize={40} numberOfLines={1}>
          {symbol}
        </Text>
      </View>
      <Text
        fontSize={typography.fontSize.title}
        fontWeight="semibold"
        color={colors.textPrimary}
        layout={{ marginTop: spacing.lg }}
      >
        {title}
      </Text>
      <Text
        fontSize={typography.fontSize.body}
        color={colors.textSecondary}
        textAlign="center"
        lineHeight={typography.lineHeight.body}
        layout={{ marginTop: spacing.sm }}
      >
        {message}
      </Text>
    </View>
  )
}
