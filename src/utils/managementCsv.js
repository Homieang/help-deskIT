function escapeCsv(value) {
  const text = String(value ?? '').replace(/^[=+\-@]/, "'$&")
  return `"${text.replace(/"/g, '""')}"`
}

export function downloadCsv(filename, headings, rows) {
  const csv = [
    headings.map(escapeCsv).join(','),
    ...rows.map((row) => row.map(escapeCsv).join(',')),
  ].join('\r\n')
  const url = URL.createObjectURL(
    new Blob([csv], { type: 'text/csv;charset=utf-8' }),
  )
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export function errorMessage(error, translateError) {
  if (!error?.message) return translateError('unknownError')
  const key = `errors.${error.message}`
  const translated = translateError(key)
  return translated.endsWith(`.${error.message}`) ? error.message : translated
}
