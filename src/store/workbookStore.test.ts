import { useWorkbookStore } from './workbookStore'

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
})
