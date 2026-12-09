export const themes = [
  { id: 'skillspardha', label: 'Skillspardha', description: 'The official logo-inspired workspace.' },
  { id: 'default', label: 'Classic blue', description: 'Clean and focused for everyday work.' },
  { id: 'ocean', label: 'Ocean teal', description: 'A calm, fresh learning workspace.' },
  { id: 'midnight', label: 'Midnight', description: 'A dark, low-glare workspace.' },
]

export function applyTheme(themeId) {
  const theme = themes.some((item) => item.id === themeId) ? themeId : 'default'
  document.documentElement.dataset.theme = theme
  window.localStorage.setItem('skillspardha-theme', theme)
}

export function loadTheme() {
  return window.localStorage.getItem('skillspardha-theme') || 'default'
}
