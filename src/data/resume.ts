// Homepage résumé content. Keep it in step with the two PDFs in public/.

export type Entry = {
  org: string;
  role: string;
  dates: string;
  points: string[];
};

export const experience: Entry[] = [
  {
    org: "Alibaba Cloud, Tongyi Dianjin",
    role: "Algorithm Engineer Intern",
    dates: "Jun 2026 – Aug 2026",
    points: [
      "Built an agentic assistant that turns investment research reports into interactive Q&A, with a custom agent architecture instead of standard RAG.",
      "Delivered the first working prototype in 3 days, with over 90% response accuracy against the work of human analysts.",
      "Benchmarked open-source models to choose the best performer, and was invited to present on agentic AI to 50–60 staff.",
    ],
  },
  {
    org: "Peking University, HOME Lab",
    role: "Research Assistant, real-time 3D human pose estimation",
    dates: "Jun 2025 – Dec 2025",
    points: [
      "Implemented calibration and keypoint integration for sparse-sensor 3D motion reconstruction running in real time.",
      "Built validation that traces intermediate results for joint stability, temporal consistency and latency, catching instabilities visual inspection missed.",
    ],
  },
  {
    org: "REON Technology",
    role: "Software Engineer Intern",
    dates: "Jun 2023 – Jan 2024",
    points: [
      "Designed a data-validation layer (schema checks, timestamp alignment, unit normalization) so battery experiments produced trustworthy datasets on the first pass.",
      "Dockerized the monitoring stack with structured logs and health probes, for stable nightly runs and one-command deploys.",
    ],
  },
  {
    org: "DIY Perks, authorized Bilibili channel",
    role: "Channel Operator, Translator & Proofreader",
    dates: "Nov 2020 – present",
    points: [
      "Lead a 7-person team localizing videos across Bilibili, Tencent, Baidu and Xigua on a weekly schedule.",
      "Grew to 1M+ followers in the first month and negotiated 6 brand partnerships worth $25,000+.",
    ],
  },
  {
    org: "Brandeis University",
    role: "Teaching Assistant, COSI 150A Compiler Design",
    dates: "Jan 2024 – May 2024",
    points: ["Held weekly office hours for 20+ students on lexing, parsing, code generation and optimization."],
  },
  {
    org: "Brandeis PC Building Club",
    role: "Founder & President",
    dates: "Nov 2023 – May 2025",
    points: ["Started from zero, then ran 6 workshops for 30 students that ended in 20 working PCs."],
  },
];

export const education = [
  {
    school: "Carnegie Mellon University, Entertainment Technology Center",
    degree: "Master of Entertainment Technology",
    dates: "Aug 2026 – May 2028",
  },
  {
    school: "Brandeis University",
    degree: "B.S. Computer Science, minor in Economics",
    dates: "Sep 2021 – May 2025",
  },
];

export const skills: [string, string][] = [
  ["Programming", "Python, C#, TypeScript, Java, Rust, GDScript"],
  ["Games and 3D", "Unity, Godot, VR, custom controllers and dance pads, shaders, playtesting, Blender, 3D printing"],
  ["AI", "Custom agents, model benchmarking and evaluation, LoRA fine-tuning, text-to-speech"],
  ["Systems", "Docker, Linux administration, WireGuard, Tailscale, SQLite, Tauri"],
  ["Languages", "Mandarin (native), English (fluent)"],
];
