import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../../components/Icon'
import BackChevron from '../../components/ui/BackChevron'
import { addWorkshop } from './workshopsData'
import Card from '../../components/ui/Card'

const initialForm = {
  title: '',
  host: 'Priya Mehta',
  date: '',
  time: '',
  duration: '60',
  description: '',
  meetingLink: '',
  bookingUrl: '',
  timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
}

function RequiredMark() {
  return <span aria-hidden="true" className="required-asterisk">*</span>
}

function NewWorkshopPage() {
  const navigate = useNavigate()
  const [eventType, setEventType] = useState('')
  const [step, setStep] = useState('type')
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')

  const updateForm = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))

  const chooseType = (type) => {
    setEventType(type)
    setStep('details')
    setError('')
  }

  const createEvent = (event) => {
    event.preventDefault()
    if (eventType === 'Workshop' && !form.bookingUrl && (!form.date || !form.time)) {
      setError('Add a booking page URL or schedule a date and time for this workshop.')
      return
    }
    const created = addWorkshop({
      id: `workshop-${Date.now()}`,
      ...form,
      type: eventType,
      status: 'Draft',
      pricingModel: 'Free lead magnet',
      landingHeadline: form.title,
      landingSubheadline: form.description,
      landingButtonLabel: 'Register now',
      slug: form.title.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    }).at(-1)
    navigate(`/workshops/${created.id}`)
  }

  return (
    <section aria-labelledby="new-workshop-heading" className="new-workshop-page">
      <header className="app-page-header new-workshop-header">
        <div><BackChevron aria-label="Back to workshops" className="workshop-editor-back" iconOnly to="/workshops" /><h2 id="new-workshop-heading">Create an event</h2></div>
      </header>
      <ol aria-label="Event creation steps" className="new-workshop-steps"><li className={step === 'type' ? 'is-active' : 'is-complete'}>1. Choose type</li><li className={step === 'details' ? 'is-active' : ''}>2. Event details</li></ol>

      <main className="new-workshop-layout">
        {step === 'type' && <Card as="section" className="new-workshop-card"><div className="new-workshop-card-heading"><h1>What are you creating?</h1><p>Choose the live event format that fits your learners.</p></div><div className="workshops-type-options"><button onClick={() => chooseType('Workshop')} type="button"><span className="workshops-type-icon"><Icon name="workshops" size={24} /></span><span><strong>Workshop</strong><small>Run a practical, interactive learning session for your audience.</small></span><Icon name="smallRight" size={18} /></button><button onClick={() => chooseType('Webinar')} type="button"><span className="workshops-type-icon"><Icon name="sessions" size={24} /></span><span><strong>Webinar</strong><small>Host a live presentation with a focused learning outcome.</small></span><Icon name="smallRight" size={18} /></button></div></Card>}

        {step === 'details' && <form className="new-workshop-card workshops-form" onSubmit={createEvent}><div className="new-workshop-card-heading"><h1>{eventType} details</h1><p>Enter the required event information. You can configure pricing and the landing page next.</p></div><label><span className="workshop-label-text">{eventType} title <RequiredMark /></span><input autoFocus name="title" onChange={updateForm} placeholder="E.g. Build your first course" required type="text" value={form.title} /></label><label>Description<textarea maxLength="250" name="description" onChange={updateForm} placeholder="What will learners do or take away?" value={form.description} /></label><div className="workshops-form-grid"><label>Host<select name="host" onChange={updateForm} value={form.host}><option>Priya Mehta</option><option>Arjun Rao</option><option>Skillspardha team</option></select></label><label>Duration<select name="duration" onChange={updateForm} value={form.duration}><option value="30">30 minutes</option><option value="60">60 minutes</option><option value="90">90 minutes</option><option value="120">2 hours</option></select></label></div><div className="workshops-form-grid"><label><span className="workshop-label-text">Date {eventType === 'Webinar' && <RequiredMark />}</span><input name="date" onChange={updateForm} required={eventType === 'Webinar'} type="date" value={form.date} /></label><label><span className="workshop-label-text">Time {eventType === 'Webinar' && <RequiredMark />}</span><input name="time" onChange={updateForm} required={eventType === 'Webinar'} type="time" value={form.time} /></label></div><label>Time zone<select name="timeZone" onChange={updateForm} value={form.timeZone}><option>{form.timeZone}</option><option>UTC</option><option>America/New_York</option><option>Europe/London</option></select></label>{eventType === 'Webinar' ? <label><span className="workshop-label-text">Meeting link <RequiredMark /></span><input name="meetingLink" onChange={updateForm} placeholder="https://zoom.us/j/your-event" required type="url" value={form.meetingLink} /></label> : <label><span className="workshop-label-text">Booking page URL</span><input name="bookingUrl" onChange={updateForm} placeholder="https://calendly.com/your-team" type="url" value={form.bookingUrl} /></label>}{error && <p className="workshops-form-error" role="alert">{error}</p>}<footer className="new-workshop-actions"><button className="table-button" onClick={() => setStep('type')} type="button">Back</button><button className="table-button table-button-primary" type="submit">Create {eventType.toLowerCase()}</button></footer></form>}
      </main>
    </section>
  )
}

export default NewWorkshopPage
