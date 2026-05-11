import { render, screen, fireEvent } from '@testing-library/react'
import type { ConditionalRule } from '../types'
import { ConditionalFormattingPanel } from './ConditionalFormattingPanel'

describe('ConditionalFormattingPanel', () => {
  const mockOperatorChoices = [
    { value: 'gt' as const, label: 'Greater Than' },
    { value: 'lt' as const, label: 'Less Than' },
    { value: 'eq' as const, label: 'Equal' },
    { value: 'between' as const, label: 'Between' },
    { value: 'contains' as const, label: 'Contains' },
  ]

  const mockDraft = {
    label: 'High Values',
    range: 'A1:A10',
    operator: 'gt' as const,
    value: '100',
    secondary: '',
    fillColor: '#FF0000',
    textColor: '#FFFFFF',
  }

  const mockRules: ConditionalRule[] = [
    {
      id: 'rule-1',
      label: 'Red Flag',
      range: 'B1:B10',
      operator: 'lt' as const,
      value: '50',
      secondaryValue: '',
      fillColor: '#FF0000',
      textColor: '#FFFFFF',
    },
  ]

  it('renders form with all input fields', () => {
    const onDraftChange = jest.fn()
    const onAddRule = jest.fn()
    const onRemoveRule = jest.fn()

    render(
      <ConditionalFormattingPanel
        operatorChoices={mockOperatorChoices}
        draft={mockDraft}
        rules={[]}
        onDraftChange={onDraftChange}
        onAddRule={onAddRule}
        onRemoveRule={onRemoveRule}
      />
    )

    expect(screen.getByDisplayValue('High Values')).toBeInTheDocument()
    expect(screen.getByDisplayValue('A1:A10')).toBeInTheDocument()
    expect(screen.getByDisplayValue('100')).toBeInTheDocument()
  })

  it('calls onDraftChange when label input changes', () => {
    const onDraftChange = jest.fn()
    const onAddRule = jest.fn()
    const onRemoveRule = jest.fn()

    render(
      <ConditionalFormattingPanel
        operatorChoices={mockOperatorChoices}
        draft={mockDraft}
        rules={[]}
        onDraftChange={onDraftChange}
        onAddRule={onAddRule}
        onRemoveRule={onRemoveRule}
      />
    )

    const labelInput = screen.getByDisplayValue('High Values') as HTMLInputElement
    fireEvent.change(labelInput, { target: { value: 'New Label' } })

    expect(onDraftChange).toHaveBeenCalledWith({ label: 'New Label' })
  })

  it('calls onDraftChange when range input changes', () => {
    const onDraftChange = jest.fn()
    const onAddRule = jest.fn()
    const onRemoveRule = jest.fn()

    render(
      <ConditionalFormattingPanel
        operatorChoices={mockOperatorChoices}
        draft={mockDraft}
        rules={[]}
        onDraftChange={onDraftChange}
        onAddRule={onAddRule}
        onRemoveRule={onRemoveRule}
      />
    )

    const rangeInput = screen.getByDisplayValue('A1:A10') as HTMLInputElement
    fireEvent.change(rangeInput, { target: { value: 'C1:C10' } })

    expect(onDraftChange).toHaveBeenCalledWith({ range: 'C1:C10' })
  })

  it('calls onDraftChange when operator select changes', () => {
    const onDraftChange = jest.fn()
    const onAddRule = jest.fn()
    const onRemoveRule = jest.fn()

    render(
      <ConditionalFormattingPanel
        operatorChoices={mockOperatorChoices}
        draft={mockDraft}
        rules={[]}
        onDraftChange={onDraftChange}
        onAddRule={onAddRule}
        onRemoveRule={onRemoveRule}
      />
    )

    const operatorSelect = screen.getByDisplayValue('Greater Than') as HTMLSelectElement
    fireEvent.change(operatorSelect, { target: { value: 'lt' } })

    expect(onDraftChange).toHaveBeenCalledWith({ operator: 'lt' })
  })

  it('calls onDraftChange when value input changes', () => {
    const onDraftChange = jest.fn()
    const onAddRule = jest.fn()
    const onRemoveRule = jest.fn()

    render(
      <ConditionalFormattingPanel
        operatorChoices={mockOperatorChoices}
        draft={mockDraft}
        rules={[]}
        onDraftChange={onDraftChange}
        onAddRule={onAddRule}
        onRemoveRule={onRemoveRule}
      />
    )

    const valueInput = screen.getByDisplayValue('100') as HTMLInputElement
    fireEvent.change(valueInput, { target: { value: '200' } })

    expect(onDraftChange).toHaveBeenCalledWith({ value: '200' })
  })

  it('shows secondary input when operator is between', () => {
    const onDraftChange = jest.fn()
    const onAddRule = jest.fn()
    const onRemoveRule = jest.fn()

    const betweenDraft = { ...mockDraft, operator: 'between' as const, secondary: '500' }

    render(
      <ConditionalFormattingPanel
        operatorChoices={mockOperatorChoices}
        draft={betweenDraft}
        rules={[]}
        onDraftChange={onDraftChange}
        onAddRule={onAddRule}
        onRemoveRule={onRemoveRule}
      />
    )

    expect(screen.getByDisplayValue('500')).toBeInTheDocument()
  })

  it('calls onDraftChange when secondary input changes', () => {
    const onDraftChange = jest.fn()
    const onAddRule = jest.fn()
    const onRemoveRule = jest.fn()

    const betweenDraft = { ...mockDraft, operator: 'between' as const, secondary: '500' }

    render(
      <ConditionalFormattingPanel
        operatorChoices={mockOperatorChoices}
        draft={betweenDraft}
        rules={[]}
        onDraftChange={onDraftChange}
        onAddRule={onAddRule}
        onRemoveRule={onRemoveRule}
      />
    )

    const secondaryInput = screen.getByDisplayValue('500') as HTMLInputElement
    fireEvent.change(secondaryInput, { target: { value: '600' } })

    expect(onDraftChange).toHaveBeenCalledWith({ secondary: '600' })
  })

  it('hides secondary input when operator is not between', () => {
    const onDraftChange = jest.fn()
    const onAddRule = jest.fn()
    const onRemoveRule = jest.fn()

    render(
      <ConditionalFormattingPanel
        operatorChoices={mockOperatorChoices}
        draft={mockDraft}
        rules={[]}
        onDraftChange={onDraftChange}
        onAddRule={onAddRule}
        onRemoveRule={onRemoveRule}
      />
    )

    const maxValueLabels = screen.queryAllByText('Max Value')
    expect(maxValueLabels).toHaveLength(0)
  })

  it('calls onDraftChange when fill color changes', () => {
    const onDraftChange = jest.fn()
    const onAddRule = jest.fn()
    const onRemoveRule = jest.fn()

    const { container } = render(
      <ConditionalFormattingPanel
        operatorChoices={mockOperatorChoices}
        draft={mockDraft}
        rules={[]}
        onDraftChange={onDraftChange}
        onAddRule={onAddRule}
        onRemoveRule={onRemoveRule}
      />
    )

    const colorInputs = container.querySelectorAll('input[type="color"]')
    const fillColorInput = colorInputs[0] as HTMLInputElement
    fireEvent.change(fillColorInput, { target: { value: '#00FF00' } })

    expect(onDraftChange).toHaveBeenCalledWith({ fillColor: expect.stringMatching(/^#[0-9a-fA-F]{6}$/i) })
  })

  it('calls onDraftChange when text color changes', () => {
    const onDraftChange = jest.fn()
    const onAddRule = jest.fn()
    const onRemoveRule = jest.fn()

    const { container } = render(
      <ConditionalFormattingPanel
        operatorChoices={mockOperatorChoices}
        draft={mockDraft}
        rules={[]}
        onDraftChange={onDraftChange}
        onAddRule={onAddRule}
        onRemoveRule={onRemoveRule}
      />
    )

    const colorInputs = container.querySelectorAll('input[type="color"]')
    const textColorInput = colorInputs[1] as HTMLInputElement
    fireEvent.change(textColorInput, { target: { value: '#000000' } })

    expect(onDraftChange).toHaveBeenCalledWith({ textColor: '#000000' })
  })

  it('calls onAddRule when form is submitted', () => {
    const onDraftChange = jest.fn()
    const onAddRule = jest.fn()
    const onRemoveRule = jest.fn()

    render(
      <ConditionalFormattingPanel
        operatorChoices={mockOperatorChoices}
        draft={mockDraft}
        rules={[]}
        onDraftChange={onDraftChange}
        onAddRule={onAddRule}
        onRemoveRule={onRemoveRule}
      />
    )

    const form = screen.getByRole('button', { name: 'Add Rule' }).closest('form')
    if (form) {
      fireEvent.submit(form)
    }

    expect(onAddRule).toHaveBeenCalled()
  })

  it('renders rule list with existing rules', () => {
    const onDraftChange = jest.fn()
    const onAddRule = jest.fn()
    const onRemoveRule = jest.fn()

    render(
      <ConditionalFormattingPanel
        operatorChoices={mockOperatorChoices}
        draft={mockDraft}
        rules={mockRules}
        onDraftChange={onDraftChange}
        onAddRule={onAddRule}
        onRemoveRule={onRemoveRule}
      />
    )

    expect(screen.getByText('Red Flag')).toBeInTheDocument()
    expect(screen.getByText(/B1:B10 · lt · 50/)).toBeInTheDocument()
  })

  it('renders secondary value in rule list when operator is between', () => {
    const onDraftChange = jest.fn()
    const onAddRule = jest.fn()
    const onRemoveRule = jest.fn()

    const betweenRule: ConditionalRule = {
      id: 'rule-2',
      label: 'Range Rule',
      range: 'C1:C10',
      operator: 'between' as const,
      value: '10',
      secondaryValue: '20',
      fillColor: '#FFFF00',
      textColor: '#000000',
    }

    render(
      <ConditionalFormattingPanel
        operatorChoices={mockOperatorChoices}
        draft={mockDraft}
        rules={[betweenRule]}
        onDraftChange={onDraftChange}
        onAddRule={onAddRule}
        onRemoveRule={onRemoveRule}
      />
    )

    expect(screen.getByText(/and 20/)).toBeInTheDocument()
  })

  it('calls onRemoveRule when remove button is clicked', () => {
    const onDraftChange = jest.fn()
    const onAddRule = jest.fn()
    const onRemoveRule = jest.fn()

    render(
      <ConditionalFormattingPanel
        operatorChoices={mockOperatorChoices}
        draft={mockDraft}
        rules={mockRules}
        onDraftChange={onDraftChange}
        onAddRule={onAddRule}
        onRemoveRule={onRemoveRule}
      />
    )

    const removeButtons = screen.getAllByRole('button', { name: 'Remove' })
    fireEvent.click(removeButtons[0])

    expect(onRemoveRule).toHaveBeenCalledWith('rule-1')
  })

  it('renders multiple rules correctly', () => {
    const onDraftChange = jest.fn()
    const onAddRule = jest.fn()
    const onRemoveRule = jest.fn()

    const multipleRules: ConditionalRule[] = [
      ...mockRules,
      {
        id: 'rule-2',
        label: 'Yellow Warning',
        range: 'D1:D10',
        operator: 'eq' as const,
        value: '75',
        secondaryValue: '',
        fillColor: '#FFFF00',
        textColor: '#000000',
      },
    ]

    render(
      <ConditionalFormattingPanel
        operatorChoices={mockOperatorChoices}
        draft={mockDraft}
        rules={multipleRules}
        onDraftChange={onDraftChange}
        onAddRule={onAddRule}
        onRemoveRule={onRemoveRule}
      />
    )

    expect(screen.getByText('Red Flag')).toBeInTheDocument()
    expect(screen.getByText('Yellow Warning')).toBeInTheDocument()
  })
})
