import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Icon from '../../components/Icon'
import DataTable from '../../components/table/DataTable'
import TableSearch from '../../components/table/TableSearch'
import { loadCertificates } from './certificatesData'
import Card from '../../components/ui/Card'

const columns = [
  { key: 'name', header: 'Name', width: 280, sticky: true },
  {
    key: 'coursesAssigned',
    header: 'Courses assigned',
    width: 180,
    sortValue: (certificate) => certificate.courses?.length || 0,
    render: (certificate) => certificate.courses?.length || 0,
  },
  { key: 'updatedAt', header: 'Last updated', width: 180 },
  {
    key: 'actions',
    header: 'Action',
    width: 120,
    render: (certificate) => (
      <Link aria-label={`Manage ${certificate.name}`} className="table-button" to={`/certificates/${certificate.id}`}>
        Manage
      </Link>
    ),
  },
]

function CertificatesPage() {
  const navigate = useNavigate()
  const [certificates] = useState(loadCertificates)
  const [search, setSearch] = useState('')
  const filtered = useMemo(() => certificates.filter((certificate) => certificate.name.toLowerCase().includes(search.toLowerCase())), [certificates, search])

  const hasCertificates = certificates.length > 0

  return (
    <section aria-labelledby="certificates-heading" className="certificates-page">
      <header className="app-page-header certificates-page-header">
        <h2 id="certificates-heading">Certificates</h2>
        <button className="table-button table-button-primary" onClick={() => navigate('/certificates/new')} type="button">
          <Icon name="plus" size={20} /> New certificate
        </button>
      </header>

      {hasCertificates && (
        <div className="certificates-summary-grid">
          <Card as="article" className="certificates-summary-card"><span>Certificates</span><strong>{certificates.length}</strong></Card>
          <Card as="article" className="certificates-summary-card"><span>Courses assigned</span><strong>{certificates.reduce((total, certificate) => total + (certificate.courses?.length || 0), 0)}</strong></Card>
          <Card as="article" className="certificates-summary-card"><span>Issued to learners</span><strong>0</strong></Card>
        </div>
      )}

      {hasCertificates ? (
        <Card as="section" aria-labelledby="certificate-list-heading" className="certificates-list-panel">
          <div className="certificates-list-heading">
            <h1 id="certificate-list-heading">Your certificates</h1>
            <TableSearch className="certificates-search" label="Search certificates" onChange={(event) => setSearch(event.target.value)} placeholder="Search certificates" value={search} />
          </div>
          <DataTable className="data-table-frame-contained" columns={columns} emptyMessage="No certificates match your search" getRowId={(certificate) => certificate.id} rows={filtered} selectable={false} />
        </Card>
      ) : (
        <section aria-labelledby="certificates-empty-heading" className="collection-empty-hero">
          <div className="collection-empty-hero-copy">
            <h1 id="certificates-empty-heading">Certificates that recognize every learner milestone</h1>
            <p className="collection-empty-hero-description">Create certificates learners can download and share when they complete a course.</p>
            <button className="table-button table-button-primary collection-empty-hero-button" onClick={() => navigate('/certificates/new')} type="button">
              <Icon name="plus" size={20} /> Create a certificate
            </button>
          </div>
          <div aria-label="Certificate completion preview" className="collection-empty-hero-visual certificates-hero-visual" role="img">
            <div className="certificates-hero-artboard">
              <span className="certificates-hero-issuer">SKILLSPARDHA</span>
              <span className="certificates-hero-label">CERTIFICATE OF COMPLETION</span>
              <strong>Certificate</strong>
              <em>of achievement</em>
              <small>Presented to</small>
              <b>Learner name</b>
              <div className="certificates-hero-signatures"><span>INSTRUCTOR</span><span>DATE ISSUED</span></div>
            </div>
          </div>
        </section>
      )}
    </section>
  )
}

export default CertificatesPage
