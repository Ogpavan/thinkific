import { useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import Icon from '../../components/Icon'
import DataTable from '../../components/table/DataTable'
import Tabs, { getTabId, getTabPanelId } from '../../components/ui/Tabs'
import { getStudent } from './studentsData'
import Card from '../../components/ui/Card'
import BackChevron from '../../components/ui/BackChevron'

const detailTabs = [
  { id: 'details', label: 'Details' },
  { id: 'enrollments', label: 'Enrollments' },
  { id: 'scheduled', label: 'Scheduled enrollments' },
  { id: 'activity', label: 'Activity feed' },
  { id: 'groups', label: 'Groups' },
  { id: 'payments', label: 'Payments' },
  { id: 'quiz-results', label: 'Quiz and survey results' },
]

const sectionLinks = [
  { id: 'express', label: 'Express sign-in link' },
  { id: 'account', label: 'User info' },
  { id: 'attributes', label: 'Attributes' },
]

function DetailCard({ children, className = '', id }) {
  return <Card as="section" className={`student-details-card ${className}`} id={id}>{children}</Card>
}

const enrollmentGroups = {
  enrollments: [
    { label: 'bundles', columns: ['Bundle', 'Enrollment Status', 'Expiry Date'] },
    { label: 'courses', columns: ['Course', 'Progress', 'Enrollment Status', 'Certificate Issued', 'Expiry Date'] },
    { label: 'communities', columns: ['Community', 'Enrollment Status', 'Expiry Date'] },
  ],
  scheduled: [
    { label: 'bundles', columns: ['Bundle', 'Enrollment status', 'Access start date', 'Expiry date'] },
    { label: 'communities', columns: ['Community', 'Enrollment status', 'Access start date', 'Expiry date'] },
    { label: 'courses', columns: ['Course', 'Enrollment status', 'Access start date', 'Expiry date'] },
    { label: 'digital downloads', columns: ['Digital Download', 'Enrollment status', 'Access start date', 'Expiry date'] },
    { label: 'live events', columns: ['Live Event', 'Enrollment status', 'Access start date', 'Expiry date'] },
  ],
}

function EnrollmentTable({ kind, group }) {
  const scheduled = kind === 'scheduled'
  const countLabel = scheduled ? `is scheduled to be enrolled in 0 ${group.label}` : `is enrolled in 0 ${group.label}`
  const singularLabel = group.label === 'communities'
    ? 'community'
    : group.label.endsWith('s')
      ? group.label.slice(0, -1)
      : group.label
  const tableLabel = scheduled
    ? `scheduled ${group.label}`
    : group.label === 'bundles'
      ? 'bundle enrollments'
      : group.label === 'courses'
        ? 'course enrollments'
        : 'community enrollments'

  const columns = group.columns.map((header, index) => ({
    key: `field-${index}`,
    header,
    width: 190,
    sticky: index === 0,
    sort: scheduled && index === 0,
  }))

  return (
    <section className="student-details-list-section">
      <p className="student-details-list-summary">{countLabel}</p>
      <Card as="div" className="student-details-table-card">
        <h3 className="student-details-table-title">{tableLabel}</h3>
        <DataTable className="data-table-frame-contained" columns={columns} emptyMessage={`No ${singularLabel} enrollments yet`} getRowId={(row) => row.id} rows={[]} selectable={false} showColumnOptions={false} showPagination={false} />
      </Card>
    </section>
  )
}

function EnrollmentTab({ kind }) {
  return (
    <div className="student-details-list-tab">
      {enrollmentGroups[kind].map((group) => <EnrollmentTable group={group} key={group.label} kind={kind} />)}
    </div>
  )
}

function PaymentsTab({ onNotice }) {
  const columns = ['Order', 'Date', 'Total value', 'Main product', 'Order bump'].map((header, index) => ({
    key: `field-${index}`,
    header,
    width: 190,
    sticky: index === 0,
  }))

  return (
    <div className="student-details-payments">
      <h3>Orders</h3>
      <Card as="section" className="student-details-orders-card">
        <h4>User orders</h4>
        <DataTable className="data-table-frame-contained" columns={columns} emptyMessage="No orders. This user doesn't have any orders yet." getRowId={(row) => row.id} rows={[]} selectable={false} showColumnOptions={false} showPagination={false} />
      </Card>
      <Card as="aside" className="student-details-feedback-card">
        <span className="student-details-feedback-label">Notification</span>
        <h4>User Payments Feedback</h4>
        <p>We&apos;re constantly updating and improving the user experience. Let us know if you can&apos;t find something or if you have any other suggestions.</p>
        <button onClick={() => onNotice('Thanks for the feedback. The feedback workflow will be connected in a later stage.')} type="button">Give feedback</button>
      </Card>
    </div>
  )
}

function FeatureEmptyTab({ title, message }) {
  return (
    <div className="student-details-feature-empty">
      <h3>{title}</h3>
      <p>{message}</p>
    </div>
  )
}

function StudentDetailsPage() {
  const { studentId } = useParams()
  const student = getStudent(studentId)
  const [activeTab, setActiveTab] = useState('details')
  const [activeSection, setActiveSection] = useState('attributes')
  const [status, setStatus] = useState(student?.status ?? 'Active')
  const [notice, setNotice] = useState('')
  const [isManagingAttributes, setIsManagingAttributes] = useState(false)
  const [attributeDraft, setAttributeDraft] = useState('')
  const [attribute, setAttribute] = useState('')
  const [copied, setCopied] = useState(false)

  if (!student) return <Navigate replace to="/students" />

  const expressLink = `https://skillspardha.local/users/set-password?email=${encodeURIComponent(student.email)}&token=demo-token`

  const copyExpressLink = async () => {
    try {
      await navigator.clipboard?.writeText(expressLink)
      setCopied(true)
      setNotice('Express sign-in link copied.')
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setNotice('Copy is unavailable in this browser. Select the link to copy it manually.')
    }
  }

  const toggleStatus = () => {
    const nextStatus = status === 'Active' ? 'Inactive' : 'Active'
    setStatus(nextStatus)
    setNotice(`${student.fullName} is now ${nextStatus.toLowerCase()}.`)
  }

  const saveAttribute = () => {
    setAttribute(attributeDraft.trim())
    setIsManagingAttributes(false)
    setNotice(attributeDraft.trim() ? 'Attribute saved for this student.' : 'Attributes cleared for this student.')
  }

  return (
    <section aria-labelledby="student-details-heading" className="student-details-page">
      <BackChevron aria-label="Back to students" className="student-details-breadcrumb" iconOnly to="/students" />

      <header className="app-page-header student-details-header">
        <div className="student-details-title-group">
          <h2 id="student-details-heading">{student.fullName}</h2>
          <span className={`student-details-status student-details-status-${status.toLowerCase()}`}>{status}</span>
        </div>
        <div className="student-details-header-actions">
          <button className="student-details-button student-details-button-secondary" onClick={toggleStatus} type="button">
            {status === 'Active' ? 'Deactivate' : 'Activate'}
          </button>
          <button className="student-details-button student-details-button-primary" onClick={() => setNotice('Profile editing will be added with the student profile workflow.')} type="button">
            Edit profile
          </button>
        </div>
      </header>

      <Tabs ariaLabel="Student detail sections" className="student-details-tabs" idPrefix="student-details" itemClassName="student-details-tab" items={detailTabs} onChange={setActiveTab} value={activeTab} />

      {notice && (
        <div className="student-details-notice" role="status">
          <span>{notice}</span>
          <button aria-label="Dismiss notification" onClick={() => setNotice('')} type="button"><Icon name="close" size={16} /></button>
        </div>
      )}

      <div
        aria-labelledby={getTabId('student-details', activeTab)}
        className="student-details-tabpanel"
        id={getTabPanelId('student-details')}
        role="tabpanel"
      >
        {activeTab === 'details' ? (
          <div className="student-details-content">
            <nav aria-label="User profile sections" className="student-details-section-nav">
              <ul>
                {sectionLinks.map((section) => (
                  <li key={section.id}>
                    <a
                      className={activeSection === section.id ? 'is-active' : ''}
                      href={`#${section.id}`}
                      onClick={() => setActiveSection(section.id)}
                    >
                      {section.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="student-details-sections">
              <h3>User profile</h3>

              <DetailCard className="student-details-express-card" id="express">
                <h4>Express sign-in link</h4>
                <div className="student-details-link-row">
                  <a href={expressLink} onClick={(event) => { event.preventDefault(); copyExpressLink() }}>{expressLink}</a>
                  <button className="student-details-button student-details-button-secondary" onClick={copyExpressLink} type="button">
                    {copied ? 'Copied' : 'Copy link'}
                  </button>
                </div>
              </DetailCard>

              <DetailCard id="account">
                <h4>User info</h4>
                <dl className="student-details-info-grid">
                  <div>
                    <dt>Email</dt>
                    <dd><a href={`mailto:${student.email}`}>{student.email}</a></dd>
                  </div>
                  <div>
                    <dt>Joined</dt>
                    <dd>November 15, 2026</dd>
                  </div>
                  <div>
                    <dt>Last login</dt>
                    <dd>N/A</dd>
                  </div>
                </dl>
              </DetailCard>

              <DetailCard id="attributes">
                <div className="student-details-card-heading">
                  <h4>Attributes</h4>
                  <button className="student-details-button student-details-button-secondary" onClick={() => { setAttributeDraft(attribute); setIsManagingAttributes(true) }} type="button">
                    Manage attributes <Icon name="smallRight" size={16} />
                  </button>
                </div>
                {isManagingAttributes ? (
                  <div className="student-details-attribute-editor">
                    <label htmlFor="student-attribute">Attribute</label>
                    <div>
                      <input id="student-attribute" onChange={(event) => setAttributeDraft(event.target.value)} placeholder="e.g. Cohort A" value={attributeDraft} />
                      <button className="student-details-button student-details-button-primary" onClick={saveAttribute} type="button">Save</button>
                      <button className="student-details-button student-details-button-secondary" onClick={() => setIsManagingAttributes(false)} type="button">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <p>{attribute || 'Assign attributes to describe this student and group them with others who share the same attributes.'}</p>
                )}
              </DetailCard>

              <DetailCard className="student-details-roles-card" id="roles">
                <div className="student-details-card-heading">
                  <h4>User roles</h4>
                  <button className="student-details-inline-action" onClick={() => setNotice('Role editing will be added with the permissions workflow.')} type="button">
                    Edit role <Icon name="smallRight" size={16} />
                  </button>
                </div>
                <p>{student.roles}</p>
              </DetailCard>
            </div>
          </div>
        ) : activeTab === 'enrollments' || activeTab === 'scheduled' ? (
          <EnrollmentTab kind={activeTab} />
        ) : activeTab === 'groups' ? (
          <div className="student-details-empty-state">
            <h3>You haven&apos;t created any groups yet.</h3>
            <p>Create your first group and add {student.fullName.split(' ')[0]} to start tracking their progress.</p>
            <button className="student-details-button student-details-button-primary" onClick={() => setNotice('Groups will be available when the groups feature is connected.')} type="button">GROUPS</button>
            <a href="#groups-help" onClick={(event) => { event.preventDefault(); setNotice('Help content will be added with the groups feature.') }}>Learn more</a>
          </div>
        ) : activeTab === 'payments' ? (
          <PaymentsTab onNotice={setNotice} />
        ) : activeTab === 'activity' ? (
          <FeatureEmptyTab message="There is no activity to show for this student yet." title="Activity feed" />
        ) : (
          <FeatureEmptyTab message="There are no quiz or survey results for this student yet." title="Quiz and survey results" />
        )}
      </div>
    </section>
  )
}

export default StudentDetailsPage
