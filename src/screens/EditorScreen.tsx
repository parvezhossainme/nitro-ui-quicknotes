import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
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
import { PillChip } from '../components/PillChip'
import { useNotes } from '../hooks/useNotes'
import { useTheme } from '../theme/colors'
import { linearGradient } from '../theme/gradients'
import { spacing } from '../theme/spacing'
import { typography } from '../theme/typography'
import { CATEGORIES, type Category, type Note } from '../types/note'
import type { Routes } from '../types/navigation'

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
  const [category, setCategory] = useState<Category>(note?.category ?? route.params?.category ?? 'Other')
  const [isFavorite, setIsFavorite] = useState(note?.isFavorite ?? false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const canSave = title.trim() !== '' || content.trim() !== ''
  const didPersistRef = useRef(false)

  const persist = useCallback(() => {
    const trimmedTitle = title.trim()
    const trimmedContent = content.trim()
    if (trimmedTitle === '' && trimmedContent === '') return
    const input = { title: trimmedTitle, content: trimmedContent, category, isFavorite }
    if (note !== undefined) {
      updateNote(note.id, input)
    } else {
      createNote(input)
    }
  }, [title, content, category, isFavorite, note, createNote, updateNote])

  const save = useCallback(() => {
    persist()
    didPersistRef.current = true
    navigation.goBack()
  }, [persist, navigation])

  const close = useCallback(() => {
    if (canSave) {
      save()
    } else {
      didPersistRef.current = true
      navigation.goBack()
    }
  }, [canSave, save, navigation])

  useEffect(() => {
    return navigation.addListener('beforeRemove', () => {
      if (!didPersistRef.current) {
        persist()
      }
    })
  }, [navigation, persist])

  const confirmDeleteAction = useCallback(() => {
    if (note !== undefined) deleteNote(note.id)
    setConfirmDelete(false)
    didPersistRef.current = true
    navigation.goBack()
  }, [note, deleteNote, navigation])

  useEffect(() => {
    navigation.setOptions({
      onAndroidBackPress: () => {
        void Keyboard.dismiss()
        close()
      },
    })
  }, [navigation, close])

  const backGesture = useMemo(() => {
    const recognizer = new TapGestureRecognizer()
    recognizer.onTap = close
    return recognizer
  }, [close])

  const saveGesture = useMemo(() => {
    const recognizer = new TapGestureRecognizer()
    recognizer.onTap = save
    return recognizer
  }, [save])

  const deleteGesture = useMemo(() => {
    const recognizer = new TapGestureRecognizer()
    recognizer.onTap = () => setConfirmDelete(true)
    return recognizer
  }, [])

  const favoriteGesture = useMemo(() => {
    const recognizer = new TapGestureRecognizer()
    recognizer.onTap = () => setIsFavorite((previous) => !previous)
    return recognizer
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
        <View layout={{ minWidth: 64 }} gestureRecognizers={[backGesture]}>
          <Text fontSize={26} color={colors.textPrimary} numberOfLines={1}>
            {'\u2190'}
          </Text>
        </View>
        <Text fontSize={typography.fontSize.body} fontWeight="semibold" color={colors.textPrimary} numberOfLines={1}>
          {note !== undefined ? 'Edit note' : 'New note'}
        </Text>
        <View layout={{ minWidth: 64, alignItems: 'flex-end' }} gestureRecognizers={[saveGesture]}>
          <Text
            fontSize={typography.fontSize.body}
            fontWeight="semibold"
            color={canSave ? colors.primary : colors.textTertiary}
            numberOfLines={1}
          >
            Save
          </Text>
        </View>
      </View>

      <TextInput
        placeholder="Title"
        defaultValue={note?.title ?? ''}
        onTextChanged={(change) => setTitle(change.text)}
        layout={{
          marginHorizontal: spacing.lg,
          marginTop: spacing.sm,
          height: 56,
          paddingHorizontal: spacing.md,
        }}
        style={{ background: colors.inputSurface, cornerRadius: 18 }}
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
        style={{ background: colors.inputSurface, cornerRadius: 18 }}
      />

      <View layout={{ marginHorizontal: spacing.lg, marginTop: spacing.md }}>
        <Text fontSize={typography.fontSize.caption} fontWeight="semibold" color={colors.textTertiary}>
          Category
        </Text>
        <View layout={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: spacing.sm }}>
          {CATEGORIES.map((item) => (
            <PillChip
              key={item}
              label={item}
              selected={category === item}
              onPress={() => setCategory(item)}
            />
          ))}
        </View>
      </View>

      <View
        layout={{
          flexDirection: 'row',
          alignItems: 'center',
          marginHorizontal: spacing.lg,
          marginTop: spacing.md,
          paddingVertical: spacing.sm,
          paddingHorizontal: spacing.lg,
          alignSelf: 'flex-start',
        }}
        style={
          isFavorite
            ? {
                background: linearGradient([colors.peach, colors.pink], { x: 0, y: 0 }, { x: 1, y: 1 }),
                cornerRadius: 18,
              }
            : { background: colors.surface, cornerRadius: 18 }
        }
        gestureRecognizers={[favoriteGesture]}
      >
        <Text fontSize={typography.fontSize.body} color={isFavorite ? '#292633' : colors.textTertiary} numberOfLines={1}>
          {isFavorite ? '\u2605' : '\u2606'}
        </Text>
        <Text
          fontSize={typography.fontSize.body}
          fontWeight="medium"
          color={isFavorite ? '#292633' : colors.textSecondary}
          numberOfLines={1}
          layout={{ marginLeft: spacing.sm }}
        >
          Favorite
        </Text>
      </View>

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
        onCancel={() => setConfirmDelete(false)}
      />
    </View>
  )
}
