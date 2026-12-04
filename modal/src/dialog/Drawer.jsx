import Dialog from './Dialog.jsx'

/** A panel that slides in from the `side`: "right" (default), "left" or "bottom". */
export default function Drawer({ side = 'right', ...props }) {
  return <Dialog placement={side} {...props} />
}
