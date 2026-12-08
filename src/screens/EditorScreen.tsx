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
import { PasswordInput } from '../components/PasswordInput'
import { PillChip } from '../components/PillChip'
import { useNotes, type NoteInput } from '../hooks/useNotes'
import { useTheme } from '../theme/colors'
import { linearGradient } from '../theme/gradients'
import { spacing } from '../theme/spacing'
import { typography } from '../theme/typography'
import { CATEGORIES, type Category, type Note, type NoteLock } from '../types/note'
import { decryptContent, encryptContent, verifyPassword } from '../utils/encryption'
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

  const noteIsLocked = note?.isLocked ?? false

  const [title, setTitle] = useState(note?.title ?? '')
  const [content, setContent] = useState(note?.content ?? '')
  const [category, setCategory] = useState<Category>(note?.category ?? route.params?.category ?? 'Other')
  const [isFavorite, setIsFavorite] = useState(note?.isFavorite ?? false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const [unlocked, setUnlocked] = useState(!noteIsLocked)
  const [sessionPassword, setSessionPassword] = useState('')
  const [unlockPassword, setUnlockPassword] = useState('')
  const [unlockError, setUnlockError] = useState('')
  const [unlockKey, setUnlockKey] = useState(0)

  const [lockEnabled, setLockEnabled] = useState(noteIsLocked)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [lockError, setLockError] = useState('')

  const canSave = title.trim() !== '' || content.trim() !== ''
  const didPersistRef = useRef(false)
  const isUnlockScreen = noteIsLocked && !unlocked

  const persist = useCallback((): boolean => {
    const trimmedTitle = title.trim()
    const trimmedContent = content.trim()
    if (trimmedTitle === '' && trimmedContent === '') return true

    let lock: NoteLock | undefined
    let shouldLock = false

    if (lockEnabled) {
      const newPassword = password.trim()
      if (newPassword !== '') {
        if (newPassword !== confirmPassword) {
          setLockError('Passwords do not match.')
          return false
        }
        lock = encryptContent(trimmedContent, newPassword)
        shouldLock = true
      } else if (sessionPassword !== '') {
        lock = encryptContent(trimmedContent, sessionPassword)
        shouldLock = true
      } else {
        setLockError('Enter a password to lock this note.')
        return false
      }
    }

    const input: NoteInput = {
      title: trimmedTitle,
      content: shouldLock ? '' : trimmedContent,
      category,
      isFavorite,
      isLocked: shouldLock,
      ...(lock !== undefined ? { lock } : {}),
    }

    if (note !== undefined) {
      updateNote(note.id, input)
    } else {
      createNote(input)
    }
    setLockError('')
    return true
  }, [title, content, category, isFavorite, note, createNote, updateNote, lockEnabled, password, confirmPassword, sessionPassword])

  const save = useCallback(() => {
    if (persist()) {
      didPersistRef.current = true
      navigation.goBack()
    }
  }, [persist, navigation])

  const close = useCallback(() => {
    if (canSave) {
      save()
    } else {
      didPersistRef.current = true
      navigation.goBack()
    }
  }, [canSave, save, navigation])

  const unlockBack = useCallback(() => {
    didPersistRef.current = true
    navigation.goBack()
  }, [navigation])

  const handleBack = useCallback(() => {
    void Keyboard.dismiss()
    if (isUnlockScreen) {
      unlockBack()
    } else {
      close()
    }
  }, [isUnlockScreen, unlockBack, close])

  const submitUnlock = useCallback(() => {
    if (note === undefined || note.lock === undefined) return
    try {
      if (!verifyPassword(note.lock, unlockPassword)) {
        setUnlockError('Incorrect password.')
        setUnlockPassword('')
        setUnlockKey((key) => key + 1)
        return
      }
      setSessionPassword(unlockPassword)
      setContent(decryptContent(note.lock, unlockPassword))
      setUnlocked(true)
      setUnlockError('')
      setUnlockPassword('')
    } catch {
      setUnlockError('Could not unlock this note.')
    }
  }, [note, unlockPassword])

  useEffect(() => {
    return navigation.addListener('beforeRemove', () => {
      if (!didPersistRef.current) {
        void persist()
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
        handleBack()
      },
    })
  }, [navigation, handleBack])

  const backGesture = useMemo(() => {
    const recognizer = new TapGestureRecognizer()
    recognizer.onTap = handleBack
    return recognizer
  }, [handleBack])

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

  const unlockGesture = useMemo(() => {
    const recognizer = new TapGestureRecognizer()
    recognizer.onTap = submitUnlock
    return recognizer
  }, [submitUnlock])

  const removeLockGesture = useMemo(() => {
    const recognizer = new TapGestureRecognizer()
    recognizer.onTap = () => {
      setLockEnabled(false)
      setPassword('')
      setConfirmPassword('')
      setSessionPassword('')
      setLockError('')
    }
    return recognizer
  }, [])

  const toggleLock = useCallback(() => {
    if (lockEnabled) {
      setLockEnabled(false)
      setPassword('')
      setConfirmPassword('')
      setSessionPassword('')
      setLockError('')
    } else {
      setLockEnabled(true)
    }
  }, [lockEnabled])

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
          {isUnlockScreen ? 'Locked note' : note !== undefined ? 'Edit note' : 'New note'}
        </Text>
        {isUnlockScreen ? (
          <View layout={{ minWidth: 64 }} />
        ) : (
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
        )}
      </View>

      {isUnlockScreen ? (
        <View
          layout={{
            flex: 1,
            justifyContent: 'center',
            paddingHorizontal: spacing.xl,
            paddingBottom: insets.bottom + keyboardInset + spacing.xl,
          }}
        >
          <Text fontSize={typography.fontSize.hero} numberOfLines={1} layout={{ alignSelf: 'center' }}>
            {'\uD83D\uDD12'}
          </Text>
          <Text
            fontSize={typography.fontSize.title}
            fontWeight="bold"
            color={colors.textPrimary}
            layout={{ marginTop: spacing.md, alignSelf: 'center' }}
          >
            This note is locked
          </Text>
          <Text
            fontSize={typography.fontSize.body}
            color={colors.textSecondary}
            lineHeight={typography.lineHeight.body}
            textAlign="center"
            layout={{ marginTop: spacing.xs, alignSelf: 'center' }}
          >
            Enter the password to view and edit it.
          </Text>

          <PasswordInput
            key={unlockKey}
            value={unlockPassword}
            onChange={setUnlockPassword}
            placeholder="Password"
            layout={{ marginTop: spacing.xl, height: 56, paddingHorizontal: spacing.md }}
            style={{ background: colors.surface, cornerRadius: 18 }}
          />
          {unlockError !== '' ? (
            <Text
              fontSize={typography.fontSize.caption}
              color={colors.danger}
              layout={{ marginTop: spacing.sm }}
            >
              {unlockError}
            </Text>
          ) : null}

          <View
            layout={{
              alignItems: 'center',
              justifyContent: 'center',
              height: 56,
              marginTop: spacing.lg,
            }}
            style={{
              background: linearGradient([colors.primary, colors.lavender], { x: 0, y: 0 }, { x: 1, y: 1 }),
              cornerRadius: 18,
            }}
            gestureRecognizers={[unlockGesture]}
          >
            <Text fontSize={typography.fontSize.body} fontWeight="semibold" color={colors.onPrimary}>
              Unlock
            </Text>
          </View>
        </View>
      ) : (
        <>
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
            style={{ background: colors.surface, cornerRadius: 18 }}
          />

          <TextInput
            multiline
            placeholder="Start writing..."
            defaultValue={content}
            onTextChanged={(change) => setContent(change.text)}
            layout={{
              flex: 1,
              marginHorizontal: spacing.lg,
              marginTop: spacing.md,
              padding: spacing.md,
            }}
            style={{ background: colors.surface, cornerRadius: 18 }}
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

          <View layout={{ marginHorizontal: spacing.lg, marginTop: spacing.md }}>
            <Text fontSize={typography.fontSize.caption} fontWeight="semibold" color={colors.textTertiary}>
              Privacy
            </Text>
            <View layout={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: spacing.sm }}>
              <PillChip label="Lock note" selected={lockEnabled} onPress={toggleLock} />
            </View>
            {lockEnabled ? (
              <View
                layout={{ padding: spacing.lg, marginTop: spacing.sm }}
                style={{ background: colors.surface, cornerRadius: 18 }}
              >
                {noteIsLocked ? (
                  <Text
                    fontSize={typography.fontSize.caption}
                    color={colors.textSecondary}
                    layout={{ marginBottom: spacing.sm }}
                  >
                    Unlocked for this session. Leave the password blank to keep the current one.
                  </Text>
                ) : null}
                <PasswordInput
                  value={password}
                  onChange={setPassword}
                  placeholder={noteIsLocked ? 'New password (optional)' : 'Password'}
                  layout={{ height: 52, paddingHorizontal: spacing.md }}
                  style={{ background: colors.surfaceVariant, cornerRadius: 16 }}
                />
                <PasswordInput
                  value={confirmPassword}
                  onChange={setConfirmPassword}
                  placeholder="Confirm password"
                  layout={{ height: 52, paddingHorizontal: spacing.md, marginTop: spacing.sm }}
                  style={{ background: colors.surfaceVariant, cornerRadius: 16 }}
                />
                {lockError !== '' ? (
                  <Text fontSize={typography.fontSize.caption} color={colors.danger} layout={{ marginTop: spacing.sm }}>
                    {lockError}
                  </Text>
                ) : null}
                {noteIsLocked ? (
                  <View
                    layout={{
                      alignItems: 'center',
                      alignSelf: 'flex-start',
                      paddingVertical: spacing.sm,
                      paddingHorizontal: spacing.lg,
                      marginTop: spacing.md,
                    }}
                    style={{ background: colors.surfaceVariant, cornerRadius: 16 }}
                    gestureRecognizers={[removeLockGesture]}
                  >
                    <Text fontSize={typography.fontSize.body} fontWeight="semibold" color={colors.danger}>
                      Remove password
                    </Text>
                  </View>
                ) : null}
              </View>
            ) : null}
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
        </>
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
