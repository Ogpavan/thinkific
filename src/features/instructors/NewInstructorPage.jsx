import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../../components/Icon'
import { addInstructor } from './instructorsData'
import Card from '../../components/ui/Card'
import BackChevron from '../../components/ui/BackChevron'

const initialForm = {
  email: '',
  firstName: '',
  lastName: '',
  role: 'Instructor',
}

function NewInstructorPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState('identity')
  const [form, setForm] = useState(initialForm)

  const canContinue = Boolean(form.email.trim() && form.firstName.trim() && form.lastName.trim())

  const updateForm = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  const saveInstructor = () => {
    if (!canContinue || step !== 'role') return

    const firstName = form.firstName.trim()
    const lastName = form.lastName.trim()
    const fullName = `${firstName} ${lastName}`.trim()

    addInstructor({
      id: `instructor-${Date.now()}`,
      initials: `${firstName[0] ?? ''}${lastName[0] ?? ''}`.toUpperCase(),
      fullName,
      email: form.email.trim(),
      role: form.role,
      access: 'Course access',
      memberType: 'Instructor',
      dateAdded: 'Nov 15, 2026',
      lastSignIn: 'N/A',
    })

    navigate('/instructors')
  }

  return (
    <section aria-labelledby="new-instructor-heading" className="new-instructor-page">
      <header className="app-page-header new-instructor-header">
        <BackChevron aria-label="Back to instructors" className="new-instructor-back" iconOnly to="/instructors" />
        <div className="new-instructor-heading">
          <h2 id="new-instructor-heading">Add an instructor</h2>
        </div>
        <div className="new-instructor-actions">
          <button className="new-instructor-cancel" onClick={() => navigate('/instructors')} type="button">Cancel</button>
          <button className="new-instructor-save" disabled={!canContinue || step !== 'role'} onClick={saveInstructor} type="button">Save instructor</button>
        </div>
      </header>

      <Card as="div" className="new-instructor-card">
        {step === 'identity' && (
          <div className="new-instructor-fields">
            <label className="new-instructor-field"><span className="new-instructor-label-copy">Email address <span>(required)</span></span><input name="email" onChange={updateForm} type="email" value={form.email} /></label>
            <label className="new-instructor-field"><span className="new-instructor-label-copy">First name <span>(required)</span></span><input name="firstName" onChange={updateForm} value={form.firstName} /></label>
            <label className="new-instructor-field"><span className="new-instructor-label-copy">Last name <span>(required)</span></span><input name="lastName" onChange={updateForm} value={form.lastName} /></label>
          </div>
        )}

        {step === 'role' && (
          <label className="new-instructor-field">
            <span className="new-instructor-label-copy">Instructor role <span>(required)</span></span>
            <span className="new-instructor-select">
              <select name="role" onChange={updateForm} value={form.role}>
                <option>Instructor</option>
                <option>Lead instructor</option>
                <option>Course admin</option>
              </select>
              <Icon name="chevronDown" size={16} />
            </span>
          </label>
        )}

        {step === 'identity' && (
          <button className="new-instructor-continue" disabled={!canContinue} onClick={() => setStep('role')} type="button">Continue</button>
        )}
      </Card>

    </section>
  )
}

export default NewInstructorPage
