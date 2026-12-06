// Browser-only file downloads and access to drafts saved by the previous web Studio.
export function createHost() {
  return {
    call(name, text) {
      if (name === 'studio.readLegacyDraft') return localStorage.getItem('tony.design-studio.v1')
      if (name !== 'studio.download') throw new Error('Unknown Studio request')
      const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
      const link = document.createElement('a')
      link.href = url
      link.download = 'design-defaults.json'
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
      return null
    },
  }
}
