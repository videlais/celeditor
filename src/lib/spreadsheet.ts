import { HyperFormula } from 'hyperformula'
import type {
  CellCoord,
  CellData,
  ConditionalOperator,
  ConditionalRule,
  SheetData,
  WorkbookData,
} from '../types'

export const DEFAULT_ROWS = 40
export const DEFAULT_COLS = 18

export function toCellKey(row: number, col: number): string {
  return `${row}:${col}`
}

export function columnNameFromIndex(index: number): string {
  let value = index + 1
  let result = ''
  while (value > 0) {
    const remainder = (value - 1) % 26
    result = String.fromCharCode(65 + remainder) + result
    value = Math.floor((value - 1) / 26)
  }
  return result
}

export function indexFromColumnName(name: string): number {
  let result = 0
  for (let i = 0; i < name.length; i += 1) {
    result *= 26
    result += name.charCodeAt(i) - 64
  }
  return result - 1
}

export function labelForCell(row: number, col: number): string {
  return `${columnNameFromIndex(col)}${row + 1}`
}

export function parseCellAddress(address: string): CellCoord | null {
  const normalized = address.trim().toUpperCase()
  const match = normalized.match(/^([A-Z]+)(\d+)$/)
  if (!match) {
    return null
  }

  return {
    col: indexFromColumnName(match[1]),
    row: Number(match[2]) - 1,
  }
}

export function parseRange(range: string): { start: CellCoord; end: CellCoord } | null {
  const parts = range.trim().toUpperCase().split(':')
  if (parts.length === 0 || parts.length > 2) {
    return null
  }

  const start = parseCellAddress(parts[0])
  const end = parseCellAddress(parts[1] ?? parts[0])

  if (!start || !end) {
    return null
  }

  return {
    start: {
      row: Math.min(start.row, end.row),
      col: Math.min(start.col, end.col),
    },
    end: {
      row: Math.max(start.row, end.row),
      col: Math.max(start.col, end.col),
    },
  }
}

export function isCellInRange(row: number, col: number, range: string): boolean {
  const parsed = parseRange(range)
  if (!parsed) {
    return false
  }

  return (
    row >= parsed.start.row &&
    row <= parsed.end.row &&
    col >= parsed.start.col &&
    col <= parsed.end.col
  )
}

function parseTypedValue(raw: string): string | number | boolean | null {
  const value = raw.trim()
  if (value.length === 0) {
    return null
  }

  if (value.toLowerCase() === 'true') {
    return true
  }

  if (value.toLowerCase() === 'false') {
    return false
  }

  const numeric = Number(value)
  if (!Number.isNaN(numeric) && /^[-+]?\d*\.?\d+$/.test(value)) {
    return numeric
  }

  return value
}

function getBounds(sheet: SheetData, minRows = DEFAULT_ROWS, minCols = DEFAULT_COLS) {
  let maxRow = minRows - 1
  let maxCol = minCols - 1

  for (const key of Object.keys(sheet.cells)) {
    const [rowText, colText] = key.split(':')
    const row = Number(rowText)
    const col = Number(colText)
    if (!Number.isNaN(row) && !Number.isNaN(col)) {
      maxRow = Math.max(maxRow, row)
      maxCol = Math.max(maxCol, col)
    }
  }

  return {
    rows: maxRow + 1,
    cols: maxCol + 1,
  }
}

export function buildSheetInputMatrix(sheet: SheetData): (string | number | boolean | null)[][] {
  const { rows, cols } = getBounds(sheet)
  const matrix: (string | number | boolean | null)[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => null),
  )

  for (const [key, cell] of Object.entries(sheet.cells)) {
    const [rowText, colText] = key.split(':')
    const row = Number(rowText)
    const col = Number(colText)
    if (Number.isNaN(row) || Number.isNaN(col) || row < 0 || col < 0) {
      continue
    }

    if (cell.raw.startsWith('=')) {
      matrix[row][col] = cell.raw
      continue
    }

    matrix[row][col] = parseTypedValue(cell.raw)
  }

  return matrix
}

export function calculateWorkbook(workbook: WorkbookData): Map<string, string[][]> {
  const sheetsInput: Record<string, (string | number | boolean | null)[][]> = {}

  for (const sheet of workbook.sheets) {
    sheetsInput[sheet.name] = buildSheetInputMatrix(sheet)
  }

  const hf = HyperFormula.buildFromSheets(sheetsInput, {
    licenseKey: 'gpl-v3',
  })

  const result = new Map<string, string[][]>()

  for (const sheet of workbook.sheets) {
    const id = hf.getSheetId(sheet.name)
    if (id === undefined) {
      continue
    }

    const values = hf.getSheetValues(id)
    const transformed = values.map((row) =>
      row.map((value) => {
        if (value === null || value === undefined) {
          return ''
        }
        if (typeof value === 'object') {
          return '#ERROR!'
        }
        return String(value)
      }),
    )

    result.set(sheet.id, transformed)
  }

  return result
}

function compareRule(operator: ConditionalOperator, value: string, compare: string, secondary?: string): boolean {
  switch (operator) {
    case 'gt': {
      const left = Number(value)
      const right = Number(compare)
      return !Number.isNaN(left) && !Number.isNaN(right) && left > right
    }
    case 'lt': {
      const left = Number(value)
      const right = Number(compare)
      return !Number.isNaN(left) && !Number.isNaN(right) && left < right
    }
    case 'eq': {
      return value === compare
    }
    case 'between': {
      const left = Number(value)
      const lower = Number(compare)
      const upper = Number(secondary)
      return !Number.isNaN(left) && !Number.isNaN(lower) && !Number.isNaN(upper) && left >= lower && left <= upper
    }
    case 'contains': {
      return value.toLowerCase().includes(compare.toLowerCase())
    }
    default:
      return false
  }
}

export function calculateEffectiveStyle(
  row: number,
  col: number,
  cell: CellData | undefined,
  evaluatedValue: string,
  rules: ConditionalRule[],
): { fillColor?: string; textColor?: string } {
  const base = {
    fillColor: cell?.style?.fillColor,
    textColor: cell?.style?.textColor,
  }

  for (const rule of rules) {
    if (!isCellInRange(row, col, rule.range)) {
      continue
    }

    if (compareRule(rule.operator, evaluatedValue, rule.value, rule.secondaryValue)) {
      return {
        fillColor: rule.fillColor,
        textColor: rule.textColor ?? base.textColor,
      }
    }
  }

  return base
}

export function createEmptySheet(name: string): SheetData {
  return {
    id: crypto.randomUUID(),
    name,
    cells: {},
    conditionalRules: [],
  }
}

export function createEmptyWorkbook(title = 'Untitled Workbook'): WorkbookData {
  const firstSheet = createEmptySheet('Sheet1')
  return {
    title,
    sheets: [firstSheet],
    activeSheetId: firstSheet.id,
  }
}
