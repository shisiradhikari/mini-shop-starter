/** Reads something this browser saved. Broken or blocked storage gives null. */
export function readSaved(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null')
  } catch {
    return null
  }
}

/** Saves a value in this browser. Give null to delete it. */
export function writeSaved(key: string, value: unknown) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage can be full or blocked. The page still works until it closes.
  }
}
