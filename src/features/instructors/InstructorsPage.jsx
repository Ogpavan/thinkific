import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import DataTable from '../../components/table/DataTable'
import TableSearch from '../../components/table/TableSearch'
import Icon from '../../components/Icon'
import { loadInstructors } from './instructorsData'
import Card from '../../components/ui/Card'

const columns = [
  {
    key: 'fullName',
    header: 'Full name',
    width: 200,
    sticky: true,
    render: (instructor) => (
      <span className="student-name-cell">
        <span aria-hidden="true" className="student-avatar">{instructor.initials}</span>
        <span className="instructor-name">{instructor.fullName}</span>
      </span>
    ),
  },
  {
    key: 'email',
    header: 'Email',
    width: 240,
    render: (instructor) => <a href={`mailto:${instructor.email}`}>{instructor.email}</a>,
  },
  { key: 'role', header: 'Role', width: 150 },
  { key: 'access', header: 'Access', width: 140 },
  {
    key: 'memberType',
    header: 'Member type',
    width: 150,
    render: (instructor) => <span className="instructor-member-type">{instructor.memberType}</span>,
  },
  { key: 'dateAdded', header: 'Date added', width: 130 },
  { key: 'lastSignIn', header: 'Last sign in', width: 130 },
]

function SummaryCard({ badge, children, count, progress, title }) {
  return (
    <Card as="article" className="instructor-summary-card">
      <div className="instructor-summary-card-heading">
        <span>{title}</span>
        <span className="instructor-summary-badge">{badge}</span>
      </div>
      <strong>{count}</strong>
      <div aria-hidden="true" className="instructor-summary-track">
        <span style={{ width: `${progress}%` }} />
      </div>
      <p>{children}</p>
    </Card>
  )
}

function InstructorsPage() {
  const navigate = useNavigate()
  const [instructors] = useState(loadInstructors)
  const [query, setQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState('All roles')
  const [typeFilter, setTypeFilter] = useState('All member types')
  const [selectedIds, setSelectedIds] = useState([])
  const [openRowActions, setOpenRowActions] = useState(null)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    const closeMenu = (event) => {
      if (!event.target?.closest?.('.row-actions')) setOpenRowActions(null)
    }

    document.addEventListener('pointerdown', closeMenu)
    return () => document.removeEventListener('pointerdown', closeMenu)
  }, [])

  const filteredInstructors = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return instructors.filter((instructor) => {
      const matchesQuery = !normalizedQuery
        || instructor.fullName.toLowerCase().includes(normalizedQuery)
        || instructor.email.toLowerCase().includes(normalizedQuery)
      const matchesRole = roleFilter === 'All roles' || instructor.role === roleFilter
      const matchesType = typeFilter === 'All member types' || instructor.memberType === typeFilter
      return matchesQuery && matchesRole && matchesType
    })
  }, [instructors, query, roleFilter, typeFilter])

  const licenseLimit = 6
  const availableLicenses = Math.max(0, licenseLimit - instructors.length)
  const leadInstructorCount = instructors.filter((instructor) => instructor.role === 'Lead instructor').length

  return (
    <section aria-labelledby="instructors-heading" className="instructors-page">
      <header className="app-page-header instructors-page-header">
        <div>
          <h2 id="instructors-heading">Instructors</h2>
        </div>
        <button className="table-button table-button-primary instructors-add-button" onClick={() => navigate('/instructors/new')} type="button">
          <Icon name="plus" size={20} />
          Add instructor
        </button>
      </header>

      <div className="instructor-summary-grid">
        <SummaryCard badge={`${licenseLimit} license limit`} count={instructors.length} progress={(instructors.length / licenseLimit) * 100} title="Total instructors">
          Instructors currently added to the workspace.
        </SummaryCard>
        <SummaryCard badge={`${instructors.length} used`} count={availableLicenses} progress={(availableLicenses / licenseLimit) * 100} title="Available licenses">
          Remaining seats for new instructors.
        </SummaryCard>
        <SummaryCard badge={`${leadInstructorCount} assigned`} count={leadInstructorCount} progress={Math.min(100, leadInstructorCount * 100)} title="Lead instructors">
          Designated teaching leads for the workspace.
        </SummaryCard>
      </div>

      <Card as="div" className="instructors-table-panel">
        <div className="instructors-table-controls">
          <TableSearch
            className="instructors-search"
            label="Search instructors by name or email"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name or email"
            value={query}
          />
          <label className="instructors-filter">
            <span className="sr-only">Filter by role</span>
            <select onChange={(event) => setRoleFilter(event.target.value)} value={roleFilter}>
              <option>All roles</option>
              <option>Lead instructor</option>
              <option>Instructor</option>
              <option>Course admin</option>
            </select>
            <Icon name="chevronDown" size={16} />
          </label>
          <label className="instructors-filter instructors-type-filter">
            <span className="sr-only">Filter by member type</span>
            <select onChange={(event) => setTypeFilter(event.target.value)} value={typeFilter}>
              <option>All member types</option>
              <option>Instructor</option>
              <option>Course admin</option>
            </select>
            <Icon name="chevronDown" size={16} />
          </label>
        </div>

        {selectedIds.length > 0 && (
          <div className="instructors-selection-toolbar">
            <span>{selectedIds.length} of {filteredInstructors.length} selected</span>
            <button onClick={() => setSelectedIds([])} type="button">Deselect</button>
            <button onClick={() => setNotice('Role changes will be available from the instructor details workflow.')} type="button">Change role</button>
            <button onClick={() => setNotice('Removing instructors requires a confirmed permissions workflow.')} type="button">Remove from team</button>
          </div>
        )}

        {notice && (
          <div className="instructors-notice" role="status">
            <span>{notice}</span>
            <button aria-label="Dismiss notification" onClick={() => setNotice('')} type="button"><Icon name="close" size={16} /></button>
          </div>
        )}

        <DataTable
          columns={columns}
          emptyMessage="No instructors found"
          getRowId={(instructor) => instructor.id}
          onSelectionChange={setSelectedIds}
          renderRowActions={(instructor) => (
            <div className="row-actions">
              <button aria-label={`Actions for ${instructor.fullName}`} className="row-action-button" onClick={() => setOpenRowActions(openRowActions === instructor.id ? null : instructor.id)} type="button">
                <Icon name="more" size={20} />
              </button>
              {openRowActions === instructor.id && (
                <div className="row-actions-menu instructor-row-actions-menu">
                  <button onClick={() => { setNotice(`Instructor details for ${instructor.fullName} will open here.`); setOpenRowActions(null) }} type="button">
                    <Icon name="eye" size={20} />
                    View details
                  </button>
                </div>
              )}
            </div>
          )}
          rows={filteredInstructors}
          selectedIds={selectedIds}
        />
      </Card>
    </section>
  )
}

export default InstructorsPage
