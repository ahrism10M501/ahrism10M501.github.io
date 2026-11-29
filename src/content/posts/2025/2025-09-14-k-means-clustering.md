---
title: "군집화와 K-Means를 NumPy로 구현하기"
category: study
tags: [알고리즘, 군집화, K-Means, 머신러닝, Python, NumPy]
summary: "군집화가 무엇인지, 거리를 어떻게 재는지, 그리고 K-Means를 넘파이 브로드캐스팅으로 구현한 과정을 정리했습니다"
---

## 군집화란?

군집화(Clustering)는 데이터 속에서 비슷한 부류끼리 엮어 몇 개의 그룹으로 만드는 작업입니다. 이를 통해 데이터 속에서 규칙을 발견할 수도 있고, 의미 있는 결과를 이용해 전략을 세워 이익을 만들어 낼 수도 있습니다.

정답(label) 없이 데이터만으로 그룹을 만들기 때문에 비지도 학습에 속합니다. 머신러닝의 학습 종류는 [머신러닝 개요](/posts/2025/machine-learning-overview/)에 따로 정리했습니다.

대표적인 군집화 알고리즘으로는 이 글에서 다룰 K-Means 외에도 DBSCAN(Density-Based Spatial Clustering of Applications with Noise), GMM, Mean Shift, 병합 계층 군집(Agglomerative Hierarchical) 등이 있습니다.

### 테스트용 데이터셋

모델의 성능을 평가하려면 데이터셋과 시각화 도구가 필요합니다. 아래는 C로 2차원 랜덤 데이터셋을 만드는 뼈대 코드입니다.

<details>
<summary>C 랜덤 데이터셋 생성</summary>

```c
#include <stdio.h>
#include <stdlib.h>
#include <time.h>

void loadMemory2D(int ***arr, int x, int y) {
    *arr = (int **)malloc(sizeof(int *) * x);
    for (int iy = 0; iy < x; iy++) {
        (*arr)[iy] = (int *)malloc(sizeof(int) * y);
    }
}

void freeMemory2D(int **arr, int x, int y) {
    for (int iy = 0; iy < x; iy++) {
        free(arr[iy]);
    }
    free(arr);
}

void randDataset2D(int **pa, int x, int y, int max) {
    for (int i = 0; i < x; i++) {
        for (int j = 0; j < y; j++) {
            pa[i][j] = rand() % max;
        }
    }
}

void printArr2D(int **arr, int x, int y) {
    for (int i = 0; i < x; i++) {
        for (int j = 0; j < y; j++) {
            printf("%d ", arr[i][j]);
        }
        printf("\n");
    }
}

void makeDataset2D(int ***arr, int x, int y, int max) {
    loadMemory2D(arr, x, y);
    randDataset2D(*arr, x, y, max);
    printArr2D(*arr, x, y);
}

int main() {
    srand(time(NULL));
    int x = 5, y = 10, max = 50;
    int **arr;

    makeDataset2D(&arr, x, y, max);

    /* Write out your code here */

    /* ---------- */

    freeMemory2D(arr, x, y);
    return 0;
}
```

</details>

## 거리 (Distance)

두 데이터 사이의 비유사도(dissimilarity)를 거리(distance)라고도 부릅니다. 거리가 가까울수록 유사도가 높고(비유사도가 낮고), 멀수록 유사도가 낮습니다(비유사도가 높습니다). 즉, 가까울수록 비교하는 두 데이터가 비슷하다는 뜻입니다.

두 데이터 벡터 사이의 거리를 어떻게 구하느냐는 알고리즘과 모델의 성능 전반에 영향을 주는 중요한 부분입니다. 비지도 학습의 군집화나 지도 학습의 최근접 이웃 같은 알고리즘이 거리를 기반으로 작동합니다.

- **유클리드 거리(Euclidean Distance)**: $d(p, q) = \sqrt{\sum_i (p_i - q_i)^2}$
- **맨해튼 거리(Manhattan Distance)**: $d(p, q) = \sum_i |p_i - q_i|$

## K-Means

K 평균 군집화는 데이터 분석에서 가장 기초적이면서 많이 쓰이는 알고리즘으로, 점처럼 모여 서로 떨어져 있는 모양의 데이터를 분류할 때 요긴합니다.

정해진 클러스터 수 $k$만큼 무작위로 중심점을 고른 다음, 각 데이터와 중심점 사이의 거리를 계산해 가장 가까운 중심점으로 묶습니다. 그리고 묶인 점들의 평균으로 중심점을 옮기고, 중심점이 거의 움직이지 않을 때까지 이를 반복합니다.

<details>
<summary>Python 전체 구현</summary>

