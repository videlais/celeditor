import { calculateEffectiveStyle, labelForCell, toCellKey } from '../lib/spreadsheet'
import type { CellData, ConditionalRule } from '../types'

type GridEditorProps = {
  rows: number
  cols: number
  selection: { row: number; col: number }
  cells: Record<string, CellData>
  activeValues: string[][]
  conditionalRules: ConditionalRule[]
  editingCell: string | null
  formulaDraft: string
  onSelectCell: (row: number, col: number) => void
  onStartEditCell: (row: number, col: number, key: string, raw: string) => void
  onFormulaDraftChange: (value: string) => void
  onCommitFormula: () => void
  onCancelCellEdit: (raw: string) => void
  onAddRow: () => void
  onAddColumn: () => void
  onRemoveRow: () => void
  onRemoveColumn: () => void
}

export function GridEditor({
  rows,
  cols,
  selection,
  cells,
  activeValues,
  conditionalRules,
  editingCell,
  formulaDraft,
  onSelectCell,
  onStartEditCell,
  onFormulaDraftChange,
  onCommitFormula,
  onCancelCellEdit,
  onAddRow,
  onAddColumn,
  onRemoveRow,
  onRemoveColumn,
}: GridEditorProps) {
  return (
    <section className="grid-panel">
      <div className="grid-actions">
        <button type="button" onClick={onRemoveRow} disabled={rows <= 1}>Remove selected row</button>
        <button type="button" onClick={onRemoveColumn} disabled={cols <= 1}>Remove selected column</button>
      </div>
      <div className="grid-scroll" tabIndex={0}>
        <table className="sheet-grid">
          <thead>
            <tr>
              <th className="corner">#</th>
              {Array.from({ length: cols }, (_, col) => (
                <th key={`head-${col}`}>{labelForCell(0, col).replace('1', '')}</th>
              ))}
              <th><button type="button" aria-label="Add column" onClick={onAddColumn}>+</button></th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rows }, (_, row) => (
              <tr key={`row-${row}`}>
                <th>{row + 1}</th>
                {Array.from({ length: cols }, (_, col) => {
                  const key = toCellKey(row, col)
                  const cell = cells[key]
                  const calculatedValue = activeValues[row]?.[col] ?? ''
                  const style = calculateEffectiveStyle(row, col, cell, calculatedValue, conditionalRules)
                  const isSelected = selection.row === row && selection.col === col
                  const isEditing = editingCell === key

                  return (
                    <td
                      key={key}
                      className={isSelected ? 'selected' : ''}
                      style={{
                        backgroundColor: style.fillColor,
                        color: style.textColor,
                      }}
                      onClick={() => onSelectCell(row, col)}
                      onDoubleClick={() => onStartEditCell(row, col, key, cell?.raw ?? '')}
                    >
                      {isEditing ? (
                        <input
                          autoFocus
                          value={formulaDraft}
                          onChange={(event) => onFormulaDraftChange(event.target.value)}
                          onBlur={onCommitFormula}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter') {
                              onCommitFormula()
                            }
                            if (event.key === 'Escape') {
                              onCancelCellEdit(cell?.raw ?? '')
                            }
                          }}
                        />
                      ) : (
                        <span>{calculatedValue}</span>
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
            <tr><th><button type="button" aria-label="Add row" onClick={onAddRow}>+</button></th></tr>
          </tbody>
        </table>
      </div>
    </section>
  )
}
