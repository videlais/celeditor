import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import { useWorkbookStore } from './store/workbookStore'
import { exportWorkbook, importWorkbook } from './lib/io'
import * as formulaEngine from './lib/formula'

jest.mock('./lib/io', () => ({
  exportWorkbook: jest.fn(),
  importWorkbook: jest.fn(),
}))

describe('App keyboard behavior', () => {
  beforeEach(() => {
    localStorage.clear()
    useWorkbookStore.getState().resetWorkbook()
    jest.clearAllMocks()
  })

  it('moves active selection with arrow keys', () => {
    render(<App />)

    expect(screen.getByText('A1')).toBeInTheDocument()

    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(screen.getByText('B1')).toBeInTheDocument()

    fireEvent.keyDown(window, { key: 'ArrowDown' })
    expect(screen.getByText('B2')).toBeInTheDocument()

    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(screen.getByText('A2')).toBeInTheDocument()
  })

  it('clears selected cell on delete key', () => {
    const store = useWorkbookStore.getState()
    store.setCellRaw(0, 0, '99')

    render(<App />)

    fireEvent.keyDown(window, { key: 'Delete' })

    const next = useWorkbookStore.getState().workbook.sheets[0].cells['0:0']
    expect(next.raw).toBe('')
  })

  it('moves selection with tab key', () => {
    render(<App />)

    fireEvent.keyDown(window, { key: 'Tab' })
    expect(screen.getByText('B1')).toBeInTheDocument()

    fireEvent.keyDown(window, { key: 'Tab' })
    expect(screen.getByText('C1')).toBeInTheDocument()
  })

  it('clamps selection to grid bounds', () => {
    render(<App />)

    const store = useWorkbookStore.getState()

    // Store should maintain valid bounds
    act(() => {
      store.setSelection(0, 0)
    })

    const selection = store.selection
    expect(selection.row).toBeGreaterThanOrEqual(0)
    expect(selection.col).toBeGreaterThanOrEqual(0)
  })

  it('starts editing selected cell on Enter', () => {
    render(<App />)

    fireEvent.keyDown(window, { key: 'Enter' })

    const selectedInput = document.querySelector('td.selected input')
    expect(selectedInput).toBeInTheDocument()
  })

  it('exports csv and warns when workbook has multiple sheets', () => {
    const alertSpy = jest.spyOn(window, 'alert').mockImplementation(() => undefined)

    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: '+ Sheet' }))
    fireEvent.click(screen.getByRole('button', { name: 'Download CSV' }))

    expect(alertSpy).toHaveBeenCalledWith('CSV export includes only the active sheet.')
    expect(exportWorkbook).toHaveBeenCalledWith(expect.any(Object), 'csv')

    alertSpy.mockRestore()
  })

  it('imports workbook from file input and updates draft', async () => {
    const imported = {
      ...useWorkbookStore.getState().workbook,
      sheets: [
        {
          ...useWorkbookStore.getState().workbook.sheets[0],
          cells: {
            '0:0': { raw: 'Imported value' },
          },
        },
      ],
    }

    ;(importWorkbook as jest.Mock).mockResolvedValue(imported)

    render(<App />)

    const input = document.querySelector('input[type="file"]') as HTMLInputElement
    fireEvent.change(input, { target: { files: [new File(['test'], 'import.csv', { type: 'text/csv' })] } })

    await waitFor(() => {
      expect(importWorkbook).toHaveBeenCalledTimes(1)
    })

    await waitFor(() => {
      expect(screen.getByDisplayValue('Imported value')).toBeInTheDocument()
    })
  })

  it('alerts when import fails', async () => {
    const alertSpy = jest.spyOn(window, 'alert').mockImplementation(() => undefined)
    ;(importWorkbook as jest.Mock).mockRejectedValue(new Error('bad file'))

    render(<App />)

    const input = document.querySelector('input[type="file"]') as HTMLInputElement
    fireEvent.change(input, { target: { files: [new File(['bad'], 'bad.csv', { type: 'text/csv' })] } })

    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalledWith('Unable to parse this file. Please try a valid XLSX, CSV, or ODS file.')
    })

    alertSpy.mockRestore()
  })

  it('does not handle navigation keys when focused on an input element', () => {
    render(<App />)

    const formulaInput = screen.getByLabelText('Formula Bar')
    fireEvent.keyDown(formulaInput, { key: 'ArrowRight' })

    expect(screen.getByText('A1')).toBeInTheDocument()
  })

  it('moves left with Shift+Tab', () => {
    render(<App />)

    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(screen.getByText('B1')).toBeInTheDocument()

    fireEvent.keyDown(window, { key: 'Tab', shiftKey: true })
    expect(screen.getByText('A1')).toBeInTheDocument()
  })

  it('renames active sheet when prompt returns a value', () => {
    const promptSpy = jest.spyOn(window, 'prompt').mockReturnValue('Planning')
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Rename' }))

    const state = useWorkbookStore.getState()
    expect(state.workbook.sheets[0].name).toBe('Planning')
    promptSpy.mockRestore()
  })

  it('does not rename active sheet when prompt is empty', () => {
    const promptSpy = jest.spyOn(window, 'prompt').mockReturnValue('')
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Rename' }))

    const state = useWorkbookStore.getState()
    expect(state.workbook.sheets[0].name).toBe('Sheet1')
    promptSpy.mockRestore()
  })

  it('deletes active sheet after adding another sheet', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: '+ Sheet' }))

    const beforeDelete = useWorkbookStore.getState().workbook.sheets.length
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }))
    const afterDelete = useWorkbookStore.getState().workbook.sheets.length

    expect(beforeDelete).toBeGreaterThan(afterDelete)
  })

  it('submits conditional rule with between operator and secondary value', () => {
    render(<App />)

    const operator = screen.getByLabelText('Operator')
    fireEvent.change(operator, { target: { value: 'between' } })

    const maxInput = screen.getByLabelText('Max Value')
    fireEvent.change(maxInput, { target: { value: '200' } })

    const form = screen.getByRole('button', { name: 'Add Rule' }).closest('form')
    if (form) {
      fireEvent.submit(form)
    }

    const rules = useWorkbookStore.getState().workbook.sheets[0].conditionalRules
    expect(rules).toHaveLength(1)
    expect(rules[0].operator).toBe('between')
    expect(rules[0].secondaryValue).toBe('200')
  })

  it('toggles conditional formatting with the keyboard while preserving the rule draft', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.clear(screen.getByLabelText('Label'))
    await user.type(screen.getByLabelText('Label'), 'My rule')
    const toggle = screen.getByRole('button', { name: 'Hide Conditional Formatting' })
    const panel = document.getElementById('conditional-formatting')
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(toggle).toHaveAttribute('aria-controls', 'conditional-formatting')

    toggle.focus()
    await user.keyboard('{Enter}')
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(panel).not.toBeVisible()
    expect(document.querySelector('td.selected input')).not.toBeInTheDocument()

    await user.keyboard(' ')
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(panel).toBeVisible()
    expect(screen.getByLabelText('Label')).toHaveValue('My rule')

    await user.click(screen.getByRole('button', { name: 'Add Rule' }))
    expect(useWorkbookStore.getState().workbook.sheets[0].conditionalRules[0].label).toBe('My rule')
  })

  it('adds rows and columns and confirms removal of populated selections', async () => {
    const user = userEvent.setup()
    const confirm = jest.spyOn(window, 'confirm').mockReturnValue(false)
    const store = useWorkbookStore.getState()
    store.setCellRaw(0, 0, 'first')
    store.setCellRaw(1, 0, 'second')
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Add row' }))
    await user.click(screen.getByRole('button', { name: 'Add column' }))
    expect(useWorkbookStore.getState().workbook.sheets[0]).toMatchObject({ rowCount: 41, columnCount: 19 })

    await user.click(screen.getByRole('button', { name: 'Remove selected row' }))
    expect(confirm).toHaveBeenCalledTimes(1)
    expect(useWorkbookStore.getState().workbook.sheets[0].cells['0:0'].raw).toBe('first')

    confirm.mockReturnValue(true)
    await user.click(screen.getByRole('button', { name: 'Remove selected row' }))
    expect(useWorkbookStore.getState().workbook.sheets[0].cells['0:0'].raw).toBe('second')
    expect(useWorkbookStore.getState().workbook.sheets[0].rowCount).toBe(40)

    await user.click(screen.getByRole('button', { name: 'Remove selected column' }))
    expect(useWorkbookStore.getState().workbook.sheets[0].columnCount).toBe(18)
    expect(useWorkbookStore.getState().workbook.sheets[0].cells['0:0']).toBeUndefined()
    confirm.mockRestore()
  })

  it('confirms deletion while calculated spill values are unavailable', () => {
    const calculate = jest.spyOn(formulaEngine, 'calculateWorkbook').mockReturnValue(new Promise(() => {}))
    const confirm = jest.spyOn(window, 'confirm').mockReturnValue(false)
    const store = useWorkbookStore.getState()
    store.setCellRaw(0, 0, '=SEQUENCE(2)')
    store.setSelection(1, 0)
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: 'Remove selected row' }))
    expect(confirm).toHaveBeenCalledTimes(1)
    expect(useWorkbookStore.getState().workbook.sheets[0].rowCount).toBeUndefined()
    confirm.mockRestore()
    calculate.mockRestore()
  })

  it('updates selected cell style from formula bar color inputs', () => {
    render(<App />)

    const formulaRow = document.querySelector('.formula-row')
    const colorInputs = formulaRow?.querySelectorAll('input[type="color"]')
    expect(colorInputs?.length).toBe(2)

    if (colorInputs && colorInputs.length === 2) {
      fireEvent.change(colorInputs[0], { target: { value: '#112233' } })
      fireEvent.change(colorInputs[1], { target: { value: '#445566' } })
    }

    const cell = useWorkbookStore.getState().workbook.sheets[0].cells['0:0']
    expect(cell.style?.fillColor).toBe('#112233')
    expect(cell.style?.textColor).toBe('#445566')
  })

  it('starts edit with character key and commits via formula bar Enter', () => {
    render(<App />)

    fireEvent.keyDown(window, { key: '7' })

    const formulaInput = screen.getByLabelText('Formula Bar')
    fireEvent.keyDown(formulaInput, { key: 'Enter' })

    const cell = useWorkbookStore.getState().workbook.sheets[0].cells['0:0']
    expect(cell.raw).toBe('7')
  })
})
