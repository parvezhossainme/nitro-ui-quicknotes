# Changelog

All notable changes to QuickNotes are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.3.0] - 2026-12-08

### Added

- Tap anywhere on a note card to open it.
- Per-note password protection: lock a note when creating it or later, with AES-256 encryption at rest.

## [1.1.0] - 2026-12-07

### Added

- Complete visual redesign with a soft pastel design system (lavender, pink, peach, mint, and light blue).
- New bottom navigation with Home, Categories, Favorites, and Settings tabs.
- Categories screen with per-category note counts and filtering.
- Favorites screen for starred notes.
- Settings screen with Light / Dark / System theme selection, app info, local data info, and a "Clear all notes" action.
- App opening (splash) transition and a smooth modal-sheet transition when opening a note.
- New app logo and adaptive Android launcher icon.
- Developer info section ("Developed by parvezhossainme").
- Responsive one- and two-column note card layouts.

### Changed

- Renamed the application/package identifier to `com.parvezhossainme.quicknotes`.
- Reworked notes to use categories and favorites instead of a pinned flag.
- Note cards now show the category, favorite state, and a relative timestamp.

### Fixed

- Dark-mode text inputs in the editor and search now use a readable surface so typed text is visible.

## [1.0.0] - 2026-12-07

### Added

- Initial Android release.
- Create, edit, and delete notes.
- Pin and unpin notes with pinned-first sorting.
- Full-text search across titles and content.
- Light and dark themes.
- On-device persistence with MMKV.
