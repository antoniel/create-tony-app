// Why a value changed, and a way for the listener to refuse the change.
export interface ChangeDetails<Reason extends string> {
  reason: Reason
  cancel: () => void
}

// Reports a new value to the app first, then keeps it unless the app cancelled or controls it.
export function createChange<Value, Reason extends string>(config: {
  // The value the parent passed, `undefined` while the primitive owns it.
  controlled: () => Value | undefined
  notify: (value: Value, details: ChangeDetails<Reason>) => void
  commit: (value: Value) => void
}) {
  return (value: Value, reason: Reason) => {
    let cancelled = false
    config.notify(value, { reason, cancel: () => (cancelled = true) })
    if (cancelled) return false
    if (config.controlled() === undefined) config.commit(value)
    return true
  }
}
