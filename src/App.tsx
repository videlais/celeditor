import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import {
  calculateWorkbook,
  DEFAULT_COLS,
  DEFAULT_ROWS,
  labelForCell,
  toCellKey,
} from './lib/spreadsheet'
import { exportWorkbook, importWorkbook } from './lib/io'
import { useWorkbookStore } from './store/workbookStore'
import type { ConditionalOperator, ExportFormat } from './types'
import { TopBar } from './components/TopBar'
import { FormulaBar } from './components/FormulaBar'
import { SheetTabs } from './components/SheetTabs'
import { GridEditor } from './components/GridEditor'
import { ConditionalFormattingPanel } from './components/ConditionalFormattingPanel'

const AUTOSAVE_KEY = 'celeditor.autosave.v1'

const operatorChoices: { value: ConditionalOperator; label: string }[] = [
  { value: 'gt', label: 'Greater Than' },
  { value: 'lt', label: 'Less Than' },
  { value: 'eq', label: 'Equals' },
  { value: 'between', label: 'Between' },
  { value: 'contains', label: 'Contains' },
]

function getGridSize(sheetKeys: string[], computedRows: number): { rows: number; cols: number } {
  let maxRow = Math.max(DEFAULT_ROWS - 1, computedRows - 1)
  let maxCol = DEFAULT_COLS - 1

  for (const key of sheetKeys) {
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

function App() {
  const {
    workbook,
    selection,
    setSelection,
    setCellRaw,
    setSelectedCellStyle,
    addSheet,
    renameSheet,
    deleteSheet,
    setActiveSheet,
    replaceWorkbook,
    resetWorkbook,
    addConditionalRule,
    removeConditionalRule,
  } = useWorkbookStore()
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [formulaDraft, setFormulaDraft] = useState('')
  const [editingCell, setEditingCell] = useState<string | null>(null)
  const [ruleLabel, setRuleLabel] = useState('Rule')
  const [ruleRange, setRuleRange] = useState('A1:A40')
  const [ruleOperator, setRuleOperator] = useState<ConditionalOperator>('gt')
  const [ruleValue, setRuleValue] = useState('0')
  const [ruleSecondary, setRuleSecondary] = useState('100')
  const [ruleFillColor, setRuleFillColor] = useState('#fff0b8')
  const [ruleTextColor, setRuleTextColor] = useState('#2f2400')

  const activeSheet = workbook.sheets.find((sheet) => sheet.id === workbook.activeSheetId) ?? workbook.sheets[0]

  const calculated = useMemo(() => calculateWorkbook(workbook), [workbook])
  const activeValues = calculated.get(activeSheet.id) ?? []
  const { rows, cols } = getGridSize(Object.keys(activeSheet.cells), activeValues.length)
  const selectedKey = toCellKey(selection.row, selection.col)
  const selectedCell = activeSheet.cells[selectedKey]

  const clampRowCol = useCallback(
    (row: number, col: number): { row: number; col: number } => ({
      row: Math.min(Math.max(row, 0), rows - 1),
      col: Math.min(Math.max(col, 0), cols - 1),
    }),
    [rows, cols],
  )

  const syncDraftForCell = useCallback(
    (row: number, col: number, sheetId = workbook.activeSheetId): void => {
      const targetSheet = workbook.sheets.find((sheet) => sheet.id === sheetId)
      const raw = targetSheet?.cells[toCellKey(row, col)]?.raw ?? ''
      setFormulaDraft(raw)
    },
    [workbook.activeSheetId, workbook.sheets],
  )

  const selectCell = useCallback(
    (row: number, col: number): void => {
      const next = clampRowCol(row, col)
      setSelection(next.row, next.col)
      syncDraftForCell(next.row, next.col)
      setEditingCell(null)
    },
    [clampRowCol, setSelection, syncDraftForCell],
  )

  const startEditingCell = useCallback(
    (row: number, col: number, key: string, raw: string): void => {
      selectCell(row, col)
      setEditingCell(key)
      setFormulaDraft(raw)
    },
    [selectCell],
  )

  function cancelCellEdit(raw: string): void {
    setEditingCell(null)
    setFormulaDraft(raw)
  }

  useEffect(() => {
    const saved = localStorage.getItem(AUTOSAVE_KEY)
    if (!saved) {
      return
    }

    try {
      replaceWorkbook(JSON.parse(saved))
    } catch {
      localStorage.removeItem(AUTOSAVE_KEY)
    }
  }, [replaceWorkbook])

  useEffect(() => {
    localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(workbook))
  }, [workbook])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent): void {
      const target = event.target as HTMLElement | null
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) {
        return
      }

      if (event.key === 'ArrowUp') {
        event.preventDefault()
        selectCell(selection.row - 1, selection.col)
        return
      }

      if (event.key === 'ArrowDown') {
        event.preventDefault()
        selectCell(selection.row + 1, selection.col)
        return
      }

      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        selectCell(selection.row, selection.col - 1)
        return
      }

      if (event.key === 'ArrowRight' || event.key === 'Tab') {
        event.preventDefault()
        selectCell(selection.row, selection.col + (event.shiftKey ? -1 : 1))
        return
      }

      if (event.key === 'Enter' && !editingCell) {
        event.preventDefault()
        startEditingCell(selection.row, selection.col, selectedKey, selectedCell?.raw ?? '')
        return
      }

      if (event.key === 'Backspace' || event.key === 'Delete') {
        event.preventDefault()
        setFormulaDraft('')
        setCellRaw(selection.row, selection.col, '')
        return
      }

      if (event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault()
        startEditingCell(selection.row, selection.col, selectedKey, event.key)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [editingCell, selectCell, selection.col, selection.row, selectedCell?.raw, selectedKey, setCellRaw, startEditingCell])

  function commitFormulaDraft(): void {
    setCellRaw(selection.row, selection.col, formulaDraft)
    setEditingCell(null)
  }

  function renameActiveSheet(): void {
    const next = window.prompt('Rename active sheet', activeSheet.name)
    if (!next) {
      return
    }
    renameSheet(activeSheet.id, next)
  }

  function onNewWorkbook(): void {
    resetWorkbook()
    setFormulaDraft('')
  }

  function openFilePicker(): void {
    fileInputRef.current?.click()
  }

  async function onFileChange(event: ChangeEvent<HTMLInputElement>): Promise<void> {
    const input = event.currentTarget
    const file = event.target.files?.[0]
    if (!file) {
      return
    }

    try {
      const imported = await importWorkbook(file)
      replaceWorkbook(imported)
      setFormulaDraft(imported.sheets[0]?.cells[toCellKey(0, 0)]?.raw ?? '')
    } catch {
      window.alert('Unable to parse this file. Please try a valid XLSX, CSV, or ODS file.')
    } finally {
      input.value = ''
    }
  }

  function download(format: ExportFormat): void {
    if (format === 'csv' && workbook.sheets.length > 1) {
      window.alert('CSV export includes only the active sheet.')
    }
    exportWorkbook(workbook, format)
  }

  function onAddRule(event: FormEvent): void {
    event.preventDefault()
    addConditionalRule({
      label: ruleLabel,
      range: ruleRange,
      operator: ruleOperator,
      value: ruleValue,
      secondaryValue: ruleOperator === 'between' ? ruleSecondary : undefined,
      fillColor: ruleFillColor,
      textColor: ruleTextColor,
    })
  }

  return (
    <div className="app-shell">
      <TopBar
        onNew={onNewWorkbook}
        onUploadClick={openFilePicker}
        onDownload={download}
        fileInputRef={fileInputRef}
        onFileChange={onFileChange}
      />

      <FormulaBar
        selectedLabel={labelForCell(selection.row, selection.col)}
        formulaDraft={formulaDraft}
        fillColor={selectedCell?.style?.fillColor ?? '#ffffff'}
        textColor={selectedCell?.style?.textColor ?? '#1e293b'}
        onFormulaDraftChange={setFormulaDraft}
        onCommit={commitFormulaDraft}
        onFillChange={(fillColor) => setSelectedCellStyle({ fillColor })}
        onTextColorChange={(textColor) => setSelectedCellStyle({ textColor })}
      />

      <SheetTabs
        sheets={workbook.sheets}
        activeSheetId={activeSheet.id}
        onActivate={(sheetId) => {
          setActiveSheet(sheetId)
          setFormulaDraft(workbook.sheets.find((item) => item.id === sheetId)?.cells[toCellKey(0, 0)]?.raw ?? '')
        }}
        onAddSheet={() => {
          addSheet()
          setFormulaDraft('')
        }}
        onRename={renameActiveSheet}
        onDelete={() => deleteSheet(activeSheet.id)}
      />

      <main className="layout">
        <GridEditor
          rows={rows}
          cols={cols}
          selection={selection}
          cells={activeSheet.cells}
          activeValues={activeValues}
          conditionalRules={activeSheet.conditionalRules}
          editingCell={editingCell}
          formulaDraft={formulaDraft}
          onSelectCell={selectCell}
          onStartEditCell={startEditingCell}
          onFormulaDraftChange={setFormulaDraft}
          onCommitFormula={commitFormulaDraft}
          onCancelCellEdit={cancelCellEdit}
        />

        <ConditionalFormattingPanel
          operatorChoices={operatorChoices}
          draft={{
            label: ruleLabel,
            range: ruleRange,
            operator: ruleOperator,
            value: ruleValue,
            secondary: ruleSecondary,
            fillColor: ruleFillColor,
            textColor: ruleTextColor,
          }}
          rules={activeSheet.conditionalRules}
          onDraftChange={(patch) => {
            if (patch.label !== undefined) {
              setRuleLabel(patch.label)
            }
            if (patch.range !== undefined) {
              setRuleRange(patch.range)
            }
            if (patch.operator !== undefined) {
              setRuleOperator(patch.operator)
            }
            if (patch.value !== undefined) {
              setRuleValue(patch.value)
            }
            if (patch.secondary !== undefined) {
              setRuleSecondary(patch.secondary)
            }
            if (patch.fillColor !== undefined) {
              setRuleFillColor(patch.fillColor)
            }
            if (patch.textColor !== undefined) {
              setRuleTextColor(patch.textColor)
            }
          }}
          onAddRule={onAddRule}
          onRemoveRule={removeConditionalRule}
        />
      </main>
    </div>
  )
}

export default App
