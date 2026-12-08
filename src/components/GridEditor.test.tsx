import { render, screen, fireEvent } from '@testing-library/react'
import type { CellData } from '../types'
import { GridEditor } from './GridEditor'

describe('GridEditor', () => {
  const mockCells: Record<string, CellData> = {
    '0:0': { raw: '100' },
    '0:1': { raw: '=A1*2' },
    '1:0': { raw: 'Hello' },
  }

  const mockActiveValues = [
    ['100', '200', ''],
    ['Hello', '', ''],
  ]

  it('renders grid with correct dimensions', () => {
    const onSelectCell = jest.fn()
    const onStartEditCell = jest.fn()
    const onFormulaDraftChange = jest.fn()
    const onCommitFormula = jest.fn()
    const onCancelCellEdit = jest.fn()

    render(
      <GridEditor
        rows={2}
        cols={3}
        selection={{ row: 0, col: 0 }}
        cells={mockCells}
        activeValues={mockActiveValues}
        conditionalRules={[]}
        editingCell={null}
        formulaDraft=""
        onSelectCell={onSelectCell}
        onStartEditCell={onStartEditCell}
        onFormulaDraftChange={onFormulaDraftChange}
        onCommitFormula={onCommitFormula}
        onCancelCellEdit={onCancelCellEdit}
        onAddRow={jest.fn()}
        onAddColumn={jest.fn()}
        onRemoveRow={jest.fn()}
        onRemoveColumn={jest.fn()}
      />
    )

    const table = screen.getByRole('table')
    expect(table).toBeInTheDocument()

    // Check row headers
    expect(screen.getByText('1')).toBeInTheDocument()
    expect(screen.getByText('2')).toBeInTheDocument()

    // Check column headers
    const headers = screen.getAllByRole('columnheader')
    expect(headers.length).toBeGreaterThan(0)
  })

  it('displays calculated values in cells', () => {
    const onSelectCell = jest.fn()
    const onStartEditCell = jest.fn()
    const onFormulaDraftChange = jest.fn()
    const onCommitFormula = jest.fn()
    const onCancelCellEdit = jest.fn()

    render(
      <GridEditor
        rows={2}
        cols={3}
        selection={{ row: 0, col: 0 }}
        cells={mockCells}
        activeValues={mockActiveValues}
        conditionalRules={[]}
        editingCell={null}
        formulaDraft=""
        onSelectCell={onSelectCell}
        onStartEditCell={onStartEditCell}
        onFormulaDraftChange={onFormulaDraftChange}
        onCommitFormula={onCommitFormula}
        onCancelCellEdit={onCancelCellEdit}
        onAddRow={jest.fn()}
        onAddColumn={jest.fn()}
        onRemoveRow={jest.fn()}
        onRemoveColumn={jest.fn()}
      />
    )

    expect(screen.getByText('100')).toBeInTheDocument()
    expect(screen.getByText('200')).toBeInTheDocument()
    expect(screen.getByText('Hello')).toBeInTheDocument()
  })

  it('marks selected cell with selected class', () => {
    const onSelectCell = jest.fn()
    const onStartEditCell = jest.fn()
    const onFormulaDraftChange = jest.fn()
    const onCommitFormula = jest.fn()
    const onCancelCellEdit = jest.fn()

    const { container } = render(
      <GridEditor
        rows={2}
        cols={3}
        selection={{ row: 0, col: 1 }}
        cells={mockCells}
        activeValues={mockActiveValues}
        conditionalRules={[]}
        editingCell={null}
        formulaDraft=""
        onSelectCell={onSelectCell}
        onStartEditCell={onStartEditCell}
        onFormulaDraftChange={onFormulaDraftChange}
        onCommitFormula={onCommitFormula}
        onCancelCellEdit={onCancelCellEdit}
        onAddRow={jest.fn()}
        onAddColumn={jest.fn()}
        onRemoveRow={jest.fn()}
        onRemoveColumn={jest.fn()}
      />
    )

    const selectedCells = container.querySelectorAll('td.selected')
    expect(selectedCells.length).toBe(1)
  })

  it('renders table with correct structure', () => {
    const onSelectCell = jest.fn()
    const onStartEditCell = jest.fn()
    const onFormulaDraftChange = jest.fn()
    const onCommitFormula = jest.fn()
    const onCancelCellEdit = jest.fn()

    const { container } = render(
      <GridEditor
        rows={2}
        cols={3}
        selection={{ row: 0, col: 0 }}
        cells={mockCells}
        activeValues={mockActiveValues}
        conditionalRules={[]}
        editingCell={null}
        formulaDraft=""
        onSelectCell={onSelectCell}
        onStartEditCell={onStartEditCell}
        onFormulaDraftChange={onFormulaDraftChange}
        onCommitFormula={onCommitFormula}
        onCancelCellEdit={onCancelCellEdit}
        onAddRow={jest.fn()}
        onAddColumn={jest.fn()}
        onRemoveRow={jest.fn()}
        onRemoveColumn={jest.fn()}
      />
    )

    const table = container.querySelector('table')
    expect(table).toBeInTheDocument()
  })

  it('double-click on cell triggers onStartEditCell', () => {
    const onSelectCell = jest.fn()
    const onStartEditCell = jest.fn()
    const onFormulaDraftChange = jest.fn()
    const onCommitFormula = jest.fn()
    const onCancelCellEdit = jest.fn()

    const { container } = render(
      <GridEditor
        rows={2}
        cols={3}
        selection={{ row: 0, col: 0 }}
        cells={mockCells}
        activeValues={mockActiveValues}
        conditionalRules={[]}
        editingCell={null}
        formulaDraft=""
        onSelectCell={onSelectCell}
        onStartEditCell={onStartEditCell}
        onFormulaDraftChange={onFormulaDraftChange}
        onCommitFormula={onCommitFormula}
        onCancelCellEdit={onCancelCellEdit}
        onAddRow={jest.fn()}
        onAddColumn={jest.fn()}
        onRemoveRow={jest.fn()}
        onRemoveColumn={jest.fn()}
      />
    )

    const tbody = container.querySelector('tbody')
    const firstDataCell = tbody?.querySelector('tr:first-child td')
    if (firstDataCell) {
      fireEvent.doubleClick(firstDataCell)
    }

    expect(onStartEditCell).toHaveBeenCalled()
  })

  it('applies cell styles from conditional rules', () => {
    const onSelectCell = jest.fn()
    const onStartEditCell = jest.fn()
    const onFormulaDraftChange = jest.fn()
    const onCommitFormula = jest.fn()
    const onCancelCellEdit = jest.fn()

    const { container } = render(
      <GridEditor
        rows={2}
        cols={3}
        selection={{ row: 0, col: 0 }}
        cells={mockCells}
        activeValues={mockActiveValues}
        conditionalRules={[
          {
            id: 'rule-1',
            label: 'Red',
            range: 'A1:B2',
            operator: 'gt' as const,
            value: '50',
            secondaryValue: '',
            fillColor: '#FF0000',
            textColor: '#FFFFFF',
          },
        ]}
        editingCell={null}
        formulaDraft=""
        onSelectCell={onSelectCell}
        onStartEditCell={onStartEditCell}
        onFormulaDraftChange={onFormulaDraftChange}
        onCommitFormula={onCommitFormula}
        onCancelCellEdit={onCancelCellEdit}
        onAddRow={jest.fn()}
        onAddColumn={jest.fn()}
        onRemoveRow={jest.fn()}
        onRemoveColumn={jest.fn()}
      />
    )

    const cells = container.querySelectorAll('td[style]')
    expect(cells.length).toBeGreaterThan(0)
  })

  it('handles empty cells gracefully', () => {
    const onSelectCell = jest.fn()
    const onStartEditCell = jest.fn()
    const onFormulaDraftChange = jest.fn()
    const onCommitFormula = jest.fn()
    const onCancelCellEdit = jest.fn()

    const { container } = render(
      <GridEditor
        rows={2}
        cols={3}
        selection={{ row: 1, col: 1 }}
        cells={mockCells}
        activeValues={mockActiveValues}
        conditionalRules={[]}
        editingCell={null}
        formulaDraft=""
        onSelectCell={onSelectCell}
        onStartEditCell={onStartEditCell}
        onFormulaDraftChange={onFormulaDraftChange}
        onCommitFormula={onCommitFormula}
        onCancelCellEdit={onCancelCellEdit}
        onAddRow={jest.fn()}
        onAddColumn={jest.fn()}
        onRemoveRow={jest.fn()}
        onRemoveColumn={jest.fn()}
      />
    )

    const tbody = container.querySelector('tbody')
    const cells = tbody?.querySelectorAll('td')
    expect(cells && cells.length > 0).toBe(true)
  })

  it('shows double-click enters edit mode', () => {
    const onSelectCell = jest.fn()
    const onStartEditCell = jest.fn()
    const onFormulaDraftChange = jest.fn()
    const onCommitFormula = jest.fn()
    const onCancelCellEdit = jest.fn()

    const { container } = render(
      <GridEditor
        rows={2}
        cols={3}
        selection={{ row: 0, col: 0 }}
        cells={mockCells}
        activeValues={mockActiveValues}
        conditionalRules={[]}
        editingCell={null}
        formulaDraft=""
        onSelectCell={onSelectCell}
        onStartEditCell={onStartEditCell}
        onFormulaDraftChange={onFormulaDraftChange}
        onCommitFormula={onCommitFormula}
        onCancelCellEdit={onCancelCellEdit}
        onAddRow={jest.fn()}
        onAddColumn={jest.fn()}
        onRemoveRow={jest.fn()}
        onRemoveColumn={jest.fn()}
      />
    )

    const tbody = container.querySelector('tbody')
    const firstDataCell = tbody?.querySelector('tr:first-child td')
    if (firstDataCell) {
      fireEvent.doubleClick(firstDataCell)
    }

    expect(onStartEditCell).toHaveBeenCalled()
  })

  it('calls onSelectCell when clicked', () => {
    const onSelectCell = jest.fn()

    const { container } = render(
      <GridEditor
        rows={2}
        cols={3}
        selection={{ row: 0, col: 0 }}
        cells={mockCells}
        activeValues={mockActiveValues}
        conditionalRules={[]}
        editingCell={null}
        formulaDraft=""
        onSelectCell={onSelectCell}
        onStartEditCell={jest.fn()}
        onFormulaDraftChange={jest.fn()}
        onCommitFormula={jest.fn()}
        onCancelCellEdit={jest.fn()}
        onAddRow={jest.fn()}
        onAddColumn={jest.fn()}
        onRemoveRow={jest.fn()}
        onRemoveColumn={jest.fn()}
      />
    )

    const firstDataCell = container.querySelector('tbody tr:first-child td')
    if (firstDataCell) {
      fireEvent.click(firstDataCell)
    }

    expect(onSelectCell).toHaveBeenCalledWith(0, 0)
  })

  it('renders input and handles edit callbacks', () => {
    const onFormulaDraftChange = jest.fn()
    const onCommitFormula = jest.fn()
    const onCancelCellEdit = jest.fn()

    const { container } = render(
      <GridEditor
        rows={2}
        cols={3}
        selection={{ row: 0, col: 0 }}
        cells={mockCells}
        activeValues={mockActiveValues}
        conditionalRules={[]}
        editingCell="0:0"
        formulaDraft="100"
        onSelectCell={jest.fn()}
        onStartEditCell={jest.fn()}
        onFormulaDraftChange={onFormulaDraftChange}
        onCommitFormula={onCommitFormula}
        onCancelCellEdit={onCancelCellEdit}
        onAddRow={jest.fn()}
        onAddColumn={jest.fn()}
        onRemoveRow={jest.fn()}
        onRemoveColumn={jest.fn()}
      />
    )

    const input = container.querySelector('tbody tr:first-child td input')
    expect(input).toBeInTheDocument()

    if (input) {
      fireEvent.change(input, { target: { value: '101' } })
      fireEvent.keyDown(input, { key: 'Enter' })
      fireEvent.keyDown(input, { key: 'Escape' })
      fireEvent.blur(input)
    }

    expect(onFormulaDraftChange).toHaveBeenCalledWith('101')
    expect(onCommitFormula).toHaveBeenCalled()
    expect(onCancelCellEdit).toHaveBeenCalledWith('100')
  })
})
