---
title: BCI 기초 1 - BCI의 개요와 뇌파
date: 2026-12-29
author: ahrism10M501
category: bci
tags: [BCI, EEG]
summary: "BCI란 무엇인지, 무엇을 하는 것인지 살펴보고 뇌파에 대해서 살펴봅시다."
folder: BCI 기초
draft: true
order: 2
---
## **1. BCI란?**

**BCI(Brain-Computer Interface)** 는 사람의 뇌와 컴퓨터 간 통신 기술을 의미합니다.   
뇌파, 즉 사람의 생각을 통해서 컴퓨터에 신호를 보내어 특정 조작을 할 수 있도록 합니다.   
예를 들어, 손을 왼쪽으로 이동하겠다는 생각을 통해, 마우스를 왼쪽으로 보내거나 시뮬레이션 속 로봇의 팔을 뻗게 만드는 등의 동작을 할 수 있습니다.

<div class="eon-carousel" style="display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-behavior:smooth;padding:4px 2px 12px;-webkit-overflow-scrolling:touch;">
  <figure style="flex:0 0 84%;scroll-snap-align:center;margin:0;display:flex;flex-direction:column;gap:6px;">
    <img src="/images/2026/bci-1-introduction-and-brainwave/image-01.png" alt="image-01" style="width:100%;height:340px;object-fit:cover;border-radius:4px;display:block;margin:0;" />
  </figure>
  <figure style="flex:0 0 84%;scroll-snap-align:center;margin:0;display:flex;flex-direction:column;gap:6px;">
    <img src="/images/2026/bci-1-introduction-and-brainwave/image-03.png" alt="image-03" style="width:100%;height:340px;object-fit:cover;border-radius:4px;display:block;margin:0;" />
  </figure>
  <figure style="flex:0 0 84%;scroll-snap-align:center;margin:0;display:flex;flex-direction:column;gap:6px;">
    <img src="/images/2026/bci-1-introduction-and-brainwave/image-02.png" alt="image-02" style="width:100%;height:340px;object-fit:cover;border-radius:4px;display:block;margin:0;" />
  </figure>
</div>

최근 많이 사용되고 있는 의수나 전신 마비 환자를 위한 생각을 이용한 조작 등을 대표적인 BCI 기술로 분류할 수 있습니다.

## **목차**
> 1. BCI란?
> 2. 뉴런의 명칭과 역할
> 3. 뉴런 신호의 생성과 전달
> 4. 뇌파의 발생
> 5. 뇌파의 측정
> 6. 뇌파의 주파수 대역
> 7. BCI의 대표 패러다임 (운동상상, P300, SSVEP)
> 8. BCI가 어려운 이유
> 9. 정리
> 
## **2. 뉴런의 명칭과 역할**

![image](/images/2026/bci-1-introduction-and-brainwave/image.png)

뉴런은 위 그림 처럼 생겼고, 각 부분의 명칭은 아래와 같습니다.

