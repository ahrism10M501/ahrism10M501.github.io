---
title: "Arduino 멜로디 반주기"
category: hardware
tags: [Arduino, 임베디드, 피에조부저, 버튼]
summary: "버튼으로 네 곡의 멜로디를 바꿔 가며 연주하는 Arduino 반주기를 만들고, delay 때문에 생긴 버튼 반응 문제를 고쳐 보았다"
---

# Arduino 멜로디 반주기

임베디드시스템개론 과제로 Arduino를 이용해 멜로디 반주기를 구현한다.

---

## 과제 상세

1. 피에조 부저, 택트 스위치 사용
2. 저장한 4개의 멜로디를 버튼을 누를 때마다 바꿔서 연주
3. 초기 상태는 멜로디 없음, 버튼을 누르면 연주 시작
4. 멜로디 연주 중에 버튼을 누르면 연주되는 곡이 바로 바뀔 것
5. 버튼 입력이 없으면 한 곡을 연주한 뒤 종료

이 기본 과제에 기능을 하나 더 추가해서,

- Stop 버튼을 누르면 연주가 즉시 종료

되도록 구현했다.

## 사용 부품

- Arduino UNO
- 피에조 부저: 멜로디 연주 출력부
- 푸시 버튼 5개: 설계도 왼쪽부터 Stop, Melody1, Melody2, Melody3, Melody4

![회로 구성](/images/2025/arduino-melody-player/circuit.png)

## 초안 코드

```cpp
// 핀 설정
#define STB 13
#define B1 12
#define B2 8
#define B3 7
#define B4 4
#define PIEZO 9

// 음계 설정
#define C 262
#define D 294
#define E 330
#define F 349
#define G 392
#define A 440
#define B 494

int buttons[] = {B1, B2, B3, B4};

// 원하는 멜로디 악보 입력
int SCORES[4][14] = {
  {G, G, A, A, G, G, E, G, G, E, E, D, G, G},
  {247, 247, C, D, D, C, 247, 220, 196, 196, 220, 247, 247, 220},
  {G, A, G, A, B, B, A, G, G, F, F, E, E, D},
  {F, F, F, F, A, B, A, A, C, C, D, D, F, G}
};

// 클릭음
void click(int PIN) {
  tone(PIN, 1760, 50);
  delay(300);
}

void setup() {
  pinMode(STB, INPUT_PULLUP);
  for (int i = 0; i < 4; ++i) {
    pinMode(buttons[i], INPUT_PULLUP);
  }
  pinMode(PIEZO, OUTPUT);
  // 부팅 시 클릭음이 두 번 나오도록 해서 작동 확인
  click(PIEZO);
  click(PIEZO);
}

// 어떤 악보를 사용할 것인가에 대한 상태
int state = 0;

void loop() {
  // 최초 악보 선택 또는 정지
  for (int i = 0; i < 4; ++i) {
    if (digitalRead(STB) == LOW && state != 0) {
      state = 0;
      click(PIEZO);
      break;
    }
    else if (digitalRead(buttons[i]) == LOW && state != (i + 1)) {
      state = i + 1;
      click(PIEZO);
    }
  }
  // 고른 악보가 있다면 재생한다.
  // 배열을 넘겨주어 작동하도록 함.
  if (state) {
    state = playing(PIEZO, SCORES[state - 1], 14, 150);
  }
}

// 악보를 토대로 재생하는 함수
int playing(int PIN, int *SCORE, int LENGTH, int TEMPO) {
  for (int i = 0; i < LENGTH; ++i) {
    for (int btn = 0; btn < 4; ++btn) {
      // 재생 중에 다른 입력이 들어오면 현재 재생을 멈추고 새로운 상태 반환
      if (digitalRead(buttons[btn]) == LOW) {
        click(PIEZO);
        noTone(PIN);
        return btn + 1;
      }
    }
    if (digitalRead(STB) == LOW) {
      click(PIEZO);
      noTone(PIN);
      // Stop 버튼을 누를 때도 마찬가지로 멈춤
      return 0;
    }
    tone(PIN, SCORE[i], TEMPO);
    delay(TEMPO * 2);
  }
  noTone(PIN);
  // 음악 재생이 끝나면 그대로 종료
  return 0;
}
```

## 초안의 문제점

멜로디를 재생하려고 delay를 쓰다 보니 버튼 입력 타이밍에 문제가 생긴다. 버튼을 눌렀을 때 delay 중이라면 눌렸다고 판정되지 않는다.

즉 delay가 아닌 다른 방식의 쉼표가 필요하다. 비동기 방식으로 구동해야 한다는 뜻인데, 지금까지 배운 내용에는 없다.

## 수정안 코드

