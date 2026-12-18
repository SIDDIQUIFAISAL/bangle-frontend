// Small wrappers around localStorage that never throw (private mode, full storage, bad data).

export const readStored = (key, fallback) => {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export const writeStored = (key, value) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Saving is a convenience; the page keeps working without it.
  }
}
