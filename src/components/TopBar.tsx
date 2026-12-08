import type { ChangeEvent, RefObject } from 'react'
import type { ExportFormat } from '../types'

type TopBarProps = {
  onNew: () => void
  onUploadClick: () => void
  onDownload: (format: ExportFormat) => void
  formattingOpen: boolean
  onToggleFormatting: () => void
  fileInputRef: RefObject<HTMLInputElement | null>
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => Promise<void>
}

export function TopBar({
  onNew,
  onUploadClick,
  onDownload,
  formattingOpen,
  onToggleFormatting,
  fileInputRef,
  onFileChange,
}: TopBarProps) {
  return (
    <header className="topbar">
      <div className="title-wrap">
        <h1>CelEditor</h1>
        <p>Single-page spreadsheet editor with formulas and color rules</p>
      </div>
      <div className="toolbar">
        <button type="button" onClick={onNew}>
          New
        </button>
        <button type="button" onClick={onUploadClick}>
          Upload
        </button>
        <button type="button" onClick={() => onDownload('xlsx')}>
          Download XLSX
        </button>
        <button type="button" onClick={() => onDownload('csv')}>
          Download CSV
        </button>
        <button type="button" onClick={() => onDownload('ods')}>
          Download ODS
        </button>
        <button
          type="button"
          aria-expanded={formattingOpen}
          aria-controls="conditional-formatting"
          onClick={onToggleFormatting}
        >
          {formattingOpen ? 'Hide' : 'Show'} Conditional Formatting
        </button>
        <input
          ref={fileInputRef}
          type="file"
          hidden
          accept=".xlsx,.csv,.ods"
          onChange={onFileChange}
        />
      </div>
    </header>
  )
}
