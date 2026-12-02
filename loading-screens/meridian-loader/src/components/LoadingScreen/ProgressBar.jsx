/** Hairline progress bar. Its position is driven by the --progress variable. */
export default function ProgressBar({ value, label = 'Loading' }) {
  return (
    <div
      className="bar"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
    >
      <div className="bar-window">
        <div className="bar-fill" />
      </div>
      <div className="bar-head-track">
        <div className="bar-head" />
      </div>
    </div>
  )
}
