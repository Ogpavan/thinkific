import { useMemo, useState } from 'react'
import DataTable from '../../components/table/DataTable'
import TableSearch from '../../components/table/TableSearch'
import Icon from '../../components/Icon'
import Card from '../../components/ui/Card'

const transactions = [
  { id: 'TX-1042', learner: 'Aarav Sharma', product: 'Leadership Foundations', amount: '$149.00', status: 'Paid', date: 'Nov 22, 2026', method: 'Card' },
  { id: 'TX-1038', learner: 'Meera Kapoor', product: 'Digital Marketing Essentials', amount: '$99.00', status: 'Paid', date: 'Nov 20, 2026', method: 'UPI' },
  { id: 'TX-1029', learner: 'Rohan Singh', product: 'Leadership Foundations', amount: '$149.00', status: 'Refunded', date: 'Nov 18, 2026', method: 'Card' },
]

const columns = [
  { key: 'id', header: 'Transaction', width: 150, sticky: true },
  { key: 'learner', header: 'Learner', width: 180 },
  { key: 'product', header: 'Product', width: 250 },
  { key: 'amount', header: 'Amount', width: 130, sortValue: (transaction) => Number(transaction.amount.replace(/[$,]/g, '')) },
  {
    key: 'status',
    header: 'Status',
    width: 130,
    render: (transaction) => <span className={`payment-status payment-${transaction.status.toLowerCase()}`}>{transaction.status}</span>,
  },
  { key: 'date', header: 'Date', width: 160 },
  { key: 'method', header: 'Method', width: 120 },
]

function PaymentsPage() {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('All statuses')
  const rows = useMemo(() => transactions.filter((transaction) => (
    (status === 'All statuses' || transaction.status === status)
    && `${transaction.learner} ${transaction.product} ${transaction.id}`.toLowerCase().includes(query.toLowerCase())
  )), [query, status])

  const exportReport = () => {
    const csv = ['Transaction,Learner,Product,Amount,Status,Date,Method', ...rows.map((row) => Object.values(row).join(','))].join('\n')
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    link.download = 'skillspardha-payments.csv'
    link.click()
    URL.revokeObjectURL(link.href)
  }

  return (
    <section aria-labelledby="payments-heading" className="payments-page">
      <header className="app-page-header payments-page-header">
        <h2 id="payments-heading">Payments</h2>
        <button className="table-button table-button-primary" onClick={exportReport} type="button"><Icon name="export" size={20} />Export report</button>
      </header>
      <div className="payments-summary">
        <Card as="article" className="payments-summary-card"><span>Total revenue</span><strong>$298.00</strong></Card>
        <Card as="article" className="payments-summary-card"><span>Paid transactions</span><strong>{transactions.filter((row) => row.status === 'Paid').length}</strong></Card>
        <Card as="article" className="payments-summary-card"><span>Refunds</span><strong>{transactions.filter((row) => row.status === 'Refunded').length}</strong></Card>
      </div>
      <Card as="section" className="payments-panel">
        <div className="payments-toolbar">
          <TableSearch label="Search payments" onChange={(event) => setQuery(event.target.value)} placeholder="Search learner, product, or transaction" value={query} />
          <select aria-label="Payment status" onChange={(event) => setStatus(event.target.value)} value={status}><option>All statuses</option><option>Paid</option><option>Refunded</option></select>
          <button className="table-button" onClick={exportReport} type="button"><Icon name="export" size={20} />Download CSV</button>
        </div>
        <DataTable className="data-table-frame-contained" columns={columns} emptyMessage="No payments match your filters" getRowId={(transaction) => transaction.id} rows={rows} selectable={false} />
      </Card>
    </section>
  )
}

export default PaymentsPage
