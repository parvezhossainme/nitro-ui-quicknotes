import { useMemo, useState, type ReactNode } from 'react'
import {
  Appearance,
  ScrollView,
  ScrollViewContent,
  TapGestureRecognizer,
  Text,
  View,
  useSafeAreaInsets,
} from 'nitro-ui-renderer'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { PillChip } from '../components/PillChip'
import { useNotes } from '../hooks/useNotes'
import { useTheme } from '../theme/colors'
import { spacing } from '../theme/spacing'
import { typography } from '../theme/typography'
import {
  loadThemePreference,
  saveThemePreference,
  type ThemePreference,
} from '../storage/settingsStorage'

const THEME_OPTIONS: { label: string; value: ThemePreference }[] = [
  { label: 'System', value: 'system' },
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
]

function SectionCard({ children }: { children: ReactNode }) {
  const colors = useTheme()
  return (
    <View
      layout={{ padding: spacing.lg, marginBottom: spacing.md }}
      style={{ background: colors.surface, cornerRadius: 24 }}
    >
      {children}
    </View>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  const colors = useTheme()
  return (
    <View layout={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: spacing.sm }}>
      <Text fontSize={typography.fontSize.body} color={colors.textSecondary}>
        {label}
      </Text>
      <Text fontSize={typography.fontSize.body} fontWeight="medium" color={colors.textPrimary}>
        {value}
      </Text>
    </View>
  )
}

export function SettingsScreen() {
  const insets = useSafeAreaInsets()
  const colors = useTheme()
  const { notes, clearAllNotes } = useNotes()
  const [themePreference, setThemePreference] = useState<ThemePreference>(() => loadThemePreference())
  const [confirmClear, setConfirmClear] = useState(false)

  const applyTheme = (preference: ThemePreference) => {
    setThemePreference(preference)
    saveThemePreference(preference)
    Appearance.setColorScheme(preference === 'system' ? 'auto' : preference)
  }

  const clearGesture = useMemo(() => {
    const recognizer = new TapGestureRecognizer()
    recognizer.onTap = () => setConfirmClear(true)
    return recognizer
  }, [])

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
          <Text fontSize={typography.fontSize.hero} fontWeight="bold" color={colors.textPrimary}>
            Settings
          </Text>
          <Text fontSize={typography.fontSize.body} color={colors.textSecondary} layout={{ marginTop: spacing.xs }}>
            Make QuickNotes yours.
          </Text>

          <Text
            fontSize={typography.fontSize.caption}
            fontWeight="semibold"
            color={colors.textTertiary}
            layout={{ marginTop: spacing.xl, marginBottom: spacing.sm }}
          >
            Appearance
          </Text>
          <SectionCard>
            <View layout={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {THEME_OPTIONS.map((option) => (
                <PillChip
                  key={option.value}
                  label={option.label}
                  selected={themePreference === option.value}
                  onPress={() => applyTheme(option.value)}
                />
              ))}
            </View>
          </SectionCard>

          <Text
            fontSize={typography.fontSize.caption}
            fontWeight="semibold"
            color={colors.textTertiary}
            layout={{ marginTop: spacing.md, marginBottom: spacing.sm }}
          >
            About
          </Text>
          <SectionCard>
            <Row label="App" value="QuickNotes" />
            <Row label="Version" value="1.0.0" />
          </SectionCard>

          <Text
            fontSize={typography.fontSize.caption}
            fontWeight="semibold"
            color={colors.textTertiary}
            layout={{ marginTop: spacing.md, marginBottom: spacing.sm }}
          >
            Developer
          </Text>
          <SectionCard>
            <Row label="Developed by" value="parvezhossainme" />
          </SectionCard>

          <Text
            fontSize={typography.fontSize.caption}
            fontWeight="semibold"
            color={colors.textTertiary}
            layout={{ marginTop: spacing.md, marginBottom: spacing.sm }}
          >
            Local data
          </Text>
          <SectionCard>
            <Row label="Notes" value={`${notes.length}`} />
            <Row label="Storage" value="On-device (MMKV)" />
          </SectionCard>

          <Text
            fontSize={typography.fontSize.caption}
            fontWeight="semibold"
            color={colors.textTertiary}
            layout={{ marginTop: spacing.md, marginBottom: spacing.sm }}
          >
            Danger zone
          </Text>
          <View
            layout={{ alignItems: 'center', paddingVertical: spacing.lg }}
            style={{ background: colors.surface, cornerRadius: 24 }}
            gestureRecognizers={[clearGesture]}
          >
            <Text fontSize={typography.fontSize.body} fontWeight="semibold" color={colors.danger}>
              Clear all notes
            </Text>
          </View>
        </ScrollViewContent>
      </ScrollView>

      <ConfirmDialog
        visible={confirmClear}
        title="Clear all notes?"
        message="This permanently deletes every note on this device."
        confirmLabel="Clear all"
        cancelLabel="Cancel"
        onConfirm={() => {
          clearAllNotes()
          setConfirmClear(false)
        }}
        onCancel={() => setConfirmClear(false)}
      />
    </View>
  )
}
