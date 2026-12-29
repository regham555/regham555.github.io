export const slugOf = (title) =>
  title.toLowerCase().replace(/[^a-z0-9]+/g, '-')

export const projects = [
  {
    title: '2D Convolution Accelerator',
    description:
      'A parameterized 2D convolution accelerator in SystemVerilog, with an FSM controller, a pipelined MAC, ping-pong input buffers and AXI-Stream interfaces.',
    tags: ['SystemVerilog', 'Questa', 'Synopsys Design Compiler', 'AXI-Stream'],
    date: 'Fall 2026',
    status: 'Complete',
    tone: 'systems',
    diagram: 'conv',
    // Shown on Home. The numbers come from `plan` below.
    feature: {
      line: 'Designed in SystemVerilog, verified in Questa and synthesized with Synopsys Design Compiler.',
      results: [
        ['Up to 36%', 'shorter clock period after retiming'],
        ['About 29%', 'less execution time at 24 bits'],
        ['0 errors', 'in 10,000 constrained-random tests per run'],
      ],
    },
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

export const upcoming = [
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
