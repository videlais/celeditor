import {
  buildSheetInputMatrix,
  calculateEffectiveStyle,
  createEmptyWorkbook,
  getSheetBounds,
  isCellInRange,
  labelForCell,
  parseCellAddress,
  parseRange,
  toCellKey,
} from './spreadsheet'
import { calculateWorkbook } from './formula'
import type { ConditionalOperator, ConditionalRule } from '../types'

describe('spreadsheet helpers', () => {
  it('parses A1 style ranges', () => {
    const range = parseRange('B2:D4')
    expect(range).not.toBeNull()
    expect(range?.start).toEqual({ row: 1, col: 1 })
    expect(range?.end).toEqual({ row: 3, col: 3 })
  })

  it('normalizes reversed ranges and rejects malformed addresses', () => {
    expect(labelForCell(9, 27)).toBe('AB10')
    expect(parseCellAddress(' ab10 ')).toEqual({ row: 9, col: 27 })
    expect(parseRange('D4:B2')).toEqual({ start: { row: 1, col: 1 }, end: { row: 3, col: 3 } })
    expect(parseRange('A1:B2:C3')).toBeNull()
    expect(parseRange('A1:invalid')).toBeNull()
    expect(isCellInRange(0, 0, 'not a range')).toBe(false)
  })

  it('builds a typed matrix using the sheet bounds and skips invalid coordinates', () => {
    const sheet = createEmptyWorkbook().sheets[0]
    sheet.rowCount = 2
    sheet.columnCount = 2
    sheet.cells = {
      '0:0': { raw: ' TRUE ' },
      '0:1': { raw: 'false' },
      '1:0': { raw: '-2.5' },
      '1:1': { raw: '=A1' },
      '2:2': { raw: ' text ' },
      'invalid:0': { raw: 'ignored' },
      '-1:0': { raw: 'ignored' },
    }
    expect(getSheetBounds(sheet)).toEqual({ rows: 3, cols: 3 })
    expect(buildSheetInputMatrix(sheet)).toEqual([
      [true, false, null],
      [-2.5, '=A1', null],
      [null, null, 'text'],
    ])
  })

  it.each([
    ['lt', '4', '5', undefined, true],
    ['lt', 'bad', '5', undefined, false],
    ['eq', 'yes', 'yes', undefined, true],
    ['eq', 'Yes', 'yes', undefined, false],
    ['between', '5', '5', '10', true],
    ['between', '11', '5', '10', false],
    ['contains', 'Hello World', 'WORLD', undefined, true],
    ['contains', 'Hello', 'other', undefined, false],
  ] as [ConditionalOperator, string, string, string | undefined, boolean][])(
    'evaluates %s formatting for %s against %s',
    (operator, value, compare, secondaryValue, matches) => {
      const rule: ConditionalRule = {
        id: 'rule', label: 'rule', range: 'B2:C3', operator,
        value: compare, secondaryValue, fillColor: '#ff0000',
      }
      const cell = { raw: value, style: { fillColor: '#ffffff', textColor: '#000000' } }
      expect(calculateEffectiveStyle(1, 1, cell, value, [rule])).toEqual({
        fillColor: matches ? '#ff0000' : '#ffffff',
        textColor: '#000000',
      })
      expect(calculateEffectiveStyle(0, 0, cell, value, [rule])).toEqual(cell.style)
    },
  )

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
