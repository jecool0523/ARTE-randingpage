# `@/motion` — 스크롤 모션 모듈

스크롤 모션을 **씬 단위 덩어리**가 아니라 **모션 단위 부품**으로 나눈 라이브러리.
모든 모션은 `MotionValue<number>` 진행률(progress) 하나를 입력으로 받고, framer-motion `motion.div`의 `style`에 바로 꽂을 수 있는 모션 값(또는 boolean/number 상태)을 돌려준다.
씬 컴포넌트는 필요한 부품만 골라 `progress`에 연결해 조합한다.

```ts
import {
  useSceneProgress, useRange, usePhase, useTrigger, useActiveRange,
  useClipInset, useLineDraw, useParallaxY,
  useHorizontalScroll, Reveal,
  springReveal, SCENE_OFFSET_CENTER,
} from '@/motion';
```

## 구조

```
src/motion/
  tokens.ts                      # 이징·스프링·타이밍 상수
  core/
    useSceneProgress.ts          # progress 엔진 (target ref + offset)
    useRange.ts                  # 진행률 → 수치 범위 매핑
    usePhase.ts                  # 임계값 단계 / 트리거 / 구간 활성
  effects/
    useClip.ts                   # clip-path inset / 진행선 드로잉
    useParallax.ts               # 부유 Y 패럴랙스
  patterns/
    useHorizontalScroll.ts       # 핀 고정 + 가로 스크롤 트랙 (측정·이동·활성 카드·높이)
  components/
    Reveal.tsx                   # 스프링 등장 래퍼 (마운트/뷰포트 진입)
  index.ts                       # 공개 API
```

## 모듈 카탈로그

### Core — 진행률 엔진

| 모듈 | 시그니처 | 반환 | 설명 |
|---|---|---|---|
| `useSceneProgress` | `(offset?)` | `{ ref, progress }` | 섹션에 붙일 `ref`와 진행률. 기본 offset `['start center','end end']` |
| `useSceneProgressFor` | `(ref, offset?)` | `progress` | 이미 가진 ref에 진행률만 연결 |
| `useRange` | `(progress, input[], output[])` | `MotionValue<number>` | 구간 매핑. `[0.7,0.95]→[0,1]` 페이드인, `[0,0.6,0.7,1]→[1,1,.5,0]` 키프레임 |
| `usePhase` | `(progress, thresholds[])` | `number` | thresholds 초과 개수(0..n). 값이 바뀔 때만 리렌더 |
| `useTrigger` | `(progress, threshold)` | `boolean` | `p > threshold` |
| `useActiveRange` | `(progress, {min,max,includeMin,includeMax}?)` | `boolean` | `min < p < max` 구간 안에서만 true |
| `useProgressCallback` | `(progress, callback)` | `void` | 스타일이 아닌 부수효과용(영상/오디오 정지 등). 스크롤 변경마다 콜백 실행 |

offset 프리셋: `SCENE_OFFSET_DEFAULT`(start center → end end), `SCENE_OFFSET_DYING`(start end → end end), `SCENE_OFFSET_CENTER`(start center → end center), `SCENE_OFFSET_TRAVERSE`(start end → end start · 뷰포트 완전 통과 스크럽).

### Effects — 시각 변환

| 모듈 | 시그니처 | 반환 | 사용처 |
|---|---|---|---|
| `useClipInset` | `(progress, {input?, from, to})` | `MotionValue<string>` (`inset(x% x% x% x%)`) | GrowClipScene |
| `useLineDraw` | `(progress, {input?, from?: 'top'\|'bottom'\|'left'\|'right'})` | `MotionValue<string>` (`inset`) | TimelineScene 진행선 |
| `useParallaxY` | `(progress, {strength?, viewportFactor?, speed?: number \| [min,max]})` | `MotionValue<number>` | FloatingBlurScene |

### Patterns — 반복되는 복합 패턴

| 모듈 | 반환 | 옵션 |
|---|---|---|
| `useHorizontalScroll` | `{ trackRef, x, size, activeIndex, distanceRef, measure }` | `lead`, `measureDistance`, `measureSize`, `active{selector, at}`, `spring`, `observeImages` |

- `x = -distance × max(0, p - lead)`로 트랙을 이동. track/이미지 `ResizeObserver` + `resize`로 재측정.
- `measureSize`를 주면 섹션 높이까지 계산해 `size`로 반환.
- `active`를 주면 뷰포트 기준선(`at`, 기본 0.5)에 걸친 카드 index를 `activeIndex`로 반환.

### Components

