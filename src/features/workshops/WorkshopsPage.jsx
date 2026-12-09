import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../../components/Icon'
import Tabs from '../../components/ui/Tabs'
import { addWorkshop, loadWorkshops } from './workshopsData'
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

function WorkshopsPage() {
  const navigate = useNavigate()
  const [workshops, setWorkshops] = useState(loadWorkshops)
  const [form, setForm] = useState(initialForm)
  const [prompt, setPrompt] = useState('')
  const [eventType, setEventType] = useState('Workshop')
  const [modalStep, setModalStep] = useState(null)
  const [selectedWorkshop, setSelectedWorkshop] = useState(null)
  const [notice, setNotice] = useState('')
  const [formError, setFormError] = useState('')
  const [typeFilter, setTypeFilter] = useState('All')

  useEffect(() => {
    if (!modalStep && !selectedWorkshop) return undefined
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') {
        setModalStep(null)
        setSelectedWorkshop(null)
      }
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [modalStep, selectedWorkshop])

  const upcomingWorkshops = useMemo(() => [...workshops].sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)), [workshops])
  const visibleWorkshops = useMemo(() => typeFilter === 'All' ? upcomingWorkshops : upcomingWorkshops.filter((workshop) => workshop.type === typeFilter), [typeFilter, upcomingWorkshops])

  const openCreate = () => {
    navigate('/workshops/new')
  }

  const openDetails = (workshop) => setSelectedWorkshop(workshop)

  const updateForm = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))

  const submitWorkshop = (event) => {
    event.preventDefault()
    if (eventType === 'Workshop' && !form.bookingUrl && (!form.date || !form.time)) {
      setFormError('Add a booking page URL or schedule a date and time for this workshop.')
      return
    }
    setFormError('')
    const workshop = {
      id: `workshop-${Date.now()}`,
      ...form,
      type: eventType,
      status: 'Draft',
      pricingModel: 'Free lead magnet',
      landingHeadline: form.title,
      landingSubheadline: form.description,
      landingButtonLabel: 'Register now',
      slug: form.title.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    }
    const next = addWorkshop(workshop)
    setWorkshops(next)
    setModalStep(null)
    setForm(initialForm)
    setNotice(`${workshop.type} draft created.`)
    navigate(`/workshops/${workshop.id}`)
  }

  const continueToDetails = (description = prompt) => {
    const cleanedPrompt = description.trim()
    if (cleanedPrompt) {
      const [firstLine] = cleanedPrompt.split('\n').map((line) => line.trim()).filter(Boolean)
      setForm((current) => ({
        ...current,
        title: current.title || firstLine.slice(0, 80),
        description: current.description || cleanedPrompt.slice(0, 250),
      }))
    }
    setModalStep('form')
  }

  const formatDate = (date) => {
    if (!date) return 'Date to be confirmed'
    return new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date(`${date}T00:00:00`))
  }

  return (
    <section aria-labelledby="workshops-heading" className="workshops-page">
      <header className="app-page-header workshops-page-header">
        <div>
          <h2 id="workshops-heading">Workshops</h2>
        </div>
        <button className="table-button table-button-primary" onClick={openCreate} type="button">
          <Icon name="plus" size={20} />
          Create event
        </button>
      </header>

      {notice && (
        <div className="workshops-notice" role="status">
          <span>{notice}</span>
          <button aria-label="Dismiss notification" onClick={() => setNotice('')} type="button"><Icon name="close" size={16} /></button>
        </div>
      )}

      {upcomingWorkshops.length === 0 ? (
        <div className="collection-empty-hero">
          <div className="collection-empty-hero-copy">
            <h1>Workshops and webinars that turn learning into action</h1>
            <p className="collection-empty-hero-description">Create and manage live learning events that keep your audience engaged. Host a practical workshop or a focused webinar and make every session count.</p>
            <button className="table-button table-button-primary collection-empty-hero-button" onClick={openCreate} type="button">
              <Icon name="plus" size={20} />
              Create an event
            </button>
          </div>
          <div aria-label="Workshop registration preview" className="collection-empty-hero-visual" role="img">
            <div className="workshops-visual-orbit workshops-visual-orbit-one" />
            <div className="workshops-visual-orbit workshops-visual-orbit-two" />
            <div className="workshops-phone">
              <div className="workshops-phone-speaker" />
              <div className="workshops-phone-content">
                <span>WORKSHOP</span>
                <strong>Build better learning experiences</strong>
                <small>Wednesday, March 16</small>
                <small>2:00 PM · 60 minutes</small>
                <div className="workshops-phone-field" />
                <div className="workshops-phone-field" />
                <div className="workshops-phone-button">Register now</div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <Card as="section" aria-labelledby="upcoming-workshops-heading" className="workshops-list-panel">
          <div className="workshops-list-heading">
            <div>
              <h1 id="upcoming-workshops-heading">Upcoming events</h1>
            </div>
            <span>{upcomingWorkshops.length} event{upcomingWorkshops.length === 1 ? '' : 's'}</span>
          </div>
          <Tabs ariaLabel="Filter events" className="workshops-filter-tabs" items={['All', 'Workshop', 'Webinar'].map((filter) => ({ id: filter, label: filter === 'All' ? 'All events' : `${filter}s` }))} mode="filter" onChange={setTypeFilter} value={typeFilter} />
          {visibleWorkshops.length === 0 ? <div className="collection-empty-state"><h3>No {typeFilter.toLowerCase()}s yet</h3><p>Create an event to see it here.</p><button className="table-button table-button-primary" onClick={openCreate} type="button">Create event</button></div> : <div className="workshops-list">
            {visibleWorkshops.map((workshop) => (
              <Card as="article" className="workshop-card" key={workshop.id}>
                <div className="workshop-card-date">
                  <strong>{workshop.date ? new Intl.DateTimeFormat('en', { day: '2-digit' }).format(new Date(`${workshop.date}T00:00:00`)) : '—'}</strong>
                  <span>{workshop.date ? new Intl.DateTimeFormat('en', { month: 'short' }).format(new Date(`${workshop.date}T00:00:00`)) : 'TBD'}</span>
                </div>
                <div className="workshop-card-content">
                  <div className="workshop-card-topline"><span>{workshop.type}</span><span className="workshop-status">{workshop.status}</span></div>
                  <h3>{workshop.title}</h3>
                  <p>{formatDate(workshop.date)}{workshop.time ? ` · ${workshop.time}` : ''} · {workshop.duration} minutes</p>
                  <small>Hosted by {workshop.host}</small>
                </div>
                <button className="table-button" onClick={() => openDetails(workshop)} type="button">View details</button>
              </Card>
            ))}
          </div>}
        </Card>
      )}

      {modalStep && (
        <div className="workshops-modal-backdrop" role="presentation">
          <section aria-labelledby="create-workshop-heading" aria-modal="true" className="workshops-modal" role="dialog">
            <header className="workshops-modal-header">
              <div>
                <h2 id="create-workshop-heading">{modalStep === 'choose' ? 'Create an event' : modalStep === 'prompt' ? `Describe your ${eventType.toLowerCase()}` : `${eventType} details`}</h2>
              </div>
              <button aria-label="Close create workshop dialog" onClick={() => setModalStep(null)} type="button"><Icon name="close" size={18} /></button>
            </header>

            {modalStep === 'choose' ? (
              <div className="workshops-type-options">
                <button onClick={() => { setEventType('Workshop'); setModalStep('prompt') }} type="button">
                  <span className="workshops-type-icon"><Icon name="workshops" size={24} /></span>
                  <span><strong>Workshop</strong><small>Run a practical, interactive learning session for your audience.</small></span>
                  <Icon name="smallRight" size={18} />
                </button>
                <button onClick={() => { setEventType('Webinar'); setModalStep('prompt') }} type="button">
                  <span className="workshops-type-icon"><Icon name="sessions" size={24} /></span>
                  <span><strong>Webinar</strong><small>Host a live presentation with a focused learning outcome.</small></span>
                  <Icon name="smallRight" size={18} />
                </button>
              </div>
            ) : modalStep === 'prompt' ? (
              <div className="workshops-prompt-form">
                <p>Describe your audience and what they will learn. You can edit the generated details before publishing.</p>
                <label>Describe your product<textarea autoFocus onChange={(event) => setPrompt(event.target.value)} placeholder="E.g. A practical workshop for new managers on giving clear feedback." value={prompt} /></label>
                <footer className="workshops-form-actions"><button className="table-button" onClick={() => setModalStep('choose')} type="button">Back</button><button className="table-button" onClick={() => continueToDetails()} type="button">Skip - create blank product</button><button className="table-button table-button-primary" onClick={() => continueToDetails()} type="button">Create</button></footer>
              </div>
            ) : (
              <form className="workshops-form" onSubmit={submitWorkshop}>
                <label><span className="workshop-label-text">{eventType} title <RequiredMark /></span><input autoFocus name="title" onChange={updateForm} placeholder="E.g. Build your first course" required type="text" value={form.title} /></label>
                <label>Description<textarea maxLength="250" name="description" onChange={updateForm} placeholder="What will learners do or take away?" value={form.description} /></label>
                <div className="workshops-form-grid">
                  <label><span className="workshop-label-text">Date {eventType === 'Webinar' && <RequiredMark />}</span><input name="date" onChange={updateForm} required={eventType === 'Webinar'} type="date" value={form.date} /></label>
                  <label><span className="workshop-label-text">Time {eventType === 'Webinar' && <RequiredMark />}</span><input name="time" onChange={updateForm} required={eventType === 'Webinar'} type="time" value={form.time} /></label>
                </div>
                <div className="workshops-form-grid">
                  <label>Duration<select name="duration" onChange={updateForm} value={form.duration}><option value="30">30 minutes</option><option value="60">60 minutes</option><option value="90">90 minutes</option><option value="120">2 hours</option></select></label>
                  <label>Time zone<select name="timeZone" onChange={updateForm} value={form.timeZone}><option>{form.timeZone}</option><option>UTC</option><option>America/New_York</option><option>Europe/London</option></select></label>
                </div>
                {eventType === 'Webinar' ? (
                  <label><span className="workshop-label-text">Meeting link <RequiredMark /></span><input name="meetingLink" onChange={updateForm} placeholder="https://zoom.us/j/your-event" required type="url" value={form.meetingLink} /></label>
                ) : (
                  <label><span className="workshop-label-text">Booking page URL</span><input name="bookingUrl" onChange={updateForm} placeholder="https://calendly.com/your-team" type="url" value={form.bookingUrl} /></label>
                )}
                <label>Host<select name="host" onChange={updateForm} value={form.host}><option>Priya Mehta</option><option>Arjun Rao</option><option>Skillspardha team</option></select></label>
                {formError && <p className="workshops-form-error" role="alert">{formError}</p>}
                <footer className="workshops-form-actions"><button className="table-button" onClick={() => setModalStep('choose')} type="button">Back</button><button className="table-button table-button-primary" type="submit">Create {eventType.toLowerCase()}</button></footer>
              </form>
            )}
          </section>
        </div>
      )}

      {selectedWorkshop && (
        <div className="workshops-modal-backdrop" role="presentation">
          <section aria-labelledby="workshop-details-heading" aria-modal="true" className="workshops-modal workshops-details-modal" role="dialog">
            <header className="workshops-modal-header">
              <div><h2 id="workshop-details-heading">{selectedWorkshop.title}</h2></div>
              <button aria-label="Close workshop details" onClick={() => setSelectedWorkshop(null)} type="button"><Icon name="close" size={18} /></button>
            </header>
            <div className="workshops-details-grid"><span>Type</span><strong>{selectedWorkshop.type}</strong><span>Status</span><strong>{selectedWorkshop.status}</strong><span>Date</span><strong>{formatDate(selectedWorkshop.date)}</strong><span>Time</span><strong>{selectedWorkshop.time || 'To be confirmed'}</strong><span>Time zone</span><strong>{selectedWorkshop.timeZone || 'Local time'}</strong><span>Duration</span><strong>{selectedWorkshop.duration} minutes</strong><span>Host</span><strong>{selectedWorkshop.host}</strong>{selectedWorkshop.type === 'Webinar' && <><span>Meeting link</span><strong>{selectedWorkshop.meetingLink || 'To be added'}</strong></>}{selectedWorkshop.type === 'Workshop' && <><span>Booking page</span><strong>{selectedWorkshop.bookingUrl || 'Optional'}</strong></>}</div>
            {selectedWorkshop.description && <p className="workshops-details-description">{selectedWorkshop.description}</p>}
            <footer className="workshops-details-actions"><button className="table-button" onClick={() => navigate(`/workshops/${selectedWorkshop.id}`)} type="button">Edit event</button><button className="table-button table-button-primary" onClick={() => setSelectedWorkshop(null)} type="button">Close details</button></footer>
          </section>
        </div>
      )}
    </section>
  )
}

export default WorkshopsPage
