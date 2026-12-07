# Quick Notes

A native Android notes app built with **NitroUI**, React, and TypeScript. Quick Notes stores everything on-device with MMKV — no backend, no accounts, no internet dependency.

## Features

- Create, edit, and delete notes
- Pin and unpin notes
- Pinned notes always sort first; everything else sorts by most recently updated
- Full-text search across titles and content
- Automatic updated timestamps with relative dates
- Empty-note validation (Save is disabled until there is a title or content)
- Delete confirmation dialog
- Light and dark themes (follows the system setting)
- Native Android interactions: predictive back gesture, edge-to-edge layout, safe-area handling, and keyboard-aware editor
- Local persistence that survives restarts, with safe handling of malformed data

## Technology stack

- **[NitroUI](https://nitro-ui.com)** (`nitro-ui-renderer` 0.4.0) — native Android/iOS rendering from React
- **[nitro-ui-navigation](https://nitro-ui.com/docs/navigation)** 0.4.0 — native stack navigation (AndroidX Fragments)
- **[nitro-mmkv](https://nitro-ui.com/docs/storage)** 0.4.0 — synchronous MMKV on-device storage
- **React** 19.3.0 and **TypeScript** 7 (strict mode)

## Prerequisites

For Android development, the NitroUI toolchain requires:

| Tool | Version |
|---|---|
| Bun | latest |
| JDK | 17 |
| Android SDK | 36 |
| NDK | 29.0.14206865 |
| CMake | 3.22.1 |
| Ninja | latest |
| Python | 3 |
| Device | Emulator or device running API 26+ |

Set `ANDROID_HOME` to your SDK directory and add its `platform-tools` directory to `PATH`.

## Installation

```sh
# Install Bun (https://bun.com/docs/installation), then:
bun install
```

`bun install` runs `nitro-ui prepare` automatically, which discovers native modules (including `nitro-mmkv`) and regenerates the autolinking configuration.

## Development commands

```sh
bun run typecheck          # TypeScript check (tsc --noEmit)
bun run start              # Start the dev server, press "a" for Android
bun run android --device <adb-serial>   # Build and run on a specific device/emulator
bun run ios --device <simulator-UDID>   # Build and run on iOS (if needed)
```

## Android build instructions

Debug build and install on a connected device/emulator:

```sh
adb devices
bun run android --device <adb-serial>
```

Build-only (no device):

```sh
bun run android --build-only
```

Release build:

```sh
bun run android --build-only --release
```

The generated Android project lives in `android/` (application ID `com.example.quicknotes`, `minSdk 26`, `compileSdk 36`). Open it in Android Studio to build and run, or use the CLI commands above. Release signing uses the checked-in `android/app/debug.keystore` for convenience; replace it with a real keystore before publishing.

## Architecture

```
src/
  App.tsx                  # Stack navigator + NotesProvider
  index.tsx                # registerApp(App) entry point

  components/              # Presentational, reusable UI
    NoteCard.tsx           # A note card (title, snippet, timestamp, pin)
    SearchBar.tsx          # Search input with a clear button
    EmptyState.tsx         # Centered empty-state message
    ConfirmDialog.tsx      # Modal confirmation dialog

  screens/
    HomeScreen.tsx         # List, search, sections, FAB
    EditorScreen.tsx       # Create/edit note, delete

  hooks/
    useNotes.tsx           # NotesProvider + useNotes() (state + persistence)

  storage/
    noteStorage.ts         # MMKV-backed load/save with validation

  theme/
    colors.ts              # Light/dark palettes + useTheme()
    spacing.ts             # Spacing scale
    typography.ts          # Font sizes, weights, line heights

  types/
    note.ts                # Note model
    navigation.ts          # Route map types

  utils/
    id.ts                  # Unique ID generator
    date.ts                # Relative/absolute date formatting
```

### Data model

```ts
interface Note {
  id: string
  title: string
  content: string
  createdAt: number
  updatedAt: number
  isPinned: boolean
}
```

### Data flow

1. `NotesProvider` owns a `Note[]` in React state, loaded once from MMKV on mount.
2. Every mutation (create/update/delete/pin) updates state, and a `useEffect` persists the new array back to MMKV.
3. Screens consume state through the `useNotes()` hook, keeping UI, business logic, and persistence separated.

### Persistence

Notes are serialized to a single JSON string under the `notes` key of an MMKV store (`id: "quick-notes"`). On load, malformed entries are filtered out and the store is read defensively. Writes are synchronous and throw on failure; the provider logs persistence errors rather than swallowing them silently.

## Known limitations

- The app targets Android. The starter also generates an `ios/` project, which is left as-is but is not the focus of this build.
- Outset `boxShadow` rendering requires Android API 31+; on older devices cards fall back to their border (graceful degradation).
- Search is case-insensitive substring matching over title and content (no fuzzy matching).
- Notes are stored unencrypted (MMKV default), scoped to the app's private data directory.
