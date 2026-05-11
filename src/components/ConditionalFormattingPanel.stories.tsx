import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { ConditionalFormattingPanel } from './ConditionalFormattingPanel'
import type { ConditionalOperator } from '../types'

const meta = {
  title: 'Editor/ConditionalFormattingPanel',
  component: ConditionalFormattingPanel,
  parameters: {
    layout: 'centered',
  },
} satisfies Meta<typeof ConditionalFormattingPanel>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    operatorChoices: [
      { value: 'gt', label: 'Greater Than' },
      { value: 'lt', label: 'Less Than' },
      { value: 'eq', label: 'Equals' },
      { value: 'between', label: 'Between' },
      { value: 'contains', label: 'Contains' },
    ],
    draft: {
      label: 'High Score',
      range: 'C2:C40',
      operator: 'gt',
      value: '80',
      secondary: '100',
      fillColor: '#fff0b8',
      textColor: '#2f2400',
    },
    rules: [
      {
        id: 'rule-1',
        label: 'High Score',
        range: 'C2:C40',
        operator: 'gt',
        value: '80',
        fillColor: '#d7f7de',
        textColor: '#1b6c2a',
      },
    ],
    onDraftChange: fn(),
    onAddRule: fn(),
    onRemoveRule: fn(),
  },
  render: () => {
    const [draft, setDraft] = useState({
      label: 'High Score',
      range: 'C2:C40',
      operator: 'gt' as ConditionalOperator,
      value: '80',
      secondary: '100',
      fillColor: '#fff0b8',
      textColor: '#2f2400',
    })

    return (
      <ConditionalFormattingPanel
        operatorChoices={[
          { value: 'gt', label: 'Greater Than' },
          { value: 'lt', label: 'Less Than' },
          { value: 'eq', label: 'Equals' },
          { value: 'between', label: 'Between' },
          { value: 'contains', label: 'Contains' },
        ]}
        draft={draft}
        rules={[
          {
            id: 'rule-1',
            label: 'High Score',
            range: 'C2:C40',
            operator: 'gt',
            value: '80',
            fillColor: '#d7f7de',
            textColor: '#1b6c2a',
          },
        ]}
        onDraftChange={(patch) => setDraft((current) => ({ ...current, ...patch }))}
        onAddRule={(event) => event.preventDefault()}
        onRemoveRule={() => {}}
      />
    )
  },
}
