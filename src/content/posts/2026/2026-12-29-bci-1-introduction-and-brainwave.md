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

최근 많이 사용되고 있는 의수나 전신 마비 환자를 위한 생각을 이용한 조작 등을 대표적인 BCI 기술로 분류할 수 있다.

BCI의 전체 흐름은 측정 → 전처리 → 특징 추출 → 분류 → 제어·피드백 의 순서로 이어진다.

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

두피에 붙인 전극으로 EEG(뇌파)를 측정할 때, 실제 기록되는 것은 뉴런의 활동 전위(스파이크)가 아니라 수많은 뉴런에서 동시에 일어난 PSP의 Spatial, Temporal Summations이다.

### 1. 왜 활동전위가 아닌 PSP?

두피에서 신호가 잡히려면 개별 뉴런의 전위가 서로 겹쳐서 커져야 하는데, 활동 전위는 약 1~2ms 정도로 매우 짧은 펄스이라 해당 조건에 불리하다.   
수만 개의 뉴런이 발화하더라도 타이밍이 1ms만 어긋나도 엇갈리거나, 하나가 탈분극일 때  다른 쪽이 재분극이라 전위가 상쇄되기도 한다.   

반면 PSP는 수십 ms에서 수백 ms까지 완만하므로 시간 축에서 더 잘 겹치고, 합산된 전위가 쉽게 유지된다.

또한, 활동 전위가 축삭을 따라 이동할 땐 짧은 구간에 전류가 들어오고 나가는 지점이 대칭에 가까워서, 거리가 멀수록 전기장이 빠르게 감소하나, 수지상돌기에서 일어나는 PSP는 이온이 유입되는 지점(sink)와 빠져나가는 세포체 지점(source)가 멀리 떨어져 있어 전기장이 보다 멀리 뻗는다.

### 2. 피라미드 뉴런의 정렬 및 쌍극자

전위가 잘 겹쳐도 방향이 제각각이면 벡터 합이 0에 가까우나, 대뇌 피질의 기하학적 구조가 이를 측정가능하도록 한다.

- **Electric Dipole(전류 쌍극자) 형성:** 흥분성 입력이 피라미드 뉴런의 위쪽(정점 수지상돌기)에 들어와서 양이온이 유입되면, 세포 외부는 순간적으로 음전하를 띄게 된다. 동시에 아래쪽 세포체 쪽으느 양이온이 밖ㅇ로 밀려나며 세포 외부가 양전하를 띤다. 이렇게 하나의 뉴런이 위아래로 극이 나뉘며 쌍극자 역할을 한다
- **Open field:** 대뇌 피질의 피라미드 뉴런(Pyramidal Neuron)들은 피질 표면에 수직으로 나란히 정렬되어 있다(마치 숲처럼). 방향이 같기 때문에 개별 쌍극자들이 더해져 열린 장(Open field)을 형성하여 큰 전기장을 형성한다. 반면, 수지상돌기가 방사형으로 뻗힌 별모양 뉴런(Stellate Neuron) 등은 전기장이 내부에서 서로 상쇄되는 closed field(닫힌 장)을 형성하여 두피 EEG에서는 미세하다.
- **뇌 주름:** 대뇌 피질 표면이 두개골과 나란한 뇌이랑(gyrus)의 피라미드 뉴런은 두피를 향하는 수직 쌍극자를 만들어서 전극에 잘 잡히지만, 주름 안쪽 벽면, 뇌고랑(sulcus) 뉴런은 수평 쌍극자를 형성하여 잘 안 잡힌다.

![image](/images/2026/bci-1-introduction-and-brainwave/image-06.png)

![image](/images/2026/bci-1-introduction-and-brainwave/image-07.png)


## **5. 뇌파의 측정**

보통 뇌파를 측정한다고 한다면 EEG(Electroencephalogram)을 가리키는 말이다.   
EEG는 앞서 본 뉴런들 수만개의 전기 활동들이 머리 조직(두개골, 두피 등)을 지나면서 약해지고 섞인 뒤 두피에 남은 전압 차이이다.

### 1. Volume Conduction

EEG는 활동 전위가 아닌 대뇌피질 피라미드 세포의 PSP로 이루어진다.   
피라미드세포는 피질 표면에 수직으로 나란히 있어서 동시에 활성화 되면 같은 방향으로 더해지며, 이를 전류 쌍극자라고 한다.   
두피에서 보이려면 대략 6~10$\text{cm}^2$ 이상의 피질이 동기화 되어야 한다고 알려져 있으니, 비침습적 방식인 EEG로 완전 세세한 신호까지 얻는건 매우 어려운 일이다.

### 2. EEG 발생 $\rightarrow$ 측정까지 경로


