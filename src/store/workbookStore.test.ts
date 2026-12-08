import { useWorkbookStore } from './workbookStore'
import { getSheetBounds } from '../lib/spreadsheet'

describe('workbookStore', () => {
  beforeEach(() => {
    useWorkbookStore.getState().resetWorkbook()
  })

  it('updates selected cell value and keeps style', () => {
    const store = useWorkbookStore.getState()

    store.setSelection(2, 3)
    store.setSelectedCellStyle({ fillColor: '#ffeeaa', textColor: '#112233' })
    store.setCellRaw(2, 3, '42')

    const state = useWorkbookStore.getState()
    const cell = state.workbook.sheets[0].cells['2:3']

    expect(cell.raw).toBe('42')
    expect(cell.style?.fillColor).toBe('#ffeeaa')
    expect(cell.style?.textColor).toBe('#112233')
  })

  it('adds, renames, switches, and deletes sheets', () => {
    const initial = useWorkbookStore.getState().workbook.sheets.length

    useWorkbookStore.getState().addSheet()
    let state = useWorkbookStore.getState()

    expect(state.workbook.sheets.length).toBe(initial + 1)
    const newSheet = state.workbook.sheets[state.workbook.sheets.length - 1]
    expect(state.workbook.activeSheetId).toBe(newSheet.id)

    useWorkbookStore.getState().renameSheet(newSheet.id, 'Planning')
    state = useWorkbookStore.getState()
    expect(state.workbook.sheets.find((sheet) => sheet.id === newSheet.id)?.name).toBe('Planning')

    const firstSheetId = state.workbook.sheets[0].id
    useWorkbookStore.getState().setActiveSheet(firstSheetId)
    state = useWorkbookStore.getState()
    expect(state.workbook.activeSheetId).toBe(firstSheetId)
    expect(state.selection).toEqual({ row: 0, col: 0 })

    useWorkbookStore.getState().deleteSheet(newSheet.id)
    state = useWorkbookStore.getState()
    expect(state.workbook.sheets.some((sheet) => sheet.id === newSheet.id)).toBe(false)
  })

  it('adds and removes conditional rules on active sheet', () => {
    const store = useWorkbookStore.getState()

    store.addConditionalRule({
      label: 'High',
      range: 'A1:A10',
      operator: 'gt',
      value: '100',
      fillColor: '#defade',
      textColor: '#005500',
    })

    let state = useWorkbookStore.getState()
    const rules = state.workbook.sheets[0].conditionalRules
    expect(rules.length).toBe(1)
    expect(rules[0].label).toBe('High')

    useWorkbookStore.getState().removeConditionalRule(rules[0].id)
    state = useWorkbookStore.getState()
    expect(state.workbook.sheets[0].conditionalRules).toHaveLength(0)
  })

  it('replaces and resets workbook', () => {
    const source = useWorkbookStore.getState().workbook

    const replacement = {
      ...source,
      title: 'Replacement',
      sheets: [
        {
          ...source.sheets[0],
          id: 'sheet-x',
          name: 'OnlySheet',
          cells: {
            '0:0': { raw: 'hello' },
          },
        },
      ],
      activeSheetId: 'sheet-x',
    }

    useWorkbookStore.getState().replaceWorkbook(replacement)
    let state = useWorkbookStore.getState()
    expect(state.workbook.title).toBe('Replacement')
    expect(state.workbook.activeSheetId).toBe('sheet-x')

    useWorkbookStore.getState().resetWorkbook()
    state = useWorkbookStore.getState()
    expect(state.workbook.title).toBe('Untitled Workbook')
    expect(state.selection).toEqual({ row: 0, col: 0 })
  })

  it('stores added dimensions per sheet and keeps at least one row and column', () => {
    const store = useWorkbookStore.getState()
    store.addRow()
    store.addColumn()
    const first = useWorkbookStore.getState().workbook.sheets[0]
    expect(getSheetBounds(first)).toEqual({ rows: 41, cols: 19 })

    useWorkbookStore.getState().setSelection(40, 18)
    useWorkbookStore.getState().addSheet()
    expect(useWorkbookStore.getState().selection).toEqual({ row: 0, col: 0 })
    expect(getSheetBounds(useWorkbookStore.getState().workbook.sheets[1])).toEqual({ rows: 40, cols: 18 })
    useWorkbookStore.getState().setActiveSheet(first.id)
    expect(getSheetBounds(useWorkbookStore.getState().workbook.sheets[0])).toEqual({ rows: 41, cols: 19 })

    const workbook = useWorkbookStore.getState().workbook
    useWorkbookStore.getState().replaceWorkbook({
      ...workbook,
      sheets: [{ ...first, rowCount: 1, columnCount: 1 }],
    })
    expect(() => useWorkbookStore.getState().removeRow(0)).toThrow('Cannot remove')
    expect(() => useWorkbookStore.getState().removeColumn(0)).toThrow('Cannot remove')
  })

  it('resets selection when deleting the active sheet', () => {
    const store = useWorkbookStore.getState()
    store.addSheet()
    const secondId = useWorkbookStore.getState().workbook.activeSheetId
    store.addRow()
    store.setSelection(40, 0)
    store.deleteSheet(secondId)
    expect(useWorkbookStore.getState().selection).toEqual({ row: 0, col: 0 })
  })

  it('shifts cells, formatting ranges and cross-sheet formulas when removing a row', () => {
    let store = useWorkbookStore.getState()
    const firstId = store.workbook.activeSheetId
    store.setCellRaw(0, 0, '10')
    store.setCellRaw(1, 0, '20')
    store.setCellRaw(1, 1, '=SUM(A1:A2)')
    store.setSelection(1, 0)
    store.setSelectedCellStyle({ fillColor: '#112233' })
    store.addConditionalRule({ label: 'test', range: 'A1:A3', operator: 'gt', value: '0', fillColor: '#ffffff' })
    store.addSheet()
    store = useWorkbookStore.getState()
    store.setCellRaw(0, 0, '=Sheet1!A2')
    store.setActiveSheet(firstId)
    store.setSelection(0, 0)
    store.removeRow(0)

    const result = useWorkbookStore.getState().workbook.sheets
    expect(result[0].cells['0:0']).toEqual({ raw: '20', style: { fillColor: '#112233' } })
    expect(result[0].cells['0:1'].raw).toBe('=SUM(A1)')
    expect(result[0].conditionalRules[0].range).toBe('A1:A2')
    expect(result[1].cells['0:0'].raw).toBe('=Sheet1!A1')
    expect(getSheetBounds(result[0]).rows).toBe(39)
  })

  it('removes a selected column and updates references to deleted cells', () => {
    const store = useWorkbookStore.getState()
    store.setCellRaw(0, 0, '10')
    store.setCellRaw(0, 1, '=A1')
    store.removeColumn(0)
    const sheet = useWorkbookStore.getState().workbook.sheets[0]
    expect(sheet.cells['0:0'].raw).toBe('=#REF!')
    expect(getSheetBounds(sheet).cols).toBe(17)
  })

  it('adjusts or removes formatting ranges when deleting a column', () => {
    const store = useWorkbookStore.getState()
    const addRule = (range: string) => store.addConditionalRule({
      label: range, range, operator: 'eq', value: 'x', fillColor: '#ffffff',
    })
    addRule('C2:D4')
    addRule('B1:B3')
    addRule('A1:D1')
    addRule('invalid')
    store.setCellRaw(0, 2, 'shifted')
    store.setSelection(0, 17)
    store.removeColumn(1)

    const state = useWorkbookStore.getState()
    expect(state.workbook.sheets[0].conditionalRules.map((rule) => rule.range))
      .toEqual(['B2:C4', 'A1:C1', 'invalid'])
    expect(state.workbook.sheets[0].cells['0:1'].raw).toBe('shifted')
    expect(state.selection.col).toBe(16)
  })

  it('rejects invalid dimension deletions without changing the workbook', () => {
    const store = useWorkbookStore.getState()
    const before = store.workbook
    expect(() => store.removeRow(-1)).toThrow('Cannot remove')
    expect(() => store.removeColumn(18)).toThrow('Cannot remove')
    expect(useWorkbookStore.getState().workbook).toBe(before)
  })
})