* **Dendrites(수상돌기):** 다른 뉴런 및 감각 수용체로부터 신호를 받는 역할로, 안테나와 같습니다.
* **Soma/Cell body & Nucleus(세포체와 핵):** 뉴런의 본체로 핵에는 유전 정보가 담기고 그외 소기관이 세포를 유지하며, 수상돌기의 여러 신호를 종합 및 처리하는 역할을 합니다. 인공신경망에서 내적 및 활성화 함수의 역할과 같습니다.
* **Axon hillock(축삭 둔턱):** 그림에는 잘 나와있지 않은데요, 세포체에서 축삭돌기(Axon)으로 이어지며 좁아지는  구간 입니다.
* **Axon/Nerve fiber(축삭 돌기):** 수 um ~ 1m 이상의 길이를 가지는 전달선입니다. 이는 전기 케이블, 전선과 같습니다
* **Myelin sheath(말이집) & Schwann cells(슈반세포):** 축삭 돌기를 감싸는 절연체 역할의 지질막 입니다. 구리 케이블을 보호하는 고무패킹과 같습니다. 전기 신호를 보호하고, 전달 속도를 높이는 역할을 합니다. 슈만 세포는 말이집에 세포핵 마냥 자그맣게 붙어있는 부분이며,  말초 신경계에서 신호 전달과 재생을 높습니다.
* **Nodes of Ranvier(랑비에 결절):** 말이집과 말이집 사이 축삭돌기가 노출된 부분 틈 입니다. 활동전위(Action Potential)가 축삭 돌기 전체를 훑으면 느리겠지만, 그러지 않고 해당 결절을 징검다리 마냥 뛰어넘으며 이동(도약전도)하여 훨씬 빠르게 전달합니다.
* **Axon terminals/Synaptic boutons(축삭 말단):** 축삭 돌기의 끝 부분의 여러 갈래로 갈라진 부분 입니다. 전기신호가 도달하면, 화학 신호를 포함하는 신경 전달 물질을 다음 뉴런이나 근육으로 전달합니다.
* **Synapse(시냅스):** 두 개의 뉴런이 이어져 있는 구간. A, B 두 개의 뉴런이 있을 때, A의 축삭 말단과 B의 수상 돌기가 만나는 지점이 시냅스이며, 이때 A를 `시냅스 전 뉴런`, B를 `시냅스 후 뉴런`으로 분류할 수 있다.

## **3. 뉴런 신호의 생성과 전달**

두 뉴런 A(시냅스 전 뉴런), B(시냅스 후 뉴런)이 있을때, A의 신호가 B로 넘어가는 과정은 다음과 같다.

1. A의 활동 전위 생성
2. 활동 전위에 의한 신경전달물질 방출
3. 신경전달물질의 'B의 수상돌기'와 결합
4. B에서의 PSP 발생
5. PSP의 합산과 활동전위 발화

### 1. A의 활동 전위 생성

![image](/images/2026/bci-1-introduction-and-brainwave/image-04.png)

A의 앞에 감각 뉴런(눈, 피부, 귀 등)의 감각 수용기가 있다고 치자.   
그림의 1번, 휴지 상태(-70mV)에서 자극으로 인하여 채널이 열리면, 2번 초기 자극(국소 탈분극)이 일어난다.

만약, 자극이 충분하지 않다면 전위는 그대로 사그라들지만, 약 -55mV 의 역치를 넘는 순간(그림의 3번) 그림의 4번 처럼 탈분극(Depolarization)이 일어나며 막전위가 급격히 상승하게 된다. 이는 전압 개폐 $\text{Na}^+$  채널이 열리며 농도차로 인하여 급격하게 결합하는 것으로, 양성 피드백으로 인하여 막전위가 +30~40mV까지 오른다.   

이는 거의 항상 일정한 크기를 가진다. 즉, 활동 전위는 항상 30~40mV 사이이며, 이를 실무율이라고 한다.   
이후 막전위가 최고점에 도달하면, 이온 채널이 불활성화 되며, 느리게 반응하던 전압 개폐성 $\text{K}^+$ 통로가 열린다.   
이를 재분극(Repolarization)이라고 하며, 그림의 6번 영역으로, K 채널을 통해 양전하 이온이 빠져나가며 음전하 상태로 내려간다.   
K 채널이 바로 닫히지는 않아서, 과분극(그림 7번 영역)이 일어나며, 이후 채널이 완전히 닫히고 이온 배치가 정리되며 다시 1번으로 회복되게 된다.   

### 2. 활동 전위에 의한 신경전달물질 방출

발생한 활동전위는 축삭 돌기를 따라서 축삭 말단까지 빠르게 이동하며, 말단의 세포막을 탈분극 시킨다.   
축삭 말단에는 전압 개폐 $\text{Ca}^{2+}$ 채널이 많이 있어서, 탈분극을 감지해 해당 채널이 열리면 세포 밖에 훨씬 많이 있던 $\text{Ca}^{2+}$ 가 농도차에 의해 말단 안으로 폭발적으로 들어오게 된다.   

