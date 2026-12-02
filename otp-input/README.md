# plugkit OTP input

A small, accessible one-time code input for React 18 and later. No other dependencies.

- Auto-focus to the next box
- Paste and SMS autofill support
- Backspace, Delete, arrow, Home and End keys
- Numbers only, or letters and numbers
- Hidden (PIN) mode, error and disabled states
- Custom colors with CSS variables, TypeScript types included

## Install

    npm install plugkit-otp

This works after the package is published to npm. Until then, copy
`src/OtpInput.jsx` and `src/otp-input.css` into your project.

## Use

    import { useState } from 'react'
    import { OtpInput } from 'plugkit-otp'
    import 'plugkit-otp/style.css'

    export default function Verify() {
      const [code, setCode] = useState('')

      return (
        <OtpInput
          value={code}
          onChange={setCode}
          onComplete={(entered) => console.log('Verify', entered)}
        />
      )
    }

## Props

| Prop           | Default               | Purpose                                  |
|----------------|-----------------------|------------------------------------------|
| `length`       | `6`                   | Number of boxes                          |
| `value`        | none                  | Code, for controlled use                 |
| `defaultValue` | `""`                  | Starting code, for uncontrolled use      |
| `onChange`     | none                  | Called with the code on every change     |
| `onComplete`   | none                  | Called when a change fills every box     |
| `type`         | `"numeric"`           | `"numeric"` or `"alphanumeric"`          |
| `mask`         | `false`               | Hide characters                          |
| `groupSize`    | `0`                   | Add a separator every N boxes            |
| `placeholder`  | `""`                  | Character shown in empty boxes           |
| `disabled`     | `false`               | Disable all boxes                        |
| `invalid`      | `false`               | Show the error state                     |
| `autoFocus`    | `false`               | Focus the first box on load              |
| `name`         | none                  | Include the code in a form submission    |
| `label`        | `"Verification code"` | Accessible name for the group            |
| `className`    | `""`                  | Extra class on the wrapper               |

A `ref` gives you `focus()` and `clear()`.

## Styling

    .my-otp {
      --pk-otp-accent: #0f766e;
      --pk-otp-size: 2.75rem;
      --pk-otp-radius: 999px;
    }

    <OtpInput className="my-otp" />

Other variables: `--pk-otp-gap`, `--pk-otp-text`, `--pk-otp-bg`,
`--pk-otp-border`, `--pk-otp-filled`, `--pk-otp-error`.

## Security

This component only collects the code. Check it on your server, with an expiry
time and a limit on attempts.

## Develop

Requires Node.js 22.12 or later.

    npm install
    npm run dev      # demo
    npm test
    npm run build    # library in dist/

## Publish

    npm login
    npm publish
