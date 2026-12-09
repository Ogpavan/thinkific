import { Link } from 'react-router-dom'
import { useLayoutEffect, useRef, useState } from 'react'

export function getTabId(prefix, value) {
  const slug = String(value).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
  return `${prefix}-tab-${slug}`
}

export function getTabPanelId(prefix) {
  return `${prefix}-panel`
}

function Tabs({
  items,
  value,
  onChange,
  ariaLabel,
  className = '',
  mode = 'tabs',
  idPrefix = 'tabs',
  itemClassName = '',
}) {
  const isTabList = mode === 'tabs'
  const Wrapper = mode === 'navigation' ? 'nav' : 'div'
  const tabsRef = useRef(null)
  const [indicator, setIndicator] = useState({ left: 0, width: 0, ready: false })

  useLayoutEffect(() => {
    if (mode === 'filter') return undefined

    const wrapper = tabsRef.current
    const activeItem = wrapper?.querySelector('.is-active')
    if (!wrapper || !activeItem) {
      setIndicator((current) => ({ ...current, ready: false }))
      return undefined
    }

    const updateIndicator = () => {
      const left = activeItem.offsetLeft
      const width = activeItem.offsetWidth
      setIndicator((current) => (
        current.left === left && current.width === width && current.ready
          ? current
          : { left, width, ready: true }
      ))
    }

    updateIndicator()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(updateIndicator)
    observer?.observe(wrapper)
    wrapper.querySelectorAll('button, a').forEach((item) => observer?.observe(item))
    window.addEventListener('resize', updateIndicator)

    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', updateIndicator)
    }
  }, [items.length, mode, value])

  const selectItem = (item) => {
    item.onSelect?.()
    onChange?.(item.value ?? item.id)
  }

  const handleKeyDown = (event) => {
    if (!isTabList || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return

    const tabElements = Array.from(event.currentTarget.querySelectorAll('[role="tab"]'))
    const currentIndex = tabElements.indexOf(event.target.closest('[role="tab"]'))
    if (currentIndex < 0) return

    event.preventDefault()
    const nextIndex = event.key === 'Home'
      ? 0
      : event.key === 'End'
        ? tabElements.length - 1
        : (currentIndex + (event.key === 'ArrowRight' ? 1 : -1) + tabElements.length) % tabElements.length
    tabElements[nextIndex]?.focus()
    selectItem(items[nextIndex])
  }

  return (
    <Wrapper
      aria-label={ariaLabel}
      className={`ui-tabs ui-tabs--underline${className ? ` ${className}` : ''}`}
      onKeyDown={isTabList ? handleKeyDown : undefined}
      ref={tabsRef}
      role={isTabList ? 'tablist' : mode === 'filter' ? 'group' : undefined}
    >
      {items.map((item) => {
        const itemValue = item.value ?? item.id
        const selected = itemValue === value
        const tabId = getTabId(idPrefix, item.id ?? itemValue)
        const sharedClassName = [itemClassName, selected ? 'is-active' : ''].filter(Boolean).join(' ')

        if (mode === 'navigation' && item.href) {
          return (
            <Link className={sharedClassName} key={itemValue} onClick={item.onSelect} to={item.href}>
              {item.label}
            </Link>
          )
        }

        return (
          <button
            aria-controls={isTabList ? getTabPanelId(idPrefix) : undefined}
            aria-current={mode === 'navigation' && selected ? 'page' : undefined}
            aria-pressed={mode === 'filter' ? selected : undefined}
            aria-selected={isTabList ? selected : undefined}
            className={sharedClassName}
            id={isTabList ? tabId : undefined}
            key={itemValue}
            onClick={() => selectItem(item)}
            role={isTabList ? 'tab' : undefined}
            tabIndex={isTabList ? (selected ? 0 : -1) : undefined}
            type="button"
          >
            {item.label}
          </button>
        )
      })}
      {mode !== 'filter' && (
        <span
          aria-hidden="true"
          className="ui-tabs-indicator"
          style={{ left: `${indicator.left}px`, width: `${indicator.width}px`, opacity: indicator.ready ? 1 : 0 }}
        />
      )}
    </Wrapper>
  )
}

export default Tabs
