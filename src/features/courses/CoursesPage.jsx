import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Icon from '../../components/Icon'
import Tabs from '../../components/ui/Tabs'
import { loadCourses } from './coursesData'
import Card from '../../components/ui/Card'

const statusOptions = ['All statuses', 'Published', 'Draft']
const categoryOptions = ['All categories', 'Business & Leadership', 'Digital Marketing']

function CourseCard({ course, onAction }) {
  const format = course.courseType === 'cohort-based' ? 'Cohort-based' : course.courseType === 'blended' ? 'Blended' : 'Self-paced'
  return (
    <Card as="article" className="course-card">
      <div className="course-card-image">
        <input aria-label={`Select ${course.title}`} type="checkbox" />
        <Icon name="courses" size={52} />
      </div>
      <div className="course-card-body">
        <h3>{course.title}</h3>
        <p>{course.instructor}</p>
        <span className="course-format-badge">{format}</span>
        <div className="course-card-footer">
          <span className={`course-status course-status-${course.status.toLowerCase()}`}>{course.status}</span>
          <div className="course-actions">
            <button aria-label={`Actions for ${course.title}`} onClick={() => onAction(course)} type="button">
              <Icon name="more" size={20} />
            </button>
          </div>
        </div>
      </div>
    </Card>
  )
}

function CoursesPage() {
  const navigate = useNavigate()
  const [courses] = useState(loadCourses)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All statuses')
  const [categoryFilter, setCategoryFilter] = useState('All categories')
  const [layout, setLayout] = useState('grid')
  const [showFilters, setShowFilters] = useState(false)
  const [notice, setNotice] = useState('')

  const filteredCourses = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return courses.filter((course) => {
      const matchesQuery = !normalizedQuery
        || course.title.toLowerCase().includes(normalizedQuery)
        || course.instructor.toLowerCase().includes(normalizedQuery)
      const matchesStatus = statusFilter === 'All statuses' || course.status === statusFilter
      const matchesCategory = categoryFilter === 'All categories' || course.category === categoryFilter
      return matchesQuery && matchesStatus && matchesCategory
    })
  }, [categoryFilter, courses, query, statusFilter])

  return (
    <section aria-labelledby="courses-heading" className="courses-page">
      <header className="app-page-header courses-page-header">
        <h2 id="courses-heading">Courses</h2>
        <button className="table-button table-button-primary" onClick={() => navigate('/courses/new')} type="button">
          <Icon name="plus" size={20} />
          New course
        </button>
      </header>

      <Tabs ariaLabel="Course views" className="courses-tabs" items={[{ id: 'courses', label: 'Courses', href: '/courses' }, { id: 're-order', label: 'Re-order', onSelect: () => setNotice('Course re-ordering will be available from the course library.') }, { id: 'archived', label: 'Archived', onSelect: () => setNotice('Archived courses will appear here when a course is archived.') }]} mode="navigation" value="courses" />

      <div className="courses-toolbar">
        <label className="courses-search">
          <span className="sr-only">Search courses</span>
          <Icon name="search" size={24} />
          <input onChange={(event) => setQuery(event.target.value)} placeholder="Search courses" type="search" value={query} />
        </label>
        <button aria-expanded={showFilters} className="courses-filter-button" onClick={() => setShowFilters((current) => !current)} type="button">
          <Icon name="filter" size={20} />
          Filters
        </button>
        <div aria-label="Layout" className="courses-layout-toggle" role="group">
          <button aria-pressed={layout === 'grid'} className={layout === 'grid' ? 'is-active' : ''} onClick={() => setLayout('grid')} type="button">
            <Icon name="categories" size={18} />
            Grid
          </button>
          <button aria-pressed={layout === 'list'} className={layout === 'list' ? 'is-active' : ''} onClick={() => setLayout('list')} type="button">
            <Icon name="columnsOutline" size={18} />
            List
          </button>
        </div>
        <button className="courses-player-settings" onClick={() => setNotice('Player settings are available from the learning content settings.')} type="button">
          Player Settings
          <Icon name="nextPage" size={18} />
        </button>
      </div>

      {showFilters && (
        <Card as="div" aria-label="Course filters" className="courses-filters-panel">
          <label>
            Status
            <select onChange={(event) => setStatusFilter(event.target.value)} value={statusFilter}>
              {statusOptions.map((status) => <option key={status}>{status}</option>)}
            </select>
          </label>
          <label>
            Category
            <select onChange={(event) => setCategoryFilter(event.target.value)} value={categoryFilter}>
              {categoryOptions.map((category) => <option key={category}>{category}</option>)}
            </select>
          </label>
          <button onClick={() => { setStatusFilter('All statuses'); setCategoryFilter('All categories') }} type="button">Reset filters</button>
        </Card>
      )}

      {notice && (
        <div className="courses-notice" role="status">
          <span>{notice}</span>
          <button aria-label="Dismiss notification" onClick={() => setNotice('')} type="button"><Icon name="close" size={16} /></button>
        </div>
      )}

      <div className={`courses-results courses-results-${layout}`}>
        {filteredCourses.length > 0 ? filteredCourses.map((course) => (
          <CourseCard key={course.id} course={course} onAction={(selectedCourse) => setNotice(`Actions for ${selectedCourse.title} are ready for the course workflow.`)} />
        )) : <div className="courses-empty">No courses found</div>}
      </div>

      <footer className="courses-pagination">
        <label>
          Page Size:
          <select aria-label="Page Size" defaultValue="25">
            <option>25</option>
            <option>50</option>
            <option>100</option>
          </select>
        </label>
        <span>1 to {filteredCourses.length} of {filteredCourses.length}</span>
        <span className="courses-page-count">Page 1 of 1</span>
      </footer>
    </section>
  )
}

export default CoursesPage
