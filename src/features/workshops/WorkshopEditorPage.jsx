import { useEffect, useMemo, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import Icon from '../../components/Icon'
import BackChevron from '../../components/ui/BackChevron'
import Tabs, { getTabId, getTabPanelId } from '../../components/ui/Tabs'
import { getWorkshop, updateWorkshop } from './workshopsData'
import Card from '../../components/ui/Card'

const pricingOptions = [
  { value: 'Free lead magnet', title: 'Free', description: 'Use the event as a free lead magnet.' },
  { value: 'One-time payment', title: 'One-time payment', description: 'Charge once for access to this event.' },
  { value: 'Monthly payment plan', title: 'Monthly payment plan', description: 'Offer access through a recurring payment.' },
]

function RequiredMark() {
  return <span aria-hidden="true" className="required-asterisk">*</span>
}

function makeSlug(value) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

function normalizeWorkshop(workshop) {
  return {
    ...workshop,
    description: workshop.description || '',
    duration: workshop.duration || '60',
    timeZone: workshop.timeZone || Intl.DateTimeFormat().resolvedOptions().timeZone,
    meetingLink: workshop.meetingLink || '',
    bookingUrl: workshop.bookingUrl || '',
    imageData: workshop.imageData || (workshop.imageUrl?.startsWith('data:') ? workshop.imageUrl : ''),
    imageName: workshop.imageName || '',
    pricingModel: workshop.pricingModel || 'Free lead magnet',
    price: workshop.price || '',
    billingMonths: workshop.billingMonths || '3',
    landingHeadline: workshop.landingHeadline || workshop.title,
    landingSubheadline: workshop.landingSubheadline || workshop.description || '',
    landingButtonLabel: workshop.landingButtonLabel || 'Register now',
    slug: workshop.slug || makeSlug(workshop.title),
    registrationFields: workshop.registrationFields || ['Name', 'Email'],
    status: workshop.status || 'Draft',
  }
}

function WorkshopEditorPage() {
  const { workshopId } = useParams()
  const navigate = useNavigate()
  const workshop = getWorkshop(workshopId)
  const [draft, setDraft] = useState(() => (workshop ? normalizeWorkshop(workshop) : null))
  const [activeTab, setActiveTab] = useState('event')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [previewOpen, setPreviewOpen] = useState(false)

  useEffect(() => {
    if (!previewOpen) return undefined
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setPreviewOpen(false)
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [previewOpen])

  const eventDate = useMemo(() => {
    if (!draft?.date) return 'Date to be confirmed'
    return new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date(`${draft.date}T00:00:00`))
  }, [draft?.date])

  if (!workshop || !draft) return <Navigate replace to="/workshops" />

  const updateDraft = (event) => {
    const { name, value } = event.target
    setDraft((current) => ({ ...current, [name]: value }))
  }

  const updateTitle = (event) => {
    const { value } = event.target
    setDraft((current) => ({
      ...current,
      title: value,
      landingHeadline: current.landingHeadline === current.title ? value : current.landingHeadline,
      slug: current.slug === makeSlug(current.title) ? makeSlug(value) : current.slug,
    }))
  }

  const handleImageChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Choose an image file.')
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('Choose an image smaller than 2 MB.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      setDraft((current) => ({ ...current, imageData: reader.result, imageName: file.name }))
      setError('')
    }
    reader.readAsDataURL(file)
  }

  const save = (changes, message) => {
    const saved = updateWorkshop(workshopId, changes)
    if (!saved) return
    setDraft(normalizeWorkshop(saved))
    setNotice(message)
    setError('')
  }

  const saveEvent = (event) => {
    event.preventDefault()
    if (draft.type === 'Workshop' && !draft.bookingUrl && (!draft.date || !draft.time)) {
      setError('Add a booking page URL or schedule a date and time for this workshop.')
      return
    }
    save({
      title: draft.title,
      description: draft.description,
      host: draft.host,
      date: draft.date,
      time: draft.time,
      duration: draft.duration,
      timeZone: draft.timeZone,
      meetingLink: draft.meetingLink,
      bookingUrl: draft.bookingUrl,
      imageData: draft.imageData,
      imageName: draft.imageName,
      registrationFields: draft.registrationFields,
    }, 'Event details saved.')
  }

  const savePricing = (event) => {
    event.preventDefault()
    if (draft.pricingModel !== 'Free lead magnet' && !draft.price) {
      setError('Add a price before saving this payment option.')
      return
    }
    save({ pricingModel: draft.pricingModel, price: draft.price, billingMonths: draft.billingMonths }, 'Pricing saved.')
  }

  const saveLandingPage = (event) => {
    event.preventDefault()
    save({
      landingHeadline: draft.landingHeadline,
      landingSubheadline: draft.landingSubheadline,
      landingButtonLabel: draft.landingButtonLabel,
      slug: draft.slug || makeSlug(draft.title),
    }, 'Landing page saved.')
  }

  const publish = () => save({ status: 'Published' }, 'Event published.')

  const toggleRegistrationField = (field) => {
    setDraft((current) => ({
      ...current,
      registrationFields: current.registrationFields.includes(field)
        ? current.registrationFields.filter((item) => item !== field)
        : [...current.registrationFields, field],
    }))
  }

  return (
    <section aria-labelledby="workshop-editor-heading" className="workshop-editor-page">
      <header className="app-page-header workshop-editor-header">
        <div className="workshop-editor-heading-group">
          <BackChevron aria-label="Back to workshops" className="workshop-editor-back" iconOnly to="/workshops" />
          <div className="workshop-editor-title-row">
            <h2 id="workshop-editor-heading">{draft.title || 'Untitled event'}</h2>
            <span className={`workshop-editor-status workshop-editor-status-${draft.status.toLowerCase()}`}>{draft.status}</span>
          </div>
        </div>
        <div className="workshop-editor-header-actions">
          <button className="table-button" onClick={() => setPreviewOpen(true)} type="button"><Icon name="eye" size={18} /> Preview</button>
          <button className="table-button table-button-primary" disabled={draft.status === 'Published'} onClick={publish} type="button">{draft.status === 'Published' ? 'Published' : 'Publish'}</button>
        </div>
      </header>

      {notice && <div className="workshops-notice" role="status"><span>{notice}</span><button aria-label="Dismiss notification" onClick={() => setNotice('')} type="button"><Icon name="close" size={16} /></button></div>}
      {error && <div className="workshop-editor-error" role="alert">{error}</div>}

      <Tabs ariaLabel="Event setup" className="workshop-editor-tabs" idPrefix="workshop-editor" items={['event', 'pricing', 'landing'].map((tab) => ({ id: tab, label: tab === 'event' ? 'Event' : tab === 'pricing' ? 'Pricing' : 'Landing page', onSelect: () => setError('') }))} onChange={setActiveTab} value={activeTab} />

      <div aria-labelledby={getTabId('workshop-editor', activeTab)} className="workshop-editor-tabpanel" id={getTabPanelId('workshop-editor')} role="tabpanel" tabIndex="0">
      <div className="workshop-editor-layout">
        <Card as="main" className="workshop-editor-card">
          {activeTab === 'event' && (
            <form className="workshop-editor-form" onSubmit={saveEvent}>
              <div className="workshop-editor-card-heading"><div><h1>Event details</h1><p>Set up the information learners need before they register.</p></div></div>
              <label><span className="workshop-label-text">Event title <RequiredMark /></span><input autoFocus name="title" onChange={updateTitle} required type="text" value={draft.title} /></label>
              <label>Description <textarea maxLength="250" name="description" onChange={updateDraft} placeholder="What will learners do or take away?" value={draft.description} /><small>{draft.description.length}/250</small></label>
              <div className="workshop-editor-form-grid">
                <label>Host<select name="host" onChange={updateDraft} value={draft.host}><option>Priya Mehta</option><option>Arjun Rao</option><option>Skillspardha team</option></select></label>
                <label>Duration<select name="duration" onChange={updateDraft} value={draft.duration}><option value="30">30 minutes</option><option value="60">60 minutes</option><option value="90">90 minutes</option><option value="120">2 hours</option></select></label>
              </div>
              <div className="workshop-editor-section-heading"><h3>Schedule</h3><p>{draft.type === 'Webinar' ? 'Webinars need a scheduled date, time, and meeting link.' : 'Schedule a time or connect a booking page for one-to-one registration.'}</p></div>
              <div className="workshop-editor-form-grid">
                <label><span className="workshop-label-text">Date {draft.type === 'Webinar' && <RequiredMark />}</span><input name="date" onChange={updateDraft} required={draft.type === 'Webinar'} type="date" value={draft.date} /></label>
                <label><span className="workshop-label-text">Start time {draft.type === 'Webinar' && <RequiredMark />}</span><input name="time" onChange={updateDraft} required={draft.type === 'Webinar'} type="time" value={draft.time} /></label>
              </div>
              <label>Time zone <select name="timeZone" onChange={updateDraft} value={draft.timeZone}><option>{draft.timeZone}</option><option>UTC</option><option>America/New_York</option><option>Europe/London</option></select></label>
              {draft.type === 'Webinar' ? <label><span className="workshop-label-text">Meeting link <RequiredMark /></span><input name="meetingLink" onChange={updateDraft} placeholder="https://zoom.us/j/your-event" required type="url" value={draft.meetingLink} /></label> : <label><span className="workshop-label-text">Booking page URL</span><input name="bookingUrl" onChange={updateDraft} placeholder="https://calendly.com/your-team" type="url" value={draft.bookingUrl} /></label>}
              <div className="workshop-editor-upload-field"><span className="workshop-label-text">Event image</span><label className="workshop-editor-upload"><input accept="image/*" onChange={handleImageChange} type="file" /><span><strong>{draft.imageName || 'Choose an image'}</strong><small>PNG, JPG, or GIF up to 2 MB</small></span><span className="table-button">Browse files</span></label>{draft.imageData && <div className="workshop-editor-image-preview"><img alt="Event preview" src={draft.imageData} /><div><strong>{draft.imageName || 'Selected image'}</strong><button onClick={() => setDraft((current) => ({ ...current, imageData: '', imageName: '' }))} type="button">Remove image</button></div></div>}</div>
              <fieldset className="workshop-editor-fieldset"><legend>Registration fields</legend><p>Collect the details you need from each learner.</p><div className="workshop-editor-checkboxes">{['Name', 'Email', 'Phone'].map((field) => <label key={field}><input checked={draft.registrationFields.includes(field)} onChange={() => toggleRegistrationField(field)} type="checkbox" /> {field}{field === 'Name' || field === 'Email' ? <RequiredMark /> : null}</label>)}</div></fieldset>
              {error && <p className="workshops-form-error" role="alert">{error}</p>}
              <footer className="workshop-editor-actions"><button className="table-button" onClick={() => navigate('/workshops')} type="button">Cancel</button><button className="table-button table-button-primary" type="submit">Save event</button></footer>
            </form>
          )}

          {activeTab === 'pricing' && (
            <form className="workshop-editor-form" onSubmit={savePricing}>
              <div className="workshop-editor-card-heading"><div><h1>Pricing</h1><p>Choose how learners will get access to this event.</p></div></div>
              <fieldset className="workshop-editor-fieldset workshop-editor-pricing-options"><legend>Access option</legend>{pricingOptions.map((option) => <label className={draft.pricingModel === option.value ? 'is-selected' : ''} key={option.value}><input checked={draft.pricingModel === option.value} name="pricingModel" onChange={updateDraft} type="radio" value={option.value} /><span><strong>{option.title}</strong><small>{option.description}</small></span></label>)}</fieldset>
              {draft.pricingModel !== 'Free lead magnet' && <div className="workshop-editor-form-grid"><label><span className="workshop-label-text">Price <RequiredMark /></span><input min="0" name="price" onChange={updateDraft} placeholder="0.00" required step="0.01" type="number" value={draft.price} /></label>{draft.pricingModel === 'Monthly payment plan' && <label><span className="workshop-label-text">Number of months</span><select name="billingMonths" onChange={updateDraft} value={draft.billingMonths}><option value="3">3 months</option><option value="6">6 months</option><option value="12">12 months</option></select></label>}</div>}
              {error && <p className="workshops-form-error" role="alert">{error}</p>}
              <footer className="workshop-editor-actions"><button className="table-button table-button-primary" type="submit">Save pricing</button></footer>
            </form>
          )}

          {activeTab === 'landing' && (
            <form className="workshop-editor-form" onSubmit={saveLandingPage}>
              <div className="workshop-editor-card-heading"><div><h1>Landing page</h1><p>Customize the page learners will see before registering.</p></div></div>
              <label><span className="workshop-label-text">Page headline <RequiredMark /></span><input name="landingHeadline" onChange={updateDraft} required type="text" value={draft.landingHeadline} /></label>
              <label>Page description <textarea name="landingSubheadline" onChange={updateDraft} value={draft.landingSubheadline} /></label>
              <div className="workshop-editor-form-grid"><label><span className="workshop-label-text">Button label <RequiredMark /></span><input name="landingButtonLabel" onChange={updateDraft} required type="text" value={draft.landingButtonLabel} /></label><label><span className="workshop-label-text">Page slug <RequiredMark /></span><input name="slug" onChange={updateDraft} required type="text" value={draft.slug} /></label></div>
              <div className="workshop-editor-landing-preview"><span>{draft.type}</span><h3>{draft.landingHeadline}</h3><p>{draft.landingSubheadline || 'Your event description will appear here.'}</p><button className="table-button table-button-primary" disabled type="button">{draft.landingButtonLabel}</button></div>
              <footer className="workshop-editor-actions"><button className="table-button table-button-primary" type="submit">Save landing page</button></footer>
            </form>
          )}
        </Card>

        <aside className="workshop-editor-summary"><h2>Event summary</h2><dl><dt>Type</dt><dd>{draft.type}</dd><dt>Status</dt><dd>{draft.status}</dd><dt>Date</dt><dd>{eventDate}</dd><dt>Time</dt><dd>{draft.time || 'To be confirmed'}</dd><dt>Access</dt><dd>{draft.pricingModel}</dd></dl><button className="table-button" onClick={() => setPreviewOpen(true)} type="button">Preview registration</button></aside>
      </div>
      </div>

      {previewOpen && <div className="workshops-modal-backdrop" role="presentation"><section aria-labelledby="workshop-preview-heading" aria-modal="true" className="workshops-modal workshop-preview-modal" role="dialog"><header className="workshops-modal-header"><div><h2 id="workshop-preview-heading">{draft.landingHeadline}</h2></div><button aria-label="Close event preview" onClick={() => setPreviewOpen(false)} type="button"><Icon name="close" size={18} /></button></header><div className="workshop-preview-content"><span>{draft.type}</span><p>{draft.landingSubheadline || draft.description || 'Your event description will appear here.'}</p><div className="workshop-preview-meta"><strong>{eventDate}</strong><strong>{draft.time || 'Time to be confirmed'} · {draft.duration} minutes</strong></div><button className="table-button table-button-primary" disabled type="button">{draft.landingButtonLabel}</button><small>Registration collects {draft.registrationFields.join(', ') || 'learner details'}.</small></div></section></div>}
    </section>
  )
}

export default WorkshopEditorPage
