import { LifecycleService, LifecycleStages, LocaleType, mergeLocales, Univer } from '@univerjs/core'
import type { ICellData, IWorksheetData } from '@univerjs/core'
import { FUniver } from '@univerjs/core/facade'
import { UniverDocsPlugin } from '@univerjs/docs'
import { UniverFormulaEnginePlugin } from '@univerjs/engine-formula'
import { UniverRenderEnginePlugin } from '@univerjs/engine-render'
import { UniverSheetsPlugin } from '@univerjs/sheets'
import SheetsEnUS from '@univerjs/sheets/locale/en-US'
import { UniverSheetsFormulaPlugin } from '@univerjs/sheets-formula'
import '@univerjs/engine-formula/facade'
import '@univerjs/sheets/facade'
import '@univerjs/sheets-formula/facade'
import type { ConditionalRule, SheetData, WorkbookData } from '../types'
import { getSheetBounds, labelForCell, parseRange, parseTypedValue, toCellKey } from './spreadsheet'

type Dimension = 'row' | 'column'

function createEngine(workbook: WorkbookData) {
  const univer = new Univer({
    locale: LocaleType.EN_US,
    locales: { [LocaleType.EN_US]: mergeLocales(SheetsEnUS) },
  })
  try {
    univer.registerPlugin(UniverRenderEnginePlugin)
    univer.registerPlugin(UniverFormulaEnginePlugin)
    univer.registerPlugin(UniverDocsPlugin)
    univer.registerPlugin(UniverSheetsPlugin)
    univer.registerPlugin(UniverSheetsFormulaPlugin)

    const sheets: Record<string, Partial<IWorksheetData>> = {}
    for (const sheet of workbook.sheets) {
      const cellData: Record<number, Record<number, ICellData>> = {}
      for (const [key, cell] of Object.entries(sheet.cells)) {
        const [row, col] = key.split(':').map(Number)
        if (!Number.isInteger(row) || !Number.isInteger(col) || row < 0 || col < 0) {
          continue
        }
        cellData[row] ??= {}
        cellData[row][col] = cell.raw.startsWith('=')
          ? { f: cell.raw }
          : { v: parseTypedValue(cell.raw) }
      }
      const { rows, cols } = getSheetBounds(sheet)
      sheets[sheet.id] = {
        id: sheet.id,
        name: sheet.name,
        rowCount: rows,
        columnCount: cols,
        cellData,
      }
    }

    const api = FUniver.newAPI(univer)
    const instance = api.createWorkbook({
      id: 'celeditor',
      name: workbook.title,
      sheetOrder: workbook.sheets.map((sheet) => sheet.id),
      sheets,
    })
    // Headless browser instances have no UI to advance Univer's rendering lifecycle.
    const lifecycle = univer.__getInjector().get(LifecycleService)
    if (lifecycle.stage < LifecycleStages.Rendered) {
      lifecycle.stage = LifecycleStages.Rendered
    }
    return { univer, api, instance }
  } catch (error) {
    univer.dispose()
    throw error
  }
}

export async function calculateWorkbook(workbook: WorkbookData): Promise<Map<string, string[][]>> {
  const { univer, api, instance } = createEngine(workbook)
  try {
    const formula = api.getFormula()
    formula.executeCalculation()
    await formula.onCalculationResultApplied(10000)

    const result = new Map<string, string[][]>()
    for (const sheet of workbook.sheets) {
      const worksheet = instance.getSheetBySheetId(sheet.id)
      if (!worksheet) {
        throw new Error(`Could not calculate sheet ${sheet.name}.`)
      }
      const { rows, cols } = getSheetBounds(sheet)
      const values = worksheet.getRange(0, 0, rows, cols).getValues()
      result.set(sheet.id, values.map((row) => row.map((value) => value == null ? '' : String(value))))
    }
    return result
  } finally {
    univer.dispose()
  }
}

function updateRuleAfterRemoval(rule: ConditionalRule, dimension: Dimension, index: number): ConditionalRule | null {
  const range = parseRange(rule.range)
  if (!range) {
    return rule
  }
  const axis = dimension === 'row' ? 'row' : 'col'
  if (index < range.start[axis]) {
    range.start[axis] -= 1
    range.end[axis] -= 1
  } else if (index <= range.end[axis]) {
    if (range.start[axis] === range.end[axis]) {
      return null
    }
    range.end[axis] -= 1
  }
  return {
    ...rule,
    range: `${labelForCell(range.start.row, range.start.col)}:${labelForCell(range.end.row, range.end.col)}`,
  }
}

export function removeSheetDimension(workbook: WorkbookData, dimension: Dimension, index: number): WorkbookData {
  const active = workbook.sheets.find((sheet) => sheet.id === workbook.activeSheetId)
  if (!active) {
    throw new Error('The active sheet could not be found.')
  }
  const { rows, cols } = getSheetBounds(active)
  const count = dimension === 'row' ? rows : cols
  if (!Number.isInteger(index) || index < 0 || index >= count || count <= 1) {
    throw new Error(`Cannot remove the selected ${dimension}.`)
  }

  const { univer, instance } = createEngine(workbook)
  try {
    const worksheet = instance.getSheetBySheetId(active.id)
    if (!worksheet) {
      throw new Error('The active sheet could not be found in the formula engine.')
    }
    if (dimension === 'row') {
      worksheet.deleteRow(index)
    } else {
      worksheet.deleteColumn(index)
    }
    const snapshot = instance.save()
    const updatedSheet = snapshot.sheets[active.id]
    if (updatedSheet?.rowCount !== rows - (dimension === 'row' ? 1 : 0) ||
        updatedSheet?.columnCount !== cols - (dimension === 'column' ? 1 : 0)) {
      throw new Error(`The formula engine could not remove the selected ${dimension}.`)
    }
    const sheets = workbook.sheets.map((sheet): SheetData => {
      const cells: SheetData['cells'] = {}
      for (const [key, cell] of Object.entries(sheet.cells)) {
        let [row, col] = key.split(':').map(Number)
        if (sheet.id === active.id) {
          const coordinate = dimension === 'row' ? row : col
          if (coordinate === index) {
            continue
          }
          if (coordinate > index) {
            if (dimension === 'row') row -= 1
            else col -= 1
          }
        }
        let raw = cell.raw
        if (raw.startsWith('=')) {
          const updated = snapshot.sheets[sheet.id]?.cellData?.[row]?.[col]?.f
          if (typeof updated !== 'string') {
            throw new Error(`Could not update the formula in ${sheet.name}!${labelForCell(row, col)}.`)
          }
          raw = updated
        }
        cells[toCellKey(row, col)] = { ...cell, raw }
      }
      if (sheet.id !== active.id) {
        return { ...sheet, cells }
      }
      return {
        ...sheet,
        rowCount: rows - (dimension === 'row' ? 1 : 0),
        columnCount: cols - (dimension === 'column' ? 1 : 0),
        cells,
        conditionalRules: sheet.conditionalRules
          .map((rule) => updateRuleAfterRemoval(rule, dimension, index))
          .filter((rule): rule is ConditionalRule => rule !== null),
      }
    })
    return { ...workbook, sheets }
  } finally {
    univer.dispose()
  }
}