```cpp
// 핀 설정
#define StopButton 13
#define B1 12
#define B2 8
#define B3 7
#define B4 4
#define PIEZO 9

// 음계 설정
#define C 262
#define D 294
#define E 330
#define F 349
#define G 392
#define A 440
#define B 494

int buttons[] = {StopButton, B1, B2, B3, B4};

// 원하는 멜로디 악보 입력
int SCORES[4][14] = {
  {G, G, A, A, G, G, E, G, G, E, E, D, G, G},
  {247, 247, C, D, D, C, 247, 220, 196, 196, 220, 247, 247, 220},
  {G, A, G, A, B, B, A, G, G, F, F, E, E, D},
  {F, F, F, F, A, B, A, A, C, C, D, D, F, G}
};

// 클릭음
void click(int PIN) {
  tone(PIN, 1760, 50);
  delay(100);
}

void setup() {
  // 풀업을 사용해 플로팅 방지
  for (int i = 0; i < 5; ++i) {
    pinMode(buttons[i], INPUT_PULLUP);
  }
  pinMode(PIEZO, OUTPUT);
  // 부팅 시 클릭음이 두 번 나오도록 해서 작동 확인
  click(PIEZO);
  click(PIEZO);
}

// 악보를 토대로 재생하는 함수
int playing(int PIN, int *SCORE, int LENGTH, int TEMPO) {
  // 악보의 음표 수만큼 반복 재생
  for (int i = 0; i < LENGTH; ++i) {
    // 재생 중에 다른 입력이 들어오면 현재 재생을 멈추고 새로운 상태 반환
    for (int btn = 0; btn < 5; ++btn) {
      if (digitalRead(buttons[btn]) == LOW) {
        click(PIEZO);
        noTone(PIN);
        // 여러 번 입력되는 문제 해결
        while (digitalRead(buttons[btn]) == LOW) {
          delay(10);
        }
        return btn; // 멈추고 다음 상태 반환
      }
    }
    tone(PIN, SCORE[i], TEMPO); // 재생
    delay(TEMPO * 2);
  }
  noTone(PIN);
  // 음악 재생이 끝나면 그대로 종료
  return 0; // 멈춤 상태(0) 반환
}

// 어떤 악보를 사용할 것인가에 대한 상태
int state = 0;

void loop() {
  // 최초 악보 선택 또는 정지
  for (int i = 0; i < 5; ++i) {
    if (digitalRead(buttons[i]) == LOW && state != i) {
      state = i;
      click(PIEZO);
      while (digitalRead(buttons[i]) == LOW) {
        delay(10);
      }
    }
  }
  // 고른 악보가 있다면 재생한다.
  // 배열을 넘겨주어 작동하도록 함.
  if (state > 0) { // 초안과 달리 0 초과로 바꾸어 코드 의미를 명확하게
    state = playing(PIEZO, SCORES[state - 1], 14, 150);
  }
}
```

수정한 코드는 더 간결해졌다.

- Stop 버튼의 변수명을 `StopButton`으로 명확히 바꿔 헷갈리지 않게 했다.
- 이 버튼을 `buttons` 배열의 0번에 넣어서, 초안처럼 `+1`을 쓰거나 별도의 분기문을 두지 않아도 된다. 버튼 번호가 곧 상태 값이 된다.
- 버튼 입력을 받을 때마다 `while` 루프로 버튼이 떨어질 때까지 기다려서 반복 입력 문제를 해결했다.

다만 아직도 버튼을 지그시 눌러야 하는 문제가 남아 있다. 앞에서 말했듯 동기 방식 구현의 한계로, delay 중에는 스케치가 다른 일을 하지 못하기 때문이다. 이를 해결하려면 Non-Blocking 비동기 방식으로 코드를 바꿔야 할 것 같다.

이 코드를 발전시킬 방향으로는 다음을 떠올릴 수 있다.

- 각 음표의 길이를 표현하기 위해 2차원 배열 사용하기
- 비동기 구현으로 버튼 반응성 높이기
- 악보(Score)를 클래스로 만들어 더 유연하게 악보 추가하기

## 총평

전체 기능은 과제의 목적에 맞게 만들어졌다.

다만 "멜로디 연주 중 버튼을 누를 경우 연주되는 곡이 바로 변경"된다는 조건에서, 누르자마자 바뀌어야 하는지 누르고 떼자마자 바뀌어야 하는지가 모호하다. 여기서는 반복 입력을 `while`로 막았는데, 그 때문에 버튼을 지그시 누르고 있으면 곡이 바뀌지 않는다. 감점 요인이 될 수도 있다.

그 밖에 Stop 버튼으로 연주를 중간에 멈추는 기능이 잘 구현되어서, 악보가 길어지더라도 문제가 생기지 않도록 만들었다.

비동기 구현을 몰라 버튼 반응성이 떨어진다는 점이 아쉽다. 어떻게 보완할 수 있을지 생각해 보는 시간을 가지면 좋겠다.

이어지는 개인 과제로 미디 루프 스테이션을 만들어 보려 한다. Note와 Score를 구조체와 클래스로 구현하고, 12개의 버튼으로 음계와 길이를 입력받아 녹음한 뒤 그대로 재생하는 기능이다. 이를 구현하려면 동시 입력과 비동기 처리가 필수라서, 관련 내용을 공부해 보려 한다.
