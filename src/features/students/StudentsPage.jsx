import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import DataTable from '../../components/table/DataTable'
import TableSearch from '../../components/table/TableSearch'
import Icon from '../../components/Icon'
import { students } from './studentsData'
import Card from '../../components/ui/Card'

const bookmarkOptions = [
  'Students Needing Encouragement',
  'Free Student Accounts',
  'Inactive Student Accounts',
]

const columns = [
  {
    key: 'fullName',
    header: 'Full name',
    width: 200,
    sticky: true,
    render: (student) => (
      <Link className="student-name-cell" to={`/students/${student.id}`}>
        <span aria-hidden="true" className="student-avatar">{student.initials}</span>
        <span>{student.fullName}</span>
      </Link>
    ),
  },
  {
    key: 'status',
    header: 'Status',
    width: 130,
    render: (student) => <span className={`student-status student-status-${student.status.toLowerCase()}`}>{student.status}</span>,
  },
  { key: 'amountSpent', header: 'Amount spent', width: 130 },
  { key: 'dateCreated', header: 'Date created', width: 130, sort: 'desc' },
  {
    key: 'email',
    header: 'Email',
    width: 200,
    render: (student) => <a href={`mailto:${student.email}`}>{student.email}</a>,
  },
  { key: 'enrollments', header: 'Enrollments', width: 120 },
  { key: 'scheduledEnrollments', header: 'Scheduled enrollments', width: 160 },
  { key: 'externalSource', header: 'External source', width: 140 },
  { key: 'lastSignIn', header: 'Last sign in', width: 130 },
  { key: 'referredBy', header: 'Referred by', width: 140 },
  { key: 'roles', header: 'Roles', width: 140 },
  { key: 'signInCount', header: 'Sign in count', width: 120 },
]

function ActionButton({ children, icon, iconAfter = false, onClick, variant = 'secondary', ...props }) {
  return (
    <button className={`table-button table-button-${variant} ${iconAfter ? 'table-button-icon-after' : 'table-button-icon-before'}`} onClick={onClick} type="button" {...props}>
      {iconAfter ? <span>{children}</span> : icon && <Icon name={icon} size={20} />}
      {!iconAfter && <span>{children}</span>}
      {iconAfter && icon && <Icon name={icon} size={20} />}
    </button>
  )
}

