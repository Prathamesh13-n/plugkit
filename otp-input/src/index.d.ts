import type { ForwardRefExoticComponent, RefAttributes } from 'react'

export interface OtpInputProps {
  length?: number
  value?: string
  defaultValue?: string
  onChange?: (code: string) => void
  onComplete?: (code: string) => void
  type?: 'numeric' | 'alphanumeric'
  mask?: boolean
  groupSize?: number
  placeholder?: string
  disabled?: boolean
  invalid?: boolean
  autoFocus?: boolean
  name?: string
  label?: string
  className?: string
}

export interface OtpInputHandle {
  focus: () => void
  clear: () => void
}

export declare const OtpInput: ForwardRefExoticComponent<
  OtpInputProps & RefAttributes<OtpInputHandle>
>
export default OtpInput
