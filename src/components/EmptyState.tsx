import { Text, View } from 'nitro-ui-renderer'
import { useTheme } from '../theme/colors'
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
    <View
      layout={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: spacing.xxl,
        paddingBottom: spacing.xxxl,
      }}
    >
      <Text color={colors.textTertiary} fontSize={48} numberOfLines={1}>
        {symbol}
      </Text>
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
