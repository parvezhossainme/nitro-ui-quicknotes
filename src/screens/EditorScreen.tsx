import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Keyboard,
  TapGestureRecognizer,
  Text,
  TextInput,
  View,
  useKeyboardInset,
  useSafeAreaInsets,
} from 'nitro-ui-renderer'
import { useNavigation, type StackNavigationProp } from 'nitro-ui-navigation'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { useNotes } from '../hooks/useNotes'
import { useTheme } from '../theme/colors'
import { spacing } from '../theme/spacing'
import { typography } from '../theme/typography'
import type { Routes } from '../types/navigation'
import type { Note } from '../types/note'

type EditorNavigation = StackNavigationProp<Routes, 'Editor'>

export function EditorScreen({ route }: { route: { params: Routes['Editor'] } }) {
  const insets = useSafeAreaInsets()
  const keyboardInset = useKeyboardInset()
  const colors = useTheme()
  const navigation = useNavigation<EditorNavigation>()
  const { getNote, createNote, updateNote, deleteNote } = useNotes()

  const note = useMemo<Note | undefined>(() => {
    const id = route.params?.noteId
    return id === undefined ? undefined : getNote(id)
  }, [route.params, getNote])

  const [title, setTitle] = useState(note?.title ?? '')
  const [content, setContent] = useState(note?.content ?? '')
  const [confirmDelete, setConfirmDelete] = useState(false)

  const canSave = title.trim() !== '' || content.trim() !== ''

  const save = useCallback(() => {
    const trimmedTitle = title.trim()
    const trimmedContent = content.trim()
    if (trimmedTitle === '' && trimmedContent === '') return
    if (note !== undefined) {
      updateNote(note.id, { title: trimmedTitle, content: trimmedContent })
    } else {
      createNote({ title: trimmedTitle, content: trimmedContent })
    }
    navigation.goBack()
  }, [title, content, note, createNote, updateNote, navigation])

  const cancel = useCallback(() => {
    navigation.goBack()
  }, [navigation])

  const confirmDeleteAction = useCallback(() => {
    if (note !== undefined) deleteNote(note.id)
    setConfirmDelete(false)
    navigation.goBack()
  }, [note, deleteNote, navigation])

  const cancelDeleteAction = useCallback(() => {
    setConfirmDelete(false)
  }, [])

  useEffect(() => {
    navigation.setOptions({
      onAndroidBackPress: () => {
        void Keyboard.dismiss()
        navigation.goBack()
      },
    })
  }, [navigation])

  const saveGesture = useMemo(() => {
    const gesture = new TapGestureRecognizer()
    gesture.onTap = save
    return gesture
  }, [save])

  const cancelGesture = useMemo(() => {
    const gesture = new TapGestureRecognizer()
    gesture.onTap = cancel
    return gesture
  }, [cancel])

  const deleteGesture = useMemo(() => {
    const gesture = new TapGestureRecognizer()
    gesture.onTap = () => setConfirmDelete(true)
    return gesture
  }, [])

  return (
    <View layout={{ flex: 1 }} style={{ background: colors.background }}>
      <View
        layout={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingTop: insets.top + spacing.md,
          paddingHorizontal: spacing.lg,
          paddingBottom: spacing.md,
        }}
      >
        <Text
          fontSize={typography.fontSize.body}
          fontWeight="medium"
          color={colors.primary}
          gestureRecognizers={[cancelGesture]}
        >
          Cancel
        </Text>
        <Text fontSize={typography.fontSize.body} fontWeight="semibold" color={colors.textPrimary}>
          {note !== undefined ? 'Edit note' : 'New note'}
        </Text>
        <Text
          fontSize={typography.fontSize.body}
          fontWeight="semibold"
          color={canSave ? colors.primary : colors.textTertiary}
          gestureRecognizers={[saveGesture]}
        >
          Save
        </Text>
      </View>

      <TextInput
        placeholder="Title"
        defaultValue={note?.title ?? ''}
        onTextChanged={(change) => setTitle(change.text)}
        layout={{
          marginHorizontal: spacing.lg,
          marginTop: spacing.sm,
          height: 52,
          paddingHorizontal: spacing.md,
        }}
        style={{ background: colors.surface, cornerRadius: 12 }}
      />

      <TextInput
        multiline
        placeholder="Start writing..."
        defaultValue={note?.content ?? ''}
        onTextChanged={(change) => setContent(change.text)}
        layout={{
          flex: 1,
          marginHorizontal: spacing.lg,
          marginTop: spacing.md,
          padding: spacing.md,
        }}
        style={{ background: colors.surface, cornerRadius: 12 }}
      />

      {note !== undefined ? (
        <View
          layout={{
            alignItems: 'center',
            paddingTop: spacing.md,
            paddingBottom: insets.bottom + keyboardInset + spacing.md,
          }}
        >
          <Text
            fontSize={typography.fontSize.body}
            fontWeight="semibold"
            color={colors.danger}
            gestureRecognizers={[deleteGesture]}
          >
            Delete note
          </Text>
        </View>
      ) : (
        <View layout={{ height: insets.bottom + keyboardInset + spacing.md }} />
      )}

      <ConfirmDialog
        visible={confirmDelete}
        title="Delete note?"
        message="This note will be permanently deleted."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        onConfirm={confirmDeleteAction}
        onCancel={cancelDeleteAction}
      />
    </View>
  )
}