```python
import yaml
from typing import Tuple
import numpy as np

class Distance:
    @staticmethod
    def euclidean(p1, p2):
        # (p1 - p2).shape (1500, 3, 2)
        # dim=1에 각 k에 대한 거리 결과가 들어감 -> (1500, 3)
        return np.sqrt(np.sum((p1 - p2)**2, axis=2))

    @staticmethod
    def manhattan(p1, p2):
        return np.sum(np.abs(p1 - p2), axis=2)

    @staticmethod
    def cosine(p1, p2):
        return np.dot(p1, p2) / np.linalg.norm(p1)*np.linalg.norm(p2)

def _calc_distances(ds, cent, dist_fn, k, threshold):
    while True:
        # 중앙값(cent)과 포인트 간의 거리 구하기 (브로드캐스팅 이용)
        distance = dist_fn(ds[:, np.newaxis, :], cent[np.newaxis, :, :])
        # (1500, 1, 2) <> (1, 3, 2) => (1500, 3)

        # 제일 작은 값들의 인덱스 찾아주고, 새로운 중심을 위한 공간 만들기
        k_label = np.argmin(distance, axis=1)
        new_cent = np.zeros_like(cent)

        # 각 k 군집에 따른 평균 구하기 -> 새로운 센터
        for i in range(k):
            new_cent[i] = np.mean(ds[k_label == i], axis=0)

        # 수렴
        if np.all(np.abs(new_cent - cent) < threshold):
            break
        cent = new_cent

    return (ds, k_label, cent)

def k_means(ds: np.ndarray, dist_fn, k, threshold=0.001):
    # ds.shape = [1500, 2] -> [n_samples, 2(x, y)]
    # 랜덤 센터 뽑기
    rand_idx = np.random.choice(ds.shape[0], k)
    centroid = ds[rand_idx, :] # (3, 2)

    # 각 센터에 대한 거리 구하기
    points, labels, cent = _calc_distances(ds, centroid, dist_fn, k, threshold)
    return (points, labels, cent)

def main():
    import dataset
    np.random.seed(2025)
    with open("config.yaml") as f:
        config = yaml.safe_load(f)

    # 데이터셋 만들기
    factory = dataset.MakeDataset(config["n_samples"], config["noise"])
    ds = factory.make("blobs")
    points, _ = ds.making()
    # Tuple[np.ndarray, np.ndarray] = ([n_samples, 2(x, y)], [n_samples])

    dist = Distance.euclidean
    point, label, _ = k_means(points, dist, 3)
    print(point.shape, label.shape)

if __name__ == "__main__":
    main()
```

</details>

`dataset`은 `config.yaml`의 샘플 수와 노이즈 값으로 blobs 모양의 2차원 데이터를 만드는 모듈입니다.

## 코드 설명

### 거리 함수

```python
class Distance:
    @staticmethod
    def euclidean(p1, p2):
        return np.sqrt(np.sum((p1 - p2)**2, axis=2))

    @staticmethod
    def manhattan(p1, p2):
        return np.sum(np.abs(p1 - p2), axis=2)

    @staticmethod
    def cosine(p1, p2):
        return np.dot(p1, p2) / np.linalg.norm(p1)*np.linalg.norm(p2)
```

k-means를 진행하면서 점과 점 사이의 거리를 재기 위한 거리 함수를 정의했습니다. 클래스를 따로 만든 이유는 여러 거리 공식으로 k-means를 돌려 보기 위해서입니다. 인자로 들어오는 두 행렬 `p1`, `p2`는 넘파이 브로드캐스팅이 가능한 모양이어야 합니다.

유클리드와 맨해튼 거리는 마지막 축(`axis=2`)으로 합을 구하도록 맞춰 두었지만, `cosine`은 아직 그 형태가 아니라서 지금의 k-means에는 앞의 두 함수만 그대로 넣을 수 있습니다.

### 1대 다수 비교와 브로드캐스팅

k-means는 모든 점과 $k$개의 중심점을 1대 다수로 비교해야 해서 고민이 있었습니다.

```python
distance = dist_fn(ds[:, np.newaxis, :], cent[np.newaxis, :, :])
```

거리를 구하는 두 행렬입니다. `ds`는 (1500, 2) 모양의 점 행렬로, 1500개의 점이 각각 (x, y) 값을 가집니다. 3차원이라면 (1500, 3)으로 1500개의 점이 (x, y, z)로 묶이겠죠.

`cent`는 데이터셋 안에서 무작위로 뽑은 $k$개의 점입니다. 이 점들을 기준으로 각 포인트와의 거리를 비교하고, 군집으로 묶고, 새로운 중심점(centroid)을 정합니다.

```python
rand_idx = np.random.choice(ds.shape[0], k)
centroid = ds[rand_idx, :] # cent - (3, 2)
```

### 반복 계산

`k_means` 함수는 인터페이스로만 두고, 실제 계산은 `_calc_distances`에서 진행했습니다.

```python
def _calc_distances(ds, cent, dist_fn, k, threshold):
    while True:
        distance = dist_fn(ds[:, np.newaxis, :], cent[np.newaxis, :, :])
        k_label = np.argmin(distance, axis=1)
        new_cent = np.zeros_like(cent)

        for i in range(k):
            new_cent[i] = np.mean(ds[k_label == i], axis=0)

        if np.all(np.abs(new_cent - cent) < threshold):
            break
        cent = new_cent

    return (ds, k_label, cent)
```

들어온 두 행렬은 브로드캐스팅을 위해 `np.newaxis`로 새 차원을 만듭니다. 그러면 넘파이가 x, y가 담긴 차원끼리 거리를 알아서 구해 줍니다.

- `ds.shape = (1500, 2)`, `cent.shape = (3, 2)`를 각각 `(1500, 1, 2)` `[n_samples, newaxis, point]`와 `(1, 3, 2)` `[newaxis, num_k, point]`로 만들어 연산합니다.
- 두 행렬의 차는 `(1500, 3, 2)`가 되고, 마지막 축으로 합치면 `(1500, 3)`이 됩니다. 1500개의 점마다 3개의 중심점과의 거리가 저장되는 것이죠.

`k_label`은 이 3개의 거리 중 가장 작은 값의 위치(인덱스)를 찾습니다. 각 포인트를 군집에 넣기 위해서입니다. 라벨은 $0, 1, 2, \dots, k-1$의 고유한 값을 가집니다.

라벨을 붙인 다음에는 군집마다 평균을 구해 중심점을 갱신합니다. 이를 여러 번 반복해서 이전 중심점과 갱신된 중심점의 차이가 `threshold`보다 작아지면(중심점이 거의 움직이지 않으면) 분류를 마칩니다.