| 층 | 전도율(S/m) | 영향 |
| --- | --- | --- |
| 뇌(회백질) | 0.3 | 신호의 발생 |
| 뇌척수액 | 1.8 | 전기가 잘 통해 전류가 옆으로 퍼짐 |
| 두개골 | ~0.01 | 전기가 잘 안 통하여 크게 약해지고 번짐 |
| 두피 | 0.3~0.4 | 남은 전류가 다시 퍼짐 |
| 센서 |  | EEG 신호를 측정하여 기록함|

두개골의 전도율은 개인에 따라 차이가 많이 크다. 결과적으로 두피 EEG는 보통 10~100uV 정도를 가진다.

수직적으로는 $x(t) = A\cdot s(t) + n(t)$로 표현할 수 있다.

### 3. 10-20 배치법

<figure style="margin:1.2rem 0;text-align:center;">
  <img src="/images/2026/bci-1-introduction-and-brainwave/image-08.png" alt="image" style="width:100%;max-width:100%;display:inline-block;margin:0;" />
  <figcaption style="font-size:0.85rem;opacity:0.75;margin-top:6px;">10-20-20 system. 전극을 부착하는 정석 위치</figcaption>
</figure>

사람마다 머리의 크기가 다르니, 절대적 위치가 아닌 머리 비율을 통해서 전극을 부착한다. 전극의 위치는 임의로 정할수도 있지만, 위 그림처럼 10-20-20 이 교차하는 지점에 하나씩 두는 것이 정석이다. 이를 통해 전세계 어디에서 만들어진 데이터라도 공통된 툴, 이미 만들어진 처리기법도 적용할 수 있다는 장점(통제)이 있다.   

기준이 되는 위치는 다음과 같다. 직접 만져보면 금방 알 수 있는 위치다.
- Nasion: 콧대 오목한 곳
- Inion: 뒤통수의 튀어나온 뼈
- 좌우 귀 앞점: 귓구멍 바로 앞

이름에도 규칙이 있다.
- Fp 전전두, F 전두, C 중심, T 측두, P 두정(정수리), O 후두
- 홀수는 왼쪽, 짝수는 오른쪽, z(zero)는 정중선
- 숫자가 클수록 z에서 멀다

### 4. C3, Cz, C4

C3, Cz, C4는 일차운동피질 근처로, 특히 중요한 움직임을 많이 반영한다.

- **C3:** 왼쪽 반구의 손 영역으로 오른손의 움직임을 많이 반영한다
- **Cz:** 정중선 안쪽 발 영역으로 양발의 움직임을 주로 반영한다
- **C4**: 오른쪽 반구의 손 영역으로 왼손의 움직임을 많이 반영한다

Cz하나로 왼발, 오른발의 구부은 어려우나 발을 움직이고 있다는 사실은 알기 쉽다. 왼손과 오른손은 운동 신경로가 교차하여 뇌의 좌우 반구가 반대로 매칭되어 있다.

움직이거나 움직임을 상상하면 해당 영역의 뮤파($\mu$ wave)와 베타파($\beta$ wave)가 약해진다. 이를 ERD(Event-Related Desynchronization, 사건 관련 비동기화)라고 한다. 오른손을 상상하면 보통 C3의 뮤파가 더 줄어, 운동상상 BCI가 해당 차이를 반영하여 이용한다. 이에 대해서는 추후 더 알아보도록 하자.

### 5. 뇌 활동 측정 방식의 종류

| 방법 | 시간 해상도 | 공간 해상도 | 측정 대상 |
| --- | --- | --- | --- |
| EEG | ms 수준 | 수 cm 수준 | 전기 활동 |
| MEG | ms 수준 | 수 mm~cm | 자기장 |
| fMRI | 초 수준 | 수 mm | 혈류 변화 |
| ECoG(수술 필요) | ms 수준 | mm~cm | 피질 표면의 전기 활동 |

- **EEG(Electroencephalography, 뇌전도):** 두피에 전극을 붙여 전압 차이를 측정한다. 수술이 필요 없고 장비가 비교적 저렴하며 휴대하기 쉬워 비침습 BCI에서 가장 널리 쓰인다. 다만 신호가 두개골을 지나며 약해지고 번져서 공간 해상도가 낮고, 눈 깜빡임이나 근육 움직임 같은 잡음에 약하다.
- **MEG(Magnetoencephalography, 뇌자도):** 뉴런의 전류가 만드는 아주 약한 자기장을 머리 밖에서 측정한다. 자기장은 두개골의 영향을 적게 받아 EEG보다 신호의 발생 위치를 찾기에 유리하다. 하지만 외부 자기장을 막는 차폐 시설과 고가의 센서가 필요해 일상적인 BCI로 쓰기는 어렵다.
- **fMRI(functional MRI, 기능적 자기공명영상):** 뉴런이 활동하면 해당 부위의 혈류와 산소량이 변하는데, 이 변화(BOLD 신호)를 측정한다. 뇌 깊은 곳까지 mm 단위로 볼 수 있지만, 혈류 반응이 신경 활동보다 몇 초 늦게 나타나 실시간 제어에는 불리하다.
- **ECoG(Electrocorticography, 피질전도):** 두개골을 열고 피질 표면에 전극을 직접 올려 측정한다. 두개골을 거치지 않아 EEG보다 신호가 크고 선명하며, 높은 주파수 대역까지 잘 보인다. 대신 수술이 필요해 주로 뇌전증 환자의 검사나 일부 임상 연구에서 쓰인다.

