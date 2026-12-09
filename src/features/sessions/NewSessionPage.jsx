import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import BackChevron from '../../components/ui/BackChevron'
import { addSession } from './sessionsData'
import Card from '../../components/ui/Card'

const initialForm = { title: '', description: '', date: '', time: '', duration: '60', timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone, host: 'Priya Mehta', meetingLink: '', access: 'All enrolled learners' }

function RequiredMark() { return <span aria-hidden="true" className="required-asterisk">*</span> }

function NewSessionPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const updateForm = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  const createSession = (event) => {
    event.preventDefault()
    if (!form.date || !form.time) { setError('Add a date and time for this live session.'); return }
    const created = addSession({ id: `session-${Date.now()}`, ...form, type: 'Live session', status: 'Draft' }).at(-1)
    navigate('/sessions')
    return created
  }

  return <section aria-labelledby="new-session-heading" className="new-session-page"><header className="app-page-header new-session-header"><BackChevron aria-label="Back to live sessions" className="workshop-editor-back" iconOnly to="/sessions" /><h2 id="new-session-heading">Create live session</h2></header><ol aria-label="Live session setup steps" className="new-session-steps"><li className="is-active">1. Session details</li><li>2. Publish and invite learners</li></ol><Card as="main" className="new-session-card"><form className="workshops-form" onSubmit={createSession}><div className="new-session-card-heading"><h1>Session details</h1></div><label><span className="workshop-label-text">Session title <RequiredMark /></span><input autoFocus name="title" onChange={updateForm} placeholder="E.g. Weekly office hours" required type="text" value={form.title} /></label><label>Description<textarea maxLength="250" name="description" onChange={updateForm} placeholder="What will learners get from this session?" value={form.description} /></label><div className="workshops-form-grid"><label><span className="workshop-label-text">Date <RequiredMark /></span><input name="date" onChange={updateForm} required type="date" value={form.date} /></label><label><span className="workshop-label-text">Start time <RequiredMark /></span><input name="time" onChange={updateForm} required type="time" value={form.time} /></label></div><div className="workshops-form-grid"><label>Duration<select name="duration" onChange={updateForm} value={form.duration}><option value="30">30 minutes</option><option value="60">60 minutes</option><option value="90">90 minutes</option><option value="120">2 hours</option></select></label><label>Time zone<select name="timeZone" onChange={updateForm} value={form.timeZone}><option>{form.timeZone}</option><option>UTC</option><option>America/New_York</option><option>Europe/London</option></select></label></div><label><span className="workshop-label-text">Meeting link <RequiredMark /></span><input name="meetingLink" onChange={updateForm} placeholder="https://meet.google.com/your-session" required type="url" value={form.meetingLink} /></label><div className="workshops-form-grid"><label>Host<select name="host" onChange={updateForm} value={form.host}><option>Priya Mehta</option><option>Arjun Rao</option><option>Skillspardha team</option></select></label><label>Who can join<select name="access" onChange={updateForm} value={form.access}><option>All enrolled learners</option><option>Selected courses</option><option>Invite only</option></select></label></div>{error && <p className="workshops-form-error" role="alert">{error}</p>}<footer className="new-session-actions"><button className="table-button" onClick={() => navigate('/sessions')} type="button">Cancel</button><button className="table-button table-button-primary" type="submit">Save live session</button></footer></form></Card></section>
}

export default NewSessionPage
