import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Toaster, toast } from '../src/index.js'

beforeEach(() => vi.useFakeTimers())

afterEach(() => {
  act(() => {
    toast.dismiss()
    vi.advanceTimersByTime(1000)
  })
  cleanup()
  vi.useRealTimers()
})

const fire = (fn) => act(() => void fn())
const wait = (ms) => act(() => void vi.advanceTimersByTime(ms))

describe('toast', () => {
  it('shows a message with a description', () => {
    render(<Toaster />)
    fire(() => toast.success('Saved', { description: 'All changes are safe.' }))
    expect(screen.getByText('Saved')).toBeTruthy()
    expect(screen.getByText('All changes are safe.')).toBeTruthy()
    expect(screen.getByRole('status')).toBeTruthy()
  })

  it('uses role alert for errors', () => {
    render(<Toaster />)
    fire(() => toast.error('Failed'))
    expect(screen.getByRole('alert').textContent).toContain('Failed')
  })

  it('leaves by itself after its duration', () => {
    render(<Toaster duration={1000} />)
    fire(() => toast('Bye'))
    wait(900)
    expect(screen.queryByText('Bye')).toBeTruthy()
    wait(200) // timer ends, leave animation starts
    wait(300) // leave animation ends
    expect(screen.queryByText('Bye')).toBeNull()
  })

  it('waits while the mouse is over it', () => {
    render(<Toaster duration={1000} />)
    fire(() => toast('Stay'))
    const card = screen.getByRole('status')
    wait(600)
    fireEvent.mouseEnter(card)
    wait(5000)
    expect(screen.queryByText('Stay')).toBeTruthy()
    fireEvent.mouseLeave(card)
    wait(300)
    expect(screen.queryByText('Stay')).toBeTruthy() // 400ms were left
    wait(300)
    wait(400)
    expect(screen.queryByText('Stay')).toBeNull()
  })

  it('closes from the close button', () => {
    render(<Toaster />)
    fire(() => toast('Close me'))
    fireEvent.click(screen.getByLabelText('Dismiss notification'))
    wait(400)
    expect(screen.queryByText('Close me')).toBeNull()
  })

  it('runs an action and dismisses', () => {
    const onClick = vi.fn()
    render(<Toaster />)
    fire(() => toast('Deleted', { action: { label: 'Undo', onClick } }))
    fireEvent.click(screen.getByText('Undo'))
    expect(onClick).toHaveBeenCalledTimes(1)
    wait(400)
    expect(screen.queryByText('Deleted')).toBeNull()
  })

  it('turns a loading toast into success or error', async () => {
    render(<Toaster />)
    let resolve
    const job = new Promise((r) => (resolve = r))
    await act(async () => {
      toast.promise(job, { loading: 'Working', success: (v) => `Done ${v}`, error: 'Nope' })
    })
    expect(screen.getByText('Working')).toBeTruthy()
    await act(async () => resolve('42'))
    expect(screen.getByText('Done 42')).toBeTruthy()

    await act(async () => {
      toast.promise(Promise.reject(new Error('x')), {
        loading: 'Trying',
        success: 'Yes',
        error: (e) => `Failed: ${e.message}`,
      }).catch(() => {})
    })
    expect(screen.getByText('Failed: x')).toBeTruthy()
  })

  it('keeps loading toasts until updated', () => {
    render(<Toaster duration={500} />)
    fire(() => toast.loading('Please wait'))
    wait(10000)
    expect(screen.queryByText('Please wait')).toBeTruthy()
  })

  it('replaces a toast that reuses an id', () => {
    render(<Toaster />)
    fire(() => {
      toast('First', { id: 'same' })
      toast('Second', { id: 'same' })
    })
    expect(screen.queryByText('First')).toBeNull()
    expect(screen.getByText('Second')).toBeTruthy()
  })

  it('removes the oldest toast past the limit', () => {
    render(<Toaster limit={2} />)
    fire(() => {
      toast('One')
      toast('Two')
      toast('Three')
    })
    wait(400)
    expect(screen.queryByText('One')).toBeNull()
    expect(screen.getByText('Two')).toBeTruthy()
    expect(screen.getByText('Three')).toBeTruthy()
  })

  it('puts a toast in the position it asks for', () => {
    const { container } = render(<Toaster position="bottom-right" />)
    fire(() => toast('Up here', { position: 'top-center' }))
    expect(container.ownerDocument.querySelector('[data-position="top-center"]')).toBeTruthy()
  })
})
