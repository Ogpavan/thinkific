function PlaceholderPage({ title, description }) {
  return (
    <section aria-labelledby="page-heading" className="page-shell">
      <div className="page-heading-row">
        <div>
          <h2 id="page-heading">{title}</h2>
          <p className="page-description">{description}</p>
        </div>
      </div>
      <div className="empty-state" role="status">
        <div className="empty-state-mark" aria-hidden="true">{title.charAt(0)}</div>
        <p className="empty-state-label">Shell stage</p>
        <h3>{title} is ready for the next stage</h3>
        <p>This route is connected to the shared admin shell. Page features will be added in a later stage.</p>
      </div>
    </section>
  )
}

export default PlaceholderPage
