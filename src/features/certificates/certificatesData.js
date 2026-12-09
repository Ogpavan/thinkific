const STORAGE_KEY = 'skillspardha-certificates'

export function loadCertificates() {
  if (typeof window === 'undefined') return []
  try {
    const saved = window.sessionStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
}

export function addCertificate(certificate) {
  const certificates = [...loadCertificates(), certificate]
  if (typeof window !== 'undefined') window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(certificates))
  return certificates
}
