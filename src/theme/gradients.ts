import type { LinearGradientBackground } from 'nitro-ui-renderer'

export function linearGradient(
  colors: string[],
  start = { x: 0, y: 0 },
  end = { x: 1, y: 1 },
): LinearGradientBackground {
  return { type: 'linear-gradient', colors, start, end }
}
