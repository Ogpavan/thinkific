import { useEffect, useRef, useState } from 'react'
import Icon from '../Icon'

function DataTable({
  columns,
  rows,
  getRowId,
  selectedIds = [],
  onSelectionChange = () => {},
  onColumnAction,
  renderRowActions,
  selectable = true,
  showColumnOptions = true,
  showPagination = true,
  emptyMessage = 'No records found',
  className = '',
}) {
  const visibleColumns = columns.filter((column) => column.visible !== false)
  const [columnWidths, setColumnWidths] = useState(() => Object.fromEntries(columns.map((column) => [column.key, column.width])))
  const [openColumnMenu, setOpenColumnMenu] = useState(null)
  const [sortState, setSortState] = useState(null)
  const [pinnedColumnKeys, setPinnedColumnKeys] = useState(() => columns.filter((column) => column.sticky).map((column) => column.key))
  const [pageSize, setPageSize] = useState(25)
  const [currentPage, setCurrentPage] = useState(0)
  const resizingColumn = useRef(null)
  const tableWidth = (selectable ? 56 : 0) + visibleColumns.reduce((total, column) => total + (columnWidths[column.key] ?? column.width), 0) + (renderRowActions ? 60 : 0)
  const sortedRows = [...rows].sort((firstRow, secondRow) => {
    if (!sortState) return 0

    const sortColumn = columns.find((column) => column.key === sortState.key)
    const firstValue = sortColumn?.sortValue ? sortColumn.sortValue(firstRow) : firstRow[sortState.key]
    const secondValue = sortColumn?.sortValue ? sortColumn.sortValue(secondRow) : secondRow[sortState.key]
    const toComparable = (value) => {
      if (typeof value === 'number') return value
      const stringValue = String(value ?? '').trim()
      if (/^-?\d+(\.\d+)?$/.test(stringValue)) return Number(stringValue)
      const dateValue = Date.parse(stringValue)
      return Number.isNaN(dateValue) ? stringValue.toLowerCase() : dateValue
    }
    const firstComparable = toComparable(firstValue)
    const secondComparable = toComparable(secondValue)

    if (firstComparable === secondComparable) return 0
    const direction = sortState.direction === 'asc' ? 1 : -1
    return firstComparable > secondComparable ? direction : -direction
  })
  const pageCount = Math.max(1, Math.ceil(sortedRows.length / pageSize))
  const visiblePage = Math.min(currentPage, pageCount - 1)
  const pageRows = showPagination ? sortedRows.slice(visiblePage * pageSize, (visiblePage + 1) * pageSize) : sortedRows
  const allSelected = selectable && pageRows.length > 0 && pageRows.every((row) => selectedIds.includes(getRowId(row)))
  const firstVisibleRow = pageRows.length ? visiblePage * pageSize + 1 : 0
  const lastVisibleRow = pageRows.length ? firstVisibleRow + pageRows.length - 1 : 0

  useEffect(() => {
    setCurrentPage(0)
  }, [rows])

  useEffect(() => {
    const handlePointerMove = (event) => {
      if (!resizingColumn.current) return

      const { key, startX, startWidth } = resizingColumn.current
      setColumnWidths((current) => ({
        ...current,
        [key]: Math.max(96, startWidth + event.clientX - startX),
      }))
    }

    const stopResizing = () => {
      resizingColumn.current = null
      document.body.classList.remove('is-resizing-columns')
    }

    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', stopResizing)

    const closeColumnMenuOnOutsideClick = (event) => {
      if (event.target?.closest?.('.data-table-column-menu, .data-table-header-menu-button')) return
      setOpenColumnMenu(null)
    }

    document.addEventListener('pointerdown', closeColumnMenuOnOutsideClick)
    document.addEventListener('click', closeColumnMenuOnOutsideClick)

    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', stopResizing)
      document.removeEventListener('pointerdown', closeColumnMenuOnOutsideClick)
      document.removeEventListener('click', closeColumnMenuOnOutsideClick)
    }
  }, [])

  const getColumnWidth = (column) => columnWidths[column.key] ?? column.width

  const isColumnPinned = (column) => pinnedColumnKeys.includes(column.key)

  const getPinnedLeft = (column) => (selectable ? 56 : 0) + visibleColumns
    .slice(0, visibleColumns.findIndex((visibleColumn) => visibleColumn.key === column.key))
    .filter((visibleColumn) => isColumnPinned(visibleColumn))
    .reduce((total, pinnedColumn) => total + getColumnWidth(pinnedColumn), 0)

  const startResize = (event, column) => {
    event.preventDefault()
    event.stopPropagation()
    resizingColumn.current = {
      key: column.key,
      startWidth: columnWidths[column.key] ?? column.width,
      startX: event.clientX,
    }
    document.body.classList.add('is-resizing-columns')
  }

  const handleColumnAction = (action, column) => {
    if (action === 'sortAscending' || action === 'sortDescending') {
      setSortState({ key: column.key, direction: action === 'sortAscending' ? 'asc' : 'desc' })
    }

    if (action === 'pin') {
      setPinnedColumnKeys((current) => current.includes(column.key)
        ? current.filter((key) => key !== column.key)
        : [...current, column.key])
    }

    if (action === 'autosize') {
      setColumnWidths((current) => Object.fromEntries(columns.map((currentColumn) => {
        const longestValue = rows.reduce((longest, row) => Math.max(longest, String(row[currentColumn.key] ?? '').length), currentColumn.header.length)
        return [currentColumn.key, Math.max(current[currentColumn.key] ?? currentColumn.width, Math.min(320, longestValue * 8 + 56))]
      })))
    }

    if (action === 'reset') {
      setColumnWidths(Object.fromEntries(columns.map((currentColumn) => [currentColumn.key, currentColumn.width])))
      setPinnedColumnKeys(columns.filter((currentColumn) => currentColumn.sticky).map((currentColumn) => currentColumn.key))
    }

    onColumnAction?.(action, column)
    setOpenColumnMenu(null)
  }

  const toggleRow = (row) => {
    const id = getRowId(row)
    onSelectionChange(
      selectedIds.includes(id)
        ? selectedIds.filter((selectedId) => selectedId !== id)
        : [...selectedIds, id],
    )
  }

  const toggleAll = () => {
    const pageIds = pageRows.map(getRowId)
    onSelectionChange(allSelected
      ? selectedIds.filter((id) => !pageIds.includes(id))
      : [...new Set([...selectedIds, ...pageIds])])
  }

  return (
    <>
      {openColumnMenu && (
        <button
          aria-label="Close column menu"
          className="data-table-menu-backdrop"
          onClick={() => setOpenColumnMenu(null)}
          type="button"
        />
      )}
      <div className={`data-table-frame${className ? ` ${className}` : ''}`}>
        <div className="data-table-scroll" tabIndex="0">
          <table className="data-table" style={{ width: `${tableWidth}px` }}>
          <thead>
            <tr>
              {selectable && (
                <th className="data-table-selection-cell">
                  <input
                    aria-label="Select all rows"
                    checked={allSelected}
                    onChange={toggleAll}
                    type="checkbox"
                  />
                </th>
              )}
              {visibleColumns.map((column) => (
                <th
                  className={`data-table-header-cell${isColumnPinned(column) ? ' data-table-sticky-cell' : ''}`}
                  key={column.key}
                  scope="col"
                  style={{
                    width: getColumnWidth(column),
                    minWidth: 0,
                    ...(isColumnPinned(column) ? { left: getPinnedLeft(column) } : {}),
                  }}
                >
                  <span className="data-table-header-content">
                    <span className="data-table-header-label-group">
                      <span className="data-table-header-label">{column.header}</span>
                      {column.sort && (
                        <span className="data-table-header-sort-icon">
                          <Icon name="chevronDown" size={16} />
                        </span>
                      )}
                    </span>
                    {showColumnOptions && (
                      <span className="data-table-header-icons">
                        <button
                          aria-expanded={openColumnMenu === column.key}
                          aria-label={`${column.header} column options`}
                          aria-haspopup="menu"
                          className="data-table-header-menu-button"
                          onClick={(event) => {
                            event.stopPropagation()
                            setOpenColumnMenu(openColumnMenu === column.key ? null : column.key)
                          }}
                          type="button"
                        >
                          <Icon name="more" size={20} />
                        </button>
                      </span>
                    )}
                  </span>
                  <button
                    aria-label={`Resize ${column.header} column`}
                    className="data-table-resize-handle"
                    onPointerDown={(event) => startResize(event, column)}
                    title="Drag to resize column"
                    type="button"
                  />
                  {openColumnMenu === column.key && (
                    <div className="data-table-column-menu" role="menu">
                      <button className="data-table-menu-option" onClick={() => handleColumnAction('sortAscending', column)} role="menuitem" type="button">
                        <span className="data-table-menu-option-icon"><Icon name="sortAscending" size={16} /></span>
                        <span className="data-table-menu-option-text">Sort Ascending</span>
                        <span className="data-table-menu-option-shortcut" />
                        <span className="data-table-menu-option-pointer" />
                      </button>
                      <button className="data-table-menu-option" onClick={() => handleColumnAction('sortDescending', column)} role="menuitem" type="button">
                        <span className="data-table-menu-option-icon"><Icon name="sortDescending" size={16} /></span>
                        <span className="data-table-menu-option-text">Sort Descending</span>
                        <span className="data-table-menu-option-shortcut" />
                        <span className="data-table-menu-option-pointer" />
                      </button>
                      <div aria-hidden="true" className="data-table-menu-separator" role="separator" />
                      <button aria-haspopup="menu" className="data-table-menu-option" onClick={() => handleColumnAction('pin', column)} role="menuitem" type="button">
                        <span className="data-table-menu-option-icon"><Icon name="pin" size={16} /></span>
                        <span className="data-table-menu-option-text">Pin Column</span>
                        <span className="data-table-menu-option-shortcut" />
                        <span className="data-table-menu-option-pointer"><Icon name="smallRight" size={16} /></span>
                      </button>
                      <div aria-hidden="true" className="data-table-menu-separator" role="separator" />
                      <button className="data-table-menu-option" onClick={() => handleColumnAction('autosize', column)} role="menuitem" type="button">
                        <span className="data-table-menu-option-icon" />
                        <span className="data-table-menu-option-text">Autosize All Columns</span>
                        <span className="data-table-menu-option-shortcut" />
                        <span className="data-table-menu-option-pointer" />
                      </button>
                      <div aria-hidden="true" className="data-table-menu-separator" role="separator" />
                      <button className="data-table-menu-option" onClick={() => handleColumnAction('chooseColumns', column)} role="menuitem" type="button">
                        <span className="data-table-menu-option-icon"><Icon name="columnsOutline" size={16} /></span>
                        <span className="data-table-menu-option-text">Choose Columns</span>
                        <span className="data-table-menu-option-shortcut" />
                        <span className="data-table-menu-option-pointer" />
                      </button>
                      <button className="data-table-menu-option" onClick={() => handleColumnAction('reset', column)} role="menuitem" type="button">
                        <span className="data-table-menu-option-icon" />
                        <span className="data-table-menu-option-text">Reset Columns</span>
                        <span className="data-table-menu-option-shortcut" />
                        <span className="data-table-menu-option-pointer" />
                      </button>
                    </div>
                  )}
                </th>
              ))}
              {renderRowActions && <th className="data-table-actions-cell" scope="col" />}
            </tr>
          </thead>
          <tbody>
            {pageRows.length > 0 ? pageRows.map((row) => {
              const rowId = getRowId(row)
              const isSelected = selectedIds.includes(rowId)

              return (
                <tr className={isSelected ? 'is-selected' : undefined} key={rowId}>
                  {selectable && (
                    <td className="data-table-selection-cell">
                      <input
                        aria-label={`Select ${row.fullName ?? row.name ?? 'row'}`}
                        checked={isSelected}
                        onChange={() => toggleRow(row)}
                        type="checkbox"
                      />
                    </td>
                  )}
                  {visibleColumns.map((column) => (
                    <td
                      className={isColumnPinned(column) ? 'data-table-sticky-cell' : undefined}
                      key={column.key}
                      style={{
                        width: getColumnWidth(column),
                        minWidth: 0,
                        ...(isColumnPinned(column) ? { left: getPinnedLeft(column) } : {}),
                      }}
                    >
                      {column.render ? column.render(row) : row[column.key]}
                    </td>
                  ))}
                  {renderRowActions && (
                    <td className="data-table-actions-cell">
                      {renderRowActions(row)}
                    </td>
                  )}
                </tr>
              )
            }) : (
              <tr>
                <td className="data-table-empty" colSpan={visibleColumns.length + (selectable ? 1 : 0) + (renderRowActions ? 1 : 0)}>
                  {emptyMessage}
                </td>
              </tr>
            )}
          </tbody>
          </table>
        </div>
        {showPagination && <div className="data-table-pagination">
          <label className="data-table-page-size">
            Page Size:
            <span className="data-table-page-size-control">
            <select aria-label="Page size" onChange={(event) => { setPageSize(Number(event.target.value)); setCurrentPage(0) }} value={pageSize}>
                <option value="25">25</option>
                <option value="50">50</option>
                <option value="100">100</option>
              </select>
              <Icon name="chevronDown" size={16} />
            </span>
          </label>
          <span className="data-table-row-summary">
            <span>{firstVisibleRow}</span>{' '}
            <span>to</span>{' '}
            <span>{lastVisibleRow}</span>{' '}
            <span>of</span>{' '}
            <span>{rows.length}</span>
          </span>
          <span className="data-table-page-summary">
            <button aria-label="First page" className="data-table-pagination-button" disabled={visiblePage === 0} onClick={() => setCurrentPage(0)} type="button"><Icon name="firstPage" size={16} /></button>
            <button aria-label="Previous page" className="data-table-pagination-button" disabled={visiblePage === 0} onClick={() => setCurrentPage((page) => Math.max(0, page - 1))} type="button"><Icon name="previousPage" size={16} /></button>
            <span className="data-table-page-description"><span>Page</span>{' '}<span>{visiblePage + 1}</span>{' '}<span>of</span>{' '}<span>{pageCount}</span></span>
            <button aria-label="Next page" className="data-table-pagination-button" disabled={visiblePage >= pageCount - 1} onClick={() => setCurrentPage((page) => Math.min(pageCount - 1, page + 1))} type="button"><Icon name="nextPage" size={16} /></button>
            <button aria-label="Last page" className="data-table-pagination-button" disabled={visiblePage >= pageCount - 1} onClick={() => setCurrentPage(pageCount - 1)} type="button"><Icon name="lastPage" size={16} /></button>
          </span>
        </div>}
      </div>
    </>
  )
}

export default DataTable
