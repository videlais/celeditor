import { fireEvent, render, screen } from '@testing-library/react'
import { FormulaBar } from './FormulaBar'

describe('FormulaBar', () => {
  it('commits value on Enter', () => {
    const onCommit = jest.fn()
    const onChange = jest.fn()

    render(
      <FormulaBar
        selectedLabel="A1"
        formulaDraft="=1+1"
        fillColor="#ffffff"
        textColor="#000000"
        onFormulaDraftChange={onChange}
        onCommit={onCommit}
        onFillChange={jest.fn()}
        onTextColorChange={jest.fn()}
      />,
    )

    const input = screen.getByLabelText('Formula Bar')
    fireEvent.keyDown(input, { key: 'Enter' })

    expect(onCommit).toHaveBeenCalledTimes(1)
  })
})
