---
title: "두산 A0912 XR 텔레오퍼레이션"
summary: "캡스톤 디자인 프로젝트. Isaac Sim과 Meta Quest 3를 연동해 두산 A0912 로봇 팔을 손으로 조종하고, 시뮬레이션의 움직임을 실제 팔과 그리퍼에 그대로 옮겼습니다."
image: /images/projects/a0912-xr-teleop/a0912-xr-teleop.jpg
tags: [Isaac Lab, Isaac Sim, Meta Quest 3, XR, 텔레오퍼레이션, 두산 로보틱스, ROS 2]
status: done
year: 2026
featured: true
---

공학설계(캡스톤 디자인) 수업에서 두산 A0912 6축 로봇 팔의 시뮬레이션 실험 환경과 텔레오퍼레이션 환경을 만들었습니다.
Meta Quest 3를 쓰고 손을 움직이면 Isaac Sim 안의 팔이 따라 움직이고, 같은 움직임이 실제 팔과 그리퍼에도 전달됩니다.

<div class="video-embed"><iframe src="https://www.youtube-nocookie.com/embed/E7zxoJs1G1E" title="두산 A0912 XR 텔레옵: 실제 팔과 동기화" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin"></iframe></div>

*Quest 3 화면. 실험실 위에 시뮬레이션 팔을 겹쳐 띄우고 손으로 움직이면 뒤쪽의 실제 A0912가 따라 움직입니다.*

<div class="video-embed"><iframe src="https://www.youtube-nocookie.com/embed/3O34VWh6BDM" title="두산 A0912 XR 텔레옵: 시뮬레이션 장면" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin"></iframe></div>

*시뮬레이션 실험실 장면에서 웨이퍼 그리퍼를 조작하는 모습.*

## 한 일

- **실험 환경** — Isaac Lab 3.0 위에 A0912 태스크를 만들었습니다: Push-T, Robotiq 그리퍼로 블록 집기, 피펫·웨이퍼 다루기. Push-T는 강화학습과 시각 모방학습으로 학습해 볼 수 있게 했고, 새 PC에서 같은 환경을 세우는 설치 문서도 정리했습니다.
- **Isaac Sim ↔ Meta Quest 3 연동** — CloudXR로 Isaac Sim 화면을 Quest 브라우저에 스트리밍하고, 컨트롤러로 그리퍼 끝의 위치와 자세(6자유도)를 조종합니다. 역기구학(DLS IK)으로 관절값을 풀고, 작업 공간·도달 범위·기울기 제한을 걸어 팔이 무리한 자세로 가지 않게 했습니다.
- **실제 로봇 동기화** — 텔레옵 중인 시뮬레이션의 관절값을 UDP로 내보내, doosan-robot2(ROS 2)의 `servoj_stream`으로 실제 A0912를 움직입니다. 웨이퍼 그리퍼는 Jetson에 붙은 Dynamixel(AX-12A) 브리지가 Wi-Fi로 받아 따라가며, 시뮬레이션과 실물 그리퍼의 열림 정도는 기하 캘리브레이션으로 맞췄습니다.
- **실제 장면 모드** — Quest의 패스스루 화면 위에 시뮬레이션 팔을 실제 팔 자리에 맞춰 놓고 조작할 수 있습니다.
- **시연 수집** — 텔레옵한 시연을 에피소드 단위로 녹화하고, 다음 세션에서 이어서 모을 수 있습니다.
