import { create } from 'zustand'
import type { ConditionalRule, WorkbookData } from '../types'
import { createEmptySheet, createEmptyWorkbook, toCellKey } from '../lib/spreadsheet'

export type SelectionState = {
  row: number
  col: number
}

type WorkbookStore = {
  workbook: WorkbookData
  selection: SelectionState
  setSelection: (row: number, col: number) => void
  setCellRaw: (row: number, col: number, raw: string) => void
  setSelectedCellStyle: (style: { fillColor?: string; textColor?: string }) => void
  addSheet: () => void
  renameSheet: (sheetId: string, name: string) => void
  deleteSheet: (sheetId: string) => void
  setActiveSheet: (sheetId: string) => void
  replaceWorkbook: (workbook: WorkbookData) => void
  resetWorkbook: () => void
  addConditionalRule: (rule: Omit<ConditionalRule, 'id'>) => void
  removeConditionalRule: (ruleId: string) => void
}

function activeSheetIndex(workbook: WorkbookData): number {
  return workbook.sheets.findIndex((sheet) => sheet.id === workbook.activeSheetId)
}

function updateActiveSheet(workbook: WorkbookData, updater: (index: number) => WorkbookData['sheets'][number]) {
  const index = activeSheetIndex(workbook)
  if (index < 0) {
    return workbook
  }

  return {
    ...workbook,
    sheets: workbook.sheets.map((sheet, i) => (i === index ? updater(i) : sheet)),
  }
}

export const useWorkbookStore = create<WorkbookStore>((set) => ({
  workbook: createEmptyWorkbook(),
  selection: { row: 0, col: 0 },
  setSelection: (row, col) => set({ selection: { row, col } }),
  setCellRaw: (row, col, raw) =>
    set((state) => {
      const key = toCellKey(row, col)
      return {
        workbook: updateActiveSheet(state.workbook, (index) => {
          const current = state.workbook.sheets[index]
          const existing = current.cells[key]
          return {
            ...current,
            cells: {
              ...current.cells,
              [key]: {
                raw,
                style: existing?.style,
              },
            },
          }
        }),
      }
    }),
  setSelectedCellStyle: (style) =>
    set((state) => {
      const { row, col } = state.selection
      const key = toCellKey(row, col)
      return {
        workbook: updateActiveSheet(state.workbook, (index) => {
          const current = state.workbook.sheets[index]
          const existing = current.cells[key]
          return {
            ...current,
            cells: {
              ...current.cells,
              [key]: {
                raw: existing?.raw ?? '',
                style: {
                  ...existing?.style,
                  ...style,
                },
              },
            },
          }
        }),
      }
    }),
  addSheet: () =>
    set((state) => {
      const number = state.workbook.sheets.length + 1
      const sheet = createEmptySheet(`Sheet${number}`)
      return {
        workbook: {
          ...state.workbook,
          sheets: [...state.workbook.sheets, sheet],
          activeSheetId: sheet.id,
        },
      }
    }),
  renameSheet: (sheetId, name) =>
    set((state) => ({
      workbook: {
        ...state.workbook,
        sheets: state.workbook.sheets.map((sheet) =>
          sheet.id === sheetId ? { ...sheet, name: name.trim() || sheet.name } : sheet,
        ),
      },
    })),
  deleteSheet: (sheetId) =>
    set((state) => {
      if (state.workbook.sheets.length <= 1) {
        return state
      }

      const sheets = state.workbook.sheets.filter((sheet) => sheet.id !== sheetId)
      const activeExists = sheets.some((sheet) => sheet.id === state.workbook.activeSheetId)
      return {
        workbook: {
          ...state.workbook,
          sheets,
          activeSheetId: activeExists ? state.workbook.activeSheetId : sheets[0].id,
        },
      }
    }),
  setActiveSheet: (sheetId) =>
    set((state) => ({
      workbook: {
        ...state.workbook,
        activeSheetId: sheetId,
      },
      selection: { row: 0, col: 0 },
    })),
  replaceWorkbook: (workbook) =>
    set({
      workbook,
      selection: { row: 0, col: 0 },
    }),
  resetWorkbook: () =>
    set({
      workbook: createEmptyWorkbook(),
      selection: { row: 0, col: 0 },
    }),
  addConditionalRule: (rule) =>
    set((state) => ({
      workbook: updateActiveSheet(state.workbook, (index) => {
        const current = state.workbook.sheets[index]
        return {
          ...current,
          conditionalRules: [...current.conditionalRules, { ...rule, id: crypto.randomUUID() }],
        }
      }),
    })),
  removeConditionalRule: (ruleId) =>
    set((state) => ({
      workbook: updateActiveSheet(state.workbook, (index) => {
        const current = state.workbook.sheets[index]
        return {
          ...current,
          conditionalRules: current.conditionalRules.filter((rule) => rule.id !== ruleId),
        }
      }),
    })),
}))
