import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { SheetTabs } from './SheetTabs'

const meta = {
  title: 'Editor/SheetTabs',
  component: SheetTabs,
  parameters: {
    layout: 'padded',
  },
  args: {
    sheets: [
      { id: 'sheet-1', name: 'Sheet1' },
      { id: 'sheet-2', name: 'Forecast' },
      { id: 'sheet-3', name: 'Notes' },
    ],
    activeSheetId: 'sheet-2',
    onActivate: fn(),
    onAddSheet: fn(),
    onRename: fn(),
    onDelete: fn(),
  },
} satisfies Meta<typeof SheetTabs>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Interaction: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByText('Forecast'))
    await userEvent.click(canvas.getByText('+ Sheet'))
    await expect(canvas.getByText('Rename')).toBeInTheDocument()
  },
}
