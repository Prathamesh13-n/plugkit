<<<<<<< HEAD
# plugkit toast

Tiny toast notifications for React 18 and later. No other dependencies.

- Success, error, warning, info, loading and default types
- Add `description` text and an action button (such as Undo)
- `toast.promise()` shows loading, then success or error
- Pauses while hovered, focused or when the tab is hidden
- Six positions, light, dark and system themes
- Works on phones, respects reduced motion
- Screen-reader friendly: errors are announced as alerts
- Fire toasts from anywhere, even outside React
- TypeScript types included

## Install

    npm install plugkit-toast

This works after the package is published to npm. Until then, copy the
`src` folder into your project.

## Use

Add `<Toaster />` once, near the top of your app. Then call `toast` anywhere.

    import { Toaster, toast } from 'plugkit-toast'
    import 'plugkit-toast/style.css'

    export default function App() {
      return (
        <>
          <Toaster />
          <button onClick={() => toast.success('Changes saved')}>Save</button>
        </>
      )
    }

## Examples

    toast('Link copied')
    toast.error('Payment failed', { description: 'Your card was declined.' })

    toast('Message deleted', {
      action: { label: 'Undo', onClick: () => restoreMessage() },
    })

    toast.promise(saveProfile(), {
      loading: 'Saving…',
      success: 'Profile saved',
      error: (err) => err.message,
    })

    const id = toast.loading('Uploading…')
    toast.update(id, { type: 'success', message: 'Uploaded' })

    toast.dismiss(id)   // one toast
    toast.dismiss()     // all toasts

## `<Toaster />` props

| Prop        | Default          | Purpose                                         |
|-------------|------------------|-------------------------------------------------|
| `position`  | `"bottom-right"` | `top-left`, `top-center`, `top-right`, `bottom-left`, `bottom-center`, `bottom-right` |
| `limit`     | `4`              | Most toasts shown at once; the oldest leave first |
| `duration`  | `4000`           | Default time in ms (errors last 1.5 times longer) |
| `theme`     | `"system"`       | `"light"`, `"dark"` or `"system"`               |
| `className` | `""`             | Extra class on each toast stack                 |

## Toast options

| Option        | Purpose                                             |
|---------------|-----------------------------------------------------|
| `description` | Smaller text under the message                      |
| `duration`    | Time in ms. `Infinity` keeps it until dismissed     |
| `action`      | `{ label, onClick }` button                         |
| `position`    | Override the position for one toast                 |
| `dismissible` | Set `false` to hide the close button                |
| `id`          | Reuse an id to replace a toast instead of adding one |

## Styling

    .my-toasts {
      --pk-toast-width: 420px;
      --pk-toast-radius: 20px;
      --pk-toast-success: #059669;
    }

    <Toaster className="my-toasts" />

Other variables: `--pk-toast-offset`, `--pk-toast-font`, `--pk-toast-z`,
`--pk-toast-error`, `--pk-toast-warning`, `--pk-toast-info`, `--pk-toast-neutral`.

## Develop

Requires Node.js 22.12 or later.

    npm install
    npm run dev      # demo
    npm test
    npm run build    # library in dist/

## Publish

    npm login
    npm publish
=======
# plugkit

- [Loading screen](./loading-screen)
- [OTP input](./otp-input)
- [OTP input](./otp-input)
>>>>>>> c8342f7aa8eb6716883cdea1b1763e7f9e2d4dea
