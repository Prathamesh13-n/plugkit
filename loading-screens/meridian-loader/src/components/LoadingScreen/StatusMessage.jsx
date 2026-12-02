import { useState } from 'react'

/** Cross-fades between the outgoing and incoming status messages. */
export default function StatusMessage({ text }) {
  const [messages, setMessages] = useState({ current: text, previous: null })

  // Adjusting state during render is React's recommended way to track a
  // previous prop value without an extra effect.
  if (text !== messages.current) {
    setMessages({ current: text, previous: messages.current })
  }

  return (
    <div className="grid min-h-6 place-items-center text-center text-[0.8125rem] font-light tracking-wide text-sage sm:text-sm">
      {messages.previous && (
        <span key={messages.previous} className="message message--out" aria-hidden="true">
          {messages.previous}
        </span>
      )}
      <span role="status" className="[grid-area:1/1]">
        <span key={messages.current} className="message message--in">
          {messages.current}
        </span>
      </span>
    </div>
  )
}
