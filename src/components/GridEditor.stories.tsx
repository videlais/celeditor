import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { GridEditor } from './GridEditor'

const meta = {
  title: 'Editor/GridEditor',
  component: GridEditor,
  parameters: {
    layout: 'fullscreen',
  },
  args: {
    rows: 12,
    cols: 8,
    selection: { row: 1, col: 2 },
    cells: {
      '0:0': { raw: 'Product' },
      '0:1': { raw: 'Sales' },
      '1:0': { raw: 'A' },
      '1:1': { raw: '34' },
      '2:0': { raw: 'B' },
      '2:1': { raw: '21' },
      '3:1': { raw: '=SUM(B2:B3)' },
    },
    activeValues: [
      ['Product', 'Sales'],
      ['A', '34'],
      ['B', '21'],
      ['', '55'],
    ],
    conditionalRules: [
      {
        id: 'rule-1',
        label: 'High Sales',
        range: 'B2:B20',
        operator: 'gt',
        value: '30',
        fillColor: '#d5f4d8',
        textColor: '#1d5c23',
      },
    ],
    editingCell: null,
    formulaDraft: '',
    onSelectCell: fn(),
    onStartEditCell: fn(),
    onFormulaDraftChange: fn(),
    onCommitFormula: fn(),
    onCancelCellEdit: fn(),
    onAddRow: fn(),
    onAddColumn: fn(),
    onRemoveRow: fn(),
    onRemoveColumn: fn(),
  },
} satisfies Meta<typeof GridEditor>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
