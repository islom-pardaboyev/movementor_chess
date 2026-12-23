export function authGate<U>(subscribe: (cb: (user: U | null) => void) => () => void, current: () => U | null) {
  const listeners = new Set<(user: U | null) => void>()
  let held = false
  return {
    watch(cb: (user: U | null) => void) {
      listeners.add(cb)
      const stop = subscribe((user) => {
        if (!held) cb(user)
      })
      return () => {
        listeners.delete(cb)
        stop()
      }
    },
    async hold<T>(run: () => Promise<T>): Promise<T> {
      held = true
      try {
        return await run()
      } finally {
        held = false
        listeners.forEach((cb) => cb(current()))
      }
    },
  }
}
