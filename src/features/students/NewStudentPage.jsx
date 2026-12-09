import { useEffect, useRef, useState } from 'react'
import Icon from '../../components/Icon'
import Card from '../../components/ui/Card'
import BackChevron from '../../components/ui/BackChevron'

const initialForm = {
  firstName: '',
  lastName: '',
  externalSource: '',
  contactNumber: '',
  email: '',
  password: '',
  welcomeEmail: true,
}

function Field({ children, className = '', id, required = false, ...props }) {
  return (
    <div className={`new-user-column ${className}`}>
      <div className="new-user-form-group">
        <label className="new-user-label" htmlFor={id}>{children}{required ? ' *' : ''}</label>
        <input className="new-user-control" id={id} required={required} {...props} />
      </div>
    </div>
  )
}

function Section({ children, title }) {
  return (
    <Card as="section" className="new-user-section">
      <div className="new-user-section-header">
        <h2 className="new-user-section-title">{title}</h2>
      </div>
      {children}
    </Card>
  )
}

function NewStudentPage() {
  const [form, setForm] = useState(initialForm)
  const [passwordMode, setPasswordMode] = useState('invite')
  const [course, setCourse] = useState('')
  const [expiryDate, setExpiryDate] = useState('')
  const [isCoursePickerOpen, setIsCoursePickerOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const coursePickerRef = useRef(null)

  useEffect(() => {
    const closeCoursePicker = (event) => {
      if (!coursePickerRef.current?.contains(event.target)) setIsCoursePickerOpen(false)
    }

    document.addEventListener('pointerdown', closeCoursePicker)
    return () => document.removeEventListener('pointerdown', closeCoursePicker)
  }, [])

  const updateField = (event) => {
    const { name, type, value, checked } = event.target
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
    setNotice('')
  }

  const updateContactNumber = (event) => {
    const contactNumber = event.target.value.replace(/\D/g, '').slice(0, 10)
    setForm((current) => ({ ...current, contactNumber }))
    setNotice('')
  }

  const clearEnrollment = () => {
    setCourse('')
    setExpiryDate('')
    setNotice('')
  }

  const enrollStudent = () => {
    if (!course) return
    setNotice(`${course} is ready to be added to this student.`)
  }

  const submitForm = (event) => {
    event.preventDefault()
    const addAnother = event.nativeEvent.submitter?.value === 'add-another'

    if (addAnother) {
      setForm(initialForm)
      setPasswordMode('invite')
      setNotice('The form is ready for another student.')
      return
    }

    setNotice('Student details are valid. Connect a backend to save this user.')
  }

  return (
    <section aria-labelledby="new-user-heading" className="new-user-page">
      <div className="app-page-header new-user-titlebar">
        <BackChevron aria-label="Back to students" className="new-user-breadcrumb" iconOnly to="/students" />
        <h1 id="new-user-heading">New User</h1>
        <div className="new-user-titlebar-actions">
          <button className="new-user-button table-button" type="submit" form="new-user-form" value="add-another"><Icon name="plus" size={16} />Save &amp; add another</button>
          <button className="new-user-button table-button table-button-primary" type="submit" form="new-user-form" value="save"><Icon name="save" size={16} />Save</button>
        </div>
      </div>

      <form className="new-user-form" id="new-user-form" onSubmit={submitForm}>
        <div className="new-user-sections">
          <Section title="Create new user">
            <div className="new-user-form-row new-user-form-row-first">
              <Field id="new-user-first-name" name="firstName" onChange={updateField} required value={form.firstName}>First name</Field>
              <Field id="new-user-last-name" name="lastName" onChange={updateField} required value={form.lastName}>Last name</Field>
            </div>
            <div className="new-user-form-row">
              <Field id="new-user-external-source" name="externalSource" onChange={updateField} value={form.externalSource}>External source</Field>
              <Field
                autoComplete="tel"
                id="new-user-contact-number"
                inputMode="numeric"
                maxLength={10}
                minLength={10}
                name="contactNumber"
                onChange={updateContactNumber}
                pattern="[0-9]{10}"
                type="tel"
                value={form.contactNumber}
              >Contact number</Field>
            </div>
            <div className="new-user-form-row">
              <Field className="new-user-column-full" id="new-user-email" name="email" onChange={updateField} required type="email" value={form.email}>Email address</Field>
            </div>
          </Section>

          <Section title="Password">
            <div className="new-user-radio-group">
              <label className="new-user-radio-row">
                <input checked={passwordMode === 'invite'} name="passwordMode" onChange={() => setPasswordMode('invite')} type="radio" />
                <span>User chooses their own password</span>
                <button aria-label="Password help" className="new-user-inline-icon" onClick={() => setNotice('The student will choose a password through the welcome email.')} type="button"><Icon name="info" size={16} /></button>
              </label>
              <label className="new-user-radio-row">
                <input checked={passwordMode === 'manual'} name="passwordMode" onChange={() => setPasswordMode('manual')} type="radio" />
                <span>Manually set user password</span>
              </label>
            </div>
            {passwordMode === 'manual' && (
              <div className="new-user-manual-password">
                <label className="new-user-label" htmlFor="new-user-password">Password</label>
                <input className="new-user-control" id="new-user-password" name="password" onChange={updateField} required type="password" value={form.password} />
              </div>
            )}
          </Section>

          <Section title="Notifications">
            <label className="new-user-checkbox-row">
              <input checked={form.welcomeEmail} name="welcomeEmail" onChange={updateField} type="checkbox" />
              <span>Send site welcome email</span>
              <button aria-label="Welcome email help" className="new-user-inline-icon" onClick={() => setNotice('The welcome email can be personalized in site notifications.')} type="button"><Icon name="info" size={16} /></button>
            </label>
          </Section>

          <Section title="Enrollments">
            <div className="new-user-enrollment-row">
              <div className="new-user-enrollment-course">
                <label className="new-user-label" htmlFor="new-user-course">Enroll user in</label>
                <div className="new-user-product-picker" ref={coursePickerRef}>
                  <button
                    aria-controls="new-user-course-options"
                    aria-expanded={isCoursePickerOpen}
                    className="new-user-product-trigger"
                    id="new-user-course"
                    onClick={() => setIsCoursePickerOpen((open) => !open)}
                    type="button"
                  >
                    <span>{course || 'Search Products'}</span>
                    <Icon name="chevronDown" size={16} />
                  </button>
                  {isCoursePickerOpen && (
                    <div className="new-user-product-options" id="new-user-course-options" role="listbox" aria-label="Courses">
                      <button aria-selected={course === 'New course'} onClick={() => { setCourse('New course'); setIsCoursePickerOpen(false) }} role="option" type="button">New course</button>
                    </div>
                  )}
                </div>
              </div>
              <div className="new-user-enrollment-expiry">
                <label className="new-user-label" htmlFor="new-user-expiry">Expiry date</label>
                <label className="new-user-date-control">
                  <Icon name="calendar" size={20} />
                  <input id="new-user-expiry" onChange={(event) => setExpiryDate(event.target.value)} placeholder="Set a date" type="text" value={expiryDate} />
                </label>
              </div>
              <div className="new-user-enrollment-actions">
                <span aria-hidden="true" className="new-user-label-placeholder">&nbsp;</span>
                <div className="new-user-enrollment-buttons">
                  <button className="new-user-button table-button" onClick={clearEnrollment} type="button">Clear</button>
                  <button className="new-user-button table-button table-button-primary" disabled={!course} onClick={enrollStudent} type="button">Enroll</button>
                </div>
              </div>
            </div>
          </Section>
        </div>
      </form>

      {notice && <p className="new-user-notice" role="status">{notice}</p>}
    </section>
  )
}

export default NewStudentPage
