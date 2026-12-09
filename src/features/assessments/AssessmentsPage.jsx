import { useState } from 'react'
import DataTable from '../../components/table/DataTable'
import Tabs, { getTabId, getTabPanelId } from '../../components/ui/Tabs'
import Icon from '../../components/Icon'
import Card from '../../components/ui/Card'

const initialAssessments = [
  { id: 'quiz-1', title: 'Leadership fundamentals quiz', type: 'Quiz', course: 'Leadership Foundations', questions: 12, status: 'Published', updated: 'Today' },
  { id: 'assignment-1', title: 'Marketing plan submission', type: 'Assignment', course: 'Digital Marketing Essentials', questions: '—', status: 'Draft', updated: 'Yesterday' },
]

const columns = [
  { key: 'title', header: 'Assessment', width: 280, sticky: true },
  { key: 'type', header: 'Type', width: 130 },
  { key: 'course', header: 'Course', width: 240 },
  { key: 'questions', header: 'Questions', width: 130 },
  {
    key: 'status',
    header: 'Status',
    width: 130,
    render: (assessment) => <span className={`assessment-status assessment-${assessment.status.toLowerCase()}`}>{assessment.status}</span>,
  },
  { key: 'updated', header: 'Updated', width: 140 },
  { key: 'actions', header: 'Action', width: 120, render: () => <button className="table-button" type="button">Manage</button> },
]

function AssessmentsPage() {
  const [activeTab, setActiveTab] = useState('All')
  const [assessments, setAssessments] = useState(initialAssessments)
  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState('')
  const [type, setType] = useState('Quiz')
  const visible = activeTab === 'All' ? assessments : assessments.filter((item) => item.type === activeTab)

  const createAssessment = (event) => {
    event.preventDefault()
    if (!title.trim()) return
    setAssessments((current) => [...current, {
      id: `assessment-${Date.now()}`,
      title,
      type,
      course: 'Unassigned',
      questions: type === 'Quiz' ? 0 : '—',
      status: 'Draft',
      updated: 'Today',
    }])
    setTitle('')
    setShowForm(false)
  }

  return (
    <section aria-labelledby="assessments-heading" className="assessments-page">
      <header className="app-page-header assessments-page-header">
        <h2 id="assessments-heading">Assessments</h2>
        <button className="table-button table-button-primary" onClick={() => setShowForm((current) => !current)} type="button">
          {showForm ? 'Cancel' : <><Icon name="plus" size={20} />Create assessment</>}
        </button>
      </header>
      {showForm && (
        <form className="assessment-form" onSubmit={createAssessment}>
          <h1>Create assessment</h1>
          <label>Title<input onChange={(event) => setTitle(event.target.value)} placeholder="For example, Module 1 quiz" value={title} /></label>
          <label>Type<select onChange={(event) => setType(event.target.value)} value={type}><option>Quiz</option><option>Assignment</option></select></label>
          <button className="table-button table-button-primary" type="submit"><Icon name="plus" size={20} />Create draft</button>
        </form>
      )}
      <Tabs ariaLabel="Assessment types" className="assessment-tabs" idPrefix="assessments" items={['All', 'Quiz', 'Assignment'].map((tab) => ({ id: tab, label: tab }))} onChange={setActiveTab} value={activeTab} />
      <Card as="section" aria-labelledby={getTabId('assessments', activeTab)} className="assessments-panel" id={getTabPanelId('assessments')} role="tabpanel" tabIndex="0">
        <DataTable className="data-table-frame-contained" columns={columns} emptyMessage="No assessments in this view" getRowId={(item) => item.id} rows={visible} selectable={false} />
      </Card>
    </section>
  )
}

export default AssessmentsPage
