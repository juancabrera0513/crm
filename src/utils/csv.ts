export function downloadCSV(filename: string, rows: any[]) {
    const headers = Object.keys(rows[0] || {})
    const csv = [
      headers.join(','),
      ...rows.map(r => headers.map(h => {
        const cell = r[h] == null ? '' : String(r[h]).replace(/"/g, '""')
        return /[,"\n]/.test(cell) ? `"${cell}"` : cell
      }).join(','))
    ].join('\n')
  
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }
  