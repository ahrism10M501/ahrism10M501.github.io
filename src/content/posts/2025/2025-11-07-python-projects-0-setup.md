---
title: "Python으로 만들어보는 프로젝트 0 - 환경 설정"
category: programming
folder: "Python 프로젝트"
order: 0
tags: [python, vscode, jupyter, 가상환경]
summary: "강의 소개와 로드맵, VS Code·가상환경·주피터 노트북 준비하기"
---

# Python으로 만들어보는 프로젝트

프로젝트 완성을 목표로, 거기에 필요한 내용과 소규모 프로젝트를 하나씩 해 보며 차근차근 Python을 배워 나가는 시리즈입니다.

- **대상**: Python을 예전에 배운 적 있는 대학생, 빠르게 복습하면서 조금 더 복잡한 프로그래밍을 해 보고 싶은 사람
- **난이도**: ★★★☆☆

## 로드맵

### Python Basics

0. 환경 설정하기 (이 글)
1. [계산기 만들기](/posts/2025/python-projects-1-calculator/)
2. [자동차 판매하기](/posts/2025/python-projects-2-car-sales/)
3. 파이썬 클래스의 스페셜 메서드, 데코레이터, `@property`를 활용한 프로젝트 (구상 중)

### Python Advanced

솔직히 저도 아직 잘 못하는 부분입니다.

- 디자인 패턴을 적극 활용한 프로젝트
- 비동기를 이용한 웹 파서
- 멀티프로세싱을 이용한 고성능 계산
- Socket 모듈을 이용한 통신 프로젝트

### Data Analysis

