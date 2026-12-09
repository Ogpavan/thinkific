import { useEffect, useMemo, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import Icon from '../../components/Icon'
import BackChevron from '../../components/ui/BackChevron'
import Tabs, { getTabId, getTabPanelId } from '../../components/ui/Tabs'
import { getCourse, updateCourse } from './coursesData'
import Card from '../../components/ui/Card'

const builderTabs = ['Curriculum', 'Settings', 'Pricing', 'Publish']
const courseTypeOptions = [
  { id: 'self-paced', label: 'Self-paced' },
  { id: 'cohort-based', label: 'Cohort-based' },
  { id: 'blended', label: 'Blended' },
]
const contentTypes = [
  { type: 'text', label: 'Text' },
  { type: 'video', label: 'Video' },
  { type: 'image', label: 'Image' },
  { type: 'quiz', label: 'Quiz' },
  { type: 'pdf', label: 'PDF' },
]
const moreContentTypes = [
  { type: 'audio', label: 'Audio' },
  { type: 'embed', label: 'Embed' },
]

function makeId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

function getLessonBlocks(lesson) {
  if (lesson?.blocks?.length) return lesson.blocks
  if (lesson?.content) return [{ id: `${lesson.id}-text`, type: 'text', value: lesson.content }]
  return []
}

function blockLabel(type) {
  return [...contentTypes, ...moreContentTypes].find((item) => item.type === type)?.label ?? 'Content'
}

function CourseBuilderPage() {
  const { courseId } = useParams()
  const course = getCourse(courseId)
  const [draft, setDraft] = useState(course)
  const [activeTab, setActiveTab] = useState('Curriculum')
  const [selectedLessonId, setSelectedLessonId] = useState(course?.chapters?.[0]?.lessons?.[0]?.id ?? null)
  const [lessonTitle, setLessonTitle] = useState('')
  const [lessonBlocks, setLessonBlocks] = useState([])
  const [selectedBlockId, setSelectedBlockId] = useState(null)
  const [newChapterTitle, setNewChapterTitle] = useState('')
  const [addingChapter, setAddingChapter] = useState(false)
  const [addingLessonTo, setAddingLessonTo] = useState(null)
  const [newLessonTitle, setNewLessonTitle] = useState('')
  const [editingChapterId, setEditingChapterId] = useState(null)
  const [editingChapterTitle, setEditingChapterTitle] = useState('')
  const [showMoreTypes, setShowMoreTypes] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const [notice, setNotice] = useState('')

  const selectedLesson = useMemo(() => draft?.chapters?.flatMap((chapter) => chapter.lessons ?? []).find((lesson) => lesson.id === selectedLessonId), [draft, selectedLessonId])

  useEffect(() => {
    setLessonTitle(selectedLesson?.title ?? '')
    const blocks = getLessonBlocks(selectedLesson)
    setLessonBlocks(blocks)
    setSelectedBlockId(blocks[0]?.id ?? null)
  }, [selectedLessonId])

  if (!course) return <Navigate replace to="/courses" />

  const persist = (changes) => {
    const updated = updateCourse(courseId, changes)
    setDraft(updated)
    return updated
  }

  const saveDraft = () => {
    persist(draft)
    setNotice('Course changes saved.')
  }

  const addChapter = (event) => {
    event.preventDefault()
    const title = newChapterTitle.trim()
    if (!title) return
    const chapter = { id: makeId('chapter'), title, lessons: [] }
    persist({ chapters: [...(draft.chapters ?? []), chapter] })
    setNewChapterTitle('')
    setAddingChapter(false)
    setNotice(`${title} was added.`)
  }

  const addLesson = (event, chapterId) => {
    event.preventDefault()
    const title = newLessonTitle.trim()
    if (!title) return
    const lesson = { id: makeId('lesson'), title, content: '', blocks: [] }
    const chapters = (draft.chapters ?? []).map((chapter) => (
      chapter.id === chapterId ? { ...chapter, lessons: [...(chapter.lessons ?? []), lesson] } : chapter
    ))
    persist({ chapters })
    setSelectedLessonId(lesson.id)
    setNewLessonTitle('')
    setAddingLessonTo(null)
    setNotice(`${title} was added.`)
  }

  const addContentBlock = (type) => {
    if (!selectedLesson) {
      setNotice('Add a lesson before adding content.')
      return
    }
    const block = type === 'quiz'
      ? { id: makeId('block'), type, question: '', options: ['', ''], correctOption: 0 }
      : { id: makeId('block'), type, value: '' }
    setLessonBlocks((current) => [...current, block])
    setSelectedBlockId(block.id)
    setShowMoreTypes(false)
    setNotice(`${blockLabel(type)} block added.`)
  }

  const updateBlock = (blockId, changes) => {
    setLessonBlocks((current) => current.map((block) => (
      block.id === blockId ? { ...block, ...changes } : block
    )))
  }

  const moveBlock = (blockId, direction) => {
    setLessonBlocks((current) => {
      const index = current.findIndex((block) => block.id === blockId)
      const targetIndex = index + direction
      if (index < 0 || targetIndex < 0 || targetIndex >= current.length) return current
      const next = [...current]
      const [moved] = next.splice(index, 1)
      next.splice(targetIndex, 0, moved)
      return next
    })
  }

  const saveLesson = () => {
    const chapters = (draft.chapters ?? []).map((chapter) => ({
      ...chapter,
      lessons: (chapter.lessons ?? []).map((lesson) => (
        lesson.id === selectedLessonId
          ? {
              ...lesson,
              title: lessonTitle.trim() || 'Untitled lesson',
              blocks: lessonBlocks,
              content: lessonBlocks.filter((block) => block.type === 'text').map((block) => block.value).filter(Boolean).join('\n\n'),
            }
          : lesson
      )),
    }))
    persist({ chapters })
    setNotice('Lesson saved.')
  }

  const startEditingChapter = (chapter) => {
    setEditingChapterId(chapter.id)
    setEditingChapterTitle(chapter.title)
  }

  const saveChapterTitle = (event, chapterId) => {
    event.preventDefault()
    const title = editingChapterTitle.trim()
    if (!title) return
    const chapters = (draft.chapters ?? []).map((chapter) => chapter.id === chapterId ? { ...chapter, title } : chapter)
    persist({ chapters })
    setEditingChapterId(null)
    setNotice('Chapter title saved.')
  }

  const deleteChapter = (chapterId) => {
    const chapter = draft.chapters.find((item) => item.id === chapterId)
    const chapters = draft.chapters.filter((item) => item.id !== chapterId)
    const nextLesson = chapters.flatMap((item) => item.lessons ?? [])[0]
    persist({ chapters })
    if (chapter?.lessons?.some((lesson) => lesson.id === selectedLessonId)) {
      setSelectedLessonId(nextLesson?.id ?? null)
    }
    setNotice(`${chapter?.title ?? 'Chapter'} deleted.`)
  }

  const publishCourse = () => {
    const lessonCount = (draft.chapters ?? []).reduce((count, chapter) => count + (chapter.lessons?.length ?? 0), 0)
    const needsSchedule = draft.courseType === 'cohort-based' || draft.courseType === 'blended'
    const scheduleReady = !needsSchedule || Boolean(draft.delivery?.startDate && draft.delivery?.endDate && draft.delivery?.meetingLink)
    if (!draft.title.trim() || !lessonCount || !scheduleReady) {
      setNotice(!draft.title.trim()
        ? 'Add a course title before publishing.'
        : !lessonCount
          ? 'Add at least one lesson before publishing.'
          : 'Add a start date, end date, and meeting link before publishing this format.')
      return
    }
    persist({ status: 'Published' })
    setNotice('Course published.')
  }

  const updateDelivery = (key, value) => setDraft((current) => ({
    ...current,
    delivery: { ...(current.delivery ?? {}), [key]: value },
  }))

  const renderBlockEditor = (block) => {
    if (block.type === 'quiz') {
      return (
        <div className="course-builder-block-fields">
          <label>Question<input onChange={(event) => updateBlock(block.id, { question: event.target.value })} placeholder="Enter a question" type="text" value={block.question ?? ''} /></label>
          <div className="course-builder-quiz-options">
            {(block.options ?? []).map((option, index) => (
              <label key={`${block.id}-option-${index}`}>
                <span>Option {index + 1}</span>
                <input onChange={(event) => updateBlock(block.id, { options: block.options.map((item, optionIndex) => optionIndex === index ? event.target.value : item) })} placeholder={`Answer option ${index + 1}`} type="text" value={option} />
              </label>
            ))}
          </div>
          <label>Correct answer<select onChange={(event) => updateBlock(block.id, { correctOption: Number(event.target.value) })} value={block.correctOption ?? 0}><option value="0">Option 1</option><option value="1">Option 2</option></select></label>
        </div>
      )
    }

    if (block.type === 'text') {
      return <textarea onChange={(event) => updateBlock(block.id, { value: event.target.value })} placeholder="Write the text learners should see in this lesson." value={block.value ?? ''} />
    }

    const placeholder = block.type === 'video' ? 'https://video.example.com/lesson' : block.type === 'image' ? 'https://images.example.com/lesson.jpg' : block.type === 'pdf' ? 'https://files.example.com/lesson.pdf' : block.type === 'audio' ? 'https://audio.example.com/lesson.mp3' : 'https://example.com/embed'
    return (
      <label>
        {blockLabel(block.type)} URL
        <input onChange={(event) => updateBlock(block.id, { value: event.target.value })} placeholder={placeholder} type="url" value={block.value ?? ''} />
      </label>
    )
  }

  return (
    <section aria-labelledby="course-builder-heading" className="course-builder-page">
      <header className="app-page-header course-builder-header">
        <BackChevron aria-label="Back to courses" className="course-builder-back" iconOnly to="/courses" />
        <div className="course-builder-title-group">
          <h1 id="course-builder-heading">{draft.title}</h1>
          <span className={`course-status course-status-${draft.status.toLowerCase()}`}>{draft.status}</span>
        </div>
        <div className="course-builder-header-actions">
          <button className="table-button" onClick={() => setShowPreview(true)} type="button">Preview</button>
          <button className="table-button" onClick={saveDraft} type="button">Save</button>
          <button className="table-button table-button-primary" onClick={publishCourse} type="button">{draft.status === 'Published' ? 'Published' : 'Publish'}</button>
        </div>
      </header>

      <Tabs ariaLabel="Course builder sections" className="course-builder-tabs" idPrefix="course-builder" items={builderTabs.map((tab) => ({ id: tab, label: tab }))} onChange={setActiveTab} value={activeTab} />

      {notice && (
        <div className="course-builder-notice" role="status">
          <span>{notice}</span>
          <button aria-label="Dismiss notification" onClick={() => setNotice('')} type="button"><Icon name="close" size={16} /></button>
        </div>
      )}

      <div aria-labelledby={getTabId('course-builder', activeTab)} className="course-builder-tabpanel" id={getTabPanelId('course-builder')} role="tabpanel" tabIndex="0">
      {activeTab === 'Curriculum' && (
        <div className="course-builder-workspace">
          <aside className="course-builder-outline" aria-label="Course curriculum">
            <div className="course-builder-outline-header">
              <h2>Curriculum</h2>
              <button onClick={() => setAddingChapter((current) => !current)} type="button"><Icon name="plus" size={18} />Add chapter</button>
            </div>

            {addingChapter && (
              <form className="course-builder-inline-form" onSubmit={addChapter}>
                <input autoFocus onChange={(event) => setNewChapterTitle(event.target.value)} placeholder="Chapter title" required type="text" value={newChapterTitle} />
                <div><button className="table-button table-button-primary" type="submit">Add</button><button className="table-button" onClick={() => setAddingChapter(false)} type="button">Cancel</button></div>
              </form>
            )}

            {draft.chapters?.length ? draft.chapters.map((chapter) => (
              <section className="course-builder-chapter" key={chapter.id}>
                {editingChapterId === chapter.id ? (
                  <form className="course-builder-inline-form" onSubmit={(event) => saveChapterTitle(event, chapter.id)}>
                    <input autoFocus onChange={(event) => setEditingChapterTitle(event.target.value)} required type="text" value={editingChapterTitle} />
                    <div><button className="table-button table-button-primary" type="submit">Save</button><button className="table-button" onClick={() => setEditingChapterId(null)} type="button">Cancel</button></div>
                  </form>
                ) : (
                  <div className="course-builder-chapter-heading">
                    <h3><Icon name="courses" size={18} />{chapter.title}</h3>
                    <div className="course-builder-chapter-actions">
                      <button aria-label={`Rename ${chapter.title}`} onClick={() => startEditingChapter(chapter)} type="button">Rename</button>
                      <button aria-label={`Delete ${chapter.title}`} onClick={() => deleteChapter(chapter.id)} type="button">Delete</button>
                    </div>
                  </div>
                )}
                <div className="course-builder-lessons">
                  {chapter.lessons?.map((lesson) => (
                    <button className={selectedLessonId === lesson.id ? 'is-active' : ''} key={lesson.id} onClick={() => setSelectedLessonId(lesson.id)} type="button">{lesson.title}</button>
                  ))}
                </div>
                <button className="course-builder-add-lesson" onClick={() => setAddingLessonTo(addingLessonTo === chapter.id ? null : chapter.id)} type="button"><Icon name="plus" size={16} />Add lesson</button>
                {addingLessonTo === chapter.id && (
                  <form className="course-builder-inline-form" onSubmit={(event) => addLesson(event, chapter.id)}>
                    <input autoFocus onChange={(event) => setNewLessonTitle(event.target.value)} placeholder="Lesson title" required type="text" value={newLessonTitle} />
                    <div><button className="table-button table-button-primary" type="submit">Add</button><button className="table-button" onClick={() => setAddingLessonTo(null)} type="button">Cancel</button></div>
                  </form>
                )}
              </section>
            )) : (
              <div className="course-builder-empty-outline">Start with a chapter to build your curriculum.</div>
            )}
          </aside>

          <main className="course-builder-editor">
            {selectedLesson ? (
              <div className="course-builder-lesson-editor">
                <label>
                  Lesson title
                  <input onChange={(event) => setLessonTitle(event.target.value)} type="text" value={lessonTitle} />
                </label>
                <div className="course-builder-content-header">
                  <div>
                    <h2>Build a lesson</h2>
                    <p>Add text, video, images, or other content blocks to this lesson.</p>
                  </div>
                </div>
                <div className="course-builder-blocks">
                  {lessonBlocks.length ? lessonBlocks.map((block, index) => (
                    <Card as="article" className={`course-builder-block ${selectedBlockId === block.id ? 'is-selected' : ''}`} key={block.id}>
                      <header>
                        <strong>{blockLabel(block.type)}</strong>
                        <div>
                          <button aria-label={`Move ${blockLabel(block.type)} up`} disabled={index === 0} onClick={() => moveBlock(block.id, -1)} type="button">↑</button>
                          <button aria-label={`Move ${blockLabel(block.type)} down`} disabled={index === lessonBlocks.length - 1} onClick={() => moveBlock(block.id, 1)} type="button">↓</button>
                          <button aria-label={`Remove ${blockLabel(block.type)}`} onClick={() => { setLessonBlocks((current) => current.filter((item) => item.id !== block.id)); setSelectedBlockId(null) }} type="button">Remove</button>
                        </div>
                      </header>
                      <div onFocus={() => setSelectedBlockId(block.id)}>{renderBlockEditor(block)}</div>
                    </Card>
                  )) : (
                    <div className="course-builder-editor-empty">
                      <h2>Build a lesson</h2>
                      <p>Choose a content type below to start adding material.</p>
                    </div>
                  )}
                </div>
                <div aria-label="Add lesson content" className="course-builder-content-toolbar">
                  {contentTypes.map((item) => <button key={item.type} onClick={() => addContentBlock(item.type)} type="button">{item.label}</button>)}
                  <div className="course-builder-more-menu">
                    <button aria-expanded={showMoreTypes} onClick={() => setShowMoreTypes((current) => !current)} type="button">More</button>
                    {showMoreTypes && <div role="menu">{moreContentTypes.map((item) => <button key={item.type} onClick={() => addContentBlock(item.type)} role="menuitem" type="button">{item.label}</button>)}</div>}
                  </div>
                </div>
                <button className="table-button table-button-primary" onClick={saveLesson} type="button">Save lesson</button>
              </div>
            ) : (
              <div className="course-builder-editor-empty">
                <h2>Build your curriculum</h2>
                <p>Add a chapter and lesson to start adding course content.</p>
              </div>
            )}
          </main>
        </div>
      )}

      {activeTab === 'Settings' && (
        <section className="course-builder-settings">
          <h2>Course settings</h2>
          <label>Course name<input onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))} type="text" value={draft.title} /></label>
          <label>Course format<select onChange={(event) => setDraft((current) => ({ ...current, courseType: event.target.value }))} value={draft.courseType ?? 'self-paced'}>{courseTypeOptions.map((type) => <option key={type.id} value={type.id}>{type.label}</option>)}</select></label>
          <label>Instructor<select onChange={(event) => setDraft((current) => ({ ...current, instructor: event.target.value }))} value={draft.instructor}><option>Priya Mehta</option></select></label>
          <label>Category<select onChange={(event) => setDraft((current) => ({ ...current, category: event.target.value }))} value={draft.category}><option>Business &amp; Leadership</option><option>Digital Marketing</option></select></label>
          {(draft.courseType === 'cohort-based' || draft.courseType === 'blended') && (
            <fieldset className="course-delivery-fields course-builder-delivery">
              <legend>{draft.courseType === 'cohort-based' ? 'Cohort schedule' : 'Live learning schedule'}</legend>
              <div className="course-delivery-grid">
                <label>Start date<input onChange={(event) => updateDelivery('startDate', event.target.value)} type="date" value={draft.delivery?.startDate ?? ''} /></label>
                <label>End date<input onChange={(event) => updateDelivery('endDate', event.target.value)} type="date" value={draft.delivery?.endDate ?? ''} /></label>
                <label>Live session frequency<select onChange={(event) => updateDelivery('sessionCadence', event.target.value)} value={draft.delivery?.sessionCadence ?? 'Weekly'}><option>Weekly</option><option>Twice weekly</option><option>Monthly</option></select></label>
                <label>Meeting link<input onChange={(event) => updateDelivery('meetingLink', event.target.value)} placeholder="https://meet.google.com/..." type="url" value={draft.delivery?.meetingLink ?? ''} /></label>
                <label>Maximum learners<input min="1" onChange={(event) => updateDelivery('enrollmentLimit', event.target.value)} placeholder="No limit" type="number" value={draft.delivery?.enrollmentLimit ?? ''} /></label>
              </div>
            </fieldset>
          )}
          <button className="table-button table-button-primary" onClick={() => { persist({ title: draft.title, courseType: draft.courseType ?? 'self-paced', delivery: draft.delivery ?? {}, instructor: draft.instructor, category: draft.category }); setNotice('Course settings saved.') }} type="button">Save settings</button>
        </section>
      )}

      {activeTab === 'Pricing' && (
        <section className="course-builder-settings">
          <h2>Pricing</h2>
          <label>Pricing model<select onChange={(event) => setDraft((current) => ({ ...current, pricingModel: event.target.value }))} value={draft.pricingModel ?? 'Free'}><option>Free</option><option>One-time payment</option><option>Subscription</option></select></label>
          {draft.pricingModel && draft.pricingModel !== 'Free' && <div className="course-delivery-grid course-pricing-grid">
            <label>Price<input min="0" onChange={(event) => setDraft((current) => ({ ...current, price: event.target.value }))} placeholder="0.00" step="0.01" type="number" value={draft.price ?? ''} /></label>
            <label>Currency<select onChange={(event) => setDraft((current) => ({ ...current, currency: event.target.value }))} value={draft.currency ?? 'INR'}><option value="INR">INR · ₹</option><option value="USD">USD · $</option><option value="EUR">EUR · €</option><option value="GBP">GBP · £</option></select></label>
            {draft.pricingModel === 'Subscription' && <label>Billing frequency<select onChange={(event) => setDraft((current) => ({ ...current, billingInterval: event.target.value }))} value={draft.billingInterval ?? 'Monthly'}><option>Monthly</option><option>Quarterly</option><option>Yearly</option></select></label>}
          </div>}
          <p className="course-builder-help">Choose how learners will access this course. Save the course when you are ready.</p>
          <button className="table-button table-button-primary" onClick={() => { persist({ pricingModel: draft.pricingModel ?? 'Free', price: draft.price, currency: draft.currency ?? 'INR', billingInterval: draft.billingInterval ?? 'Monthly' }); setNotice('Pricing saved.') }} type="button">Save pricing</button>
        </section>
      )}

      {activeTab === 'Publish' && (
        <section className="course-builder-settings course-builder-publish">
          <h2>Publish course</h2>
          <p>Review the course setup before making it available to learners.</p>
          <div className="course-builder-checklist"><span>{draft.title.trim() ? '✓' : '○'}</span> Course title added</div>
          <div className="course-builder-checklist"><span>{(draft.chapters ?? []).some((chapter) => chapter.lessons?.length) ? '✓' : '○'}</span> At least one lesson added</div>
          {(draft.courseType === 'cohort-based' || draft.courseType === 'blended') && <div className="course-builder-checklist"><span>{draft.delivery?.startDate && draft.delivery?.endDate && draft.delivery?.meetingLink ? '✓' : '○'}</span> Schedule and meeting link added</div>}
          <div className="course-builder-checklist"><span>✓</span> Format: {courseTypeOptions.find((type) => type.id === (draft.courseType ?? 'self-paced'))?.label}</div>
          <button className="table-button table-button-primary" disabled={draft.status === 'Published'} onClick={publishCourse} type="button">{draft.status === 'Published' ? 'Published' : 'Publish course'}</button>
        </section>
      )}
      </div>

      {showPreview && (
        <div className="course-builder-preview-backdrop" role="presentation">
          <section aria-labelledby="course-preview-heading" aria-modal="true" className="course-builder-preview-modal" role="dialog">
            <header><div><h2 id="course-preview-heading">{draft.title}</h2></div><button aria-label="Close preview" onClick={() => setShowPreview(false)} type="button"><Icon name="close" size={18} /></button></header>
            <p className="course-builder-preview-intro">{draft.category} · {draft.instructor}</p>
            <div className="course-builder-preview-content">
              {draft.chapters?.map((chapter) => <section key={chapter.id}><h3>{chapter.title}</h3><ul>{chapter.lessons?.map((lesson) => <li key={lesson.id}>{lesson.title}</li>)}</ul></section>)}
            </div>
            <button className="table-button table-button-primary" onClick={() => setShowPreview(false)} type="button">Close preview</button>
          </section>
        </div>
      )}
    </section>
  )
}

export default CourseBuilderPage
