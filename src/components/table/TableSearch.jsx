import Icon from '../Icon'

function TableSearch({ label, placeholder, value, onChange, className = '' }) {
  return (
    <label className={`table-search${className ? ` ${className}` : ''}`}>
      <span className="visually-hidden">{label}</span>
      <Icon name="search" size={20} />
      <input onChange={onChange} placeholder={placeholder} type="search" value={value} />
    </label>
  )
}

export default TableSearch
