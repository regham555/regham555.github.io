function ConvDiagram() {
  return (
    <svg className="diagram" viewBox="0 0 320 128" role="img" aria-label="Block diagram: AXI-Stream input feeds ping-pong buffers, then a pipelined MAC, then AXI-Stream output, all driven by an FSM controller">
      <defs>
        <marker id="arrow-conv" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 0 8 4 0 8z" />
        </marker>
      </defs>
      <rect x="112" y="6" width="96" height="26" rx="5" />
      <text x="160" y="19">FSM controller</text>
      <path className="wire ctl" d="M136 32V58M184 32V58" />
      <text x="34" y="66" className="small">AXI-Stream</text>
      <text x="34" y="80" className="small">in</text>
      <path className="wire" d="M8 92H96" markerEnd="url(#arrow-conv)" />
      <rect x="98" y="58" width="58" height="24" rx="4" />
      <text x="127" y="70">Buffer A</text>
      <rect x="98" y="88" width="58" height="24" rx="4" />
      <text x="127" y="100">Buffer B</text>
      <path className="wire" d="M156 85H172" markerEnd="url(#arrow-conv)" />
      <rect x="174" y="62" width="70" height="46" rx="5" className="hot" />
      <text x="209" y="78">Pipelined</text>
      <text x="209" y="93">MAC</text>
      <path className="wire" d="M244 85H312" markerEnd="url(#arrow-conv)" />
      <text x="286" y="66" className="small">AXI-Stream</text>
      <text x="286" y="80" className="small">out</text>
    </svg>
  )
}

function ChatDiagram() {
  return (
    <svg className="diagram" viewBox="0 0 320 128" role="img" aria-label="Diagram: 203 family recipes train a QLoRA fine-tune of Mistral-7B that scores 68.0 percent, while retrieval on the base model scores 96.1 percent">
      <defs>
        <marker id="arrow-chat" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 0 8 4 0 8z" />
        </marker>
      </defs>
      <rect x="6" y="44" width="80" height="40" rx="5" />
      <text x="46" y="58">203 family</text>
      <text x="46" y="72">recipes</text>
      <path className="wire" d="M86 56C100 56 100 30 116 30" markerEnd="url(#arrow-chat)" />
      <path className="wire" d="M86 72C100 72 100 98 116 98" markerEnd="url(#arrow-chat)" />
      <rect x="118" y="12" width="118" height="36" rx="5" />
      <text x="177" y="24">QLoRA fine-tune</text>
      <text x="177" y="38" className="small">Mistral-7B</text>
      <rect x="118" y="80" width="118" height="36" rx="5" className="hot" />
      <text x="177" y="92">Retrieval (RAG)</text>
      <text x="177" y="106" className="small">base model</text>
      <path className="wire" d="M236 30H256" markerEnd="url(#arrow-chat)" />
      <path className="wire" d="M236 98H256" markerEnd="url(#arrow-chat)" />
      <text x="286" y="30" className="score">68.0%</text>
      <text x="286" y="98" className="score hi">96.1%</text>
    </svg>
  )
}

const STAGES = Array.from({ length: 11 }, (_, i) => i + 1)

function CpuDiagram() {
  return (
    <svg className="diagram" viewBox="0 0 320 128" role="img" aria-label="Diagram: two instructions move side by side through 11 pipeline stages, with hazard detection watching both">
      <text x="177" y="9" className="small">11 stages</text>
      <text x="19" y="36" className="small">Issue 1</text>
      <text x="19" y="64" className="small">Issue 2</text>
      <path className="wire" d="M40 36H314M40 64H314" />
      {STAGES.map((n) => (
        <g key={n}>
          <rect className="stage" x={19 + n * 25} y="26" width="19" height="20" rx="3" />
          <text x={28.5 + n * 25} y="36.5" className="small">{n}</text>
          <rect className="stage" x={19 + n * 25} y="54" width="19" height="20" rx="3" />
          <text x={28.5 + n * 25} y="64.5" className="small">{n}</text>
        </g>
      ))}
      <path className="wire ctl" d="M103.5 74V96M178.5 74V96M253.5 74V96" />
      <rect x="44" y="96" width="269" height="24" rx="5" className="hot" />
      <text x="178.5" y="108.5">Hazard detection</text>
    </svg>
  )
}

const DIAGRAMS = { conv: ConvDiagram, chat: ChatDiagram, cpu: CpuDiagram }

export default function Diagram({ name }) {
  const Drawing = DIAGRAMS[name]
  return <Drawing />
}
