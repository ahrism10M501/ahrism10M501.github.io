---
title: "Big-O 표기법 - 알고리즘을 분석적으로 비교하기"
category: cs
folder: "알고리즘"
tags: [알고리즘, 시간복잡도, Big-O]
summary: "실행 시간을 재지 않고 비교 횟수로 알고리즘의 성능을 나타내는 Big-O 표기법을 정리했습니다"
---

어떻게 해야 알고리즘을 효율적으로 분석할 수 있을까요?

이전까지 [정렬 알고리즘](/posts/2025/sorting/)을 테스트할 때는 정렬되지 않은 시퀀스를 정렬하는 데 걸린 시간으로 비교했습니다. 시뮬레이션을 통한 비교죠. 이번에는 실행하지 않고 분석적으로 성능을 확인하는 방법을 알아봅니다.

## 시간 복잡도

시간 복잡도는 문제를 해결하는 데 걸리는 시간과 입력 사이의 함수 관계를 나타냅니다. 보통 $O(N)$ 같은 빅-오 표기법으로 나타내는데, 계수와 낮은 차수의 항을 빼고 점근적으로 묘사하는 방법입니다.

프로그래밍에서 시간 복잡도는

1. 메모리 주소 변환
2. 조건문 반복 횟수
3. 반복문의 크기

등을 고려해 구할 수 있고, 주로 '몇 번이나 조건을 검사하는가(`if`문)'로 구합니다.

## Big-O 표기법

Order의 O를 따와서 $O(n^2)$, $O(n \log n)$처럼 표기합니다. 핵심은 **N개의 데이터를 몇 번이나 비교하는가**입니다.

### 예시 1: 선택 정렬

```text
for itr1 = 0 to length(list)
    for itr2 = 0 to length(list)
        if list(itr1) < list(itr2)
            swap list(itr1), list(itr2)
return list
```

이 코드의 비교 횟수는 항상 `len(list)**2`입니다. 즉 $n^2$번의 비교를 반드시 수행해야 하고, 이를 Big-O로 $O(n^2)$이라고 씁니다.

### 예시 2: 간단한 덧셈

```text
count = 0
sum = 0
for itr = 0 to length(list)
    sum = sum + list(itr)
    count = count + 1
return sum
```

실행이 끝나면 `count == length(list)`이므로 반복 횟수는 $n$번, 즉 $O(n)$입니다.

## 일반적인 Big-O 표기

$$
f(N) = 3N^2 + 2
$$

위와 같은 복잡도를 가지는 알고리즘을 Big-O로 표기할 때는 가장 큰 차수만 남겨 씁니다.

$$
f(N) = O(N^2)
$$

몇 가지 예를 더 보면 다음과 같습니다.

$$
\begin{aligned}
\frac{N^2}{2} - 3N &= O(N^2) \\
1 + 4N &= O(N) \\
\log_{10} N = \frac{\log_2 N}{\log_2 10} &= O(\log_2 N) = O(\log N)
\end{aligned}
$$

로그의 밑이 달라도 상수배 차이일 뿐이라 $O(\log N)$으로 묶입니다. $N$에 따라 커지지 않는 값은 모두 상수 시간입니다.

$$
\sin N = O(1), \quad 10 = O(1), \quad 10^{10} = O(1)
$$

## Big-O의 규칙

증가 속도의 순서는 다음과 같습니다. ($C \ge 2$인 상수, $N > 2$)

$$
C^N > N^k > N^2 > N \log N > N > \log N > C
$$

$T_1(N) = O(f(N))$, $T_2(N) = O(g(N))$일 때, 두 부분을 이어서 실행하면 더 큰 쪽이, 하나를 다른 하나 안에서 반복하면 곱이 복잡도가 됩니다.

$$
\begin{aligned}
T_1(N) + T_2(N) &= \max\big(O(f(N)),\ O(g(N))\big) \\
T_1(N) \times T_2(N) &= O\big(f(N) \times g(N)\big)
\end{aligned}
$$
