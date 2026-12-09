function Card({ as: Element = 'div', className = '', children, ...props }) {
  const classes = ['ui-card', className].filter(Boolean).join(' ')

  return (
    <Element className={classes} {...props}>
      {children}
    </Element>
  )
}

export default Card
