import { fireEvent, render, screen } from '@testing-library/react'
import { SheetTabs } from './SheetTabs'

describe('SheetTabs', () => {
  it('activates selected sheet and handles add action', () => {
    const onActivate = jest.fn()
    const onAddSheet = jest.fn()

    render(
      <SheetTabs
        sheets={[
          { id: 'sheet-1', name: 'Sheet1' },
          { id: 'sheet-2', name: 'Sheet2' },
        ]}
        activeSheetId="sheet-1"
        onActivate={onActivate}
        onAddSheet={onAddSheet}
        onRename={jest.fn()}
        onDelete={jest.fn()}
      />,
    )

    fireEvent.click(screen.getByText('Sheet2'))
    fireEvent.click(screen.getByText('+ Sheet'))

    expect(onActivate).toHaveBeenCalledWith('sheet-2')
    expect(onAddSheet).toHaveBeenCalledTimes(1)
  })
})
