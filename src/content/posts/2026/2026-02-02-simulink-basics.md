---
title: "Simulink 기초 - 블록으로 신호 만들고 다뤄 보기"
category: robotics
tags: [Simulink, MATLAB, 시뮬레이션, 신호처리]
summary: "사인파, 정류기, 샘플링, MUX/DEMUX까지 Simulink 기본 블록을 따라 만들어 본 기록"
---

강의 영상(Basics of MATLAB Simulink)을 따라가면서 Simulink 기본 블록으로 이것저것 만들어 본 기록이다.

## 3상 사인파

![3상 사인파](/images/2026/simulink-basics/3phase-sine.png)

사인파 블록 세 개를 Scope 하나에 연결하면 세 신호를 한 화면에서 볼 수 있다.

## Gain 및 비교

![Gain 및 비교](/images/2026/simulink-basics/gain.png)

같은 신호를 Gain 블록(2배)에 통과시킨 것과 원래 신호를 나란히 비교했다.

## Closed Loop Control System

![Closed Loop Control System](/images/2026/simulink-basics/closed-loop.png)

## Half Wave Rectifier (HWR)

![반파 정류 모델](/images/2026/simulink-basics/hwr-model.png)

Switch 블록의 조건을 `>= 0`으로 두고, 조건을 만족하지 않을 때는 상수 0이 나가도록 했다.

![Half Wave Rectifier(HWR)](/images/2026/simulink-basics/hwr-scope.png)

## Full Wave Rectifier (FWR)

![Full Wave Rectifier(FWR)](/images/2026/simulink-basics/fwr.png)

반파 정류에서 0 대신 Gain `-1`을 거친 신호가 나가게 바꾸면 전파 정류가 된다.

## Natural Sampling

![Natural Sampling 모델](/images/2026/simulink-basics/natural-sampling.png)

![Natural Sampling](/images/2026/simulink-basics/natural-sampling-zoom.png)

## Outsim으로 시뮬레이션 데이터 다루기

![Outsim을 이용해서 시뮬레이션 데이터를 workspace에서 조작하는 방법](/images/2026/simulink-basics/outsim.png)

Outsim(To Workspace 블록)을 이용해 시뮬레이션 데이터를 workspace로 꺼내서 plot을 해 보았다. 강의 영상에서는 일반 변수 형태로 나왔는데, 나는 `out`이라는 카테고리로 묶여서 나왔다. 버전 차이인 듯하다.

```matlab
plot(out.t, out.I)
plot(out.t, out.O)
```

plot이 가능하다는 말은 알고리즘 적용처럼 다양한 걸 할 수 있다는 뜻이다. 이게 MATLAB의 장점이다. 시뮬레이션과 코드 공간 사이에 데이터 이동이 간편하다.

만약 Python이었다면? Jupyter를 쓰면 해결되기는 하지만, 이런 비주얼한 노드 형태는 없었을 것이다. 또 데이터를 저장하고 내보내고 형식을 맞추는 일이 굉장히 피곤했을 텐데, 여기서는 미리 만들어진 블록을 끌어다 쓰는 것으로 해결할 수 있어서 좋다.

## Repeating Sequence

![Repeating Sequence Block](/images/2026/simulink-basics/repeating-sequence.png)

Repeating Sequence 블록을 사용하면 반복되는 시그널을 간단하게 만들 수 있다.

## Step

![Step block](/images/2026/simulink-basics/step.png)

Step 블록을 이용하면 일정 시간 구간에서 신호를 껐다가 켤 수 있다. 위 모델에서는 Step 두 개(Fault Creater, Fault Remover)로 0.4초부터 0.6초까지 신호를 끊었다.

## MUX

![MUX 블록](/images/2026/simulink-basics/mux.png)

MUX 블록을 이용하면 여러 신호를 묶어서 이미 만들어진 모델에 넣을 수 있다. 3상 사인파를 묶어서 앞의 Step 모델에 그대로 넣었다.

## DEMUX

![DEMUX 블록](/images/2026/simulink-basics/demux.png)

DEMUX를 이용하면 합쳐진 신호를 다시 나눌 수 있다.

Simulink에서는 MUX가 시뮬레이션 블록들과 알아서 신호를 맞추어 동작하는 듯하다. 실제(전통적인 MUX)라면 master signal을 두고 동기화 방식으로 구현하는 게 옳지만, 같은 Simulink 안에서는 같은 신호 또는 비트레이트를 쓴다는 약속이 되어 있는 것 같다.

이 방식은 이론보다는 편의성에 중심을 둔 것이고, 어차피 실제 MCU나 통신 환경에서 쓸 게 아니라면 이 방식이 가장 편하긴 하다.
