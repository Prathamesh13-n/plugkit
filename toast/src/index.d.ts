import type { ReactNode } from 'react'

export type ToastPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right'

export interface ToastOptions {
  /** Reuse an id to replace a toast instead of adding another. */
  id?: string
  description?: ReactNode
  /** Milliseconds. Use Infinity to keep it until dismissed. */
  duration?: number
  position?: ToastPosition
  dismissible?: boolean
  action?: { label: string; onClick?: () => void }
}

export interface ToasterProps {
  position?: ToastPosition
  /** Most toasts shown at once. */
  limit?: number
  /** Default time in milliseconds. */
  duration?: number
  theme?: 'system' | 'light' | 'dark'
  className?: string
}

type Message<T> = ReactNode | ((value: T) => ReactNode)

export interface ToastFunction {
  (message: ReactNode, options?: ToastOptions): string
  success(message: ReactNode, options?: ToastOptions): string
  error(message: ReactNode, options?: ToastOptions): string
  warning(message: ReactNode, options?: ToastOptions): string
  info(message: ReactNode, options?: ToastOptions): string
  loading(message: ReactNode, options?: ToastOptions): string
  promise<T>(
    promise: Promise<T> | (() => Promise<T>),
    messages: { loading: ReactNode; success: Message<T>; error: Message<unknown> },
    options?: ToastOptions,
  ): Promise<T>
  update(id: string, patch: ToastOptions & { type?: string; message?: ReactNode }): void
  dismiss(id?: string): void
}

export declare const toast: ToastFunction
export declare function Toaster(props: ToasterProps): JSX.Element | null
