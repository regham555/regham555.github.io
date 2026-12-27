// Small line drawings of each job, drawn stroke by stroke when the trail
// reaches it. Every line has a length of 1, so they all finish together.
const line = (d, props) => <path key={d} d={d} pathLength="1" {...props} />
const box = (x, y, w, h, r = 4) =>
  line(`M${x + r} ${y}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r}-${r} ${r}h-${w - 2 * r}q-${r} 0-${r}-${r}v-${h - 2 * r}q0-${r} ${r}-${r}Z`)
const accent = { className: 'sketch-accent' }

const sketches = {
  chip: (
    <>
      {box(68, 14, 64, 64, 6)}
      {line('M84 30h32v32h-32Z', accent)}
      {[26, 38, 54, 66].map((y) => line(`M68 ${y}H${y % 4 ? 34 : 46}M132 ${y}H${y % 4 ? 166 : 154}`))}
      {[84, 100, 116].map((x) => line(`M${x} 14V4M${x} 78V88`))}
    </>
  ),
  // Two model answers, one accepted and one sent back.
  review: (
    <>
      {box(16, 12, 78, 68, 6)}
      {box(106, 12, 78, 68, 6)}
      {line('M28 28h54M28 39h42M28 50h50M118 28h54M118 39h50M118 50h36')}
      {line('M46 66l6 6 12-13', accent)}
      {line('M139 60l11 11M150 60l-11 11')}
    </>
  ),
  pipeline: (
    <>
      {box(6, 30, 36, 32)}
      {box(82, 8, 36, 32)}
      {box(82, 52, 36, 32)}
      {box(158, 30, 36, 32)}
      {line('M42 42C62 42 62 24 82 24M42 50C62 50 62 68 82 68M118 24C138 24 138 42 158 42M118 68C138 68 138 50 158 50')}
      <path className="sketch-flow" d="M42 42C62 42 62 24 82 24M42 50C62 50 62 68 82 68M118 24C138 24 138 42 158 42M118 68C138 68 138 50 158 50" />
    </>
  ),
  // Snap-style blocks: a loop with steps inside it.
  blocks: (
    <>
      {line('M46 20q0-12 14-12h24q8 0 12 8h50q6 0 6 6v4q0 6-6 6H72q-6 0-6 6v26q0 6 6 6h74q6 0 6 6v2q0 6-6 6H52q-6 0-6-6Z')}
      {line('M74 38h54v10H74ZM74 52h38v10H74Z', accent)}
    </>
  ),
  api: (
    <>
      {box(8, 18, 52, 56, 6)}
      {line('M30 34q-6 0-6 6v2q0 4-4 4 4 0 4 4v2q0 6 6 6M38 34q6 0 6 6v2q0 4 4 4-4 0-4 4v2q0 6-6 6')}
      {line('M66 38h62l-6-5M128 54H66l6 5')}
      {box(136, 40, 48, 34, 6)}
      {line('M147 40V30a13 13 0 0 1 26 0v10M160 53v8', accent)}
    </>
  ),
  // The same three letters as EBCDIC and as ASCII bytes.
  bytes: (
    <>
      {['D9', 'C1', 'D4'].map((byte, i) => (
        <text key={byte} x="38" y={26 + i * 24}>{byte}</text>
      ))}
      {['52', '41', '4D'].map((byte, i) => (
        <text key={byte} x="162" y={26 + i * 24} className="sketch-accent">{byte}</text>
      ))}
      {box(16, 6, 44, 78, 6)}
      {box(140, 6, 44, 78, 6)}
      {line('M70 21h58l-6-5M70 45h58l-6-5M70 69h58l-6-5')}
    </>
  ),
  lab: (
    <>
      {box(12, 14, 74, 48, 5)}
      {line('M49 62v12M34 76h30')}
      {line('M28 38h10l5-10 8 20 6-10h12', accent)}
      {line('M86 38h30M116 38C132 38 128 18 148 18M116 38h32M116 38C132 38 128 60 148 60')}
      {[18, 38, 60].map((y) => line(`M148 ${y}a7 7 0 1 0 14 0 7 7 0 1 0-14 0`))}
    </>
  ),
  chart: (
    <>
      {line('M20 8v70h164')}
      {line('M28 40l12-14 11 20 12-10 11 22 12-16 12 12 11-22 12 26 12-12 11 14 12-20 14 14')}
      {line('M28 38C52 30 74 54 100 44S150 40 176 42', accent)}
    </>
  ),
  tree: (
    <>
      {line('M94 18 62 38M106 18l32 20M56 50 42 68M66 50l12 18M134 50l-12 18M144 50l14 18')}
      {line('M92 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0', accent)}
      {[[53, 44], [131, 44], [31, 76], [71, 76], [111, 76], [151, 76]].map(([x, y]) =>
        line(`M${x} ${y}a8 8 0 1 0 16 0 8 8 0 1 0-16 0`),
      )}
    </>
  ),
}

export default function Sketch({ name }) {
  return (
    <svg className="sketch" viewBox="0 0 200 92" aria-hidden="true" focusable="false">
      {sketches[name]}
    </svg>
  )
}
