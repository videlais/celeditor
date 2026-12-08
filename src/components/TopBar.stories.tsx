import { useRef } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { TopBar } from './TopBar'

const meta = {
  title: 'Editor/TopBar',
  component: TopBar,
  parameters: {
    layout: 'padded',
  },
} satisfies Meta<typeof TopBar>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    onNew: fn(),
    onUploadClick: fn(),
    onDownload: fn(),
    formattingOpen: true,
    onToggleFormatting: fn(),
    fileInputRef: { current: null },
    onFileChange: async () => {},
  },
  render: (args) => {
    const ref = useRef<HTMLInputElement | null>(null)
    return (
      <>
        <TopBar
          onNew={args.onNew}
          onUploadClick={args.onUploadClick}
          onDownload={args.onDownload}
          formattingOpen={args.formattingOpen}
          onToggleFormatting={args.onToggleFormatting}
          fileInputRef={ref}
          onFileChange={args.onFileChange}
        />
        <aside id="conditional-formatting" hidden={!args.formattingOpen}>Conditional Formatting</aside>
      </>
    )
  },
}