축삭 말단에는 신경전달물질을 담고 있는 시냅스 소낭(Synaptic vesicle)이라는 작은 지질 주머니가 있는데, 유입된 $\text{Ca}^{2+}$ 이 소낭 표면의 센서 단백질에 결합하면, SNARE 복합체가 맞물리며 소낭과 축삭 말단을 하나로 융합시킨다.   이로 인하여, 소낭이 터지듯 열리며, 신경전달물질이 시냅스 틈(약 20~40nm 길이)으로 쏟아져 나온다.   

### 3. 신경전달물질의 'B의 수상돌기'와 결합

시냅스 틈으로 나온 신경전달물질이 건너편 B 뉴런의 수상돌기로 확산하여, 리간드 개폐 이온 채널 수용체에 결합한다.   

### 4. B에서의 PSP 발생

신경전달물질이 수용체에 결합하여 특정 이온에 대한 막 전도도(COnductnace, $g_{syn}$) 이 일시적으로 높아지는 것을 PSP라고 한다.

신경전달물질은 수용체에 1) 이온통로형, 2) 대사형 으로 결합한다. 이온통로형 수용체는 리간드 결합 즉시 채널이 개방되어 1~2ms 내에 반응하여 감각, 운동, 인지 연산 등의 빠른 정보를 전달하며, 대표적으로 AMPA, NMDA, GABA_A 등이 있다. 대사형 수용체는 G 단백질이 cAMP 등의 전달자를 거쳐 간접적으로 채널을 개폐하는 방식으로, 수십 ms에서 수 초 정도 걸리며, 상대적으로 오랫동안 지속된다. 뉴런의 흥분성 조절 및 시냅스 가소성(학습) 등을 맡는 것으로 알려져 있으며, mGluR, GABA_B, 도파민/세로토닌 등이 있다.

이온통로형은 빠른 신호 조절이라면, 대사형은 bias 조절처럼 전체적인 감정이나 상태라고 볼 수 있다.

PSP의 그래프는 빠르게 상승하고, 느리게 하강하는 형태를 띤다.

이는 세포막이 가진 막 시상수($\tau_m = R_m C_m$)에 의하여 축적된 전하가 서서히 방전되는 것을 의미한다.

이덕분에 앞선 PSP가 완전히 사라지기 전에 다음 PSP가 도달해 전압이 쌓이는 시간적 가중(Temporal summation)이 가능해진다.

PSP는 두 종류가 있다.

1. **Exitatory PSP(EPSP):** 흥분 PSP로 글루타메이드 같은 흥분성 신경전달물질의 작용으로 인하여 Na+ 등의 양이온이 유입되어 전압이 상승해 발화(탈분극)에 가까워진다.

<div class="eon-carousel" style="display:flex;gap:6px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-behavior:smooth;padding:4px 2px 12px;-webkit-overflow-scrolling:touch;">
  <figure style="flex:0 0 74%;scroll-snap-align:center;margin:0;display:flex;flex-direction:column;gap:6px;">
    <img src="/images/2026/bci-1-introduction-and-brainwave/epsp_1.png" alt="epsp_1" style="width:100%;height:280px;object-fit:cover;border-radius:0px;display:block;margin:0;" />
  </figure>
  <figure style="flex:0 0 74%;scroll-snap-align:center;margin:0;display:flex;flex-direction:column;gap:6px;">
    <img src="/images/2026/bci-1-introduction-and-brainwave/epsp_2.png" alt="epsp_2" style="width:100%;height:280px;object-fit:cover;border-radius:0px;display:block;margin:0;" />
  </figure>
  <figure style="flex:0 0 74%;scroll-snap-align:center;margin:0;display:flex;flex-direction:column;gap:6px;">
    <img src="/images/2026/bci-1-introduction-and-brainwave/epsp_3.png" alt="epsp_3" style="width:100%;height:280px;object-fit:cover;border-radius:0px;display:block;margin:0;" />
  </figure>
</div>


2. **Inhibitory PSP(IPSP):** 억제 PSP로 GABA, 글리신 등의 억제성 신경전달물질의 작용으로 인하여 Cl- 등의 유입으로 K+가 유출 되며 막전위가 하락하여 과분극에 가까워진다.