function StudentsPage() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [selectedIds, setSelectedIds] = useState([])
  const [statusFilter, setStatusFilter] = useState('All')
  const [visibleColumnKeys, setVisibleColumnKeys] = useState(() => columns.map((column) => column.key))
  const [openPanel, setOpenPanel] = useState(null)
  const [notice, setNotice] = useState('')
  const [bookmarkQuery, setBookmarkQuery] = useState('')
  const [savedBookmarks, setSavedBookmarks] = useState(bookmarkOptions)
  const [openRowActions, setOpenRowActions] = useState(null)

  useEffect(() => {
    const closeActionPanelsOnOutsideClick = (event) => {
      if (event.target?.closest?.('.students-view-actions, .table-filter-panel, .table-columns-panel')) return
      setOpenPanel(null)
    }

    document.addEventListener('pointerdown', closeActionPanelsOnOutsideClick)
    return () => document.removeEventListener('pointerdown', closeActionPanelsOnOutsideClick)
  }, [])

  const filteredStudents = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return students.filter((student) => {
      const matchesQuery = !normalizedQuery
        || student.fullName.toLowerCase().includes(normalizedQuery)
        || student.email.toLowerCase().includes(normalizedQuery)
      const matchesStatus = statusFilter === 'All' || student.status === statusFilter
      return matchesQuery && matchesStatus
    })
  }, [query, statusFilter])

  const visibleColumns = columns.map((column) => ({
    ...column,
    visible: visibleColumnKeys.includes(column.key),
  }))

  const showNotice = (message) => {
    setNotice(message)
    setOpenPanel(null)
  }

  const exportStudents = () => {
    const header = columns.map((column) => column.header).join(',')
    const body = filteredStudents.map((student) => columns.map((column) => JSON.stringify(student[column.key] ?? '')).join(',')).join('\n')
    const blob = new Blob([`${header}\n${body}`], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'skillspardha-students.csv'
    link.click()
    URL.revokeObjectURL(url)
    setOpenPanel(null)
  }

  const toggleColumn = (key) => {
    setVisibleColumnKeys((current) => current.includes(key)
      ? current.filter((columnKey) => columnKey !== key)
      : [...current, key])
  }

  return (
    <section aria-labelledby="students-heading" className="table-page">
      <div className="app-page-header table-page-header">
        <h2 id="students-heading">Students</h2>
        <div className="table-page-actions">
          <ActionButton onClick={() => showNotice('Import is not available until a student source is connected.')}>Import students</ActionButton>
          <ActionButton icon="plus" onClick={() => navigate('/students/new')} variant="primary">Create student</ActionButton>
        </div>
      </div>

      <Card as="div" className="students-list-panel">
        <div className="students-controls">
          <TableSearch
            className="students-search"
            label="Search students"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name or email — enter at least 3 characters to see results"
            value={query}
          />
          <div className="students-view-actions">
            <ActionButton aria-expanded={openPanel === 'filters'} icon="filter" iconAfter onClick={() => setOpenPanel(openPanel === 'filters' ? null : 'filters')}>Filters</ActionButton>
            <ActionButton aria-expanded={openPanel === 'columns'} icon="columns" iconAfter onClick={() => setOpenPanel(openPanel === 'columns' ? null : 'columns')}>Columns</ActionButton>
            <div className="table-bookmarks-wrap">
              <ActionButton aria-expanded={openPanel === 'bookmarks'} icon="bookmark" onClick={() => setOpenPanel(openPanel === 'bookmarks' ? null : 'bookmarks')}>Bookmarks</ActionButton>
              {openPanel === 'bookmarks' && (
                <div aria-label="Bookmarks" className="table-bookmarks-menu">
                  <strong>Bookmarks</strong>
                  <label className="table-bookmarks-search">
                    <span className="sr-only">Search bookmarks</span>
                    <Icon name="search" size={24} />
                    <input onChange={(event) => setBookmarkQuery(event.target.value)} placeholder="Search bookmarks..." type="search" value={bookmarkQuery} />
                  </label>
                  <div className="table-bookmarks-list">
                    {savedBookmarks.filter((bookmark) => bookmark.toLowerCase().includes(bookmarkQuery.trim().toLowerCase())).map((bookmark) => (
                      <div className="table-bookmark-row" key={bookmark}>
                        <span>{bookmark}</span>
                        <button onClick={() => setSavedBookmarks((current) => current.filter((item) => item !== bookmark))} type="button">Hide bookmark</button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <ActionButton icon="export" iconAfter onClick={exportStudents}>Export</ActionButton>
          </div>
        </div>

        {openPanel === 'filters' && (
          <div aria-label="Filter students" className="table-filter-panel">
            <div className="table-panel-heading">
              <strong>Filter</strong>
              <button aria-label="Close filters" onClick={() => setOpenPanel(null)} type="button"><Icon name="close" size={16} /></button>
            </div>
            <div className="table-filter-row">
              <label>
                Filter
                <select aria-label="Filter field" defaultValue="status">
                  <option value="status">Status</option>
                </select>
              </label>
              <label>
                Select
                <select aria-label="Filter value" onChange={(event) => setStatusFilter(event.target.value)} value={statusFilter}>
                  <option>All</option>
                  <option>Active</option>
                  <option>Inactive</option>
                </select>
              </label>
            </div>
            <button className="table-add-filter-button" onClick={() => showNotice('Choose a filter field to add another condition.')} type="button"><Icon name="plus" size={16} />Add Filter</button>
          </div>
        )}

        {openPanel === 'columns' && (
          <aside aria-label="Choose columns" className="table-columns-panel">
            <div className="table-panel-heading">
              <strong>Columns</strong>
              <button aria-label="Close columns" onClick={() => setOpenPanel(null)} type="button"><Icon name="close" size={16} /></button>
            </div>
            <label className="table-columns-search">
              <span className="sr-only">Search columns</span>
              <input placeholder="Search..." type="search" />
            </label>
            <div className="table-columns-list">
              {columns.map((column) => (
                <label key={column.key}>
                  <input
                    checked={visibleColumnKeys.includes(column.key)}
                    disabled={column.sticky}
                    onChange={() => toggleColumn(column.key)}
                    type="checkbox"
                  />
                  {column.header}
                </label>
              ))}
            </div>
          </aside>
        )}

        {selectedIds.length > 0 && (
          <div className="data-table-toolbar" aria-label="Selected student actions">
            <ActionButton icon="mail" onClick={() => showNotice(`Email queued for ${selectedIds.length} student${selectedIds.length > 1 ? 's' : ''}.`)}>Email</ActionButton>
            <ActionButton icon="enroll" onClick={() => showNotice('Enrollment action is ready for the selected students.')}>Enroll</ActionButton>
            <ActionButton icon="unenroll" onClick={() => showNotice('Unenrollment action is ready for the selected students.')}>Unenroll</ActionButton>
            <ActionButton icon="more" onClick={() => showNotice('More student actions will be added with the student workflows.')}>More actions</ActionButton>
          </div>
        )}

        {notice && (
          <div className="table-notice" role="status">
            <span>{notice}</span>
            <button aria-label="Dismiss notice" onClick={() => setNotice('')} type="button"><Icon name="close" size={16} /></button>
          </div>
        )}

        <DataTable
          columns={visibleColumns}
          getRowId={(student) => student.id}
          onColumnAction={(action) => {
            if (action === 'chooseColumns') setOpenPanel('columns')
            if (action === 'reset') setVisibleColumnKeys(columns.map((column) => column.key))
          }}
          onSelectionChange={setSelectedIds}
          renderRowActions={(student) => (
            <div className="row-actions">
              <button aria-label={`Actions for ${student.fullName}`} className="row-action-button" onClick={() => setOpenRowActions(openRowActions === student.id ? null : student.id)} type="button">
                <Icon name="more" size={20} />
              </button>
              {openRowActions === student.id && (
                <div className="row-actions-menu">
                  <button onClick={() => navigate(`/students/${student.id}`)} type="button">View student</button>
                  <button onClick={() => showNotice(`Message action for ${student.fullName}.`)} type="button">Message student</button>
                </div>
              )}
            </div>
          )}
          rows={filteredStudents}
          selectedIds={selectedIds}
        />
      </Card>
    </section>
  )
}

export default StudentsPage
