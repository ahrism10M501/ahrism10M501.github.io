---
title: "LaTeX 수식 문법 정리"
category: tools
tags: [LaTeX, 수식, 마크다운, 노션]
summary: "노션과 마크다운에서 수식을 쓸 때 자주 찾는 LaTeX 문법과 기호를 표로 정리했다"
---

# LaTeX 수식 문법 정리

노션 문서나 마크다운 문서를 쓰다 보면 수학 공식 블록을 자주 쓰게 된다. 그때 쓰는 것이 LaTeX 문법이다. LLM 서비스도 이 문법으로 채팅에 수학 공식을 출력한다.

LaTeX는 수학 공식을 표시하기 위한 기호용 언어로, 복잡한 수학 공식을 단순한 텍스트로 적어 깔끔하게 보여 준다.

$$
E = mc^2 \qquad e^{i\pi} + 1 = 0
$$

이처럼 제곱이나 $i$, $\pi$ 같은 기호를 표시하기 위한 문서용 언어다.

---

## 기본 구조

LaTeX 문서는 크게 두 부분으로 나뉜다.

- **프리앰블**: 문서의 종류, 패키지 설정 등 문서 전체에 영향을 주는 설정
- **본문**: 실제 내용이 들어가는 부분

```latex
\documentclass{article} % 문서 종류 설정
\usepackage[utf8]{inputenc} % 인코딩 설정

\begin{document} % 본문 시작
안녕, LaTeX
\end{document} % 본문 끝
```

## 인라인 모드

문장 중간에 수식을 넣을 때 쓴다. 수식을 `$`로 감싼다.

- 입력: `오일러 공식은 $e^{i\pi} + 1 = 0$ 이다.`
- 결과: 오일러 공식은 $e^{i\pi} + 1 = 0$ 이다.

노션에서는 `Ctrl + Shift + E` 단축키를 쓰거나 `$$`로 수식을 감싸서 쓴다.

## 디스플레이 모드

수식을 가운데 정렬해서 강조할 때 쓴다. 수식을 `$$`로 감싼다.

- 입력: `$$E = mc^2$$`
- 결과:

$$
E = mc^2
$$

노션에서는 `/math` 혹은 `/수학공식블록`을 입력한 뒤 선택해서 쓴다.

## 자주 쓰는 표현

| 이름 | 문법 | 결과 |
| --- | --- | --- |
| 분수 | `\frac{분자}{분모}` | $\frac{a}{b}$ |
| 지수 | `a^{n}` | $a^{n}$ |
| 아래첨자 | `a_{i}` | $a_{i}$ |
| 제곱근 | `\sqrt{x}` | $\sqrt{x}$ |
| 그리스 문자 | `\alpha, \beta, \pi` | $\alpha, \beta, \pi$ |
| 시그마 / 적분 | `\sum, \int` | $\sum, \int$ |
| 내적 / 외적 | `\cdot, \times` | $\cdot, \times$ |
| 줄바꿈 | `\\` | |

## 그리스 문자

대문자 중 로마자와 모양이 같은 것은 명령어 없이 그냥 로마자를 쓴다.

| 이름 | 대문자 명령어 | 대문자 | 소문자 명령어 | 소문자 |
| --- | --- | --- | --- | --- |
| Alpha | `A` | $A$ | `\alpha` | $\alpha$ |
| Beta | `B` | $B$ | `\beta` | $\beta$ |
| Gamma | `\Gamma` | $\Gamma$ | `\gamma` | $\gamma$ |
| Delta | `\Delta` | $\Delta$ | `\delta` | $\delta$ |
| Epsilon | `E` | $E$ | `\epsilon` | $\epsilon$ |
| Zeta | `Z` | $Z$ | `\zeta` | $\zeta$ |
| Eta | `H` | $H$ | `\eta` | $\eta$ |
| Theta | `\Theta` | $\Theta$ | `\theta` | $\theta$ |
| Iota | `I` | $I$ | `\iota` | $\iota$ |
| Kappa | `K` | $K$ | `\kappa` | $\kappa$ |
| Lambda | `\Lambda` | $\Lambda$ | `\lambda` | $\lambda$ |
| Mu | `M` | $M$ | `\mu` | $\mu$ |
| Nu | `N` | $N$ | `\nu` | $\nu$ |
| Xi | `\Xi` | $\Xi$ | `\xi` | $\xi$ |
| Pi | `\Pi` | $\Pi$ | `\pi` | $\pi$ |
| Rho | `P` | $P$ | `\rho` | $\rho$ |
| Sigma | `\Sigma` | $\Sigma$ | `\sigma` | $\sigma$ |
| Tau | `T` | $T$ | `\tau` | $\tau$ |
| Upsilon | `\Upsilon` | $\Upsilon$ | `\upsilon` | $\upsilon$ |
| Phi | `\Phi` | $\Phi$ | `\phi` | $\phi$ |
| Chi | `X` | $X$ | `\chi` | $\chi$ |
| Psi | `\Psi` | $\Psi$ | `\psi` | $\psi$ |
| Omega | `\Omega` | $\Omega$ | `\omega` | $\omega$ |

