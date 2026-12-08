import { fireEvent, render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { TopBar } from './TopBar'

describe('TopBar', () => {
  it('calls onNew when New is clicked', () => {
    const onNew = jest.fn()

    render(
      <TopBar
        onNew={onNew}
        onUploadClick={jest.fn()}
        onDownload={jest.fn()}
        formattingOpen={true}
        onToggleFormatting={jest.fn()}
        fileInputRef={createRef<HTMLInputElement>()}
        onFileChange={jest.fn(async () => undefined)}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'New' }))
    expect(onNew).toHaveBeenCalledTimes(1)
  })

  it('calls onUploadClick when Upload is clicked', () => {
    const onUploadClick = jest.fn()

    render(
      <TopBar
        onNew={jest.fn()}
        onUploadClick={onUploadClick}
        onDownload={jest.fn()}
        formattingOpen={true}
        onToggleFormatting={jest.fn()}
        fileInputRef={createRef<HTMLInputElement>()}
        onFileChange={jest.fn(async () => undefined)}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Upload' }))
    expect(onUploadClick).toHaveBeenCalledTimes(1)
  })

  it('calls onDownload with xlsx, csv, and ods', () => {
    const onDownload = jest.fn()

    render(
      <TopBar
        onNew={jest.fn()}
        onUploadClick={jest.fn()}
        onDownload={onDownload}
        formattingOpen={true}
        onToggleFormatting={jest.fn()}
        fileInputRef={createRef<HTMLInputElement>()}
        onFileChange={jest.fn(async () => undefined)}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Download XLSX' }))
    fireEvent.click(screen.getByRole('button', { name: 'Download CSV' }))
    fireEvent.click(screen.getByRole('button', { name: 'Download ODS' }))

    expect(onDownload).toHaveBeenNthCalledWith(1, 'xlsx')
    expect(onDownload).toHaveBeenNthCalledWith(2, 'csv')
    expect(onDownload).toHaveBeenNthCalledWith(3, 'ods')
  })

  it('wires file input change handler', () => {
    const onFileChange = jest.fn(async () => undefined)

    render(
      <TopBar
        onNew={jest.fn()}
        onUploadClick={jest.fn()}
        onDownload={jest.fn()}
        formattingOpen={true}
        onToggleFormatting={jest.fn()}
        fileInputRef={createRef<HTMLInputElement>()}
        onFileChange={onFileChange}
      />,
    )

    const input = document.querySelector('input[type="file"]')
    expect(input).toBeInTheDocument()

    if (input) {
      fireEvent.change(input, { target: { files: [new File(['a'], 'a.csv', { type: 'text/csv' })] } })
    }

    expect(onFileChange).toHaveBeenCalledTimes(1)
  })
})