<div class="eon-carousel" style="display:flex;gap:6px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-behavior:smooth;padding:4px 2px 12px;-webkit-overflow-scrolling:touch;">
  <figure style="flex:0 0 74%;scroll-snap-align:center;margin:0;display:flex;flex-direction:column;gap:6px;">
    <img src="/images/2026/bci-1-introduction-and-brainwave/ipsp_1.png" alt="ipsp_1" style="width:100%;height:280px;object-fit:cover;border-radius:0px;display:block;margin:0;" />
  </figure>
  <figure style="flex:0 0 74%;scroll-snap-align:center;margin:0;display:flex;flex-direction:column;gap:6px;">
    <img src="/images/2026/bci-1-introduction-and-brainwave/ipsp_2.png" alt="ipsp_2" style="width:100%;height:280px;object-fit:cover;border-radius:0px;display:block;margin:0;" />
  </figure>
  <figure style="flex:0 0 74%;scroll-snap-align:center;margin:0;display:flex;flex-direction:column;gap:6px;">
    <img src="/images/2026/bci-1-introduction-and-brainwave/ipsp_3.png" alt="ipsp_3" style="width:100%;height:280px;object-fit:cover;border-radius:0px;display:block;margin:0;" />
  </figure>
</div>

각 EPSP, IPSP의 합들로 인하여 활동전위의 발생 확률이 달라지게 된다. 그림은 `Allen Institute for Brain Science — Synaptic Physiology dataset (synphys_r1.0_2019-08-29_small)`을 참고하였다

![psp_comparison](/images/2026/bci-1-introduction-and-brainwave/psp_comparison.png)



### 5. PSP의 합산과 활동전위 발화

수상돌기 여러 곳에서 들어온 약한 전압 신호들이 축삭 둔턱(Axon hillock)에 모여서 합해지는 과정이다.


<figure style="margin:1.2rem 0;text-align:center;">
  <img src="/images/2026/bci-1-introduction-and-brainwave/image-05.png" alt="image" style="width:50%;max-width:100%;border-radius:4px;display:inline-block;margin:0;" />
  <figcaption style="font-size:0.85rem;opacity:0.75;margin-top:6px;">https://www.sciencedirect.com/topics/medicine-and-dentistry/temporal-summation</figcaption>
</figure>

신호가 합해지는 과정은 크게 두 가지 방식이 있다.

하나는 공간적 통합, 다른 하나는 시간적 통합이다.

1. **Spatial summation:** 여러 시냅스에서 동시에 신호가 들어와 합쳐지는 방식이다. 그림 C의 각 SN의 두 번쨰 신호가 이전에 하나씩 들어오던 신호는 1mV인 것과 달리 2mV임을 확인할 수 있다.
2. **Temporal summation:** PSP는 꼬리가 긴 형태를 띤다고 앞서 말했듯이, 그 꼬리가 이어지는 동안 하나의 시냅스에서 다음 신호가 연달아 들어와 쌓이게 된다.

따라서, 이와 같은 통합 방식을 통해 EPSP와 IPSP들이 합쳐지고 상쇄되며 역치 -55mV에 도달하는지에 따라 최종적인 활동 전위 발화를 결정하게 된다.

휴지 전위 -70mV에서 만약 EPSP(+10mV)가 두 번 연속 들어오고, IPSP(-5mV)가 한 번 들어와 겹치면 +15mV로 -55mV에 도달하여 활동 전위가 생긴다.

이때, 전위가 어떻게 쌓이는건지 궁금할 수 있다.   
이는 세포막이 단순히 도체가 아니라 전하가 쌓이는 'Capacitor'이기 때문이다.

시냅스 채널이 열리면, 세포 밖에서 안으로 양이온이 들어오는 것으로, 전류 $I$ 가 주입되는 것으로 볼 수 있다.

Capacitor $V = \frac {Q}{C}$ 이므로, 이온, 즉 Q가 쌓이면 전압이 올라가며 쌓이게 된다.

## **4. 뇌파의 발생**

