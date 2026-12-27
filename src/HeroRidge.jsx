import { useMemo, useState } from 'react'
import { ImageTexture, ParticleField, Shader } from 'shaders/react'
import { CAMERA } from './range.js'
import { useReducedMotion, useSmallScreen } from './shaderEnv.js'

export default function HeroRidge({ range, time, calm, onReady }) {
  const still = useReducedMotion()
  const small = useSmallScreen()
  const [ready, setReady] = useState(false)
  const image = useMemo(() => range.image(time), [range, time])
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
        depth={CAMERA.depth}
        depthSource={night ? 'luminance' : 'red'}
        depthShading={night ? 0.7 : 0}
        particleSize={0.42}
        rotationX={CAMERA.rotationX}
        zoom={CAMERA.zoom}
        offsetY={CAMERA.offsetY}
        wobble={still ? 0 : 0.25}
        cursorMode={still ? 'none' : 'push'}
        // Holds still under an open label, so the peak stays below its pin.
        cursorStrength={calm ? 0 : 0.6}
      >
        <ImageTexture url={image} objectFit="fill" />
      </ParticleField>
    </Shader>
  )
}
