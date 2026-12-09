import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../../components/Icon'
import Tabs from '../../components/ui/Tabs'
import { loadSessions } from './sessionsData'
import Card from '../../components/ui/Card'

function SessionsPage() {
  const navigate = useNavigate()
  const [sessions] = useState(loadSessions)
  const [filter, setFilter] = useState('All')
  const visibleSessions = useMemo(() => {
    const sorted = [...sessions].sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))
    return filter === 'All' ? sorted : sorted.filter((session) => session.status === filter)
  }, [filter, sessions])

  const formatDate = (date) => date ? new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date(`${date}T00:00:00`)) : 'Date to be confirmed'

  return (
    <section aria-labelledby="sessions-heading" className="sessions-page">
      <header className="app-page-header sessions-page-header"><div><h2 id="sessions-heading">Live Sessions</h2></div><button className="table-button table-button-primary" onClick={() => navigate('/sessions/new')} type="button"><Icon name="plus" size={20} /> Create live session</button></header>
      {sessions.length === 0 ? (
        <div className="sessions-hero"><div className="sessions-hero-copy"><h1>Live sessions that bring learning to life</h1><p>Create and manage live teaching sessions for your learners. Add a schedule, meeting link, and host so everyone knows how to join.</p><button className="table-button table-button-primary" onClick={() => navigate('/sessions/new')} type="button"><Icon name="plus" size={20} /> Create live session</button></div><div aria-label="Live session preview" className="sessions-hero-visual" role="img"><div className="sessions-visual-card"><span>LIVE SESSION</span><strong>Weekly office hours</strong><small>Thursday · 2:00 PM</small><div className="sessions-visual-row"><i /><i /><i /></div><b>Join session</b></div></div></div>
      ) : (
        <Card as="section" aria-labelledby="session-list-heading" className="sessions-list-panel"><div className="sessions-list-heading"><div><h1 id="session-list-heading">Your live sessions</h1></div><span>{sessions.length} session{sessions.length === 1 ? '' : 's'}</span></div><Tabs ariaLabel="Filter live sessions" className="sessions-filter-tabs" items={['All', 'Draft', 'Published'].map((item) => ({ id: item, label: item === 'All' ? 'All sessions' : item }))} mode="filter" onChange={setFilter} value={filter} />{visibleSessions.length === 0 ? <div className="sessions-filter-empty"><h3>No {filter.toLowerCase()} sessions</h3><button className="table-button table-button-primary" onClick={() => navigate('/sessions/new')} type="button">Create live session</button></div> : <div className="sessions-list">{visibleSessions.map((session) => <Card as="article" className="session-card" key={session.id}><div className="session-card-date"><strong>{session.date ? new Intl.DateTimeFormat('en', { day: '2-digit' }).format(new Date(`${session.date}T00:00:00`)) : '—'}</strong><span>{session.date ? new Intl.DateTimeFormat('en', { month: 'short' }).format(new Date(`${session.date}T00:00:00`)) : 'TBD'}</span></div><div className="session-card-content"><div className="session-card-topline"><span>{session.type}</span><span className="session-status">{session.status}</span></div><h3>{session.title}</h3><p>{formatDate(session.date)}{session.time ? ` · ${session.time}` : ''} · {session.duration} minutes</p><small>Hosted by {session.host}</small></div><button className="table-button" onClick={() => navigate('/sessions/new')} type="button">Manage</button></Card>)}</div>}</Card>
      )}
    </section>
  )
}

export default SessionsPage
