const STORAGE_KEY = 'skillspardha-courses'

const defaultCourses = [
  {
    id: 'course-leadership-foundations',
    title: 'Leadership Foundations',
    courseType: 'self-paced',
    instructor: 'Priya Mehta',
    status: 'Draft',
    category: 'Business & Leadership',
    chapters: [
      {
        id: 'chapter-leadership-1',
        title: 'Getting started',
        lessons: [
          { id: 'lesson-leadership-1', title: 'Welcome to the course', content: '' },
          { id: 'lesson-leadership-2', title: 'What you will learn', content: '' },
        ],
      },
    ],
  },
  {
    id: 'course-digital-marketing',
    title: 'Digital Marketing Essentials',
    courseType: 'self-paced',
    instructor: 'Priya Mehta',
    status: 'Published',
    category: 'Digital Marketing',
    chapters: [
      {
        id: 'chapter-marketing-1',
        title: 'Marketing foundations',
        lessons: [
          { id: 'lesson-marketing-1', title: 'Know your audience', content: '' },
          { id: 'lesson-marketing-2', title: 'Shape your message', content: '' },
        ],
      },
    ],
  },
]

export function loadCourses() {
  if (typeof window === 'undefined') return defaultCourses

  try {
    const saved = window.sessionStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : defaultCourses
  } catch {
    return defaultCourses
  }
}

export function addCourse(course) {
  const nextCourses = [...loadCourses(), course]
  saveCourses(nextCourses)
  return nextCourses
}

export function getCourse(courseId) {
  return loadCourses().find((course) => course.id === courseId)
}

export function updateCourse(courseId, changes) {
  const nextCourses = loadCourses().map((course) => (
    course.id === courseId ? { ...course, ...changes } : course
  ))
  saveCourses(nextCourses)
  return nextCourses.find((course) => course.id === courseId)
}

function saveCourses(courses) {
  if (typeof window !== 'undefined') {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(courses))
  }
}
