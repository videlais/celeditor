import {
  calculateEffectiveStyle,
  calculateWorkbook,
  createEmptyWorkbook,
  parseRange,
  toCellKey,
} from './spreadsheet'

describe('spreadsheet helpers', () => {
  it('parses A1 style ranges', () => {
    const range = parseRange('B2:D4')
    expect(range).not.toBeNull()
    expect(range?.start).toEqual({ row: 1, col: 1 })
    expect(range?.end).toEqual({ row: 3, col: 3 })
  })

  it('calculates workbook formulas', () => {
    const workbook = createEmptyWorkbook('Test')
    const sheet = workbook.sheets[0]

    sheet.cells[toCellKey(0, 0)] = { raw: '2' }
    sheet.cells[toCellKey(0, 1)] = { raw: '3' }
    sheet.cells[toCellKey(0, 2)] = { raw: '=A1+B1' }

    const values = calculateWorkbook(workbook).get(sheet.id)
    expect(values?.[0]?.[2]).toBe('5')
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
