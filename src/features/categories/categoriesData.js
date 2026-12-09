const STORAGE_KEY = 'skillspardha-categories'

const defaultCategories = [
  {
    id: 'category-all-products',
    name: 'All Products',
    slug: 'products',
    productCount: 0,
    isDefault: true,
  },
  {
    id: 'category-business-leadership',
    name: 'Business & Leadership',
    slug: 'business-leadership',
    productCount: 0,
  },
  {
    id: 'category-digital-marketing',
    name: 'Digital Marketing',
    slug: 'digital-marketing',
    productCount: 0,
  },
]

export function loadCategories() {
  if (typeof window === 'undefined') return defaultCategories

  try {
    const saved = window.sessionStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : defaultCategories
  } catch {
    return defaultCategories
  }
}

function saveCategories(categories) {
  if (typeof window !== 'undefined') {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(categories))
  }
}

export function addCategory(category) {
  const nextCategories = [...loadCategories(), category]
  saveCategories(nextCategories)
  return nextCategories
}

export function updateCategory(categoryId, changes) {
  const nextCategories = loadCategories().map((category) => (
    category.id === categoryId ? { ...category, ...changes } : category
  ))
  saveCategories(nextCategories)
  return nextCategories
}

export function removeCategory(categoryId) {
  const nextCategories = loadCategories().filter((category) => category.id !== categoryId)
  saveCategories(nextCategories)
  return nextCategories
}
