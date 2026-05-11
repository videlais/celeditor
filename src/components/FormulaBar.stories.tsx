import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { FormulaBar } from './FormulaBar'

const meta = {
  title: 'Editor/FormulaBar',
  component: FormulaBar,
  parameters: {
    layout: 'padded',
  },
  args: {
    selectedLabel: 'C3',
    formulaDraft: '=SUM(A1:B2)',
    fillColor: '#ffffff',
    textColor: '#1e293b',
    onFormulaDraftChange: fn(),
    onCommit: fn(),
    onFillChange: fn(),
    onTextColorChange: fn(),
  },
} satisfies Meta<typeof FormulaBar>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Interaction: Story = {
  args: {
    selectedLabel: 'D4',
    formulaDraft: '',
    onFormulaDraftChange: fn(),
    onCommit: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByLabelText('Formula Bar')
    await userEvent.clear(input)
    await userEvent.type(input, '=SUM(A1:A4){enter}')
    await expect(args.onFormulaDraftChange).toHaveBeenCalled()
    await expect(args.onCommit).toHaveBeenCalled()
  },
}
