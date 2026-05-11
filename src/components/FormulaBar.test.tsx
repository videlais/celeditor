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

  it('calls onFormulaDraftChange when typing', () => {
    const onChange = jest.fn()

    render(
      <FormulaBar
        selectedLabel="A1"
        formulaDraft=""
        fillColor="#ffffff"
        textColor="#000000"
        onFormulaDraftChange={onChange}
        onCommit={jest.fn()}
        onFillChange={jest.fn()}
        onTextColorChange={jest.fn()}
      />,
    )

    const input = screen.getByLabelText('Formula Bar')
    fireEvent.change(input, { target: { value: '=SUM(A1:A4)' } })

    expect(onChange).toHaveBeenCalledWith('=SUM(A1:A4)')
  })

  it('commits value on blur', () => {
    const onCommit = jest.fn()

    render(
      <FormulaBar
        selectedLabel="B2"
        formulaDraft="42"
        fillColor="#ffffff"
        textColor="#000000"
        onFormulaDraftChange={jest.fn()}
        onCommit={onCommit}
        onFillChange={jest.fn()}
        onTextColorChange={jest.fn()}
      />,
    )

    fireEvent.blur(screen.getByLabelText('Formula Bar'))
    expect(onCommit).toHaveBeenCalledTimes(1)
  })

  it('calls fill and text color handlers', () => {
    const onFillChange = jest.fn()
    const onTextColorChange = jest.fn()

    const { container } = render(
      <FormulaBar
        selectedLabel="C3"
        formulaDraft=""
        fillColor="#ffffff"
        textColor="#000000"
        onFormulaDraftChange={jest.fn()}
        onCommit={jest.fn()}
        onFillChange={onFillChange}
        onTextColorChange={onTextColorChange}
      />,
    )

    const colorInputs = container.querySelectorAll('input[type="color"]')
    expect(colorInputs.length).toBe(2)

    fireEvent.change(colorInputs[0], { target: { value: '#ff0000' } })
    fireEvent.change(colorInputs[1], { target: { value: '#00ff00' } })

    expect(onFillChange).toHaveBeenCalledWith('#ff0000')
    expect(onTextColorChange).toHaveBeenCalledWith('#00ff00')
  })
})