## 첨자

첨자는 겹쳐서 쓸 수 있다.

| 이름 | 명령어 | 결과 |
| --- | --- | --- |
| 윗첨자 (Superscript) | `x^2` | $x^2$ |
| 아랫첨자 (Subscript) | `a_n` | $a_n$ |

글자 위에 붙는 기호는 다음과 같다.

| 이름 | 명령어 | 결과 |
| --- | --- | --- |
| 어큐트 (Acute) | `\acute{a}` | $\acute{a}$ |
| 그레이브 (Grave) | `\grave{a}` | $\grave{a}$ |
| 햇 (Hat) | `\hat{a}` | $\hat{a}$ |
| 체크 (Check) | `\check{a}` | $\check{a}$ |
| 바 (Bar) | `\bar{a}` | $\bar{a}$ |
| 도트 (Dot) | `\dot{a}` | $\dot{a}$ |
| 더블 도트 (Ddot) | `\ddot{a}` | $\ddot{a}$ |
| 틸데 (Tilde) | `\tilde{a}` | $\tilde{a}$ |
| 벡터 (Vector) | `\vec{a}` | $\vec{a}$ |
| 브레브 (Breve) | `\breve{a}` | $\breve{a}$ |
| 넓은 햇 | `\widehat{abc}` | $\widehat{abc}$ |
| 넓은 틸데 | `\widetilde{abc}` | $\widetilde{abc}$ |

### 대형 연산자

| 이름 | 명령어 | 결과 |
| --- | --- | --- |
| 시그마 | `\sum_{i=1}^{n}` | $\sum_{i=1}^{n}$ |
| 적분 | `\int_{a}^{b}` | $\int_{a}^{b}$ |

### 여러 문자에 첨자를 적용할 때

중괄호 `{ }`로 묶어 준다.

| 경우 | 명령어 | 결과 |
| --- | --- | --- |
| 지수에 연산이 포함될 때 | `2^{n+1}` | $2^{n+1}$ |
| 아랫첨자에 단어를 쓸 때 | `a_{max}` | $a_{max}$ |
| 복합 첨자 (위/아래 모두) | `x_{i,j}^{2k}` | $x_{i,j}^{2k}$ |

## 수학 기호

| 이름 | 명령어 | 결과 | 이름 | 명령어 | 결과 |
| --- | --- | --- | --- | --- | --- |
| 플러스마이너스 | `\pm` | $\pm$ | 마이너스플러스 | `\mp` | $\mp$ |
| 곱하기 | `\times` | $\times$ | 나누기 | `\div` | $\div$ |
| 가운데 점 | `\cdot` | $\cdot$ | 무한대 | `\infty` | $\infty$ |
| 편미분 | `\partial` | $\partial$ | 그래디언트 | `\nabla` | $\nabla$ |

## 논리 기호

| 이름 | 명령어 | 결과 |
| --- | --- | --- |
| AND | `\cdot` | $\cdot$ |
| OR | `+` | $+$ |
| XOR | `\oplus` | $\oplus$ |
| XNOR | `\odot` | $\odot$ |
| NOT (bar) | `\bar{A}` | $\bar{A}$ |

## 집합 기호

| 이름 | 명령어 | 결과 | 이름 | 명령어 | 결과 |
| --- | --- | --- | --- | --- | --- |
| 원소임 | `\in` | $\in$ | 원소가 아님 | `\notin` | $\notin$ |
| 부분집합 | `\subset` | $\subset$ | 포함집합 | `\supset` | $\supset$ |
| 교집합 | `\cap` | $\cap$ | 합집합 | `\cup` | $\cup$ |
| 차집합 | `\setminus` | $\setminus$ | 공집합 | `\emptyset` | $\emptyset$ |

## 괄호

| 이름 | 왼쪽 | 결과 | 오른쪽 | 결과 |
| --- | --- | --- | --- | --- |
| 소괄호 | `(` | $($ | `)` | $)$ |
| 중괄호 | `\{` | $\{$ | `\}` | $\}$ |
| 대괄호 | `[` | $[$ | `]` | $]$ |
| 꺾쇠괄호 | `\langle` | $\langle$ | `\rangle` | $\rangle$ |

