import * as XLSX from 'xlsx'
import type { ExportFormat, SheetData, WorkbookData } from '../types'
import { createEmptyWorkbook, toCellKey } from './spreadsheet'

function cellRawFromXlsxCell(cell: XLSX.CellObject | undefined): string {
  if (!cell) {
    return ''
  }

  if (cell.f) {
    return `=${cell.f}`
  }

  if (cell.v === undefined || cell.v === null) {
    return ''
  }

  return String(cell.v)
}

function sheetFromWorksheet(name: string, worksheet: XLSX.WorkSheet): SheetData {
  const cells: SheetData['cells'] = {}
  const ref = worksheet['!ref']

  if (ref) {
    const range = XLSX.utils.decode_range(ref)
    for (let row = range.s.r; row <= range.e.r; row += 1) {
      for (let col = range.s.c; col <= range.e.c; col += 1) {
        const address = XLSX.utils.encode_cell({ r: row, c: col })
        const raw = cellRawFromXlsxCell(worksheet[address])
        if (raw.length === 0) {
          continue
        }

        cells[toCellKey(row, col)] = {
          raw,
        }
      }
    }
  }

  return {
    id: crypto.randomUUID(),
    name,
    cells,
    conditionalRules: [],
  }
}

export async function importWorkbook(file: File): Promise<WorkbookData> {
  const content = await file.arrayBuffer()
  const workbook = XLSX.read(content, {
    type: 'array',
  })

  if (workbook.SheetNames.length === 0) {
    return createEmptyWorkbook(file.name.replace(/\.[^/.]+$/, ''))
  }

  const sheets = workbook.SheetNames.map((name) => sheetFromWorksheet(name, workbook.Sheets[name]))
  return {
    title: file.name.replace(/\.[^/.]+$/, '') || 'Imported Workbook',
    sheets,
    activeSheetId: sheets[0].id,
  }
}

function asNumberMaybe(value: string): number | undefined {
  const text = value.trim()
  if (!/^[-+]?\d*\.?\d+$/.test(text)) {
    return undefined
  }

  const numeric = Number(text)
  return Number.isNaN(numeric) ? undefined : numeric
}

function worksheetFromSheet(sheet: SheetData): XLSX.WorkSheet {
  const worksheet: XLSX.WorkSheet = {}
  let maxRow = 0
  let maxCol = 0
  let hasAnyCell = false

  for (const [key, cell] of Object.entries(sheet.cells)) {
    const [rowText, colText] = key.split(':')
    const row = Number(rowText)
    const col = Number(colText)
    if (Number.isNaN(row) || Number.isNaN(col) || row < 0 || col < 0) {
      continue
    }

    if (cell.raw.trim().length === 0) {
      continue
    }

    hasAnyCell = true
    maxRow = Math.max(maxRow, row)
    maxCol = Math.max(maxCol, col)

    const address = XLSX.utils.encode_cell({ r: row, c: col })
    if (cell.raw.startsWith('=')) {
      worksheet[address] = {
        t: 'n',
        f: cell.raw.slice(1),
      }
      continue
    }

    const numeric = asNumberMaybe(cell.raw)
    if (numeric !== undefined) {
      worksheet[address] = {
        t: 'n',
        v: numeric,
      }
      continue
    }

    worksheet[address] = {
      t: 's',
      v: cell.raw,
    }
  }

  worksheet['!ref'] = hasAnyCell
    ? XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: maxRow, c: maxCol } })
    : 'A1:A1'

  return worksheet
}

function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = fileName
  anchor.click()
  URL.revokeObjectURL(url)
}

export function exportWorkbook(workbook: WorkbookData, format: ExportFormat): void {
  if (format === 'csv') {
    const activeSheet = workbook.sheets.find((sheet) => sheet.id === workbook.activeSheetId) ?? workbook.sheets[0]
    const worksheet = worksheetFromSheet(activeSheet)
    const csv = XLSX.utils.sheet_to_csv(worksheet)
    downloadBlob(new Blob([csv], { type: 'text/csv;charset=utf-8;' }), `${workbook.title || 'workbook'}.csv`)
    return
  }

  const out = XLSX.utils.book_new()
  for (const sheet of workbook.sheets) {
    XLSX.utils.book_append_sheet(out, worksheetFromSheet(sheet), sheet.name)
  }

  const type = format === 'ods' ? 'ods' : 'xlsx'
  XLSX.writeFile(out, `${workbook.title || 'workbook'}.${type}`, {
    bookType: type,
  })
}
