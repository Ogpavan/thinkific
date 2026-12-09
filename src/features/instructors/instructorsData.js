const STORAGE_KEY = 'skillspardha-instructors'

const defaultInstructors = [
  {
    id: 'instructor-1',
    initials: 'PM',
    fullName: 'Priya Mehta',
    email: 'priya.mehta@example.com',
    role: 'Lead instructor',
    access: 'Full access',
    memberType: 'Instructor',
    dateAdded: 'Nov 15, 2026',
    lastSignIn: 'Nov 15, 2026',
  },
]

export function loadInstructors() {
  if (typeof window === 'undefined') return defaultInstructors

  try {
    const saved = window.sessionStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : defaultInstructors
  } catch {
    return defaultInstructors
  }
}

export function saveInstructors(instructors) {
  if (typeof window !== 'undefined') {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(instructors))
  }
}

export function addInstructor(instructor) {
  const instructors = loadInstructors()
  const nextInstructors = [...instructors, instructor]
  saveInstructors(nextInstructors)
  return nextInstructors
}
