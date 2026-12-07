import { useMemo } from 'react'
import { TapGestureRecognizer, Text, View, useSafeAreaInsets } from 'nitro-ui-renderer'
import { useTheme } from '../theme/colors'
import { linearGradient } from '../theme/gradients'
import { spacing } from '../theme/spacing'
import { typography } from '../theme/typography'
import type { MainTab } from '../types/navigation'

interface BottomTabBarProps {
  activeTab: MainTab
  onChange: (tab: MainTab) => void
}

const TABS: { key: MainTab; label: string; icon: string }[] = [
  { key: 'Home', label: 'Home', icon: '\u2302' },
  { key: 'Categories', label: 'Categories', icon: '\u25A6' },
  { key: 'Favorites', label: 'Favorites', icon: '\u2605' },
  { key: 'Settings', label: 'Settings', icon: '\u2699\uFE0E' },
]

function TabItem({
  label,
  icon,
  selected,
  onPress,
}: {
  label: string
  icon: string
  selected: boolean
  onPress: () => void
}) {
  const colors = useTheme()
  const gesture = useMemo(() => {
    const recognizer = new TapGestureRecognizer()
    recognizer.onTap = onPress
    return recognizer
  }, [onPress])

  return (
    <View layout={{ flex: 1, alignItems: 'center' }} gestureRecognizers={[gesture]}>
      <View
        layout={{ width: 44, height: 30, justifyContent: 'center', alignItems: 'center' }}
        style={
          selected
            ? {
                background: linearGradient([colors.primary, colors.lavender], { x: 0, y: 0 }, { x: 1, y: 1 }),
                cornerRadius: 15,
              }
            : undefined
        }
      >
        <Text
          fontSize={18}
          fontWeight={selected ? 'semibold' : 'regular'}
          color={selected ? colors.onPrimary : colors.textTertiary}
          numberOfLines={1}
        >
          {icon}
        </Text>
      </View>
      <Text
        fontSize={typography.fontSize.small}
        fontWeight={selected ? 'semibold' : 'medium'}
        color={selected ? colors.textPrimary : colors.textTertiary}
        numberOfLines={1}
        layout={{ marginTop: 2 }}
      >
        {label}
      </Text>
    </View>
  )
}

export function BottomTabBar({ activeTab, onChange }: BottomTabBarProps) {
  const colors = useTheme()
  const insets = useSafeAreaInsets()

  return (
    <View
      layout={{
        flexDirection: 'row',
        paddingTop: spacing.sm,
        paddingBottom: insets.bottom + spacing.sm,
        paddingHorizontal: spacing.sm,
        borderWidth: 1,
      }}
      style={{
        background: colors.surface,
        borderColor: colors.border,
        boxShadow: [{ offsetX: 0, offsetY: -2, blurRadius: 14, color: colors.shadow }],
      }}
    >
      {TABS.map((tab) => (
        <TabItem
          key={tab.key}
          label={tab.label}
          icon={tab.icon}
          selected={tab.key === activeTab}
          onPress={() => onChange(tab.key)}
        />
      ))}
    </View>
  )
}
