import { useMemo, useSyncExternalStore } from 'react'
import { useRootContext } from 'nitro-ui-renderer'

export interface WindowSize {
  width: number
  height: number
}

export function useWindowSize(): WindowSize {
  const controller = useRootContext()
  const store = useMemo(() => {
    const frame = controller.view.getFrame()
    let snapshot: WindowSize = { width: frame.width, height: frame.height }
    return {
      getSnapshot: () => snapshot,
      subscribe: (onChange: () => void) => {
        const subscription = controller.addOnSizeChangedListener((size) => {
          snapshot = { width: size.width, height: size.height }
          onChange()
        })
        return () => subscription.remove()
      },
    }
  }, [controller])
  return useSyncExternalStore(store.subscribe, store.getSnapshot)
}