### 6. Artifacts(잡음)
EEG는 다른 전기 신호에 비해 매우 미약하며, 또한 대뇌피질 등을 지나며 약해지고 번져 노이즈에 취약해진다.   

- **눈 깜박임:** 각막과 망막의 전위차와 눈꺼풀의 움직임 등으로 발생하는 잡음.
- **근전도(EMG):** 턱, 이마, 목 근육의 움직임으로 인한 불규칙하고 빠른 잡음
- **전원 노이즈:** 전기 설비는 보통 AC로 들어오므로, Frequency domain에서 보면 아무리 잘 정류하더라도 특정 Hz의 노이즈가 발생한다. 유럽은 50Hz의 Harmonics, 한국은 60Hz의 Harmonics가 대표적이다.
- **전극 문제, 땀:** 접촉 불량이나 피부 전위의 변화로 한 채널만 튀거나 천천히 흔들리는 잡음이 발생한다.

### 7. 전처리 순서
1. Band-pass filter(보통 8~30Hz)
2. 불량 채널 제거(Artifacts가 심한 채널 제거)
3. Baseline Correction(재기준화) & Normalization(필수는 아니나, 인공신경망 기반에서는 해주는 것이 좋음)
4. ICA, CAR 등으로 눈과 근육 성분 제거
5. 시행별로 자르고 불량 구간 제외

## **6. 뇌파의 주파수 대역**

EEG의 주파수 대역은 뇌의 상태를 뇌의 상태로 나눈 것으로, 이를 알고 있으면 빠르게 상태를 파악하고 해석하기 쉽다.

### 1. 기초 개념
- 여러 주파수가 섞여 있다

"알파 상태"라 하여 여러 알파파만 나오는 것이 아니라, 여러 주파수 성분 중에 특히 특정 대약의 에너지(파워)가 상대적으로 강한 것을 뜻한다.

- 고주파로 갈수록 진폭이 작다

뇌파 스펙트럼은 보통 주파수가 높을 수록 파워가 떨어지는 $1/f^x$ 곡선을 그린다. 그래서, Delta는 수십~수백 uV의  진폭인 반면 Gamma는 몇 uV로 매우 작다. 

- 경계값은 절대적이지 않다

예를 들어 Alpha는 8~12Hz로 보기도 하고 8~13Hz로 보기도 한다. 나이, 피로도, 개인차에 따라 실제 경계 위치가 조금씩 달라진다.

### 2. 대역의 종류와 특징

소개하기 앞서, 주파수 경계값은 문헌에 따라, 사람에 따라 유동적으로 다르다는 점에 유의하자.

| 대역 | 주파수(Hz) | 주 위치  | 상태 |
| --- | --- | --- | --- |
| Delta | 0.5~4 | 전두엽~광범위 | 깊은 수면 |
| Theta | 4~8 | 전두 중앙 Fz, 측두 | 졸음, 기억 인지 조절 |
| Alpha | 8~13 | 후두엽(O1, O2) | 눈을 감은 이완 상태 |
| Beta | 13~30 | 전두~중심(C3, C4) | 각성, 집중, 운동 |
| Gamma | 30~ | 국소 영역 전반 | 감각의 통합, 고차 인지 |

#### Delta (0.5–4 Hz)

- 특징: 깊은 비렘수면(N3, 서파 수면)에서 가장 크게 나온다. 넓은 범위의 대뇌 피질 뉴런들이 함께 발화했다가 함께 쉬는 주기를 천천히 반복하면서 큰 진폭을 만든다   
- 주의: 깨어 있는 사람의 EEG에서 Delta가 크게 솟는다면 깊은 수면보다는 눈 깜빡임(EOG), 몸 움직임, 전극 흔들림(저주파 드리프트) 같은 잡음일 가능성이 훨씬 크다. 임상에서는 깨어 있을 때 특정 부위에만 Delta가 지속되면 국소적 뇌 기능 이상을 의심하는 지표로도 본다고 한다.

#### Theta (4–8 Hz)

