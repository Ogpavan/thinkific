import { useEffect, useMemo, useState } from 'react'
import DataTable from '../../components/table/DataTable'
import Icon from '../../components/Icon'
import { addCategory, loadCategories, removeCategory, updateCategory } from './categoriesData'
import Card from '../../components/ui/Card'

const CATEGORY_BASE_URL = '/collections/'

const columns = [
  {
    key: 'name',
    header: 'Name',
    width: 270,
    sticky: true,
    render: (category) => (
      <span className="category-name-cell">
        <span aria-hidden="true" className="category-drag-handle">⋮⋮</span>
        <span aria-hidden="true" className="category-image-placeholder">{category.name.slice(0, 2).toUpperCase()}</span>
        <span>{category.name}</span>
      </span>
    ),
  },
  {
    key: 'slug',
    header: 'URL',
    width: 340,
    render: (category) => <span className="category-url">{`${CATEGORY_BASE_URL}${category.slug}`}</span>,
  },
  { key: 'productCount', header: '# Products', width: 130 },
]

function slugify(value) {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function CategoryForm({ editingCategory, onCancel, onSave }) {
  const [name, setName] = useState(editingCategory?.name ?? '')
  const [slug, setSlug] = useState(editingCategory?.slug ?? '')
  const [slugEdited, setSlugEdited] = useState(Boolean(editingCategory))

  useEffect(() => {
    setName(editingCategory?.name ?? '')
    setSlug(editingCategory?.slug ?? '')
    setSlugEdited(Boolean(editingCategory))
  }, [editingCategory])

  const updateName = (event) => {
    const nextName = event.target.value
    setName(nextName)
    if (!slugEdited) setSlug(slugify(nextName))
  }

  const submit = (event) => {
    event.preventDefault()
    onSave({ name: name.trim(), slug: slugify(slug || name) })
  }

  return (
    <form className="categories-create-form" onSubmit={submit}>
      <label className="categories-field">
        Name
        <input aria-label="Name" onChange={updateName} placeholder="Category name" required type="text" value={name} />
      </label>
      <label className="categories-field">
        URL
        <input aria-label="URL" onChange={(event) => { setSlugEdited(true); setSlug(event.target.value) }} placeholder="category-url" required type="text" value={slug} />
      </label>
      <div className="categories-form-actions">
        <button className="table-button table-button-primary" type="submit">
          {editingCategory ? 'Save category' : 'Add category'}
        </button>
        <button className="table-button" onClick={onCancel} type="button">Cancel</button>
      </div>
    </form>
  )
}

function CategoriesPage() {
  const [categories, setCategories] = useState(loadCategories)
  const [editingCategoryId, setEditingCategoryId] = useState(null)
  const [isCategoryFormOpen, setIsCategoryFormOpen] = useState(false)
  const [openRowActions, setOpenRowActions] = useState(null)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    const closeMenu = (event) => {
      if (!event.target?.closest?.('.row-actions')) setOpenRowActions(null)
    }

    document.addEventListener('pointerdown', closeMenu)
    return () => document.removeEventListener('pointerdown', closeMenu)
  }, [])

  useEffect(() => {
    if (!isCategoryFormOpen) return undefined

    const closeOnEscape = (event) => {
      if (event.key === 'Escape') closeCategoryForm()
    }

    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [isCategoryFormOpen])

  const filteredCategories = useMemo(() => {
    return [...categories].sort((firstCategory, secondCategory) => firstCategory.name.localeCompare(secondCategory.name))
  }, [categories])

  const editingCategory = categories.find((category) => category.id === editingCategoryId) ?? null

  const closeCategoryForm = () => {
    setIsCategoryFormOpen(false)
    setEditingCategoryId(null)
  }

  const saveCategory = ({ name, slug }) => {
    const duplicate = categories.some((category) => category.id !== editingCategoryId && category.name.toLowerCase() === name.toLowerCase())
    if (duplicate) {
      setNotice('A category with that name already exists.')
      return
    }

    if (editingCategory) {
      setCategories(updateCategory(editingCategory.id, { name, slug }))
      setNotice(`${name} was updated.`)
      closeCategoryForm()
    } else {
      setCategories(addCategory({
        id: `category-${Date.now()}`,
        name,
        slug,
        productCount: 0,
      }))
      setNotice(`${name} was added.`)
      closeCategoryForm()
    }
  }

  const deleteCategory = (category) => {
    if (category.isDefault) {
      setNotice('All Products is the default category and cannot be deleted.')
      setOpenRowActions(null)
      return
    }

    if (!window.confirm(`Delete ${category.name}? Products will not be deleted.`)) return
    setCategories(removeCategory(category.id))
    setOpenRowActions(null)
    setNotice(`${category.name} was deleted.`)
  }

  return (
    <section aria-labelledby="categories-heading" className="categories-page">
      <header className="app-page-header categories-page-header">
        <h2 id="categories-heading">Categories</h2>
        <button className="table-button table-button-primary" onClick={() => setIsCategoryFormOpen(true)} type="button">
          <Icon name="plus" size={20} />
          Add category
        </button>
      </header>

      {isCategoryFormOpen && (
        <div className="categories-dialog-layer">
          <button aria-label="Close category form" className="categories-dialog-backdrop" onClick={closeCategoryForm} type="button" />
          <section aria-labelledby="category-form-heading" aria-modal="true" className="categories-dialog" role="dialog">
            <header className="categories-dialog-header">
              <h3 id="category-form-heading">{editingCategory ? 'Edit category' : 'Add category'}</h3>
              <button aria-label="Close category form" className="icon-button" onClick={closeCategoryForm} type="button">
                <Icon name="close" size={20} />
              </button>
            </header>
            <CategoryForm
              editingCategory={editingCategory}
              onCancel={closeCategoryForm}
              onSave={saveCategory}
            />
          </section>
        </div>
      )}

      <Card as="div" className="categories-list-panel">
        {notice && (
          <div className="categories-notice" role="status">
            <span>{notice}</span>
            <button aria-label="Dismiss notification" onClick={() => setNotice('')} type="button"><Icon name="close" size={16} /></button>
          </div>
        )}

        <DataTable
          columns={columns}
          emptyMessage="No categories found"
          getRowId={(category) => category.id}
          renderRowActions={(category) => (
            <div className="row-actions">
              <button aria-label={`Actions for ${category.name}`} className="row-action-button" onClick={() => setOpenRowActions(openRowActions === category.id ? null : category.id)} type="button">
                <Icon name="more" size={20} />
              </button>
              {openRowActions === category.id && (
                <div className="row-actions-menu category-row-actions-menu">
                  <button onClick={() => { setEditingCategoryId(category.id); setIsCategoryFormOpen(true); setOpenRowActions(null) }} type="button">Edit category</button>
                  <button onClick={() => deleteCategory(category)} type="button">Delete category</button>
                </div>
              )}
            </div>
          )}
          rows={filteredCategories}
          selectable={false}
        />
      </Card>

      <aside className="categories-tip">
        <strong>Pro tip</strong>
        <p>Categories help learners find products that match their interests.</p>
      </aside>
    </section>
  )
}

export default CategoriesPage
