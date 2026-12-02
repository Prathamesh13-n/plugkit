import { useRef, useState } from 'react'
import OtpInput from '../src/index.js'

const DEMO_CODE = '123456'

function VerifyDemo() {
  const otp = useRef(null)
  const [code, setCode] = useState('')
  const [status, setStatus] = useState('idle')

  const change = (next) => {
    setCode(next)
    setStatus('idle')
  }

  // In a real app, send the code to your server here.
  const verify = (entered) => setStatus(entered === DEMO_CODE ? 'success' : 'error')

  return (
    <section>
      <h2>Verify code</h2>
      <p>Try {DEMO_CODE}, or paste it.</p>
      <OtpInput
        ref={otp}
        value={code}
        onChange={change}
        onComplete={verify}
        invalid={status === 'error'}
        groupSize={3}
        autoFocus
      />
      <p className={`status ${status}`} role="status">
        {status === 'success' && 'Code verified'}
        {status === 'error' && 'Wrong code. Please try again.'}
      </p>
      <button type="button" onClick={() => otp.current.clear()}>
        Clear
      </button>
    </section>
  )
}

export default function App() {
  return (
    <main>
      <h1>plugkit OTP input</h1>
      <VerifyDemo />
      <section>
        <h2>Hidden PIN</h2>
        <OtpInput length={4} mask label="PIN" />
      </section>
      <section>
        <h2>Letters and numbers, custom color</h2>
        <OtpInput type="alphanumeric" placeholder="·" className="teal" />
      </section>
      <section>
        <h2>Disabled</h2>
        <OtpInput length={4} defaultValue="42" disabled />
      </section>
    </main>
  )
}
