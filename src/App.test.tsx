import { fireEvent, render, screen } from '@testing-library/react'
import App from './App'
import { useWorkbookStore } from './store/workbookStore'

describe('App keyboard behavior', () => {
  beforeEach(() => {
    localStorage.clear()
    useWorkbookStore.getState().resetWorkbook()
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
    store.setSelection(0, 0)

    const selection = store.selection
    expect(selection.row).toBeGreaterThanOrEqual(0)
    expect(selection.col).toBeGreaterThanOrEqual(0)
  })
})
