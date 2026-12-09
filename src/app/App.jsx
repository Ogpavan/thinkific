import { Navigate, Route, Routes } from 'react-router-dom'
import AdminLayout from '../components/admin/AdminLayout'
import CategoriesPage from '../features/categories/CategoriesPage'
import CoursesPage from '../features/courses/CoursesPage'
import CourseBuilderPage from '../features/courses/CourseBuilderPage'
import InstructorsPage from '../features/instructors/InstructorsPage'
import NewCoursePage from '../features/courses/NewCoursePage'
import NewInstructorPage from '../features/instructors/NewInstructorPage'
import PlaceholderPage from '../features/placeholder/PlaceholderPage'
import NewStudentPage from '../features/students/NewStudentPage'
import StudentDetailsPage from '../features/students/StudentDetailsPage'
import StudentsPage from '../features/students/StudentsPage'
import WorkshopsPage from '../features/workshops/WorkshopsPage'
import WorkshopEditorPage from '../features/workshops/WorkshopEditorPage'
import NewWorkshopPage from '../features/workshops/NewWorkshopPage'
import SessionsPage from '../features/sessions/SessionsPage'
import NewSessionPage from '../features/sessions/NewSessionPage'
import CertificatesPage from '../features/certificates/CertificatesPage'
import NewCertificatePage from '../features/certificates/NewCertificatePage'
import HomePage from '../features/home/HomePage'
import SettingsPage from '../features/settings/SettingsPage'
import MessagesPage from '../features/messages/MessagesPage'
import AnalyticsPage from '../features/analytics/AnalyticsPage'
import ReportsPage from '../features/reports/ReportsPage'
import PaymentsPage from '../features/payments/PaymentsPage'
import TeamRolesPage from '../features/team/TeamRolesPage'
import AssessmentsPage from '../features/assessments/AssessmentsPage'
import NewAssessmentPage from '../features/assessments/NewAssessmentPage'

const pages = [
  { path: '/dashboard', title: 'Home', description: 'Your learning workspace at a glance.' },
  { path: '/courses', title: 'Courses', description: 'Create and organize learning experiences.' },
  { path: '/categories', title: 'Categories', description: 'Keep your learning library easy to browse.' },
  { path: '/analytics', title: 'Analytics', description: 'Understand learner activity and course performance.' },
  { path: '/reports', title: 'Reports', description: 'Export detailed learning and engagement reports.' },
  { path: '/payments', title: 'Payments', description: 'Review transactions and revenue.' },
  { path: '/team-roles', title: 'Team & Roles', description: 'Manage team access and permissions.' },
  { path: '/students', title: 'Students', description: 'Manage learners and their progress.' },
  { path: '/instructors', title: 'Instructors', description: 'Coordinate the people leading your learning.' },
  { path: '/certificates', title: 'Certificates', description: 'Keep credentials and completions in view.' },
  { path: '/assessments', title: 'Assessments', description: 'Create quizzes and assignments for learners.' },
  { path: '/sessions', title: 'Live Sessions', description: 'Plan and manage live learning sessions.' },
  { path: '/workshops', title: 'Workshops', description: 'Organize collaborative learning events.' },
  { path: '/messages', title: 'Messages', description: 'Keep learner and team communication together.' },
  { path: '/settings', title: 'Settings', description: 'Configure your learning workspace.' },
]

function App() {
  return (
    <Routes>
        <Route element={<AdminLayout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        {pages.map((page) => (
          page.path === '/students'
            ? <Route key={page.path} path={page.path} element={<StudentsPage />} />
            : page.path === '/categories'
              ? <Route key={page.path} path={page.path} element={<CategoriesPage />} />
            : page.path === '/courses'
              ? <Route key={page.path} path={page.path} element={<CoursesPage />} />
            : page.path === '/instructors'
              ? <Route key={page.path} path={page.path} element={<InstructorsPage />} />
            : page.path === '/workshops'
              ? <Route key={page.path} path={page.path} element={<WorkshopsPage />} />
            : page.path === '/sessions'
              ? <Route key={page.path} path={page.path} element={<SessionsPage />} />
            : page.path === '/certificates'
              ? <Route key={page.path} path={page.path} element={<CertificatesPage />} />
            : page.path === '/assessments'
              ? <Route key={page.path} path={page.path} element={<AssessmentsPage />} />
            : page.path === '/dashboard'
              ? <Route key={page.path} path={page.path} element={<HomePage />} />
            : page.path === '/settings'
              ? <Route key={page.path} path={page.path} element={<SettingsPage />} />
            : page.path === '/messages'
              ? <Route key={page.path} path={page.path} element={<MessagesPage />} />
            : page.path === '/analytics'
              ? <Route key={page.path} path={page.path} element={<AnalyticsPage />} />
            : page.path === '/reports'
              ? <Route key={page.path} path={page.path} element={<ReportsPage />} />
            : page.path === '/payments'
              ? <Route key={page.path} path={page.path} element={<PaymentsPage />} />
            : page.path === '/team-roles'
              ? <Route key={page.path} path={page.path} element={<TeamRolesPage />} />
            : <Route
                key={page.path}
                path={page.path}
                element={<PlaceholderPage title={page.title} description={page.description} />}
              />
        ))}
        <Route path="/students/new" element={<NewStudentPage />} />
        <Route path="/students/:studentId" element={<StudentDetailsPage />} />
        <Route path="/instructors/new" element={<NewInstructorPage />} />
        <Route path="/courses/new" element={<NewCoursePage />} />
        <Route path="/courses/:courseId" element={<CourseBuilderPage />} />
        <Route path="/workshops/new" element={<NewWorkshopPage />} />
        <Route path="/workshops/:workshopId" element={<WorkshopEditorPage />} />
        <Route path="/sessions/new" element={<NewSessionPage />} />
        <Route path="/certificates/new" element={<NewCertificatePage />} />
        <Route path="/assessments/new" element={<NewAssessmentPage />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
    </Routes>
  )
}

export default App
