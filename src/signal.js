// The signal spells this in ASCII, eight bits a letter.
const MESSAGE = 'RAM'
const BITS = [...MESSAGE].flatMap((letter) =>
  [...letter.charCodeAt(0).toString(2).padStart(8, '0')].map(Number),
)

const VERTEX = `
attribute vec2 corner;
void main() { gl_Position = vec4(corner, 0.0, 1.0); }`

const FRAGMENT = `
precision highp float;
uniform vec2 size;    // in px
uniform float ratio;  // px per CSS px
uniform float seconds;
uniform float clean;  // 0 is noise, 1 is digital
uniform vec3 color;
uniform float bits[${BITS.length}];

float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float noise(float x) {
  float at = floor(x);
  return mix(hash(at), hash(at + 1.0), smoothstep(0.0, 1.0, x - at)) * 2.0 - 1.0;
}
float bit(float at) {
  int wanted = int(clamp(at, 0.0, ${BITS.length - 1}.0));
  for (int i = 0; i < ${BITS.length}; i++) if (i == wanted) return bits[i];
  return 0.0;
}

// Settles from left to right.
float settled(float x) {
  return smoothstep(0.0, 1.0, clean * 1.5 - x * 0.5);
}

// The height of the wave at x, about -1 to 1. Both ends carry the same bits:
// the noisy one is slurred, the clean one switches within a few px.
float wave(float x) {
  float at = x * ${BITS.length}.0;
  float near = floor(at + 0.5);
  float part = settled(x);
  float slur = mix(0.5, 1.5 * ratio * ${BITS.length}.0 / size.x, part);
  float level = mix(bit(near - 1.0), bit(near), smoothstep(-slur, slur, at - near));
  float rough = 0.55 * noise(x * 22.0 + seconds * 0.7)
    + 0.45 * noise(x * 70.0 - seconds * 1.9)
    + 0.3 * noise(x * 210.0 + seconds * 5.0);
  return (level * 2.0 - 1.0) * mix(0.35, 0.72, part)
    + rough * 0.75 * pow(1.0 - part, 1.5);
}

void main() {
  float x = gl_FragCoord.x / size.x;
  float half_ = size.y * 0.5;
  float y = gl_FragCoord.y - half_;
  float reach = half_ * 0.8;
  float here = wave(x) * reach;
  float slope = (wave(x + 1.0 / size.x) - wave(x - 1.0 / size.x)) * reach * 0.5;
  // Dividing by the slope keeps the line equally wide where it is steep, and
  // the heights just beside it stop a steep part from running past its ends.
  float before = wave(x - 2.0 * ratio / size.x) * reach;
  float after = wave(x + 2.0 * ratio / size.x) * reach;
  float low = min(here, min(before, after));
  float high = max(here, max(before, after));
  float off = max(
    abs(y - here) / sqrt(1.0 + slope * slope),
    max(low - y, y - high)
  ) / ratio;
  float line = 1.0 - smoothstep(0.5, 1.5, off);
  float glow = exp(-off * 0.22) * 0.16;
  float ends = smoothstep(0.0, 0.12, x) * smoothstep(1.0, 0.88, x);
  float alpha = max(line * mix(0.6, 1.0, settled(x)), glow) * ends;
  gl_FragColor = vec4(color * alpha, alpha);
}`

function compile(gl, type, source) {
  const shader = gl.createShader(type)
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  return shader
}

// Returns null where WebGL isn't available.
export function createSignal(canvas) {
  const gl = canvas.getContext('webgl', { antialias: false })
  if (!gl) return null
  const program = gl.createProgram()
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX))
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT))
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)

  // One triangle that covers the canvas.
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  )
  const corner = gl.getAttribLocation(program, 'corner')
  gl.enableVertexAttribArray(corner)
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0)

  const at = (name) => gl.getUniformLocation(program, name)
  const seconds = at('seconds')
  const clean = at('clean')
  gl.uniform1fv(at('bits'), BITS)

  return {
    layout() {
      const ratio = Math.min(2, window.devicePixelRatio || 1)
      canvas.width = Math.round(canvas.offsetWidth * ratio)
      canvas.height = Math.round(canvas.offsetHeight * ratio)
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(at('size'), canvas.width, canvas.height)
      gl.uniform1f(at('ratio'), ratio)
      const color = getComputedStyle(canvas).color.match(/[\d.]+/g)
      gl.uniform3fv(at('color'), color.slice(0, 3).map((n) => n / 255))
    },
    draw(state) {
      gl.uniform1f(seconds, state.seconds % 1000)
      gl.uniform1f(clean, state.clean)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    // The canvas may be set up again, so its context is kept.
    stop() {
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
    },
  }
}
