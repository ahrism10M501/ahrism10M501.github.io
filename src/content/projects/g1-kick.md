---
title: "강화학습으로 Unitree G1 발차기 학습"
summary: "사람의 발차기 모션 캡처를 휴머노이드 G1에 옮기고, Isaac Lab에서 강화학습으로 따라 하게 만든 뒤 MuJoCo에서 확인했습니다."
image: /images/projects/g1-kick/g1-kick.png
tags: [Isaac Lab, Isaac Sim, 강화학습, 휴머노이드, Unitree G1, MuJoCo]
status: done
year: 2026
featured: true
---

<video src="/media/2026-g1-kick.mp4" poster="/images/projects/g1-kick/g1-kick.png" controls muted loop playsinline preload="none" width="560"></video>

Unitree G1(29자유도) 휴머노이드가 사람의 발차기 동작을 따라 하도록 강화학습으로 학습시켰습니다.
영상은 학습한 정책을 MuJoCo로 옮겨 실행한 장면입니다. 걷기 정책으로 서 있다가 발차기 정책으로 바꾸면 차고, 끝나면 다시 걷기로 돌아옵니다.

## 과정

1. **모션 준비** — CMU 모션 캡처 데이터의 발차기 클립(`cmu75_16`)을 [GMR](https://github.com/YanjieZe/GMR)로 G1의 관절에 맞게 리타게팅해 CSV로 만들고, 학습용 NPZ로 바꿨습니다.
2. **학습** — [unitree_rl_lab](https://github.com/unitreerobotics/unitree_rl_lab)의 mimic(모션 추종) 태스크에 발차기 태스크를 새로 추가했습니다. Isaac Lab 3.0 / Isaac Sim 위에서 환경 4096개를 병렬로 돌리고, rsl_rl의 PPO로 학습했습니다.
3. **다듬기** — 처음 학습(5,500회 반복)을 이어서 학습하고, 점프 높이를 낮추고 길이를 늘린 클립으로 여러 번 다시 학습했습니다. 마지막 정책은 16,000회 반복까지 학습했습니다.
4. **sim2sim** — 정책을 ONNX로 내보내고, Unitree의 배포 코드(상태 기계)에 발차기 상태를 추가해 MuJoCo에서 실행했습니다. 실로봇에 올리기 전에 다른 물리 엔진에서도 넘어지지 않는지 확인하는 단계입니다.

RV LAB 로봇팀에서 휴머노이드와 강화학습을 공부하며 진행했습니다. 같은 작업 공간에서 unitree_rl_lab을 Isaac Lab 3.0 / Isaac Sim 6에 맞게 옮기고, G1 학습 과정을 단계별 튜토리얼로 정리하고 있습니다.