| 모듈 | 설명 |
|---|---|
| `<Reveal from={{x?,y?,opacity?}} delay trigger="inView"\|"mount" once amount transition>` | 스프링 등장 래퍼. 기본 `springReveal(delay)` |

### Tokens

- `EASE_EXPO = [0.19, 1, 0.22, 1]`
- `springReveal(delay?)` (200/100), `springExit()` (38/24/mass 1.1), `springFast` (10000/1000)
- `PRELOADER_EXIT_MS = 2000`

## 조합 레시피

### 1. 페이드 + 상승 + 스케일을 한 섹션에

```tsx
const { ref, progress } = useSceneProgress<HTMLElement>();
const opacity = useRange(progress, [0.2, 0.5], [0, 1]);
const y = useRange(progress, [0.2, 0.5], [60, 0]);
const scale = useRange(progress, [0.5, 0.9], [1, 1.15]);

<section ref={ref} className="arte-scene" style={{ height: '200vh' }}>
  <div className="arte-stage">
    <motion.div style={{ opacity, y, scale }}>...</motion.div>
  </div>
</section>
```

### 2. 고정 레이어 + 클립 열기

```tsx
const { ref, progress } = useSceneProgress<HTMLElement>();
const clipPath = useClipInset(progress, { input: [0, 0.8], from: 40, to: 0 });
const opacity = useRange(progress, [0.6, 0.9], [0, 1]);
```

### 3. 3겹 배경 크로스페이드

```tsx
const { ref, progress } = useSceneProgress<HTMLElement>();
const solidOpacity = useRange(progress, [0.2, 0.55], [1, 0]);
const imageOpacity = useRange(progress, [0.6, 0.82], [0, 1]);
const stage = usePhase(progress, [0, 0.3, 0.6]);     // 문구/레이어 단계 전환
const showHint = useTrigger(progress, 0.8);          // p > 0.8
const videoActive = useActiveRange(progress, { min: 0, max: 1 }); // 0 < p < 1
```

### 4. 진행선 타임라인

```tsx
const clipPath = useLineDraw(progress);              // 위→아래 (기본)
const stage = usePhase(progress, [0, 0.3, 0.6]);     // 0/1/2/3
<motion.div className="arte-foot__line" style={{ clipPath }} />
```

### 5. 가로 슬라이드 트랙 (두 변형)

```tsx
// 텍스트 + 와이드 이미지
const { trackRef, x } = useHorizontalScroll(progress, {
  lead: 0.25,
  measureDistance: (track, vw) => Math.max(0, track.scrollWidth - vw / 1.25),
});

// 카드 갤러리 + 활성 카드 + 섹션 높이
const { trackRef, x, activeIndex, size } = useHorizontalScroll(progress, {
  lead: 0.1,
  spring: true,
  active: { selector: '[data-gallery-card]' },
  measureDistance: (track, vw) => Math.max(0, track.scrollWidth + 80 - vw),
  measureSize: (track) => Math.max(track.scrollWidth, window.innerHeight * 2),
});
```

### 6. 부유 이미지 패럴랙스 + 블러 해제

```tsx
const y = useParallaxY(progress);                         // 사진마다 다른 속도
const blurOpacity = useRange(progress, [0.7, 1], [1, 0]); // p>0.7부터 선명
```

### 7. 등장 리빌 (스프링)

```tsx
<Reveal from={{ x: '-50%' }} delay={0.3} amount={0.3}>...</Reveal>
<Reveal from={{ y: 24 }} trigger="mount" delay={0.2}>...</Reveal>
```

## 새 모션 추가하기

1. `progress: MotionValue<number>`를 입력으로 받는 훅으로 만든다 (예: `useRotate = (progress, a, b) => useRange(progress, a, b)`).
2. `src/motion/index.ts`에서 export.
3. 씬 컴포넌트에서 `useSceneProgress`의 `progress`와 조합하고, 시각 값은 `motion.*`의 `style`에 바인딩한다.
4. 씬 고유 레이아웃/고정 레이어 CSS는 `src/styles/scenes.css`의 `.arte-*` 클래스로 둔다 (레이아웃과 모션 값 분리).

## 타입 메모

- `MotionValue<string>`을 `style.clipPath`에, `MotionValue<number>`를 `style.opacity/scale/x/y`에 그대로 전달할 수 있다.
- 훅 규칙상 모션 훅은 조건부로 호출하지 말고, 조건은 `useTrigger`/`useActiveRange` 같은 **값**으로 처리한다.
- `useSceneProgress`는 `<T extends HTMLElement = HTMLElement>` 제네릭을 유지한다.
