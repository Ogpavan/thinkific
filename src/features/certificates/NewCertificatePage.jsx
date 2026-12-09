import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Tabs, { getTabId, getTabPanelId } from '../../components/ui/Tabs'
import { addCertificate } from './certificatesData'
import Card from '../../components/ui/Card'
import BackChevron from '../../components/ui/BackChevron'

const templates = [
  { id: 'classic', name: 'Classic', description: 'A formal, timeless certificate.' },
  { id: 'modern', name: 'Modern', description: 'Clean lines with a confident finish.' },
  { id: 'minimal', name: 'Minimal', description: 'Simple and focused on achievement.' },
]
const setupSteps = [
  { id: 'template', label: <><strong>1</strong> Template</> },
  { id: 'content', label: <><strong>2</strong> Content</> },
  { id: 'design', label: <><strong>3</strong> Design</> },
]

function NewCertificatePage() {
  const navigate = useNavigate()
  const [step, setStep] = useState('template')
  const [form, setForm] = useState({ name: '', template: 'classic', issuer: 'Skillspardha', completionText: 'This certifies that', learnerName: 'Learner name', signatureName: '', primaryColor: '#284d42', accentColor: '#d8b45a', backgroundData: '' })
  const [error, setError] = useState('')
  const selectedTemplate = useMemo(() => templates.find((template) => template.id === form.template), [form.template])
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }))

  function save() {
    if (!form.name.trim()) { setStep('template'); setError('Enter a certificate name to continue.'); return }
    addCertificate({ id: `certificate-${Date.now()}`, ...form, courses: [], updatedAt: 'Today' })
    navigate('/certificates')
  }

  function handleBackground(event) {
    const file = event.target.files?.[0]
    if (!file) return
    if (file.size > 4 * 1024 * 1024) { setError('Choose an image smaller than 4 MB.'); return }
    const reader = new FileReader(); reader.onload = () => update('backgroundData', reader.result); reader.readAsDataURL(file)
  }

  return <section className="new-certificate-page" aria-labelledby="new-certificate-heading">
    <header className="app-page-header new-certificate-header"><BackChevron aria-label="Back to certificates" className="workshop-editor-back" iconOnly onClick={() => navigate('/certificates')} /><h2 id="new-certificate-heading">Create a certificate</h2><button className="table-button table-button-primary" onClick={save} type="button">Save certificate</button></header>
    <Tabs ariaLabel="Certificate setup" className="certificate-steps" idPrefix="certificate-setup" items={setupSteps} onChange={setStep} value={step} />
    {error && <p className="certificate-form-error" role="alert">{error}</p>}
    <div className="certificate-builder-layout"><Card as="div" aria-labelledby={getTabId('certificate-setup', step)} className="certificate-builder-form" id={getTabPanelId('certificate-setup')} role="tabpanel" tabIndex="0">
      {step === 'template' && <div className="certificate-form-section"><h1>Choose a template</h1><div className="certificate-field"><label className="workshop-label-text" htmlFor="certificate-name">Certificate name <span className="required-asterisk" aria-hidden="true">*</span></label><input id="certificate-name" onChange={(event) => { update('name', event.target.value); setError('') }} value={form.name} placeholder="For example, Course completion" /></div><div className="certificate-template-grid">{templates.map((template) => <Card as="button" className={`certificate-template-card ${form.template === template.id ? 'is-selected' : ''}`} key={template.id} onClick={() => update('template', template.id)} type="button"><span className={`certificate-template-swatch ${template.id}`}><b>Certificate</b><small>of completion</small></span><strong>{template.name}</strong><span>{template.description}</span></Card>)}</div></div>}
      {step === 'content' && <div className="certificate-form-section"><h1>Certificate content</h1><div className="certificate-field"><label className="workshop-label-text" htmlFor="issuer">Issuer name <span className="required-asterisk" aria-hidden="true">*</span></label><input id="issuer" onChange={(event) => update('issuer', event.target.value)} value={form.issuer} /></div><div className="certificate-field"><label className="workshop-label-text" htmlFor="completion-text">Completion text</label><input id="completion-text" onChange={(event) => update('completionText', event.target.value)} value={form.completionText} /></div><div className="certificate-field"><label className="workshop-label-text" htmlFor="signature">Signature name</label><input id="signature" onChange={(event) => update('signatureName', event.target.value)} value={form.signatureName} placeholder="Instructor or organization" /></div><p className="certificate-helper">Certificates are issued automatically when a learner completes an assigned course.</p></div>}
      {step === 'design' && <div className="certificate-form-section"><h1>Design your certificate</h1><div className="certificate-color-row"><div className="certificate-field"><label className="workshop-label-text" htmlFor="primary-color">Primary color</label><input id="primary-color" onChange={(event) => update('primaryColor', event.target.value)} type="color" value={form.primaryColor} /></div><div className="certificate-field"><label className="workshop-label-text" htmlFor="accent-color">Accent color</label><input id="accent-color" onChange={(event) => update('accentColor', event.target.value)} type="color" value={form.accentColor} /></div></div><div className="certificate-field"><label className="workshop-label-text" htmlFor="background-image">Background image</label><input accept="image/png,image/jpeg" aria-describedby="certificate-background-help" id="background-image" onChange={handleBackground} type="file" /><span className="certificate-helper" id="certificate-background-help">PNG or JPG, up to 4 MB.</span></div></div>}
      <div className={`new-workshop-actions${step === 'design' ? ' is-final-step' : ''}`}><button className="table-button" disabled={step === 'template'} onClick={() => setStep(step === 'design' ? 'content' : 'template')} type="button">Back</button>{step !== 'design' && <button className="table-button table-button-primary" onClick={() => setStep(step === 'template' ? 'content' : 'design')} type="button">Continue</button>}</div>
    </Card><Card as="aside" className="certificate-preview-panel"><span>Preview</span><div className={`certificate-preview ${form.template}`} style={{ '--certificate-primary': form.primaryColor, '--certificate-accent': form.accentColor, backgroundImage: form.backgroundData ? `url(${form.backgroundData})` : undefined }}><div className="certificate-preview-inner"><small>{form.issuer || 'Issuer name'}</small><h2>Certificate</h2><em>of completion</em><p>{form.completionText}</p><strong>{form.learnerName}</strong><hr /><span>{form.signatureName || 'Signature'}</span></div></div><strong>{selectedTemplate.name} template</strong></Card></div>
  </section>
}

export default NewCertificatePage
