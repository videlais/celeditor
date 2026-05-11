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
    fileInputRef: { current: null },
    onFileChange: async () => {},
  },
  render: (args) => {
    const ref = useRef<HTMLInputElement | null>(null)
    return (
      <TopBar
        onNew={args.onNew}
        onUploadClick={args.onUploadClick}
        onDownload={args.onDownload}
        fileInputRef={ref}
        onFileChange={args.onFileChange}
      />
    )
  },
}
