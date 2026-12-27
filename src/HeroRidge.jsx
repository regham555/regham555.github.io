import { useState } from 'react'
import { ParticleField, Shader, SimplexNoise } from 'shaders/react'
import {
  ridgePalettes,
  useDark,
  useReducedMotion,
  useSmallScreen,
} from './shaderEnv.js'

export default function HeroRidge() {
  const dark = useDark()
  const still = useReducedMotion()
  const small = useSmallScreen()
  const [ready, setReady] = useState(false)
  const palette = dark ? ridgePalettes.dark : ridgePalettes.light

  // Without WebGPU the canvas stays transparent and the page is unaffected.
  return (
    <Shader
      className={ready ? 'hero-canvas is-ready' : 'hero-canvas'}
      disableTelemetry
      maxPixelRatio={2}
      onReady={() => setReady(true)}
    >
      <ParticleField
        count={small ? 14000 : 32000}
        depth={0.75}
        depthSource={palette.source}
        depthShading={palette.shading}
        particleSize={0.42}
        rotationX={-62}
        zoom={1.6}
        offsetY={0.36}
        wobble={still ? 0 : 0.2}
        cursorMode={still ? 'none' : 'push'}
        cursorStrength={0.6}
      >
        <SimplexNoise
          colorA={palette.peak}
          colorB={palette.valley}
          scale={1.4}
          contrast={0.2}
          seed={7}
          speed={still ? 0 : 0.05}
        />
      </ParticleField>
    </Shader>
  )
}
