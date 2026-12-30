import { useDeferredValue, useMemo, useState } from 'react'
import { ImageTexture, ParticleField, Shader } from 'shaders/react'
import { STAGES } from './chip.js'
import { usePoured } from './poured.js'
import { CAMERA, OVERHEAD, OVERHEAD_SMALL } from './range.js'
import { useReducedMotion, useSmallScreen } from './shaderEnv.js'

const LAYERS = Array.from({ length: STAGES }, (_, i) => i + 1)
const ETCHED = 0.42 // the chip is finished when this much has been scrolled

const smooth = (t) => {
  const part = Math.min(1, Math.max(0, t))
  return part * part * (3 - 2 * part)
}

// How far a stage of the chip has come up. Each starts before the last is done.
function riseOf(stage, poured) {
  const start = ((stage - 1) / (STAGES + 1)) * ETCHED
  const t = (poured - start) / ((2 / (STAGES + 1)) * ETCHED)
  return smooth(t)
}

export default function HeroRidge({ range, time, calm, onReady }) {
  const still = useReducedMotion()
  const small = useSmallScreen()
  const [ready, setReady] = useState(false)
  const image = useMemo(() => range.image(time), [range, time])
  // The chip can lag behind the sun while it is dragged, as it isn't showing.
  const later = useDeferredValue(time)
  const chips = useMemo(
    () => LAYERS.map((stage) => range.image(later, stage)),
    [range, later],
  )
  const scrolled = usePoured()
  const poured = still ? 0 : scrolled
  const turn = smooth(poured / ETCHED)
  const swing = (from, to) => from + (to - from) * turn
  const above = small ? OVERHEAD_SMALL : OVERHEAD
  const camera = (key) => swing(CAMERA[key], above[key])
  const night = time >= 1

  // Without WebGPU the canvas stays transparent and the page is unaffected.
  return (
    <Shader
      className={ready ? 'hero-canvas is-ready' : 'hero-canvas'}
      disableTelemetry
      maxPixelRatio={2}
      onReady={() => {
        setReady(true)
        onReady()
      }}
    >
      <ParticleField
        count={small ? 16000 : 40000}
        depth={camera('depth')}
        depthSource={night ? 'luminance' : 'red'}
        depthShading={night ? 0.7 : 0}
        particleSize={swing(0.42, 0.72)}
        rotationX={camera('rotationX')}
        zoom={camera('zoom')}
        offsetY={camera('offsetY')}
        wobble={still ? 0 : swing(0.25, 0.03)}
        cursorMode={still ? 'none' : 'push'}
        // Holds still under an open label, so the peak stays below its pin.
        cursorStrength={calm ? 0 : 0.6}
      >
        <ImageTexture url={image} objectFit="fill" />
        {/* Heights are read from the colors, so fading a stage in raises it. */}
        {LAYERS.map((stage, i) => (
          <ImageTexture
            key={stage}
            url={chips[i]}
            objectFit="fill"
            opacity={riseOf(stage, poured)}
          />
        ))}
      </ParticleField>
    </Shader>
  )
}
