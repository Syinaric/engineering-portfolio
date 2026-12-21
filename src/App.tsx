import React, { useEffect, useRef, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import Lightfall from './components/Lightfall';
import ProjectModal, { ProjectInfo } from './components/ProjectModal';

const RESUME_URL =
  'https://drive.google.com/file/d/1xC6o2sthBAlpdtKQiLXJ1h2jSHA-UkNi/view?usp=sharing';

const links = [
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/mahir-arora' },
  { label: 'GitHub', url: 'https://github.com/Syinaric' },
  { label: 'email', url: 'mailto:m59arora@uwaterloo.ca' },
  { label: 'résumé', url: RESUME_URL },
];

const projects: ProjectInfo[] = [
  {
    title: 'Neural Network Pruning with QAOA (Qismet)',
    category: 'Machine Learning',
    images: [
      require('./assets/qismet-hw100.png'),
      require('./assets/qismet-speed.png'),
    ],
    description:
      'Research for IBM Qiskit Fall Fest 2026 on finding a smaller subnetwork inside a neural network that keeps its accuracy, by fitting the retraining loss as a quadratic over neuron inclusion bits and solving it with a QAOA circuit on the IBM Fez quantum computer.',
    details:
      'Pruning removes neurons from a trained network, but choosing which ones to remove normally means retraining every candidate, and the number of candidates explodes with network size. Qismet retrains only a small sample of pruned networks, then fits the retraining loss as a quadratic function of the binary inclusion/exclusion of each neuron group (a QUBO). That function is transformed into a quantum problem in IBM Qiskit: the loss is encoded as a cost operator acting on qubits that represent every possible pruned network at once, and a mixing operator is applied so that high-cost states destructively interfere and low-cost states constructively interfere. Measuring the circuit yields candidate subnetworks, and the most promising one is retrained. Run on the ibm_fez quantum computer, the search was significantly faster than classical brute force or random sampling: a 16-qubit version found a pick in the top 0.7% of all 12,870 possible networks in about 2 minutes versus 1.9 hours of brute force, and a pre-registered 100-qubit run on a 784 → 400 → 10 network produced pruned networks with half the neurons that beat the full network on the test set in every seed.',
    achievements: ['56× faster than brute force', '100 qubits on ibm_fez', '84.4% accuracy with half the neurons'],
    links: [{ label: 'Code', url: 'https://github.com/Syinaric/Qismet' }],
  },
  {
    title: 'Systolic Array GEMM Engine',
    category: 'ASIC',
    images: [
      require('./assets/systolic-array.png'),
    ],
    description:
      'An 8×8 output-stationary systolic array for INT8 matrix multiply, written in synthesizable SystemVerilog and verified with cocotb testbenches checked against Python golden models, with a GitHub Actions regression that sweeps parameters on every push.',
    details:
      'A hardware GEMM (general matrix multiply) accelerator built from the processing element up. Each PE performs one signed INT8 multiply-accumulate per cycle into a 32-bit accumulator, passing operands east and south to its neighbours, and holds its finished result in a shadow register so a new tile can start while the previous one is still being read out. The PEs are tiled into a parameterized N×N mesh (currently 8×8) wrapped in a skew network of delay lines, which staggers each row and column of operands by the right number of cycles so every MAC lands on the correct pair, and fans the first/last tile tags out to each row\'s arrival time. Results leave through a column-wise drain chain rather than a wide combinational readout. Verification is done in cocotb: Python golden models of the PE, the delay line, and the full mesh generate expected results, and self-checking testbenches assert against the RTL so a mismatch fails the run instead of hiding in a waveform. A GitHub Actions workflow runs the whole regression under Icarus Verilog on every push, including parameter sweeps across array and delay depths. Ongoing work is the control FSM for tile sequencing and an INT32 to INT8 requantization stage.',
    links: [
      { label: 'Code', url: 'https://github.com/Syinaric/Systolic-Array-GEMM-Engine' },
    ],
  },
  {
    title: 'SPI-Controlled PWM Peripheral',
    category: 'ASIC',
    description:
      'An SPI Mode 0 peripheral in Verilog with memory-mapped control of 16 digital outputs and 16 PWM channels, built for the Tiny Tapeout flow and verified with cocotb testbenches.',
    details:
      'An SPI Mode 0 peripheral with memory-mapped control of 16 digital outputs and 16 PWM channels, built in Verilog for the Tiny Tapeout ASIC flow. The SPI inputs (SCLK, COPI, nCS) come from a different clock domain, so each passes through a multi-stage synchronizer before edge detection on SCLK and nCS. Each 16-bit transaction shifts into a register on SCLK rising edges: one read/write bit, a 7-bit address, and 8 bits of data. The write is committed only on the nCS rising edge, and only if exactly 16 bits arrived, so partial or noisy transactions are dropped. Five registers control output enables for both 8-bit banks, PWM enables for both banks, and a shared PWM duty cycle from 0% to 100%, with the PWM running at about 3 kHz from a 10 MHz clock. Verification is done in cocotb, with tests that drive real SPI transactions and check register writes, PWM frequency, and duty cycle, run by GitHub Actions on every push alongside the GDS and FPGA builds.',
    links: [{ label: 'Code', url: 'https://github.com/Syinaric/onboarding-start' }],
  },
  {
    title: 'Line Follower Robot',
    images: [
      require('./assets/UTRA.jpg'),
      require('./assets/UTRAMAP.png'),
    ],
    description:
      'Autonomous line-following robot using IR, color, and ultrasonic sensors with edge-following algorithms, paired with a Gemini-powered web app that segments tracks from images and runs a memory-efficient simulation on a 32KB Arduino R3.',
    details:
      'Autonomous line-following robot using IR, color, and ultrasonic sensors with edge-following algorithms. Completed complex track navigation with mini tasks including target hitting and cube manipulation. Features a Gemini API-powered web application that segments tracks from images and measurements, plus a GPS system for sensor data cross-referencing. Implemented an innovative memory-efficient track simulation system on Arduino R3 with only 32KB of memory.',
    links: [{ label: 'Code', url: 'https://github.com/Aabjosh/Utra-Hacks-2026' }],
  },
  {
    title: 'Custom Low-Dropout (LDO) Voltage Regulator PCB',
    images: [
      require('./assets/PCB.png'),
    ],
    description:
      'A custom 3.3V low-dropout regulator PCB built around the TPS7A02 in Altium, supporting stable regulation from a 5–12V input with careful component selection, decoupling, and grounding for low-noise analog performance.',
    details:
      'Designed a custom 3.3V low-dropout (LDO) regulator PCB using the TPS7A02 series, supporting stable regulation from 5–12V input for embedded systems. Selected resistors and capacitors based on ESR, temperature coefficient, and stability requirements from datasheet analysis. Implemented proper schematic hierarchy including power ports, EN pull-up network, decoupling layout strategy, and grounding best practices for low-noise analog performance.',
    hologram: {
      shape: 'cube',
      modelUrl: '/models/pcb.gltf',
      // Authored Z-up; tip it upright.
      rotation: [-Math.PI / 2, 0, 0],
    },
  },
  {
    title: 'Autonomous Utility Robotic Arm for Farming (AURA Farm)',
    images: [
      require('./assets/AURA FARM.jpg'),
      require('./assets/Front end AURA.png'),
      require('./assets/API USE.JPG'),
    ],
    description:
      'A 6-DOF robotic arm for agricultural automation that integrates live sensor data, computer vision (OpenCV, YOLOv8), and inverse kinematics to automatically plan and execute irrigation, fertilization, harvesting, and inspection tasks.',
    details:
      'Autonomous robotic arm system for agricultural automation with data-driven decision making. Integrates AgroMonitoring API for real-time sensor data, uses computer vision (OpenCV, YOLOv8) for object detection, and implements inverse kinematics for 6-DOF arm control. Automatically generates and executes tasks like irrigation, fertilization, harvesting, and field inspection based on real-time conditions.',
    links: [{ label: 'Code', url: 'https://github.com/Syinaric/A.U.R.A.-Farm' }],
    hologram: {
      shape: 'cube',
      modelUrl: '/models/aura.gltf',
      // Authored Z-up; tip it upright.
      rotation: [-Math.PI / 2, 0, 0],
    },
  },
  {
    title: 'Wind-Powered Triboelectric Nanogenerator (TENG)',
    images: [
      require('./assets/teng1.jpg'),
      require('./assets/teng2.jpg'),
    ],
    description:
      'A wind-driven nanogenerator that converts airflow into electricity via the triboelectric effect, using a 3D-printed rotor to repeatedly contact Teflon and aluminum electrodes, rectified and stored to reach 16V at 65Hz.',
    details:
      'Nano Design Days 2025: Designed and built a wind-driven Triboelectric Nanogenerator (TENG) capable of converting mechanical energy into electrical energy using the triboelectric effect. The device harvests energy from airflow, causing a rotor to spin and repeatedly bring Teflon into contact with aluminum foil electrodes, generating charge through contact-separation. The mechanical structure was custom-designed and 3D-printed in PLA to ensure electrical isolation and precise alignment. A conductive slip-contact electrically references the rotating shaft while allowing smooth rotation, and the generated high-voltage AC signal was rectified with a 1N4001 diode and stored in a capacitor, driving an LED and measurable voltage on a breadboard circuit.',
    achievements: ['16V', '65Hz'],
  },
  {
    title: 'Custom BLDC Motor',
    images: [
      require('./assets/complete motor.jpg'),
      require('./assets/stator.jpg'),
      require('./assets/magnets.jpg'),
      require('./assets/wired stator.jpg'),
    ],
    description:
      'A brushless DC motor built from scratch: a 12-slot stator and rotor designed in CAD, 3D printed, and hand-wound in a three-phase star configuration, driven as a three-phase BLDC with external ESC control.',
    details:
      'Designed and built a custom brushless DC motor from scratch. Created a 12-slot stator and rotor in CAD, 3D printed prototypes, and wound the stator in a three-phase star (wye) configuration with alternating polarity coils. The motor runs as a three-phase BLDC with external ESC control, demonstrating expertise in electromagnetics, CAD design, and manufacturing processes.',
    hologram: {
      shape: 'torus',
      modelUrl: '/models/bldc-motor.gltf',
      // Model is authored Z-up; tip it upright.
      rotation: [-Math.PI / 2, 0, 0],
    },
  },
  {
    title: 'BotAutonomy',
    images: [
      require('./assets/BotAutonomy.jpeg'),
    ],
    description:
      'A smart plant-care system combining hardware, software, and AI to monitor plant health, automate watering, and provide real-time feedback through a chatbot and web dashboard.',
    links: [
      { label: 'Code', url: 'https://github.com/mibrahim20071030/BotAutonomy' },
      { label: 'Project', url: 'https://dorahacks.io/buidl/26416/' },
    ],
  },
  {
    title: 'Sumo Bot',
    images: [
      require('./assets/Sumobot.jpeg'),
    ],
    description:
      'A manually driven Arduino sumo robot designed to push opponent bots out of the ring, built for precise control and robust competition. Came in first place in the sumo category and second overall.',
    achievements: ['1st Place Sumo Category', '2nd Overall'],
  },
  {
    title: 'Robot Ping Pong Opponent',
    images: [
      require('./assets/pp1.jpg'),
      require('./assets/pp2.jpg'),
      require('./assets/pp3.jpg'),
      require('./assets/pp4.jpg'),
    ],
    description:
      'An Arduino ball-launching robot that fires ping pong balls at speed and accuracy, with a rotating aim, adjustable firing power, and a multi-ball feeder system.',
    details:
      'Built a prototype of a ping pong ball launching robot using an Arduino Uno R3, along with a mix of DC and servo motors. The robot can rapidly fire ping pong balls at high speed and with impressive accuracy. It can rotate to aim in different directions, and its mechanical design includes a feeder system that holds multiple balls, launching them with a 3-second delay between shots. Both the firing power and direction are fully adjustable.',
    links: [{ label: 'Drawings', url: '/All Assemblies (1)-combined.pdf' }],
    hologram: {
      shape: 'cube',
      modelUrl: '/models/pingpong-launcher.gltf',
      // Authored Z-up; tip it upright.
      rotation: [-Math.PI / 2, 0, 0],
    },
  },
];

const uwasic: ProjectInfo = {
  title: 'Digital Design at UWASIC',
  logo: require('./assets/uwasic-logo.png'),
  role: 'RTL Design & Verification Member',
  organization: 'UWASIC',
  start: '2026-03',
  summary: 'Ethernet Parser and Ray Tracer',
  images: [
    require('./assets/ethernet1.png'),
    require('./assets/ethernet2.png'),
  ],
  description:
    "Designing and verifying hardware with Waterloo's ASIC design team: a 10 Gb/s Ethernet PCS and TinyTracer, a ray-tracing chip for Tiny Tapeout.",
  details:
    "Digital Design member at UWASIC, the University of Waterloo's ASIC design team, working in SystemVerilog and cocotb.",
  sections: [
    {
      heading: '10G Ethernet Parser',
      points: [
        'A modular 10 Gb/s Ethernet physical coding sublayer (PCS) in synthesizable SystemVerilog, sitting between XGMII and the SerDes',
        'Built from independently simulated blocks: 64b/66b encode/decode, scrambling, TX/RX gearboxes, and block sync that bit-slips until RX locks onto 66-bit boundaries',
        'I own verification for the entire receive path',
        'Wrote self-checking testbenches that model the expected output and assert against the RTL, so mismatches fail the run automatically',
        'Also contributed RTL for parts of the design',
      ],
      link: { label: 'Ethernet Parser code', url: 'https://github.com/UW-ASIC/10G-Ethernet-Parser' },
    },
    {
      heading: 'TinyTracer (Ray Tracer)',
      points: [
        'TinyTracer is a small ray-tracing chip for Tiny Tapeout: a host sends a 3D scene over UART and the chip renders it pixel by pixel',
        'My role so far is verification: I am writing the top-level cocotb testbench for the functional units (FU Control plus the ALU, multiplier, and CORDIC)',
        'It checks that operands come from the right registers, results reach the right destination, and each unit meets its cycle latency',
        'It also checks that the ALU and multiplier never stall while CORDIC is busy, nothing hangs or writes stray values, and reset behaves',
        'Stress tests run 600 random macro-ops and 5,000 back-to-back ALU/multiplier ops, checking cycle counts against the design spec',
      ],
      link: {
        label: 'Ray Tracer branch',
        url: 'https://github.com/UW-ASIC/TinyTracer/tree/fu-control-tb',
      },
    },
  ],
};

const skyjack: ProjectInfo = {
  title: 'Electrical Engineering Co-op at Skyjack (Linamar)',
  logo: require('./assets/skyjack-icon.png'),
  role: 'Electrical Engineering',
  organization: 'Skyjack Inc.',
  employmentType: 'Co-op',
  start: '2026-05',
  end: '2026-08',
  location: 'Guelph, ON',
  summary: 'Testing, validation and electrical harness design',
  description:
    'Tested and debugged machine dashboards, automated dashboard creation in MATLAB/Simulink, and designed a custom PCB to replace a boom lift wiring harness.',
  details: 'Guelph, ON · May – Aug 2026',
  sections: [
    {
      points: [
        'Ran and debugged truth table and sequence tests on machine dashboards, tracing failures to dashboard logic, display behavior, or test outputs',
        'Wrote a MATLAB script for Simulink that automated manual dashboard creation, saving 8 hours per machine',
        'Built Excel VBA macros that cut 3 hours of testing and made results easier to analyze',
        'Designed a custom PCB to replace a boom lift wiring harness, routing signals between a Speedgoat controller, ECU 6 I/O modules, 4 solenoid relays, and a dual 300A motor driver',
      ],
    },
  ],
  links: [{ label: 'Skyjack', url: 'https://www.skyjack.com/' }],
};

const skyjackAdvancedEng: ProjectInfo = {
  title: 'Advanced Engineering/Innovations at Skyjack',
  logo: require('./assets/skyjack-icon.png'),
  role: 'Advanced Engineering/Innovations',
  organization: 'Skyjack Inc.',
  employmentType: 'Co-op',
  start: '2026-11',
  summary: 'Incoming W27',
  description: 'Incoming Winter 2027 co-op on the Advanced Engineering/Innovations team at Skyjack.',
  links: [{ label: 'Skyjack', url: 'https://www.skyjack.com/' }],
};

const stealth: ProjectInfo = {
  title: 'Engineering at Stealth Startup',
  logo: require('./assets/stealth-logo.png'),
  logoShape: 'circle',
  role: 'Engineering',
  organization: 'Stealth Startup',
  start: '2026-10',
  summary: 'Inference Hardware',
  description: 'Engineering at a stealth startup building inference hardware.',
};

const experience: ProjectInfo[] = [skyjackAdvancedEng, stealth, uwasic, skyjack];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "Nov 2026 - Present · 2 mos", counting months inclusively like LinkedIn. */
const formatTenure = (start: string, end?: string) => {
  const [sy, sm] = start.split('-').map(Number);
  const now = new Date();
  const [ey, em] = end ? end.split('-').map(Number) : [now.getFullYear(), now.getMonth() + 1];
  const total = Math.max(1, (ey - sy) * 12 + (em - sm) + 1);
  const yrs = Math.floor(total / 12);
  const mos = total % 12;
  const length = [
    yrs ? `${yrs} yr${yrs > 1 ? 's' : ''}` : '',
    mos ? `${mos} mo${mos > 1 ? 's' : ''}` : '',
  ].filter(Boolean).join(' ');
  const label = (y: number, m: number) => `${MONTHS[m - 1]} ${y}`;
  return `${label(sy, sm)} - ${end ? label(ey, em) : 'Present'} · ${length}`;
};

/** Everything reachable as its own page, i.e. everything with a URL. */
const pages: ProjectInfo[] = [...projects, ...experience];

const slugify = (title: string) =>
  title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Resolves the current URL hash to a page, or null for the home view. */
const pageFromHash = (): ProjectInfo | null => {
  const slug = window.location.hash.replace(/^#\/?/, '');
  return pages.find((page) => slugify(page.title) === slug) ?? null;
};

const useTheme = () => {
  const [dark, setDark] = useState(
    () => document.documentElement.classList.contains('dark')
  );

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  return { dark, toggle: () => setDark((d) => !d) };
};

const ThemeToggle: React.FC<{ dark: boolean; toggle: () => void }> = ({ dark, toggle }) => (
  <button
    onClick={toggle}
    aria-label="Toggle color theme"
    className="fixed top-5 right-5 z-50 flex h-9 w-9 items-center justify-center rounded-full border border-neutral-300 text-neutral-600 transition-colors hover:border-neutral-500 hover:text-neutral-900 dark:border-neutral-700 dark:text-neutral-400 dark:hover:border-neutral-500 dark:hover:text-neutral-100"
  >
    {dark ? (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    ) : (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
      </svg>
    )}
  </button>
);

const projectFilters = ['All', 'ASIC', 'Machine Learning', 'Robotics'] as const;
type ProjectFilter = (typeof projectFilters)[number];

function App() {
  const { dark, toggle } = useTheme();
  const [openProject, setOpenProject] = useState<ProjectInfo | null>(pageFromHash);
  const initialized = useRef(false);
  const [filter, setFilter] = useState<ProjectFilter>('All');
  const filteredProjects =
    filter === 'All'
      ? projects
      : projects.filter((p) => (p.category ?? 'Robotics') === filter);

  // Each page gets a history entry so the browser's back/forward buttons move
  // between home and a project instead of leaving the site. A deep link is
  // rewritten as home + push, so there is always a home entry to go back to.
  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      const landed = pageFromHash();
      if (landed) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
        window.history.pushState(null, '', `#${slugify(landed.title)}`);
      }
    }
    const onPopState = () => setOpenProject(pageFromHash());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const openPage = (page: ProjectInfo) => {
    window.history.pushState(null, '', `#${slugify(page.title)}`);
    setOpenProject(page);
  };

  // Closing goes back so the modal and the history stack stay in sync; the
  // popstate handler above is what actually clears the open page.
  const closePage = () => window.history.back();

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
      {/* Falling-light background, dimmed behind the text column by .lightfall-dim */}
      <div className="lightfall-dim fixed inset-0 z-0">
        <Lightfall
          colors={['#ffffff']}
          backgroundColor="#94a3b8"
          speed={0.3}
          streakCount={2}
          streakWidth={0.8}
          twinkle={0.3}
          backgroundGlow={0.1}
          headGlow={0.6}
          bloom={0.35}
          mouseInteraction={false}
          holdToWarp
          intro
          lightMode={!dark}
        />
      </div>

      <ThemeToggle dark={dark} toggle={toggle} />
      <Analytics />

      <main className="relative z-10 mx-auto max-w-2xl px-6 py-20 sm:py-28">
        {/* Header */}
        <header>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Mahir Arora</h1>
          <p className="mt-4 text-lg leading-relaxed text-neutral-600 dark:text-neutral-400">
            Nanotechnology Engineering student at the University of Waterloo. Currently
            a Digital Design member at{' '}
            <button
              onClick={() => openPage(uwasic)}
              className="font-bold text-neutral-900 underline decoration-neutral-400 underline-offset-4 transition-colors hover:decoration-neutral-900 dark:text-neutral-100 dark:decoration-neutral-500 dark:hover:decoration-neutral-100"
            >
              UWASIC
            </button>
            , working on ASIC design in Verilog. Prev. Electrical Engineering Co-op at{' '}
            <button
              onClick={() => openPage(skyjack)}
              className="font-bold text-neutral-900 underline decoration-neutral-400 underline-offset-4 transition-colors hover:decoration-neutral-900 dark:text-neutral-100 dark:decoration-neutral-500 dark:hover:decoration-neutral-100"
            >
              Skyjack (Linamar)
            </button>
            .
          </p>

          {/* Links, in one sentence */}
          <p className="mt-6 text-base text-neutral-600 dark:text-neutral-400">
            Find me on{' '}
            {links.map((link, i) => (
              <React.Fragment key={link.label}>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 transition-colors hover:decoration-neutral-900 dark:text-neutral-100 dark:decoration-neutral-600 dark:hover:decoration-neutral-100"
                >
                  {link.label}
                </a>
                {i < links.length - 2 ? ', ' : i === links.length - 2 ? ', or my ' : '.'}
              </React.Fragment>
            ))}
          </p>
        </header>

        {/* Experience, LinkedIn-style */}
        <section className="mt-16">
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">
            Experience
          </h2>
          <ul className="mt-6 divide-y divide-neutral-200 dark:divide-neutral-800">
            {experience.map((entry) => (
              <li key={entry.title} className="py-5 first:pt-0">
                <div
                  className="group flex cursor-pointer gap-4"
                  onClick={() => openPage(entry)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openPage(entry);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                >
                  {entry.logo ? (
                    <img
                      src={entry.logo}
                      alt={`${entry.organization ?? entry.title} logo`}
                      className={`h-12 w-12 shrink-0 object-cover ${
                        entry.logoShape === 'circle' ? 'rounded-full' : 'rounded-md'
                      }`}
                    />
                  ) : (
                    <div className="h-12 w-12 shrink-0 rounded-md bg-neutral-200 dark:bg-neutral-800" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-lg font-semibold tracking-tight underline-offset-4 group-hover:underline">
                        {entry.role ?? entry.title}
                      </h3>
                      {entry.start && !entry.end && (
                        <span className="shrink-0 rounded-md bg-neutral-100 px-2 py-0.5 text-xs font-semibold text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
                          Present
                        </span>
                      )}
                    </div>
                    {entry.organization && (
                      <p className="text-sm text-neutral-800 dark:text-neutral-200">
                        {[entry.organization, entry.employmentType].filter(Boolean).join(' · ')}
                      </p>
                    )}
                    {entry.start && (
                      <p className="text-sm text-neutral-500">{formatTenure(entry.start, entry.end)}</p>
                    )}
                    {entry.summary && (
                      <p className="mt-2 text-sm text-neutral-700 dark:text-neutral-300">{entry.summary}</p>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {[
          { heading: 'Projects', items: filteredProjects, filters: true },
        ].map(({ heading, items, filters }) => (
        <section key={heading} className="mt-16">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">
              {heading}
            </h2>
            {filters && (
              <div role="tablist" aria-label="Filter projects" className="flex gap-2">
                {projectFilters.map((f) => (
                  <button
                    key={f}
                    role="tab"
                    aria-selected={filter === f}
                    onClick={() => setFilter(f)}
                    className={`border px-3 py-1 font-mono text-[11px] uppercase tracking-[0.2em] transition-colors ${
                      filter === f
                        ? 'border-neutral-900 bg-neutral-900 text-neutral-50 dark:border-neutral-100 dark:bg-neutral-100 dark:text-neutral-900'
                        : 'border-neutral-300 text-neutral-500 hover:border-neutral-500 hover:text-neutral-900 dark:border-neutral-700 dark:hover:border-neutral-500 dark:hover:text-neutral-100'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            )}
          </div>
          <ol className="mt-6 space-y-8">
            {items.map((project, i) => (
              <li key={project.title} className="flex gap-4">
                <span className="mt-1 w-6 shrink-0 font-mono text-sm text-neutral-400 dark:text-neutral-600">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div
                  className="group min-w-0 flex-1 cursor-pointer"
                  onClick={() => openPage(project)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openPage(project);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                >
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="text-lg font-semibold tracking-tight underline-offset-4 group-hover:underline">
                      {project.title}
                      {project.hologram && (
                        <span className="ml-2 align-middle font-mono text-[10px] font-normal tracking-[0.2em] text-neutral-400 dark:text-neutral-600">
                          3D
                        </span>
                      )}
                    </h3>
                    {project.logo && (
                      <img
                        src={project.logo}
                        alt=""
                        className="h-9 max-w-[110px] shrink-0 rounded-md bg-white object-contain p-1 ring-1 ring-neutral-200 dark:ring-neutral-800"
                      />
                    )}
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                    {project.description}
                  </p>
                  {project.links && (
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                      {project.links.map((link) => (
                        <a
                          key={link.url}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="text-sm font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 transition-colors hover:decoration-neutral-900 dark:text-neutral-100 dark:decoration-neutral-600 dark:hover:decoration-neutral-100"
                        >
                          {link.label} ↗
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>
        ))}

        {/* About */}
        <section className="mt-16">
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">
            About
          </h2>
          <div className="mt-6 space-y-4 text-base leading-relaxed text-neutral-600 dark:text-neutral-400">
            <p>
              I'm passionate about creating technology that makes life smarter, more
              sustainable, and more connected. I'm particularly interested in
              semiconductor manufacturing and advanced lithography, computer
              architecture, FPGAs, and ASICs, and how these technologies enable
              high-performance computing, AI, and automation at scale. I enjoy working
              across robotics, AI, PCB design, and embedded systems, combining hardware
              and software to turn ideas into functional systems. From circuit and PCB
              design to firmware, RTL, and mechanical iteration, I'm drawn to projects
              that sit at the intersection of physics, electronics, and real-world
              impact.
            </p>
            <p>
              Always happy to connect and chat about chips, hardware, or anything at
              the intersection of semiconductors and computing, feel free to reach out!
            </p>
            <p className="text-sm">
              <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-neutral-500">
                Interests
              </span>
              <br />
              Semiconductor Technology, Computer Architecture, FPGA Design, ASIC
              Design, Advanced Manufacturing, Robotics, PCB Design, Embedded Systems,
              CAD
            </p>
          </div>
        </section>

        <footer className="mt-20 border-t border-neutral-200 pt-6 text-sm text-neutral-500 dark:border-neutral-800">
          © {new Date().getFullYear()} Mahir Arora
        </footer>
      </main>

      {openProject && (
        <ProjectModal project={openProject} onClose={closePage} />
      )}
    </div>
  );
}

export default App;
