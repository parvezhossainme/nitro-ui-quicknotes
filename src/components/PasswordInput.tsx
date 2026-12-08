import { useCallback, useRef } from 'react'
import { TextInput, type TextInputEdit, type TextInputProps } from 'nitro-ui-renderer'

const BULLET = '\u2022'

interface PasswordInputProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  layout?: TextInputProps['layout']
  style?: TextInputProps['style']
}

/**
 * A TextInput that masks its value while keeping the real characters in React
 * state. The renderer has no secure-text-entry prop, so this tracks the real
 * value in a ref and returns bullet placeholders to the native field.
 */
export function PasswordInput({ value, onChange, placeholder, layout, style }: PasswordInputProps) {
  const valueRef = useRef(value)

  const handleBeforeChange = useCallback(
    (edit: TextInputEdit) => {
      const previous = valueRef.current
      let next = ''
      let previousIndex = 0
      for (const char of edit.proposedText) {
        if (char === BULLET) {
          if (previousIndex < previous.length) {
            next += previous[previousIndex]
            previousIndex += 1
          }
        } else {
          next += char
        }
      }
      valueRef.current = next
      onChange(next)
      return BULLET.repeat(next.length)
    },
    [onChange],
  )

  return (
    <TextInput
      placeholder={placeholder}
      onBeforeTextChange={handleBeforeChange}
      layout={layout}
      style={style}
    />
  )
}