- **에너지 소비량 분석 및 시각화**: 에너지 소비 이상 탐지를 진행합니다. NumPy·Pandas, 이상 탐지(anomaly detection), PCA·SVM·선형 회귀, scikit-learn 기초 활용법을 다룹니다. 참고할 데이터셋:
  - [국내 여행로그 데이터 (AI Hub)](https://aihub.or.kr/aihubdata/data/view.do?currMenu=115&topMenu=100&dataSetSn=71581)
  - [Individual Household Electric Power Consumption (UCI)](https://archive.ics.uci.edu/dataset/235/individual+household+electric+power+consumption)
- **머신러닝 기초**: scikit-learn을 이용한 다양한 활용, torch를 이용한 linear와 활성화 함수 기초 분석, PCA·SVM·이상 탐지 등을 직접 구현해 봅니다.

### Deep Learning

- 이미지 처리, CNN으로 자동차 인식하고 피하기
- Image Style Changer
- Transformer 기반 번역기 만들기

---

# 0. 환경 설정하기

## 필요한 프로그램 설치

1. [VS Code](https://code.visualstudio.com/)를 내려받아 설치합니다.
2. [Python 다운로드 페이지](https://www.python.org/downloads/)에서 원하는 버전(3.10 이상)을 내려받습니다.
   설치 화면 맨 아래에 있는 `Add Python X.X to PATH`에 **반드시** 체크하세요. 체크하지 않으면 동작하지 않고 오류가 납니다. 설치가 끝나면 컴퓨터를 다시 시작합니다.
3. 강의를 진행하며 파일을 저장할 폴더를 원하는 위치에 하나 만듭니다.

## VS Code 실행과 가상환경 설정

1. 만든 폴더를 VS Code 위로 드래그 앤 드롭해서 엽니다.
   - VS Code는 폴더를 중심으로 동작하므로, 작업할 폴더에서 열면 됩니다.
   - 명령 프롬프트(cmd)에서 열고 싶다면 그 폴더 안에서 `code .`을 입력합니다.
2. `` Ctrl + Shift + ` `` 단축키로 터미널을 엽니다.
3. 터미널 종류가 PowerShell이라면 bash나 Command Prompt로 바꿉니다. 하단 터미널 창 오른쪽에 종류를 바꾸는 드롭다운 메뉴가 있습니다.
4. 다음 명령어로 가상환경을 만듭니다.

   ```bash
   python -m venv venv
   ```

   `venv`라는 이름의 가상환경을 만드는 명령어입니다. `python -m venv myvenv`처럼 맨 뒤에 오는 것이 가상환경 이름입니다.

5. 가상환경을 실행(활성화)합니다.

   ```bash
   # Command Prompt
   venv\Scripts\activate

   # bash
   source venv/Scripts/activate
   ```

가상환경은 프로그램을 컴퓨터 전체에 설치하는 대신, 특정 폴더 아래에서만 동작하도록 설치하는 방법입니다. 컴퓨터 전체에 깔면 문제가 될 수 있는 프로그램을 가상환경에 깔면 보다 안전하게 쓸 수 있습니다.

## Jupyter Notebook 파일 만들기

1. VS Code 왼쪽 아이콘 중 Extensions(확장) 아이콘을 클릭합니다.
2. 검색창에 `jupyter`를 검색하고 Jupyter(Microsoft)를 설치합니다.
3. 설치가 끝나면 왼쪽 아이콘 중 맨 위의 Explorer(파일) 아이콘을 클릭합니다. 못 찾겠다면 `Ctrl + Shift + E`.
4. 왼쪽에 뜬 창에서 우클릭하거나 상단의 새 파일 아이콘을 클릭합니다.
5. `py_01.ipynb`로 이름을 짓고 엔터를 누릅니다.
6. 만들어진 파일을 열고 오른쪽 위의 **Select Kernel**을 클릭합니다.
7. Python Environments에서 방금 만든 `venv` (Python 3.X.X)를 선택합니다.

## 주피터 노트북 사용법

> 이 부분은 Gemini로 정리한 뒤 직접 검토했습니다.

VS Code에서 셀을 다루는 모드는 두 가지입니다.

- **편집 모드 (Edit Mode)**: 셀 안을 클릭해 커서가 깜박이는 상태. 코드를 입력합니다.
- **명령 모드 (Command Mode)**: `Esc`를 눌러 셀 바깥쪽 파란 테두리만 활성화된 상태. 셀을 관리합니다.

### 셀 실행 (가장 중요)

| 단축키 | 동작 |
| --- | --- |
| `Shift + Enter` | 현재 셀 실행 후 아래 셀로 이동 (가장 많이 씀) |
| `Ctrl + Enter` | 현재 셀 실행 후 그 셀에 머무르기 |
| `Alt + Enter` | 현재 셀 실행 후 바로 아래에 새 코드 셀 생성 |

### 셀 생성과 삭제 (명령 모드)

셀 바깥쪽을 클릭하거나 `Esc`를 눌러 명령 모드에서 사용합니다.

| 단축키 | 동작 |
| --- | --- |
| `A` (Above) | 현재 셀 **위에** 새 코드 셀 생성 |
| `B` (Below) | 현재 셀 **아래에** 새 코드 셀 생성 |
| `D`, `D` (Delete) | `D`를 연속 두 번 눌러 현재 셀 삭제 |

### 셀 타입 변경 (명령 모드)

| 단축키 | 동작 |
| --- | --- |
| `M` (Markdown) | 현재 셀을 마크다운(텍스트) 셀로 변경 |
| `Y` (Code) | 현재 셀을 다시 코드 셀로 변경 |

### 모드 전환과 이동

| 단축키 | 동작 |
| --- | --- |
| `Enter` | (명령 모드에서) 편집 모드로 전환 |
| `Esc` | (편집 모드에서) 명령 모드로 전환 |
| `↓` / `J` | (명령 모드) 아래 셀로 이동 |
| `↑` / `K` | (명령 모드) 위 셀로 이동 |

### 기타

| 단축키 | 동작 |
| --- | --- |
| `Ctrl + S` | 노트북 저장 |
| `Z` | (명령 모드) 셀 삭제 취소 |
| `L` | (명령 모드) 셀 줄 번호 표시/숨기기 |
| `Ctrl + Shift + P` | 모든 명령어를 검색하는 명령 팔레트 열기 |

### `A`, `B`, `DD`가 안 먹힐 때

`A`, `B` 같은 클래식 단축키가 동작하지 않는다면 **Jupyter Keymap** 확장이 설치되어 있는지 확인합니다.

1. 왼쪽 메뉴에서 Extensions(네모 블록 모양) 아이콘을 클릭합니다.
2. `Jupyter Keymap`을 검색합니다.
3. `ms-toolsai.jupyter-keymap`을 찾아 Install을 누릅니다.

VS Code를 다시 시작하면 위의 단축키를 모두 쓸 수 있습니다.

---

다음 글: [Python으로 만들어보는 프로젝트 1 - 계산기 만들기](/posts/2025/python-projects-1-calculator/)