중괄호는 LaTeX에서 묶음 기호로 쓰이기 때문에 앞에 `\`를 붙여야 화면에 나온다.

## 관계 기호

| 이름 | 명령어 | 결과 | 이름 | 명령어 | 결과 |
| --- | --- | --- | --- | --- | --- |
| 근사(유사) | `\approx` | $\approx$ | 합동 | `\cong` | $\cong$ |
| 비례 | `\propto` | $\propto$ | 수직 | `\perp` | $\perp$ |
| 평행 | `\parallel` | $\parallel$ | 화살표 | `\to` | $\to$ |
| 등가(정의) | `\equiv` | $\equiv$ | 따라서 | `\therefore` | $\therefore$ |

## 부등호 기호

| 이름 | 명령어 | 결과 | 이름 | 명령어 | 결과 |
| --- | --- | --- | --- | --- | --- |
| 크거나 같음 | `\ge` | $\ge$ | 작거나 같음 | `\le` | $\le$ |
| 훨씬 큼 | `\gg` | $\gg$ | 훨씬 작음 | `\ll` | $\ll$ |
| 비슷함 | `\sim` | $\sim$ | 같지 않음 | `\neq` | $\neq$ |
| 크지 않음 | `\ngtr` | $\ngtr$ | 작지 않음 | `\nless` | $\nless$ |

---

## 전자공학과에서 자주 쓰는 명령어

| 결과 | 명령어 | 의미 | 결과 | 명령어 | 의미 |
| --- | --- | --- | --- | --- | --- |
| $\Omega$ | `\Omega` | 옴 (저항) | $\omega$ | `\omega` | 각주파수 |
| $\int$ | `\int` | 적분 | $\oint$ | `\oint` | 폐곡선 적분 |
| $\nabla$ | `\nabla` | 델 (나블라) | $\partial$ | `\partial` | 편미분 |
| $\sum$ | `\sum` | 합 (시그마) | $\prod$ | `\prod` | 곱 (파이) |
| $\epsilon$ | `\epsilon` | 유전율 | $\mu$ | `\mu` | 투자율 |
| $\sigma$ | `\sigma` | 전도율 | $\rho$ | `\rho` | 전하 밀도 |
| $\theta$ | `\theta` | 위상 / 각도 | $\phi$ | `\phi` | 자속 / 위상 |
| $\Delta$ | `\Delta` | 델타 (변화량) | $\infty$ | `\infty` | 무한대 |
| $\cdot$ | `\cdot` | 내적 | $\times$ | `\times` | 외적 / 곱하기 |
| $\approx$ | `\approx` | 근삿값 | $\propto$ | `\propto` | 비례 |
| $\beta$ | `\beta` | 베타 | $\gamma$ | `\gamma` | 감마 |
| $\hat{a}$ | `\hat{a}` | 단위 벡터 | $\vec{A}$ | `\vec{A}` | 벡터 |
| $\oplus$ | `\oplus` | 배타적 논리합 | $\pm$ | `\pm` | 플러스마이너스 |
| $\parallel$ | `\parallel` | 병렬 연결 | $\angle$ | `\angle` | 페이저 각도 |
| $\frac{a}{b}$ | `\frac{a}{b}` | 분수 | $\sqrt{x}$ | `\sqrt{x}` | 제곱근 |
| $\ast$ | `\ast` | 합성곱 (컨볼루션) | $\delta$ | `\delta` | 임펄스 (델타) |
| $\mathcal{F}$ | `\mathcal{F}` | 푸리에 변환 | $\mathcal{L}$ | `\mathcal{L}` | 라플라스 변환 |
| $\mathcal{Z}$ | `\mathcal{Z}` | Z 변환 / 임피던스 | $\leftrightarrow$ | `\leftrightarrow` | 변환 쌍 화살표 |
| $\Re$ | `\Re` | 실수부 | $\Im$ | `\Im` | 허수부 |
| $\perp$ | `\perp` | 수직 | $\nu$ | `\nu` | 주파수 (뉴) |

## 인공지능 분야에서 자주 쓰는 명령어

| 결과 | 명령어 | 의미 | 결과 | 명령어 | 의미 |
| --- | --- | --- | --- | --- | --- |
| $\mathbb{E}$ | `\mathbb{E}` | 기댓값 | $\mathcal{L}$ | `\mathcal{L}` | 손실 함수 |
| $\mathbb{R}$ | `\mathbb{R}` | 실수 집합 | $\mathcal{D}$ | `\mathcal{D}` | 데이터셋 |
| $\mathbb{P}$ | `\mathbb{P}` | 확률 | $\mathcal{N}$ | `\mathcal{N}` | 정규분포 |
| $\nabla$ | `\nabla` | 그래디언트 | $\partial$ | `\partial` | 편미분 |
| $\sum$ | `\sum` | 시그마 (합) | $\prod$ | `\prod` | 파이 (곱) |
| $\theta$ | `\theta` | 파라미터 | $\mathbf{w}$ | `\mathbf{w}` | 가중치 벡터 |
| $\mathbf{x}$ | `\mathbf{x}` | 입력 벡터 | $\hat{y}$ | `\hat{y}` | 예측값 |
| $\bar{x}$ | `\bar{x}` | 평균 | $X^\top$ | `X^\top` | 전치 행렬 |
| $\odot$ | `\odot` | 아다마르 곱 | $\ast$ | `\ast` | 합성곱 |
| $\lVert x \rVert$ | `\lVert x \rVert` | 노름 (Norm) | $\in$ | `\in` | 원소 포함 |
| $\sigma$ | `\sigma` | 시그모이드 | $\tanh$ | `\tanh` | 하이퍼볼릭 탄젠트 |
| $\max$ | `\max` | 최대 | $\min$ | `\min` | 최소 |
| $\arg\max$ | `\arg\max` | 아규먼트 맥스 | $\rightarrow$ | `\rightarrow` | 화살표 |
| $\approx$ | `\approx` | 근삿값 | $\sim$ | `\sim` | 분포를 따름 |
| $\propto$ | `\propto` | 비례함 | $\forall$ | `\forall` | 모든 (for all) |
| $\exists$ | `\exists` | 존재함 (exists) | $\eta$ | `\eta` | 학습률 (에타) |
| $\alpha$ | `\alpha` | 학습률 (알파) | $\lambda$ | `\lambda` | 정규화 (람다) |
| $\gamma$ | `\gamma` | 할인율 (감마) | $\delta$ | `\delta` | 오차 / 변화 (델타) |
| $\epsilon$ | `\epsilon` | 입실론 | $\phi$ | `\phi` | 특징 맵 (파이) |
| $\tau$ | `\tau` | 타임스텝 (타우) | $\xi$ | `\xi` | 슬랙 변수 (크사이) |
| $\kappa$ | `\kappa` | 카파 (일치도) | $\rho$ | `\rho` | 로 (상관계수) |

---

## 사용 예시

### 1. 정전용량

```latex
C = \frac{Q}{V_0} = \frac{\rho_L L}{V_0} = \frac{2\pi\epsilon L}{\ln(b/a)}
```

인라인으로 쓰면 $C = \frac{Q}{V_0} = \frac{\rho_L L}{V_0} = \frac{2\pi\epsilon L}{\ln(b/a)}$ 처럼 문장 안에 들어가고, 블록으로 쓰면 다음과 같다.

$$
C = \frac{Q}{V_0} = \frac{\rho_L L}{V_0} = \frac{2\pi\epsilon L}{\ln(b/a)}
$$

### 2. 경사하강법

```latex
\begin{gathered}
W' = W - \eta \frac{\partial L}{\partial W} = W - \eta \nabla L \\
(\eta : \text{Learning Rate},\ L : \text{Loss})
\end{gathered}
```

$$
\begin{gathered}
W' = W - \eta \frac{\partial L}{\partial W} = W - \eta \nabla L \\
(\eta : \text{Learning Rate},\ L : \text{Loss})
\end{gathered}
$$

### 3. Adam Optimizer

```latex
\begin{aligned}
&\textbf{while}~\theta_t~\text{not converged}~\textbf{do} \\
&\quad t \leftarrow t + 1 \\
&\quad g_t \leftarrow \nabla_\theta f_t(\theta_{t-1}) \\
&\quad m_t \leftarrow \beta_1 \cdot m_{t-1} + (1 - \beta_1) \cdot g_t \\
&\quad v_t \leftarrow \beta_2 \cdot v_{t-1} + (1 - \beta_2) \cdot g_t^2
\end{aligned}
```

$$
\begin{aligned}
&\textbf{while}~\theta_t~\text{not converged}~\textbf{do} \\
&\quad t \leftarrow t + 1 \\
&\quad g_t \leftarrow \nabla_\theta f_t(\theta_{t-1}) \\
&\quad m_t \leftarrow \beta_1 \cdot m_{t-1} + (1 - \beta_1) \cdot g_t \\
&\quad v_t \leftarrow \beta_2 \cdot v_{t-1} + (1 - \beta_2) \cdot g_t^2
\end{aligned}
$$

여러 줄 수식은 `\\`로 줄을 바꾸고, `aligned`나 `gathered` 환경으로 감싸면 줄 정렬까지 맞출 수 있다.
