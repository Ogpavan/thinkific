const STORAGE_KEY = 'skillspardha-live-sessions'

export function loadSessions() {
  if (typeof window === 'undefined') return []
  try {
    const saved = window.sessionStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
}

export function addSession(session) {
  const sessions = [...loadSessions(), session]
  if (typeof window !== 'undefined') window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(sessions))
  return sessions
}
