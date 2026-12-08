export type CellCoord = {
  row: number
  col: number
}

export type CellStyle = {
  fillColor?: string
  textColor?: string
}

export type CellData = {
  raw: string
  style?: CellStyle
}

export type ConditionalOperator = 'gt' | 'lt' | 'eq' | 'between' | 'contains'

export type ConditionalRule = {
  id: string
  label: string
  range: string
  operator: ConditionalOperator
  value: string
  secondaryValue?: string
  fillColor: string
  textColor?: string
}

export type SheetData = {
  id: string
  name: string
  rowCount?: number
  columnCount?: number
  cells: Record<string, CellData>
  conditionalRules: ConditionalRule[]
}

export type WorkbookData = {
  title: string
  sheets: SheetData[]
  activeSheetId: string
}

export type ExportFormat = 'xlsx' | 'csv' | 'ods'
