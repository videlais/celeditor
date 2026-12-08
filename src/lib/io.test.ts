import { exportWorkbook, importWorkbook } from './io'
import { createEmptyWorkbook, toCellKey } from './spreadsheet'

const mockRead = jest.fn()
const mockWriteFile = jest.fn()
const mockBookNew = jest.fn(() => ({ SheetNames: [], Sheets: {} }))
const mockBookAppendSheet = jest.fn()
const mockSheetToCsv = jest.fn(() => 'a,b\n1,2')

jest.mock('xlsx', () => ({
  read: (...args: unknown[]) => mockRead(...args),
  writeFile: (...args: unknown[]) => mockWriteFile(...args),
  utils: {
    decode_range: jest.fn(() => ({ s: { r: 0, c: 0 }, e: { r: 0, c: 2 } })),
    encode_cell: jest.fn(({ r, c }: { r: number; c: number }) => {
      const columns = ['A', 'B', 'C', 'D']
      return `${columns[c]}${r + 1}`
    }),
    sheet_to_csv: () => mockSheetToCsv(),
    book_new: () => mockBookNew(),
    book_append_sheet: (...args: unknown[]) => mockBookAppendSheet(...args),
    encode_range: jest.fn(() => 'A1:C1'),
  },
}))

describe('io import/export', () => {
  afterEach(() => {
    jest.restoreAllMocks()
    mockRead.mockReset()
    mockWriteFile.mockReset()
    mockBookNew.mockClear()
    mockBookAppendSheet.mockClear()
    mockSheetToCsv.mockClear()
  })

  it('imports workbook values and formulas from xlsx array data', async () => {
    mockRead.mockReturnValue({
      SheetNames: ['SheetA'],
      Sheets: {
        SheetA: {
          '!ref': 'A1:C1',
          A1: { v: 1 },
          B1: { v: 2 },
          C1: { f: 'A1+B1' },
        },
      },
    })

    const file = {
      name: 'sample.xlsx',
      arrayBuffer: async () => new ArrayBuffer(8),
    } as unknown as File

    const imported = await importWorkbook(file)

    expect(imported.title).toBe('sample')
    expect(imported.sheets).toHaveLength(1)
    expect(imported.sheets[0].cells[toCellKey(0, 0)]?.raw).toBe('1')
    expect(imported.sheets[0].cells[toCellKey(0, 2)]?.raw).toBe('=A1+B1')
  })

  it('returns an empty workbook structure when imported workbook has no sheets', async () => {
    mockRead.mockReturnValue({
      SheetNames: [],
      Sheets: {},
    })

    const file = {
      name: 'empty.xlsx',
      arrayBuffer: async () => new ArrayBuffer(8),
    } as unknown as File

    const imported = await importWorkbook(file)

    expect(imported.title).toBe('empty')
    expect(imported.sheets.length).toBeGreaterThan(0)
    expect(imported.sheets[0].name).toBe('Sheet1')
  })

  it('omits empty and missing cells when importing a sparse worksheet', async () => {
    mockRead.mockReturnValue({
      SheetNames: ['Sparse', 'Empty'],
      Sheets: { Sparse: { '!ref': 'A1:C1', A1: { v: null }, C1: { v: 'text' } }, Empty: {} },
    })
    const file = new File([], 'sparse.xlsx')
    Object.defineProperty(file, 'arrayBuffer', { value: async () => new ArrayBuffer(0) })
    const imported = await importWorkbook(file)
    expect(imported.sheets[0].cells).toEqual({ '0:2': { raw: 'text' } })
    expect(imported.sheets[1].cells).toEqual({})
  })

  it('exports formulas and text while skipping blank or invalid cells', () => {
    const workbook = createEmptyWorkbook('Mixed')
    workbook.sheets[0].cells = {
      '0:0': { raw: '=1+2' },
      '0:1': { raw: 'hello' },
      '0:2': { raw: '   ' },
      '-1:0': { raw: 'ignored' },
      'invalid:0': { raw: 'ignored' },
    }
    exportWorkbook(workbook, 'xlsx')
    expect(mockBookAppendSheet).toHaveBeenCalledWith(
      expect.any(Object),
      expect.objectContaining({ A1: { t: 'n', f: '1+2' }, B1: { t: 's', v: 'hello' } }),
      'Sheet1',
    )
    expect(mockBookAppendSheet.mock.calls[0][1]).not.toHaveProperty('C1')
  })

  it('exports active sheet as csv via browser download APIs', () => {
    const workbook = createEmptyWorkbook('Report')
    workbook.sheets[0].cells[toCellKey(0, 0)] = { raw: '12' }

    const click = jest.fn()
    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      writable: true,
      value: jest.fn(() => 'blob:csv'),
    })
    Object.defineProperty(URL, 'revokeObjectURL', {
      configurable: true,
      writable: true,
      value: jest.fn(),
    })

    const originalCreateElement = document.createElement.bind(document)
    jest.spyOn(document, 'createElement').mockImplementation(((tagName: string) => {
      if (tagName === 'a') {
        return {
          click,
          href: '',
          download: '',
        } as unknown as HTMLAnchorElement
      }
      return originalCreateElement(tagName)
    }) as typeof document.createElement)

    exportWorkbook(workbook, 'csv')

    expect(URL.createObjectURL).toHaveBeenCalled()
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:csv')
    expect(click).toHaveBeenCalledTimes(1)
    expect(mockWriteFile).not.toHaveBeenCalled()
  })

  it('exports workbook as xlsx and ods using XLSX.writeFile', () => {
    const workbook = createEmptyWorkbook('Financials')
    workbook.sheets[0].cells[toCellKey(0, 0)] = { raw: '100' }

    exportWorkbook(workbook, 'xlsx')
    exportWorkbook(workbook, 'ods')

    expect(mockWriteFile).toHaveBeenNthCalledWith(
      1,
      expect.any(Object),
      'Financials.xlsx',
      expect.objectContaining({ bookType: 'xlsx' }),
    )
    expect(mockWriteFile).toHaveBeenNthCalledWith(
      2,
      expect.any(Object),
      'Financials.ods',
      expect.objectContaining({ bookType: 'ods' }),
    )
  })
})
