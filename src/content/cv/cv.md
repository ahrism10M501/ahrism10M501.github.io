---
title: CV
name: Damin Lee
headline: Building Practical AI Systems · Physical Agents
links:
  github: https://github.com/ahrism10M501
  orcid: https://orcid.org/0009-0003-2952-1686
  linkedin: https://www.linkedin.com/in/l-all-means
  youtube: https://www.youtube.com/@ahrism-3475
  email: l.all.means@gmail.com
---

Undergraduate researcher in Electronic Engineering at Kyonggi University, focusing on physical AI for humanoid robots.
Experienced in simulation-based robot learning with Isaac Sim and Isaac Lab, from motion retargeting and reinforcement learning to sim-to-sim validation, and in building research and engineering tools end to end with AI coding agents.

**Research Interests** · Physical AI · Humanoid Robots · Reinforcement Learning · Imitation Learning · Computer Vision

## Education

| Period | Program | Institution |
|---|---|---|
| 2022.03 – Present | B.S. in Electronic Engineering | School of Electronic Engineering, Kyonggi University |
| 2024.10 – 2025.07 | Computer Vision AI Practical Project Course | Korea IT Academy, Gangnam Yeoksam |

## Research Experience

### Undergraduate Researcher, RV LAB (Robotics and Vision Lab.) <span class="when">2026.05 – Present</span>

*Kyonggi University · Robot Team · Advisor: Prof. Minseong Choi*

- **Humanoid motion imitation.** Retargeted a human motion-capture kick to the Unitree G1 (29 DoF) with GMR, trained a motion-tracking policy with PPO across 4,096 parallel Isaac Lab environments, and validated it sim-to-sim in MuJoCo through Unitree's deployment state machine ([video](https://ahrism10m501.github.io/projects/g1-kick/)).
- **Humanoid manipulation (in progress).** Conducting Isaac Lab-based research on language-instructed manipulation with the Unitree G1 and Dex3 hands.
- **Research infrastructure.** Ported unitree_rl_lab to Isaac Lab 3.0 and Isaac Sim 6, authored a step-by-step G1 training tutorial for the team, and set up the laboratory's multi-repository project hub on GitHub.

## Leadership

### President, EoN Academic Club <span class="when">2026.01 – Present</span>

*Department of Electronic Engineering, Kyonggi University · approx. 20 members*

