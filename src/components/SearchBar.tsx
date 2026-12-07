import { useMemo, useRef } from 'react'
import { TapGestureRecognizer, Text, TextInput, View, type TextInputRef } from 'nitro-ui-renderer'
import { useTheme } from '../theme/colors'
import { spacing } from '../theme/spacing'
import { typography } from '../theme/typography'

interface SearchBarProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

export function SearchBar({ value, onChange, placeholder = 'Search notes' }: SearchBarProps) {
  const colors = useTheme()
  const inputRef = useRef<TextInputRef>(null)

  const clearGesture = useMemo(() => {
    const recognizer = new TapGestureRecognizer()
    recognizer.onTap = () => {
      inputRef.current?.setText('')
      onChange('')
    }
    return recognizer
  }, [onChange])

  return (
    <View
      layout={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing.lg,
        height: 52,
        borderWidth: 1,
      }}
      style={{ background: colors.inputSurface, borderColor: colors.border, cornerRadius: 18 }}
    >
      <TextInput
        ref={inputRef}
        placeholder={placeholder}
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
