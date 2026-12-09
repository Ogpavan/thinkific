import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import BackChevron from '../../components/ui/BackChevron'
import Card from '../../components/ui/Card'
import { addCourse } from './coursesData'

const courseTypes = [
  { id: 'self-paced', title: 'Self-paced', description: 'Learners move through lessons on their own schedule.', image: '/images/course-formats/self-paced.webp' },
  { id: 'cohort-based', title: 'Cohort-based', description: 'Guide a group through a shared schedule.', image: '/images/course-formats/cohort-based.webp' },
  { id: 'blended', title: 'Blended', description: 'Pair flexible lessons with live teaching.', image: '/images/course-formats/blended.webp' },
]

function parseOutline(text) {
  const lines = text.split('\n').map((line) => line.trim()).filter(Boolean)
  const chapters = []
  let currentChapter = null

  lines.forEach((line) => {
    const chapterMatch = line.match(/^(?:module|chapter|section)\s*\d*\s*[-:–]?\s*(.*)$/i)
    if (chapterMatch) {
      currentChapter = { id: `chapter-${chapters.length + 1}`, title: chapterMatch[1] || `Chapter ${chapters.length + 1}`, lessons: [] }
      chapters.push(currentChapter)
      return
    }
    if (!currentChapter) {
      currentChapter = { id: 'chapter-1', title: 'Chapter 1', lessons: [] }
      chapters.push(currentChapter)
    }
    currentChapter.lessons.push(line.replace(/^[-*•]\s*/, ''))
  })

  return chapters.map((chapter, chapterIndex) => ({
    ...chapter,
    lessons: chapter.lessons.map((title, lessonIndex) => ({
      id: `${chapter.id}-lesson-${lessonIndex + 1}`,
      title: title || `Lesson ${lessonIndex + 1}`,
      content: '',
      blocks: [],
    })),
  }))
}

