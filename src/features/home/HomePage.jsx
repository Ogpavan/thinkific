import { Link } from 'react-router-dom'
import Icon from '../../components/Icon'
import Card from '../../components/ui/Card'
import { loadCertificates } from '../certificates/certificatesData'
import { loadCourses } from '../courses/coursesData'
import { loadSessions } from '../sessions/sessionsData'
import { students } from '../students/studentsData'
import { loadWorkshops } from '../workshops/workshopsData'

function HomePage() {
  const courses = loadCourses()
  const sessions = loadSessions()
  const workshops = loadWorkshops()
  const certificates = loadCertificates()
  const events = [...sessions, ...workshops]
  const publishedCourses = courses.filter((course) => course.status === 'Published')
  const draftCourses = courses.filter((course) => course.status !== 'Published')
  const activeStudents = students.filter((student) => student.status === 'Active')
  const publishedEvents = events.filter((event) => event.status === 'Published').length
  const draftEvents = events.length - publishedEvents
  const setup = [
    { label: 'Create your first course', done: courses.length > 0, to: '/courses/new' },
    { label: 'Invite your learners', done: students.length > 0, to: '/students/new' },
    { label: 'Schedule a live session', done: events.length > 0, to: '/sessions/new' },
    { label: 'Create a certificate', done: certificates.length > 0, to: '/certificates/new' },
  ]
  const complete = setup.filter((item) => item.done).length
  const now = new Date()
  const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 18 ? 'Good afternoon' : 'Good evening'
  const today = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(now)
  const metrics = [
    { label: 'Courses', value: courses.length, detail: `${publishedCourses.length} published · ${draftCourses.length} in draft`, action: 'Manage courses', to: '/courses', icon: 'courses' },
    { label: 'Students', value: students.length, detail: `${activeStudents.length} active learners`, action: 'View students', to: '/students', icon: 'students' },
    { label: 'Live events', value: events.length, detail: `${publishedEvents} published · ${draftEvents} in draft`, action: 'Open live sessions', to: '/sessions', icon: 'sessions' },
    { label: 'Certificates', value: certificates.length, detail: 'In your certificate library', action: 'Manage certificates', to: '/certificates', icon: 'certificates' },
  ]

  return (
    <section aria-labelledby="home-heading" className="home-page">
      <header className="app-page-header home-page-header">
        <div>
          <span className="home-date">{today}</span>
          <h2 id="home-heading">{greeting}</h2>
          <p>Here’s what’s happening in your learning workspace.</p>
        </div>
        <Link className="table-button table-button-primary" to="/courses/new">
          <Icon name="plus" size={20} /> Create a course
        </Link>
      </header>

      <div className="home-summary-grid">
        {metrics.map((metric) => (
          <Card as="article" className="home-summary-card" key={metric.label}>
            <div className="home-summary-heading">
              <span aria-hidden="true" className="home-summary-icon"><Icon name={metric.icon} size={20} /></span>
              <span className="home-summary-label">{metric.label}</span>
            </div>
            <strong>{metric.value}</strong>
            <span className="home-summary-detail">{metric.detail}</span>
            <Link to={metric.to}>{metric.action}<span aria-hidden="true">→</span></Link>
          </Card>
        ))}
      </div>

      {complete < setup.length && (
        <Card as="section" className="home-panel home-setup-panel">
          <div className="home-panel-heading">
            <div>
              <h2>Get your workspace ready</h2>
              <span>{complete} of {setup.length} complete</span>
            </div>
            <div aria-label={`${Math.round((complete / setup.length) * 100)}% complete`} className="home-progress-track" role="progressbar" aria-valuemax={setup.length} aria-valuemin="0" aria-valuenow={complete}>
              <i style={{ width: `${(complete / setup.length) * 100}%` }} />
            </div>
          </div>
          <div className="home-setup-list">
            {setup.map((item) => (
              <Link className={item.done ? 'is-done' : ''} key={item.label} to={item.done ? '/dashboard' : item.to}>
                <span aria-hidden="true" className="home-check">{item.done ? '✓' : ''}</span>
                <span className="home-setup-copy"><strong>{item.label}</strong><small>{item.done ? 'Completed' : 'Get started'}</small></span>
              </Link>
            ))}
          </div>
        </Card>
      )}

      <div className="home-dashboard-grid">
        <Card as="section" className="home-panel">
          <div className="home-panel-heading">
            <div><h2>Course publishing</h2><span>Track courses ready for learners.</span></div>
            <Link to="/courses">View all</Link>
          </div>
          <div className="home-course-stats">
            <div><strong>{publishedCourses.length}</strong><span>Published</span></div>
            <div><strong>{draftCourses.length}</strong><span>Drafts to review</span></div>
          </div>
          <div aria-label={`${publishedCourses.length} of ${courses.length} courses published`} className="home-course-progress" role="progressbar" aria-valuemax={courses.length || 1} aria-valuemin="0" aria-valuenow={publishedCourses.length}>
            <span style={{ width: `${courses.length ? (publishedCourses.length / courses.length) * 100 : 0}%` }} />
          </div>
          {courses.length > 0 ? (
            <div className="home-course-list">
              {courses.slice(0, 3).map((course) => (
                <Link key={course.id} to={`/courses/${course.id}`}>
                  <span><strong>{course.title}</strong><small>{course.instructor}</small></span>
                  <span className={`home-course-status ${course.status === 'Published' ? 'is-published' : ''}`}>{course.status}</span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="home-compact-empty"><span>No courses yet</span><Link to="/courses/new">Create your first course</Link></div>
          )}
        </Card>

        <Card as="section" className="home-panel">
          <div className="home-panel-heading">
            <div><h2>Needs attention</h2><span>Keep your learning library moving.</span></div>
            <Link to="/courses">View all</Link>
          </div>
          {draftCourses.length > 0 ? (
            <div className="home-attention-list">
              {draftCourses.slice(0, 3).map((course) => (
                <Link className="home-attention-item" key={course.id} to={`/courses/${course.id}`}>
                  <span aria-hidden="true" className="home-status-dot" />
                  <span><strong>{course.title}</strong><small>Draft course · Finish setup before publishing.</small></span>
                  <span className="home-action-label">Review</span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="home-positive-state"><strong>You’re all caught up</strong><span>Important tasks will appear here.</span></div>
          )}
        </Card>

        <Card as="section" className="home-panel">
          <div className="home-panel-heading">
            <div><h2>Upcoming events</h2><span>Live sessions and workshops.</span></div>
            <Link to="/sessions">View calendar</Link>
          </div>
          {events.length > 0 ? (
            <div className="home-event-list">
              {events.slice(0, 3).map((event) => (
                <Link to={event.type === 'Workshop' ? '/workshops' : '/sessions'} key={event.id}>
                  <span>{event.type || 'Live session'}</span><strong>{event.title}</strong><small>{event.date || 'Date to be confirmed'}</small>
                </Link>
              ))}
            </div>
          ) : (
            <div className="home-compact-empty"><span>No events scheduled</span><Link to="/sessions/new">Schedule a live session</Link></div>
          )}
        </Card>

        <Card as="section" className="home-panel">
          <div className="home-panel-heading">
            <div><h2>Recent learners</h2><span>People in your workspace.</span></div>
            <Link to="/students">View all</Link>
          </div>
          {students.length > 0 ? (
            <div className="home-learner-list">
              {students.slice(0, 3).map((student) => (
                <Link key={student.id} to={`/students/${student.id}`}>
                  <span aria-hidden="true" className="student-avatar">{student.initials}</span>
                  <span><strong>{student.fullName}</strong><small>{student.email}</small></span>
                  <span className="home-learner-status">{student.status}</span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="home-compact-empty"><span>No learners yet</span><Link to="/students/new">Invite a learner</Link></div>
          )}
        </Card>
      </div>
    </section>
  )
}

export default HomePage
