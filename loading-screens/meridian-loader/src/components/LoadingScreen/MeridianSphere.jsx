import { memo } from 'react'

const MERIDIANS = [0, 30, 60, 90, 120, 150]
const LATITUDES = [-60, -30, 0, 30, 60]

function Wireframe() {
  return (
    <div className="globe-tilt">
      <div className="globe-spin">
        {MERIDIANS.map((angle) => (
          <i key={angle} className="globe-ring" style={{ transform: `rotateY(${angle}deg)` }} />
        ))}
        {LATITUDES.map((degrees) => {
          const radians = (degrees * Math.PI) / 180
          return (
            <i
              key={`lat${degrees}`}
              className="globe-ring"
              style={{
                // translateY percentages are relative to the ring's own box.
                transform: `translateY(${Math.sin(radians) * 50}%) rotateX(90deg) scale(${Math.cos(radians)})`,
              }}
            />
          )
        })}
      </div>
    </div>
  )
}

/** A rotating globe that fills with warm light, from pole to pole. */
function MeridianSphere() {
  return (
    <div className="globe" aria-hidden="true">
      <div className="globe-halo" />

      <div className="globe-layer globe-layer--dim">
        <Wireframe />
      </div>

      {/* Two opposing translations reveal the lit copy using transforms only. */}
      <div className="globe-reveal">
        <div className="globe-reveal-inner globe-layer globe-layer--lit">
          <Wireframe />
        </div>
      </div>

      <div className="globe-horizon-track">
        <div className="globe-horizon" />
      </div>

      <div className="globe-limb" />
    </div>
  )
}

export default memo(MeridianSphere)
