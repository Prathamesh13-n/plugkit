import { createRef } from 'react'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import OtpInput from '../src/index.js'

afterEach(cleanup)

const boxes = () => screen.getAllByLabelText(/ of /)
const code = () => boxes().map((box) => box.value).join('')

describe('OtpInput', () => {
  it('fills box by box and completes once', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const onComplete = vi.fn()
    render(<OtpInput length={4} onChange={onChange} onComplete={onComplete} />)
    await user.click(boxes()[0])
    await user.keyboard('1234')
    expect(code()).toBe('1234')
    expect(onChange).toHaveBeenLastCalledWith('1234')
    expect(onComplete).toHaveBeenCalledTimes(1)
  })

  it('ignores letters in numeric mode and accepts them in alphanumeric', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<OtpInput />)
    await user.click(boxes()[0])
    await user.keyboard('a1-2')
    expect(code()).toBe('12')
    unmount()
    render(<OtpInput type="alphanumeric" />)
    await user.click(boxes()[0])
    await user.keyboard('a1-B')
    expect(code()).toBe('a1B')
  })

  it('pastes a formatted code from any box', async () => {
    const user = userEvent.setup()
    const onComplete = vi.fn()
    render(<OtpInput onComplete={onComplete} defaultValue="99" />)
    await user.click(boxes()[2])
    await user.paste('123 - 456')
    expect(code()).toBe('123456')
    expect(onComplete).toHaveBeenCalledWith('123456')
  })

  it('handles autofill into the first box', () => {
    render(<OtpInput />)
    fireEvent.change(boxes()[0], { target: { value: '654321' } })
    expect(code()).toBe('654321')
  })

  it('deletes backwards with Backspace', async () => {
    const user = userEvent.setup()
    render(<OtpInput length={4} />)
    await user.click(boxes()[0])
    await user.keyboard('123{Backspace}')
    expect(code()).toBe('12')
    expect(document.activeElement).toBe(boxes()[2])
  })

  it('overwrites a filled box and advances on a repeated digit', async () => {
    const user = userEvent.setup()
    render(<OtpInput length={4} defaultValue="1234" />)
    await user.click(boxes()[1])
    await user.keyboard('9')
    expect(code()).toBe('1934')
    await user.keyboard('3')
    expect(document.activeElement).toBe(boxes()[3])
  })

  it('moves focus to the first empty box', async () => {
    const user = userEvent.setup()
    render(<OtpInput />)
    await user.click(boxes()[4])
    expect(document.activeElement).toBe(boxes()[0])
  })

  it('stays in step with a controlled value', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const { rerender } = render(<OtpInput value="12" onChange={onChange} />)
    await user.click(boxes()[2])
    await user.keyboard('3')
    expect(onChange).toHaveBeenCalledWith('123')
    expect(code()).toBe('12')
    rerender(<OtpInput value="" onChange={onChange} />)
    expect(code()).toBe('')
  })

  it('supports clear() and form submission', () => {
    const ref = createRef()
    const { container } = render(<OtpInput ref={ref} name="otp" defaultValue="123456" />)
    const hidden = container.querySelector('input[type="hidden"]')
    expect(hidden.value).toBe('123456')
    act(() => ref.current.clear())
    expect(hidden.value).toBe('')
    expect(document.activeElement).toBe(boxes()[0])
  })

  it('does nothing when disabled', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<OtpInput disabled onChange={onChange} />)
    await user.click(boxes()[0])
    await user.keyboard('1')
    expect(onChange).not.toHaveBeenCalled()
  })
})
