type SheetTab = {
  id: string
  name: string
}

type SheetTabsProps = {
  sheets: SheetTab[]
  activeSheetId: string
  onActivate: (sheetId: string) => void
  onAddSheet: () => void
  onRename: () => void
  onDelete: () => void
}

export function SheetTabs({ sheets, activeSheetId, onActivate, onAddSheet, onRename, onDelete }: SheetTabsProps) {
  return (
    <section className="sheet-tabs" aria-label="Sheet Tabs">
      {sheets.map((sheet) => (
        <button
          key={sheet.id}
          type="button"
          className={sheet.id === activeSheetId ? 'tab active' : 'tab'}
          onClick={() => onActivate(sheet.id)}
        >
          {sheet.name}
        </button>
      ))}
      <button type="button" className="tab add" onClick={onAddSheet}>
        + Sheet
      </button>
      <button type="button" onClick={onRename}>
        Rename
      </button>
      <button type="button" onClick={onDelete}>
        Delete
      </button>
    </section>
  )
}
