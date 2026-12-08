import { Univer } from '@univerjs/core'
import { FUniver } from '@univerjs/core/facade'
import { FWorkbook, FWorksheet } from '@univerjs/sheets/facade'
import { calculateWorkbook, removeSheetDimension } from './formula'
import { createEmptyWorkbook } from './spreadsheet'

describe('formula engine failure handling', () => {
  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('skips invalid coordinates while calculating valid cells', async () => {
    const workbook = createEmptyWorkbook()
    workbook.sheets[0].cells = {
      '-1:0': { raw: 'ignored' },
      'invalid:0': { raw: 'ignored' },
      '0:0': { raw: '2' },
      '0:1': { raw: '=A1+3' },
    }
    const values = await calculateWorkbook(workbook)
    expect(values.get(workbook.activeSheetId)?.[0].slice(0, 2)).toEqual(['2', '5'])
  })

  it('disposes the engine and propagates initialization failures', async () => {
    const error = new Error('facade initialization failed')
    jest.spyOn(FUniver, 'newAPI').mockImplementation(() => { throw error })
    const dispose = jest.spyOn(Univer.prototype, 'dispose')
    await expect(calculateWorkbook(createEmptyWorkbook())).rejects.toBe(error)
    expect(dispose).toHaveBeenCalledTimes(1)
  })

  it('disposes the engine when a calculated sheet cannot be found', async () => {
    jest.spyOn(FWorkbook.prototype, 'getSheetBySheetId').mockReturnValue(null)
    const dispose = jest.spyOn(Univer.prototype, 'dispose')
    await expect(calculateWorkbook(createEmptyWorkbook())).rejects.toThrow('Could not calculate sheet Sheet1.')
    expect(dispose).toHaveBeenCalledTimes(1)
  })

  it('rejects removal when the active sheet is missing', () => {
    const workbook = createEmptyWorkbook()
    workbook.activeSheetId = 'missing'
    expect(() => removeSheetDimension(workbook, 'row', 0)).toThrow('The active sheet could not be found.')
  })

  it('disposes the engine if the active sheet is missing from the engine', () => {
    jest.spyOn(FWorkbook.prototype, 'getSheetBySheetId').mockReturnValue(null)
    const dispose = jest.spyOn(Univer.prototype, 'dispose')
    expect(() => removeSheetDimension(createEmptyWorkbook(), 'row', 0))
      .toThrow('The active sheet could not be found in the formula engine.')
    expect(dispose).toHaveBeenCalledTimes(1)
  })

  it.each(['row', 'column'] as const)('rejects a silently unsuccessful %s deletion', (dimension) => {
    const method = dimension === 'row' ? 'deleteRow' : 'deleteColumn'
    jest.spyOn(FWorksheet.prototype, method).mockImplementation(function (this: FWorksheet) { return this })
    const workbook = createEmptyWorkbook()
    const original = JSON.stringify(workbook)
    const dispose = jest.spyOn(Univer.prototype, 'dispose')
    expect(() => removeSheetDimension(workbook, dimension, 0))
      .toThrow(`The formula engine could not remove the selected ${dimension}.`)
    expect(JSON.stringify(workbook)).toBe(original)
    expect(dispose).toHaveBeenCalledTimes(1)
  })

  it('rejects incomplete formula rewrites without modifying the input workbook', () => {
    const workbook = createEmptyWorkbook()
    workbook.sheets[0].cells['1:0'] = { raw: '=B2' }
    const original = JSON.stringify(workbook)
    const save = FWorkbook.prototype.save
    jest.spyOn(FWorkbook.prototype, 'save').mockImplementation(function (this: FWorkbook) {
      const snapshot = save.call(this)
      snapshot.sheets[workbook.activeSheetId].cellData = {}
      return snapshot
    })
    const dispose = jest.spyOn(Univer.prototype, 'dispose')
    expect(() => removeSheetDimension(workbook, 'row', 0))
      .toThrow('Could not update the formula in Sheet1!A1.')
    expect(JSON.stringify(workbook)).toBe(original)
    expect(dispose).toHaveBeenCalledTimes(1)
  })
})