- Directed the **2026 School of Electronic Engineering Year-End Showcase** (Nov. 24–25, 2026), hosted by EoN: 22 posters from 10 laboratories and clubs, live robot demonstrations (Unitree Go2, SO-ARM101), and an [online exhibition](https://kyonggi-eon.github.io/news/2026/ee-exhibition-posters/).
- Organized technical seminars (layout design, idea contest), a cleanroom process practicum, and industry visits (SEMICON Korea 2026, AI Summit Seoul 2026).

## Military Service

### Bridge Construction Specialist, Republic of Korea Army <span class="when">2023.03 – 2024.09</span>

## Projects

### XR Teleoperation of a Doosan A0912 Arm, Capstone Design <span class="when">2026</span>

*Isaac Sim / Isaac Lab · Meta Quest 3 · ROS 2 · Videos: [real-arm sync](https://youtu.be/E7zxoJs1G1E), [simulation](https://youtu.be/3O34VWh6BDM)*

- Integrated Isaac Sim with Meta Quest 3 through CloudXR streaming, enabling 6-DoF end-effector teleoperation with damped-least-squares inverse kinematics and workspace, reach, and tilt constraints.
- Mirrored the simulated arm to the physical A0912 in real time via ROS 2 (`servoj_stream`), and drove the wafer gripper through a calibrated Dynamixel bridge on a Jetson over Wi-Fi; added a passthrough mode that overlays the simulated arm on the real one.
- Built the Isaac Lab experiment environments (pipette and wafer handling, Robotiq block picking, Push-T with reinforcement-learning and visual imitation-learning baselines) and a demonstration-recording pipeline.

### IGZO TFT Design, Simulation, and Fabrication <span class="when">2026</span>

*EoN team project · KLayout · DEVSIM/TCAD · [Report](https://kyonggi-eon.github.io/hw_2026/)*

- Designed IGZO thin-film transistors, inverters, gate-misalignment test structures, and 1 µm-class devices on a single 25 × 25 mm photomask (672 cells).
- Developed the process recipe, simulated device characteristics with DEVSIM/TCAD, and participated in hands-on fabrication.

### Real-Time Onomatopoeia-Based AR Captioning <span class="when">2025</span>

*Capstone of the Computer Vision AI course at Korea IT Academy · Team of four · PyTorch · YOLOv8 · OpenCV · [Report](https://ahrism10m501.github.io/files/2025-onomatopoeia/onomatopoeia-ar-report.pdf) · [Code](https://github.com/ahrism10M501/onomatopoeia_captioning)*

- Proposed a captioning system for deaf and hard-of-hearing viewers that converts sounds into onomatopoeia and displays them as animated captions on the object producing the sound.
- Built an onomatopoeia-labeled dataset from AI Hub image–sound data (9 kitchen-sound classes) by clustering OpenL3 audio embeddings with k-means.
- Benchmarked a custom ResNet audio classifier against YAMNet (precision 94% vs. 89%) and YOLOv8 against SSD and a custom detector (mAP@0.5 94% vs. 42% and 17%), and integrated them into a real-time pipeline with VAD filtering and an OpenCV caption-animation library.
- Analyzed failure modes in the final report (dataset mismatch, microphone dependence); the concept is being developed into a product through the 2026 Hanium ICT Mentoring program.

### Web Platforms <span class="when">2026</span>

| Project | Contribution | Stack |
|---|---|---|
| [EoN Club Website](https://kyonggi-eon.github.io/) | Planning, design, and development; Markdown-only publishing for non-developers | Jekyll, GitHub Pages |
| [RV LAB Website](https://rvlab-univ.github.io/) | Visual design and an object-detection-themed home page | Astro |
| [Personal Site](https://ahrism10m501.github.io/) | Desktop-style blog with study notes on neural networks, ML, and algorithms | Astro, Playwright |

## AI-Assisted Development

Uses Claude Code, OpenAI Codex, and Google Antigravity daily as core development tools, and builds agent tooling for research and club workflows.

| Tool | Description |
|---|---|
| [ppt-gener](https://github.com/ahrism10M501/ppt_gener_harness) | Presentation-generation harness with agent skills for planning, slides, charts, animations, and posters, including the RV LAB template |
| wiki-mcp | Local research knowledge base exposed to agents through an MCP server for search and source retrieval |
| autopilot | Claude Code plugin that runs tests and an independent critic agent before an autonomous task is accepted |
| issue-journal | Agent skill that records multi-repository laboratory work as linked GitHub issues |
| [eon-editor](https://github.com/ahrism10M501/eon-editor) | Desktop Markdown editor for GitHub Pages sites that relies on local Git credentials instead of stored tokens |

## Certifications

| Certification | Issuer | Date |
|---|---|---|
| Advanced Data Analytics Semi-Professional (ADsP) | Korea Data Agency | 2025.06 |
| SQL Developer (SQLD) | Korea Data Agency | 2024.12 |

## Skills

| Area | Skills |
|---|---|
| Programming | Python, C/C++, MATLAB, JavaScript/TypeScript |
| Robot Learning | Isaac Sim, Isaac Lab, MuJoCo, reinforcement learning (PPO, rsl_rl), imitation learning, motion retargeting (GMR), XR teleoperation (Meta Quest 3), ROS 2 |
| AI and Vision | PyTorch, NumPy, scikit-learn, YOLO |
| Hardware | KLayout, DEVSIM/TCAD, Simulink, Arduino, digital logic design |
| Tools | Claude Code, Codex, Antigravity, Git, GitHub Actions, Docker |
