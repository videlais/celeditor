import * as XLSX from 'xlsx'
import { exportWorkbook, importWorkbook } from './io'
import { createEmptyWorkbook, toCellKey } from './spreadsheet'

jest.mock('xlsx', () => ({
  ...jest.requireActual<typeof import('xlsx')>('xlsx'),
  __esModule: true,
  writeFile: jest.fn(),
}))

describe('SheetJS integration', () => {
  afterEach(() => {
    jest.restoreAllMocks()
    jest.clearAllMocks()
  })

  it.each(['xlsx', 'ods'] as const)('exports and imports a %s workbook', async (format) => {
    const workbook = createEmptyWorkbook('Report')
    workbook.sheets[0].cells[toCellKey(0, 0)] = { raw: '42' }
    workbook.sheets[0].cells[toCellKey(0, 1)] = { raw: 'Hello' }

    let content: ArrayBuffer | undefined
    const writeFile = jest.spyOn(XLSX, 'writeFile').mockImplementation((sheet, filename, options) => {
      expect(filename).toBe(`Report.${format}`)
      expect(options).toEqual({ bookType: format })
      content = XLSX.write(sheet, { bookType: format, type: 'array' })
    })

    exportWorkbook(workbook, format)
    expect(writeFile).toHaveBeenCalledTimes(1)
    expect(content).toBeDefined()

    const file = new File([], `Report.${format}`)
    Object.defineProperty(file, 'arrayBuffer', { value: async () => content })
    const imported = await importWorkbook(file)

    expect(imported.title).toBe('Report')
    expect(imported.sheets[0].cells[toCellKey(0, 0)]?.raw).toBe('42')
    expect(imported.sheets[0].cells[toCellKey(0, 1)]?.raw).toBe('Hello')
  })

  it('imports CSV and exports the active sheet as CSV', async () => {
    const content = Uint8Array.from('42,Hello', (character) => character.charCodeAt(0)).buffer
    const file = new File([], 'Report.csv')
    Object.defineProperty(file, 'arrayBuffer', { value: async () => content })
    const workbook = await importWorkbook(file)

    expect(workbook.sheets[0].cells[toCellKey(0, 0)]?.raw).toBe('42')
    expect(workbook.sheets[0].cells[toCellKey(0, 1)]?.raw).toBe('Hello')

    let downloaded: Blob | undefined
    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      value: jest.fn((blob: Blob) => {
        downloaded = blob
        return 'blob:csv'
      }),
    })
    Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: jest.fn() })
    jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    exportWorkbook(workbook, 'csv')

    expect(downloaded).toBeDefined()
    const text = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.onerror = () => reject(reader.error)
      reader.readAsText(downloaded!)
    })
    expect(text).toBe('42,Hello')
  })
})
