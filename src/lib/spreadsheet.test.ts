import {
  calculateEffectiveStyle,
  createEmptyWorkbook,
  parseRange,
  toCellKey,
} from './spreadsheet'
import { calculateWorkbook } from './formula'

describe('spreadsheet helpers', () => {
  it('parses A1 style ranges', () => {
    const range = parseRange('B2:D4')
    expect(range).not.toBeNull()
    expect(range?.start).toEqual({ row: 1, col: 1 })
    expect(range?.end).toEqual({ row: 3, col: 3 })
  })

  it('calculates workbook formulas', async () => {
    const workbook = createEmptyWorkbook('Test')
    const sheet = workbook.sheets[0]

    sheet.cells[toCellKey(0, 0)] = { raw: '2' }
    sheet.cells[toCellKey(0, 1)] = { raw: '3' }
    sheet.cells[toCellKey(0, 2)] = { raw: '=A1+B1' }

    const values = (await calculateWorkbook(workbook)).get(sheet.id)
    expect(values?.[0]?.[2]).toBe('5')
  })

  it('calculates functions and cross-sheet formulas', async () => {
    const workbook = createEmptyWorkbook('Test')
    const first = workbook.sheets[0]
    first.cells['0:0'] = { raw: '2' }
    first.cells['1:0'] = { raw: '3' }
    const second = { ...first, id: 'second', name: 'Sheet2', cells: { '0:0': { raw: '=SUM(Sheet1!A1:A2)' } } }
    workbook.sheets.push(second)

    const values = await calculateWorkbook(workbook)
    expect(values.get(second.id)?.[0]?.[0]).toBe('5')
  })

  it('calculates an empty workbook', async () => {
    const workbook = createEmptyWorkbook('Test')
    const values = await calculateWorkbook(workbook)
    expect(values.get(workbook.activeSheetId)?.[0]?.[0]).toBe('')
  })

  it('calculates spilled values within the grid', async () => {
    const workbook = createEmptyWorkbook('Test')
    workbook.sheets[0].cells['0:0'] = { raw: '=SEQUENCE(4)' }
    const values = (await calculateWorkbook(workbook)).get(workbook.activeSheetId)
    expect(values?.[3]?.[0]).toBe('4')
  })

  it('applies conditional style rule when matching', () => {
    const style = calculateEffectiveStyle(
      0,
      0,
      { raw: '10', style: { fillColor: '#ffffff', textColor: '#000000' } },
      '10',
      [
        {
          id: 'rule-1',
          label: 'gt5',
          range: 'A1:A1',
          operator: 'gt',
          value: '5',
          fillColor: '#ffeecc',
          textColor: '#663300',
        },
      ],
    )

    expect(style.fillColor).toBe('#ffeecc')
    expect(style.textColor).toBe('#663300')
  })
})
