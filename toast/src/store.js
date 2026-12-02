// A tiny store shared by the toast() functions and the <Toaster /> component,
// so toasts can be fired from anywhere, even outside React.

export const EXIT_MS = 220 // keep in sync with --pk-toast-exit in the CSS

let list = []
let counter = 0
const listeners = new Set()

const emit = () => listeners.forEach((listener) => listener())

export const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
export const getSnapshot = () => list

function create(type, message, options = {}) {
  const id = options.id ?? `pk-toast-${++counter}`
  const existing = list.find((item) => item.id === id)
  const data = {
    id,
    type,
    message,
    description: options.description,
    duration: options.duration,
    action: options.action,
    position: options.position,
    dismissible: options.dismissible ?? true,
    leaving: false,
    version: (existing?.version ?? 0) + 1,
  }
  list = existing
    ? list.map((item) => (item.id === id ? data : item))
    : [...list, data]
  emit()
  return id
}

function update(id, patch) {
  list = list.map((item) =>
    item.id === id ? { ...item, ...patch, leaving: false, version: item.version + 1 } : item,
  )
  emit()
}

function dismiss(id) {
  const ids = id === undefined ? list.map((item) => item.id) : [id]
  list = list.map((item) => (ids.includes(item.id) ? { ...item, leaving: true } : item))
  emit()
  setTimeout(() => {
    list = list.filter((item) => !(ids.includes(item.id) && item.leaving))
    emit()
  }, EXIT_MS)
}

const pick = (value, input) => (typeof value === 'function' ? value(input) : value)

function promise(source, messages, options = {}) {
  const id = create('loading', messages.loading, options)
  const running = typeof source === 'function' ? source() : source
  running.then(
    (result) =>
      update(id, {
        type: 'success',
        message: pick(messages.success, result),
        duration: options.duration,
      }),
    (error) =>
      update(id, {
        type: 'error',
        message: pick(messages.error, error),
        duration: options.duration,
      }),
  )
  return running
}

/** toast('Saved'), toast.success(...), toast.error(...), toast.promise(...) */
export const toast = Object.assign((message, options) => create('default', message, options), {
  success: (message, options) => create('success', message, options),
  error: (message, options) => create('error', message, options),
  warning: (message, options) => create('warning', message, options),
  info: (message, options) => create('info', message, options),
  loading: (message, options) => create('loading', message, options),
  promise,
  update,
  dismiss,
})
