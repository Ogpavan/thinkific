import { useState } from 'react'
import { Link } from 'react-router-dom'
import DataTable from '../../components/table/DataTable'
import Tabs, { getTabId, getTabPanelId } from '../../components/ui/Tabs'
import { loadCourses } from '../courses/coursesData'
import { students } from '../students/studentsData'
import { loadSessions } from '../sessions/sessionsData'
import { loadWorkshops } from '../workshops/workshopsData'
import { loadCertificates } from '../certificates/certificatesData'
import Card from '../../components/ui/Card'

const tabs = ['Learner progress', 'Course performance', 'Live sessions', 'Certificates']

function ReportsPage() {
  const [activeTab, setActiveTab] = useState(tabs[0])
  const courses = loadCourses()
  const sessions = [...loadSessions(), ...loadWorkshops()]
  const certificates = loadCertificates()
  const exportReport = () => {
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([`Report,Value\n${activeTab},Generated`], { type: 'text/csv' }))
    link.download = `${activeTab.toLowerCase().replaceAll(' ', '-')}-report.csv`
    link.click()
    URL.revokeObjectURL(link.href)
  }

  const report = {
    'Learner progress': {
      rows: students.map((student) => ({ ...student, completion: 68, reportStatus: 'Active' })),
      columns: [
        { key: 'fullName', header: 'Learner', width: 220, sticky: true },
        { key: 'enrollments', header: 'Courses', width: 120, render: (student) => student.enrollments || 0 },
        {
          key: 'completion',
          header: 'Completion',
          width: 180,
          render: (student) => <span className="report-completion-cell"><strong>{student.completion}%</strong><i className="reports-progress"><em style={{ width: `${student.completion}%` }} /></i></span>,
        },
        { key: 'lastSignIn', header: 'Last activity', width: 160, render: (student) => student.lastSignIn || 'Not yet' },
        { key: 'reportStatus', header: 'Status', width: 130, render: () => <span className="reports-status">Active</span> },
      ],
      getRowId: (student) => student.id,
    },
    'Course performance': {
      rows: courses.map((course, index) => ({ ...course, learners: index + 1, completion: [82, 64, 48][index] || 31 })),
      columns: [
        { key: 'title', header: 'Course', width: 260, sticky: true },
        { key: 'status', header: 'Status', width: 150 },
        { key: 'learners', header: 'Learners', width: 130 },
        {
          key: 'completion',
          header: 'Completion',
          width: 180,
          render: (course) => <span className="report-completion-cell"><strong>{course.completion}%</strong><i className="reports-progress"><em style={{ width: `${course.completion}%` }} /></i></span>,
        },
        { key: 'action', header: 'Action', width: 130, render: (course) => <Link to={`/courses/${course.id}`}>Manage</Link> },
      ],
      getRowId: (course) => course.id,
    },
    'Live sessions': {
      rows: sessions.map((event) => ({ ...event, id: `${event.type || 'session'}-${event.id}`, attendance: '74%' })),
      columns: [
        { key: 'title', header: 'Event', width: 260, sticky: true },
        { key: 'type', header: 'Type', width: 130, render: (event) => event.type || 'Session' },
        { key: 'date', header: 'Date', width: 180, render: (event) => event.date || 'To be confirmed' },
        { key: 'attendance', header: 'Attendance', width: 140 },
        { key: 'status', header: 'Status', width: 140, render: (event) => <span className="reports-status">{event.status || 'Draft'}</span> },
      ],
      getRowId: (event) => event.id,
    },
    Certificates: {
      rows: certificates.map((certificate) => ({ ...certificate, coursesAssigned: certificate.courses?.length || 0, issued: 0 })),
      columns: [
        { key: 'name', header: 'Certificate', width: 260, sticky: true },
        { key: 'coursesAssigned', header: 'Assigned courses', width: 170 },
        { key: 'issued', header: 'Issued', width: 120 },
        { key: 'updatedAt', header: 'Last updated', width: 170 },
        { key: 'action', header: 'Action', width: 130, render: () => <Link to="/certificates">Manage</Link> },
      ],
      getRowId: (certificate) => certificate.id,
    },
  }[activeTab]

  return (
    <section aria-labelledby="reports-heading" className="reports-page">
      <header className="app-page-header reports-page-header">
        <h2 id="reports-heading">Reports</h2>
        <div>
          <select aria-label="Report period" defaultValue="30"><option value="30">Last 30 days</option><option value="90">Last 90 days</option><option value="365">This year</option></select>
          <button className="table-button table-button-primary" onClick={exportReport} type="button">Export report</button>
        </div>
      </header>
      <Tabs ariaLabel="Report types" className="reports-tabs" idPrefix="reports" items={tabs.map((tab) => ({ id: tab, label: tab, value: tab }))} onChange={setActiveTab} value={activeTab} />
      <Card as="section" aria-labelledby={getTabId('reports', activeTab)} className="reports-panel" id={getTabPanelId('reports')} role="tabpanel" tabIndex="0">
        <header className="reports-panel-heading">
          <div><h1>{activeTab}</h1><span>Review, filter, and export this report for your team.</span></div>
          <button className="table-button" onClick={exportReport} type="button">Download CSV</button>
        </header>
        <DataTable className="data-table-frame-contained" columns={report.columns} emptyMessage="No data yet" getRowId={report.getRowId} key={activeTab} rows={report.rows} selectable={false} />
      </Card>
    </section>
  )
}

export default ReportsPage