function NewCoursePage() {
  const navigate = useNavigate()
  const [courseType, setCourseType] = useState('')
  const [step, setStep] = useState('format')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [outline, setOutline] = useState('')
  const [delivery, setDelivery] = useState({ startDate: '', endDate: '', sessionCadence: 'Weekly', meetingLink: '', enrollmentLimit: '' })
  const [notice, setNotice] = useState('')

  const steps = courseType && courseType !== 'self-paced'
    ? ['format', 'details', 'schedule', 'curriculum']
    : ['format', 'details', 'curriculum']
  const activeStep = steps.indexOf(step)
  const isFinalStep = step === 'curriculum'
  const stepHeading = step === 'format' ? 'Choose a course format' : step === 'details' ? 'Course details' : step === 'schedule' ? 'Live schedule' : 'Course content'
  const stepIntro = step === 'format'
    ? ''
    : step === 'details'
      ? 'Start with the essentials. You can add more details later.'
      : step === 'schedule'
        ? 'Set a timeline now, or finish scheduling after creating the course.'
        : 'Add an outline now, or build chapters and lessons in the course editor.'

  const continueStep = () => {
    setNotice('')
    if (step === 'format' && !courseType) {
      setNotice('Choose a course format to continue.')
      return
    }
    if (step === 'details' && !title.trim()) {
      setNotice('Add a course title to continue.')
      return
    }
    const nextIndex = steps.indexOf(step) + 1
    setStep(steps[nextIndex])
  }

  const createCourse = () => {
    if (!title.trim()) {
      setNotice('Add a course title to continue.')
      setStep('details')
      return
    }
    const course = {
      id: `course-${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      courseType: courseType || 'self-paced',
      delivery,
      instructor: 'Priya Mehta',
      status: 'Draft',
      category: 'Business & Leadership',
      chapters: parseOutline(outline),
    }
    addCourse(course)
    navigate(`/courses/${course.id}`)
  }

  const goBack = () => {
    setNotice('')
    if (activeStep > 0) setStep(steps[activeStep - 1])
    else navigate('/courses')
  }

  return (
    <section aria-labelledby="new-course-heading" className="new-session-page course-setup-page">
      <header className="app-page-header new-session-header course-setup-header">
        <BackChevron aria-label="Back to courses" className="workshop-editor-back" iconOnly onClick={goBack} />
        <h2 id="new-course-heading">New course</h2>
      </header>

      <Card as="main" className={`new-session-card course-setup-card course-setup-card-${step}`}>
        <div className="new-session-card-heading"><h1>{stepHeading}</h1>{stepIntro && <p>{stepIntro}</p>}</div>
      {step === 'format' && (
        <div className="course-setup-format-step">
          <div className="course-format-cards" role="radiogroup" aria-label="Course format">
            {courseTypes.map((type) => (
              <label className={`course-format-card ${courseType === type.id ? 'is-selected' : ''}`} key={type.id}>
                <input checked={courseType === type.id} className="course-format-choice-radio" name="courseType" onChange={() => { setCourseType(type.id); setNotice('') }} type="radio" value={type.id} />
                <span className="course-format-card-copy">
                  <span><strong>{type.title}</strong><small>{type.description}</small></span>
                </span>
                <img alt="" className="course-format-illustration" src={type.image} />
              </label>
            ))}
          </div>
        </div>
      )}

      {step === 'details' && (
        <div className="course-setup-form-step">
          <label className="new-course-field" htmlFor="new-course-title">
            <span className="new-course-field-label">Course title <span aria-hidden="true" className="required-asterisk">*</span></span>
            <input autoFocus id="new-course-title" onChange={(event) => setTitle(event.target.value)} placeholder="E.g. Leadership Foundations" required type="text" value={title} />
          </label>
          <label className="new-course-field" htmlFor="new-course-description">
            <span className="new-course-field-label">Short description <span className="optional-label">Optional</span></span>
            <textarea id="new-course-description" onChange={(event) => setDescription(event.target.value)} placeholder="What will learners be able to do?" rows="3" value={description} />
          </label>
        </div>
      )}

      {step === 'schedule' && (
        <div className="course-setup-form-step">
          <div className="course-setup-field-grid">
            <label>Start date<input onChange={(event) => setDelivery((current) => ({ ...current, startDate: event.target.value }))} type="date" value={delivery.startDate} /></label>
            <label>End date<input onChange={(event) => setDelivery((current) => ({ ...current, endDate: event.target.value }))} type="date" value={delivery.endDate} /></label>
            <label>Live session frequency<select onChange={(event) => setDelivery((current) => ({ ...current, sessionCadence: event.target.value }))} value={delivery.sessionCadence}><option>Weekly</option><option>Twice weekly</option><option>Monthly</option></select></label>
            <label>Meeting link<input onChange={(event) => setDelivery((current) => ({ ...current, meetingLink: event.target.value }))} placeholder="Add later" type="url" value={delivery.meetingLink} /></label>
          </div>
          <p className="course-setup-help">You can add individual sessions from Live Sessions after creating your course.</p>
        </div>
      )}

      {step === 'curriculum' && (
        <div className="course-setup-form-step">
          <label className="new-course-field" htmlFor="new-course-outline">
            <span className="new-course-field-label">Course outline <span className="optional-label">Optional</span></span>
            <textarea id="new-course-outline" onChange={(event) => setOutline(event.target.value)} placeholder={'Module 1 - Getting started\n- Welcome\n- What you will learn\n\nModule 2 - Core skills\n- First lesson'} rows="7" value={outline} />
            <small>Use “Module 1” or “Chapter 1” headings, then list lessons below.</small>
          </label>
          <div className="course-setup-summary">
            <img alt="" src={courseTypes.find((type) => type.id === courseType)?.image} />
            <div><strong>{courseTypes.find((type) => type.id === courseType)?.title} course</strong><span>{title.trim() || 'Untitled course'}{outline.trim() ? ' · Outline included' : ' · Add lessons later'}</span></div>
          </div>
        </div>
      )}

      {notice && <div className="new-course-notice course-setup-notice" role="status">{notice}</div>}

      <footer className="new-session-actions course-setup-actions">
        <button className="table-button" onClick={goBack} type="button">{activeStep === 0 ? 'Cancel' : 'Back'}</button>
        {isFinalStep
          ? <button className="table-button table-button-primary course-setup-continue" onClick={createCourse} type="button">Create course</button>
          : <button className="table-button table-button-primary course-setup-continue" onClick={continueStep} type="button">Continue</button>}
      </footer>
      </Card>
    </section>
  )
}

export default NewCoursePage
