import { useEffect, useRef, useState } from 'react'

const projects = [
  {
    title: '2D Convolution Accelerator',
    description:
      'A parameterized 2D convolution accelerator in SystemVerilog, with an FSM controller, a pipelined MAC, ping-pong input buffers and AXI-Stream interfaces.',
    tags: ['SystemVerilog', 'Questa', 'Synopsys Design Compiler', 'AXI-Stream'],
    date: 'Fall 2026',
    status: 'Complete',
    tone: 'systems',
    diagram: 'conv',
    plan: [
      'Passed 10,000 constrained-random tests per run in Questa with 0 errors at 12, 18 and 24-bit widths.',
      'Debugged stride and handshake bugs from simulation logs and waveforms, and extended the course-provided testbench to measure per-convolution delay.',
      'Retimed the MAC with compile_ultra -retime, cutting the clock period by up to 36% (1.4 ns to 0.9 ns at 18 bits).',
      'Double-buffered the inputs so loading overlaps compute, cutting cycles by about 19% at 24 bits. With the faster clock, execution time fell by about 29%.',
      'Compared area, power, energy and area-delay product across configurations and documented the trade-offs: the faster design takes about 2.1x the area.',
    ],
    tools: [
      'Write RTL',
      'Compile (vlog)',
      'Simulate (vsim)',
      'Inspect waveforms in Questa',
      'Synthesize with dc_shell',
      'Read timing, area and power reports',
    ],
  },
  {
    title: 'Family Recipe Chatbot',
    description:
      'A chatbot that answers questions about 203 family recipes, built by fine-tuning an LLM and compared against a retrieval-augmented pipeline. Built with two teammates for ESE 577 at Stony Brook.',
    tags: ['PyTorch', 'Hugging Face', 'QLoRA', 'RAG'],
    date: 'Fall 2026',
    status: 'Complete',
    tone: 'ai',
    diagram: 'chat',
    codeUrl: 'https://github.com/regham555/Family-recipe-chatbot',
    plan: [
      'Fine-tuned Mistral-7B-Instruct with QLoRA (4-bit, LoRA rank 16) in PyTorch and Hugging Face, with a custom training loop and early stopping on a dev set.',
      'Raised quiz accuracy from 55.2% (base model) to 68.0% by fine-tuning with 2,318 added leak-free training pairs.',
      'Reached 96.1% with a retrieval-augmented (RAG) pipeline on the base model.',
    ],
  },
]

const upcoming = [
  {
    title: 'Dual-Issue Pipelined Processor',
    description:
      'An 11-stage pipelined processor that can issue two instructions per cycle, with support for about 100 instructions. A Computer Architecture course project at Stony Brook.',
    tags: ['Computer Architecture', '11-stage pipeline', 'Dual issue', 'Hazard detection'],
    date: 'Spring 2027',
    status: 'Planned',
    tone: 'systems',
    diagram: 'cpu',
    plan: [
      'Implement close to 100 instructions.',
      'Split execution into 11 pipeline stages and issue up to two instructions per cycle.',
      'Detect hazards between the two instructions issued together and against those still in the pipeline. This is the hardest part of the design.',
    ],
  },
]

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

function panelId(title) {
  return `plan-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
}

export default function Projects() {
  const pageRef = useRef(null)
  const [expanded, setExpanded] = useState(() => new Set())

  const toggle = (title) =>
    setExpanded((current) => {
      const next = new Set(current)
      if (next.has(title)) {
        next.delete(title)
      } else {
        next.add(title)
      }
      return next
    })

  useEffect(() => {
    const page = pageRef.current
    if (!page) return undefined

    const cards = [...page.querySelectorAll('.project-card')]
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    if (reduceMotion) {
      cards.forEach((card) => card.classList.add('is-visible'))
      return undefined
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            entry.target.classList.remove('will-reveal')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.15 },
    )

    cards.forEach((card) => {
      if (card.getBoundingClientRect().top < window.innerHeight * 0.92) {
        card.classList.add('is-visible')
      } else {
        card.classList.add('will-reveal')
        observer.observe(card)
      }
    })
    return () => observer.disconnect()
  }, [])

  const renderCard = (project, { Title = 'h2', wide = false } = {}) => (
    <article
      className={`project-card${wide ? ' project-card--wide' : ''}`}
      key={project.title}
    >
      <div className={`project-visual project-visual--${project.tone}`}>
        {project.diagram === 'conv' && <ConvDiagram />}
        {project.diagram === 'chat' && <ChatDiagram />}
        {project.diagram === 'cpu' && <CpuDiagram />}
        {!project.diagram && (
          <svg viewBox="0 0 64 64" aria-hidden="true">
            <path d="m24 20-12 12 12 12M40 20l12 12-12 12M36 14 28 50" />
          </svg>
        )}
      </div>
      <div className="project-meta">
        <span className="status-badge">
          {project.status !== 'Complete' && <span aria-hidden="true" />}
          {project.status ?? 'Coming soon'}
        </span>
        <span className="project-date">{project.date}</span>
      </div>
      <Title className="project-title">{project.title}</Title>
      <p>{project.description}</p>
      <ul className="project-tags" aria-label="Technologies">
        {project.tags.map((tag) => (
          <li key={tag}>{tag}</li>
        ))}
      </ul>
      <div className="project-actions" aria-label="Project links">
        <button
          type="button"
          className="project-toggle"
          aria-expanded={expanded.has(project.title)}
          aria-controls={panelId(project.title)}
          onClick={() => toggle(project.title)}
        >
          <span className="project-toggle-icon" aria-hidden="true" />
          {expanded.has(project.title)
            ? 'Hide details'
            : project.status === 'Complete'
              ? 'Results'
              : 'Planned scope'}
        </button>
        {project.codeUrl && (
          <a href={project.codeUrl} target="_blank" rel="noreferrer">
            Code
          </a>
        )}
      </div>
      {expanded.has(project.title) && (
        <div id={panelId(project.title)}>
          <ul className="project-plan">
            {project.plan.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ul>
          {project.tools && (
            <>
              <h3 className="project-tools-title">Tools and flow</h3>
              <ol className="project-plan project-tools">
                {project.tools.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </>
          )}
        </div>
      )}
    </article>
  )

  return (
    <article className="page" ref={pageRef}>
      <p className="kicker">Selected work</p>
      <h1>Projects</h1>

      <div className="project-grid">
        {projects.map((project) => renderCard(project))}
      </div>

      <section className="project-soon" aria-labelledby="coming-soon">
        <h2 id="coming-soon">Coming soon</h2>
        {upcoming.map((project) =>
          renderCard(project, { Title: 'h3', wide: true }),
        )}
      </section>
    </article>
  )
}