Theta는 크게 해마 세타와 전두 정중선 세타 두 가지로 나누어 본다.

- 해마 세타 (Hippocampal Theta): 기억 형성·인출, 공간 탐색과 관련. 동물 실험에서 매우 강하게 관찰되지만, 해마는 뇌 깊은 곳에 있어 일반 두피 EEG에서는 간접적으로만 잡힌다.   
- 전두 정중선 세타 (Frontal Midline Theta, Fmθ): 이마 중앙(Fz 근처)에서 집중·암산·작업기억·갈등 해결처럼 인지적 노력이 커질 때 증가한다.   
- 수면과 관계: 졸음이 몰려오며 각성에서 얕은 수면(N1)으로 넘어갈 때, 그리고 REM 수면 중에도 잘 나타난다.

#### Alpha (8–13 Hz)

- 특징: 역사적으로 가장 먼저 발견된 뇌파. 주로 후두엽(O1, O2)에서 눈을 감고 쉴 때 강하게 나타나며, 눈을 뜨거나 시각적 주의가 들어가면 순식간에 약해진다(Alpha blocking).
- 현대적 해석: 흔히 “멍 때릴 때 나오는 좋은 파형“으로만 알려지지만, 뇌과학에서는 기능적 억제(functional inhibition)로 본다. 지금 쓰지 않는 영역의 활동을 눌러서 불필요한 정보가 섞이지 않도록 필터(게이트) 역할을 한다는 뜻.
- Mu 리듬 (8–13 Hz): 주파수 범위는 Alpha와 거의 같지만 감각운동피질(C3, C4)에서 나와서 헷갈리기 십상이다. 시각이 아니라 신체 움직임이나 운동 상상을 할 때 억제된다..

#### Beta (13–30 Hz)

각성·집중·운동 제어 할 때 주로 나온다.

- 세분화: 문헌에 따라 Low Beta(13–15Hz, 흔히 SMR), Mid Beta(15–20Hz), High Beta(20–30Hz)로 나누기도 한다
- SMR (Sensory Motor Rhythm, 12–15Hz): 운동을 멈추고 차분하게 집중할 때 감각운동피질에서 나타나는 리듬
- High Beta: 강한 몰입이나 긴장, 불안, 스트레스 상황에서도 높아질 수 있다.
- ERD: 손을 움직이기 직전, 움직이는 동안 반대쪽 운동피질의 Beta·Mu 파워가 감소한다
- ERS: 움직임을 멈춘 직후 Beta 파워가 평소보다 크게 반등한다(Beta rebound).

#### Gamma (30 Hz 이상, 주로 30–80 Hz)

- 특징: 여러 감각 정보(색, 모양, 소리 등)를 하나의 인지로 묶는 과정(binding), 선택적 주의, 고차 인지, 국소 신경 회로 내의 빠른 동기화와 관련됩니다.

- 해석 시 주의: 두피 EEG에서 Gamma는 진폭이 매우 작아 근전도(EMG) 신호와 주파수가 겹치고, 크기 자체가 근전도가 훨씬 크고, 한국의 60 Hz 전원 노이즈(유럽은 50 Hz)가 해당 대역에 있어 두피 EEG에서 Gamma를 해석할 때는 전처리와 노이즈 통제가 필수입


## **7. BCI의 대표 패러다임 (운동상상, P300, SSVEP)**

BCI는 어떤 뇌 신호를 읽느냐에 따라 몇 가지 대표 패러다임으로 나뉜다.   
비침습 EEG 기반 BCI에서는 운동상상(MI), P300, SSVEP를 대표적으로 꼽을 수 있다.

- **Motor Imagery:** 자발적인 신호로, 움직인다고 상상할 때 Mu/Beta의 파워가 변한다. 일전에 ERD, ERS로 살펴본 내용으로 주로, C3, Cz, C4에서 측정된다. 움직임에 관련된 만큼, 마우스 커서를 움직이거나 로봇 팔을 움직이는 등 재활, 제어 분야에서 많이 사용된다
- **P300:** ERP 유발 신호로 드물게 나오는 목표 자극의 약 300ms 뒤 + 전위로 나타난다. 주로, Pz(두정) 부근에서 관측되며, 문자 입력기(speller) 등에 자주 사용된다.
- **SSVEP:** 일정하게 깜박이는 자극을 보면 같은 주파수와 고조파가 강해지며 관측된다. O1, Oz, O2에서 나타나며 메뉴 선택이나 고속 문자 입력 태스크에서 사용한다.

### 1. Motor Imagery

운동상상은 실제로 몸을 움직이지 않고, 움직이는 감각을 머릿속으로 상상할 때 나타나는 운동피질의 변화를 이용한다.



## **8. BCI가 어려운 이유**

## **9. 이번 장 정리**