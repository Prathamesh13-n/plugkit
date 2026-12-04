import Dialog from './Dialog.jsx'

/** A centred dialog. On phones it becomes a bottom sheet you can swipe down. */
export default function Modal(props) {
  return <Dialog placement="center" {...props} />
}
