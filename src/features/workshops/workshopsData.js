const STORAGE_KEY = 'skillspardha-workshops'

export function loadWorkshops() {
  if (typeof window === 'undefined') return []

  try {
    const saved = window.sessionStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
}

export function addWorkshop(workshop) {
  const workshops = [...loadWorkshops(), workshop]
  if (typeof window !== 'undefined') window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(workshops))
  return workshops
}

export function getWorkshop(workshopId) {
  return loadWorkshops().find((workshop) => workshop.id === workshopId)
}

export function updateWorkshop(workshopId, changes) {
  const workshops = loadWorkshops().map((workshop) => (
    workshop.id === workshopId ? { ...workshop, ...changes } : workshop
  ))
  if (typeof window !== 'undefined') window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(workshops))
  return workshops.find((workshop) => workshop.id === workshopId)
}
