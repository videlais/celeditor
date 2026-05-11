type FormulaBarProps = {
  selectedLabel: string
  formulaDraft: string
  fillColor: string
  textColor: string
  onFormulaDraftChange: (value: string) => void
  onCommit: () => void
  onFillChange: (value: string) => void
  onTextColorChange: (value: string) => void
}

export function FormulaBar({
  selectedLabel,
  formulaDraft,
  fillColor,
  textColor,
  onFormulaDraftChange,
  onCommit,
  onFillChange,
  onTextColorChange,
}: FormulaBarProps) {
  return (
    <section className="formula-row">
      <span className="selected-label">{selectedLabel}</span>
      <input
        value={formulaDraft}
        onChange={(event) => onFormulaDraftChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            onCommit()
          }
        }}
        onBlur={onCommit}
        placeholder="Type a value or formula starting with ="
        aria-label="Formula Bar"
      />
      <label>
        Fill
        <input type="color" value={fillColor} onChange={(event) => onFillChange(event.target.value)} />
      </label>
      <label>
        Text
        <input type="color" value={textColor} onChange={(event) => onTextColorChange(event.target.value)} />
      </label>
    </section>
  )
}
