import { Link } from 'react-router-dom'
import Icon from '../Icon'

function BackChevron({ children, className = '', iconOnly = false, onClick, to, ...props }) {
  const classes = ['page-back-chevron', iconOnly ? 'is-icon-only' : '', className].filter(Boolean).join(' ')
  const content = <><Icon name="backChevron" size={16} />{!iconOnly && <span>{children}</span>}</>

  if (to) {
    return <Link className={classes} to={to} {...props}>{content}</Link>
  }

  return <button className={classes} onClick={onClick} type="button" {...props}>{content}</button>
}

export default BackChevron
