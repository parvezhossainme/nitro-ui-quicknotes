#!/usr/bin/env bash
set -euo pipefail

# Make sure Bun is on PATH (installed to ~/.bun/bin).
export PATH="$HOME/.bun/bin:$PATH"

# Make the SDK's bundled CMake/Ninja available to the toolchain check and build.
if [[ -n "${ANDROID_HOME:-}" ]]; then
  export PATH="$ANDROID_HOME/cmake/3.22.1/bin:$PATH"
fi

# Resolve the project root (where this script lives).
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT"

usage() {
  cat <<'EOF'
Quick Notes — run helper

Usage:
  ./run.sh                 start the dev server
  ./run.sh android         build & run on a connected device/emulator
  ./run.sh typecheck       run the TypeScript check
  ./run.sh install         install dependencies (runs nitro-ui prepare)

Options for "android":
  --device <serial>   target a specific adb device
  --release           build a release instead of debug
EOF
}

require_bun() {
  if ! command -v bun >/dev/null 2>&1; then
    echo "error: bun is not installed." >&2
    echo "       install it from https://bun.com/docs/installation" >&2
    exit 1
  fi
}

check_android_tools() {
  local missing=()

  command -v adb >/dev/null 2>&1 || missing+=("adb (Android platform-tools)")
  [[ -n "${ANDROID_HOME:-}" ]] || missing+=("ANDROID_HOME (Android SDK)")
  command -v cmake >/dev/null 2>&1 || missing+=("CMake 3.22.1")
  command -v ninja >/dev/null 2>&1 || missing+=("Ninja")

  if ! command -v java >/dev/null 2>&1; then
    missing+=("JDK 17")
  else
    local major
    major="$(java -version 2>&1 | sed -n 's/.*version "\([0-9]*\).*/\1/p')"
    if [[ "${major:-}" != "17" ]]; then
      missing+=("JDK 17 (found JDK ${major:-unknown})")
    fi
  fi

  if [[ ${#missing[@]} -gt 0 ]]; then
    echo "error: Android toolchain is incomplete:" >&2
    printf '       - %s\n' "${missing[@]}" >&2
    echo >&2
    echo "Arch Linux quick install:" >&2
    echo "  sudo pacman -S jdk17-openjdk cmake ninja android-tools" >&2
    echo "  # then install Android SDK 36 + NDK 29.0.14206865 and set ANDROID_HOME" >&2
    exit 1
  fi
}

if [[ "${1:-}" == "-h" || "${1:-}" == "--help" ]]; then
  usage
  exit 0
fi

command="${1:-start}"
shift || true

device=""
release=0

while [[ $# -gt 0 ]]; do
  case "$1" in
    --device)
      device="${2:-}"
      [[ -n "$device" ]] || { echo "error: --device needs a serial" >&2; exit 1; }
      shift 2
      ;;
    --release)
      release=1
      shift
      ;;
    *)
      echo "error: unknown argument: $1" >&2
      usage
      exit 1
      ;;
  esac
done

case "$command" in
  start)
    require_bun
    exec bun run start
    ;;
  android)
    require_bun
    check_android_tools

    if [[ -z "$device" ]]; then
      mapfile -t devices < <(adb devices | awk 'NR>1 && $2=="device" {print $1}')
      if [[ ${#devices[@]} -eq 0 ]]; then
        echo "error: no connected Android device/emulator found." >&2
        echo "       start an emulator or enable USB debugging, then re-run." >&2
        exit 1
      fi
      if [[ ${#devices[@]} -gt 1 ]]; then
        echo "Multiple devices found — pass --device <serial>:" >&2
        printf '  %s\n' "${devices[@]}" >&2
        exit 1
      fi
      device="${devices[0]}"
    fi

    echo "Running on device: $device"
    if [[ "$release" -eq 1 ]]; then
      exec bun run android --device "$device" --release
    else
      exec bun run android --device "$device"
    fi
    ;;
  typecheck)
    require_bun
    exec bun run typecheck
    ;;
  install)
    require_bun
    exec bun install
    ;;
  *)
    usage
    exit 1
    ;;
esac
