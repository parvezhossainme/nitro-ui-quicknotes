import { useMemo, useRef } from 'react'
import { TapGestureRecognizer, Text, TextInput, View, type TextInputRef } from 'nitro-ui-renderer'
import { useTheme } from '../theme/colors'
import { spacing } from '../theme/spacing'
import { typography } from '../theme/typography'

interface SearchBarProps {
  value: string
  onChange: (value: string) => void
}

export function SearchBar({ value, onChange }: SearchBarProps) {
  const colors = useTheme()
  const inputRef = useRef<TextInputRef>(null)

  const clearGesture = useMemo(() => {
    const gesture = new TapGestureRecognizer()
    gesture.onTap = () => {
      inputRef.current?.setText('')
      onChange('')
    }
    return gesture
  }, [onChange])

  return (
    <View
      layout={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing.md,
        height: 48,
        borderWidth: 1,
      }}
      style={{ background: colors.surface, borderColor: colors.border, cornerRadius: 12 }}
    >
      <TextInput
        ref={inputRef}
        placeholder="Search notes"
        onTextChanged={(change) => onChange(change.text)}
        layout={{ flex: 1 }}
      />
      {value !== '' ? (
        <View layout={{ paddingLeft: spacing.sm }} gestureRecognizers={[clearGesture]}>
          <Text color={colors.textTertiary} fontSize={typography.fontSize.body} numberOfLines={1}>
            ✕
          </Text>
        </View>
      ) : null}
    </View>
  )
}
