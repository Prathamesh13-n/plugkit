import { forwardRef, Fragment, useImperativeHandle, useRef, useState } from 'react'
import './otp-input.css'

const NOT_ALLOWED = {
  numeric: /[^0-9]/g,
  alphanumeric: /[^a-zA-Z0-9]/g,
}

const OtpInput = forwardRef(function OtpInput(
  {
    length = 6,
    value,
    defaultValue = '',
    onChange,
    onComplete,
    type = 'numeric',
    mask = false,
    groupSize = 0,
    placeholder = '',
    disabled = false,
    invalid = false,
    autoFocus = false,
    name,
    label = 'Verification code',
    className = '',
  },
  ref,
) {
  const clean = (text) =>
    String(text ?? '').replace(NOT_ALLOWED[type] ?? NOT_ALLOWED.numeric, '')

  const [innerValue, setInnerValue] = useState(defaultValue)
  const isControlled = value !== undefined
  const code = clean(isControlled ? value : innerValue).slice(0, length)

  const inputs = useRef([])
  // The newest code, readable by focus events that fire before the next render.
  const latest = useRef(code)
  latest.current = code

  const focusBox = (index) => {
    const box = inputs.current[Math.max(0, Math.min(index, length - 1))]
    box?.focus()
    box?.select()
  }

  const commit = (next) => {
    if (next === latest.current) return
    latest.current = next
    if (!isControlled) setInnerValue(next)
    onChange?.(next)
    if (next.length === length) onComplete?.(next)
  }

  // Writes one or more characters starting at a box, then moves focus on.
  const insert = (index, chars) => {
    const start = chars.length >= length ? 0 : Math.min(index, latest.current.length)
    const current = latest.current
    const next = (
      current.slice(0, start) +
      chars +
      current.slice(start + chars.length)
    ).slice(0, length)
    commit(next)
    focusBox(start + chars.length)
  }

  const removeAt = (index) => {
    const current = latest.current
    commit(current.slice(0, index) + current.slice(index + 1))
  }

  useImperativeHandle(ref, () => ({
    focus: () => focusBox(latest.current.length),
    clear: () => {
      commit('')
      focusBox(0)
    },
  }))

  const handleChange = (index, event) => {
    let raw = event.target.value
    if (raw === '') {
      removeAt(index)
      return
    }
    // Typing beside an existing character: keep only the new one.
    const old = code[index]
    if (old && raw.length === 2 && raw.includes(old)) raw = raw.replace(old, '')
    const chars = clean(raw)
    if (chars) insert(index, chars)
  }

  const handleKeyDown = (index, event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    const { key } = event

    if (key === 'Backspace') {
      event.preventDefault()
      if (index < latest.current.length) {
        removeAt(index)
        focusBox(index)
      } else if (index > 0) {
        removeAt(index - 1)
        focusBox(index - 1)
      }
    } else if (key === 'Delete') {
      event.preventDefault()
      removeAt(index)
    } else if (key === 'ArrowLeft') {
      event.preventDefault()
      focusBox(index - 1)
    } else if (key === 'ArrowRight') {
      event.preventDefault()
      focusBox(index + 1)
    } else if (key === 'Home') {
      event.preventDefault()
      focusBox(0)
    } else if (key === 'End') {
      event.preventDefault()
      focusBox(latest.current.length)
    } else if (key === code[index]) {
      // Same character again fires no change event, so advance by hand.
      event.preventDefault()
      focusBox(index + 1)
    }
  }

  const handlePaste = (index, event) => {
    event.preventDefault()
    if (disabled) return
    const chars = clean(event.clipboardData.getData('text'))
    if (chars) insert(index, chars)
  }

  const handleFocus = (index, event) => {
    // No gaps: jumping ahead lands on the first empty box.
    if (index > latest.current.length) focusBox(latest.current.length)
    else event.target.select()
  }

  const noun = type === 'numeric' ? 'Digit' : 'Character'

  return (
    <div
      className={`pk-otp ${className}`.trim()}
      role="group"
      aria-label={label}
      dir="ltr"
      data-invalid={invalid || undefined}
    >
      {Array.from({ length }, (_, index) => (
        <Fragment key={index}>
          {groupSize > 0 && index > 0 && index % groupSize === 0 && (
            <span className="pk-otp__separator" aria-hidden="true" />
          )}
          <input
            ref={(node) => {
              inputs.current[index] = node
            }}
            className="pk-otp__box"
            type={mask ? 'password' : 'text'}
            inputMode={type === 'numeric' ? 'numeric' : 'text'}
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            aria-label={`${noun} ${index + 1} of ${length}`}
            aria-invalid={invalid || undefined}
            autoFocus={autoFocus && index === 0}
            disabled={disabled}
            placeholder={placeholder}
            value={code[index] ?? ''}
            data-filled={index < code.length || undefined}
            onChange={(event) => handleChange(index, event)}
            onKeyDown={(event) => handleKeyDown(index, event)}
            onPaste={(event) => handlePaste(index, event)}
            onFocus={(event) => handleFocus(index, event)}
          />
        </Fragment>
      ))}
      {name && <input type="hidden" name={name} value={code} disabled={disabled} />}
    </div>
  )
})

export default OtpInput
