/**
 * Large numeric readout. Each digit sits in a fixed-width cell so the number
 * does not shift while counting. Screen readers use the progress bar instead.
 */
export default function PercentCounter({ value }) {
  return (
    <div
      className="flex items-start justify-center leading-none font-extralight"
      aria-hidden="true"
    >
      <span className="flex text-[clamp(3rem,min(15vw,10svh),5.5rem)] tracking-tight">
        {String(value)
          .split('')
          .map((digit, index) => (
            <span key={index} className="inline-block w-[0.66em] text-center">
              {digit}
            </span>
          ))}
      </span>
      <span className="mt-1 ml-1.5 text-base font-light text-brass sm:text-lg">%</span>
    </div>
  )
}
