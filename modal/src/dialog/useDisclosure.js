import { useCallback, useState } from 'react'

/** Open/closed state with stable handlers. Spread onto a dialog: open + onClose. */
export default function useDisclosure(initial = false) {
  const [open, setOpen] = useState(initial)
  const onOpen = useCallback(() => setOpen(true), [])
  const onClose = useCallback(() => setOpen(false), [])
  const toggle = useCallback(() => setOpen((value) => !value), [])
  return { open, onOpen, onClose, toggle }
}
