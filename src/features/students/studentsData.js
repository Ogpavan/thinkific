export const students = [
  {
    id: 'student-1',
    initials: 'AS',
    fullName: 'Aarav Sharma',
    status: 'Active',
    amountSpent: '$0.00',
    dateCreated: 'Nov 15, 2026',
    email: 'aarav.sharma@example.com',
    enrollments: 0,
    scheduledEnrollments: 0,
    externalSource: '',
    lastSignIn: 'Nov 15, 2026',
    referredBy: '',
    roles: 'Student',
    signInCount: 2,
  },
]

export function getStudent(studentId) {
  return students.find((student) => student.id === studentId)
}
