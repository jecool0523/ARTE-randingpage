import { useTransform, type MotionValue } from 'framer-motion';

export interface ClipInsetOptions {
  /** 진행률 구간 [시작, 끝] (기본 [0, 1]) */
  input?: [number, number];
  /** 시작 시 clip-path inset (%) */
  from: number;
  /** 끝 시 clip-path inset (%) */
  to: number;
}

/**
 * 네 변이 같은 %만큼 줄어드는 `clip-path: inset(x% x% x% x%)` 모션 값.
 * 40 → 0 이면 화면 중앙에서 사진이 열리며 풀페이지가 된다.
 *
 * @example
 * const clipPath = useClipInset(progress, { input: [0, 0.8], from: 40, to: 0 });
 */
export const useClipInset = (
  progress: MotionValue<number>,
  { input = [0, 1], from, to }: ClipInsetOptions,
): MotionValue<string> => {
  const inset = useTransform(progress, input, [from, to]);
  return useTransform(
    inset,
    (v) => `inset(${v}% ${v}% ${v}% ${v}%)`,
  );
};

export type DrawDirection = 'top' | 'bottom' | 'left' | 'right';

export interface LineDrawOptions {
  /** 진행률 구간 [시작, 끝] (기본 [0, 1]) */
  input?: [number, number];
  /** 그려지는 시작 방향. 'top' = 위에서 아래로 (기본) */
  from?: DrawDirection;
}

const insetFor = (remaining: number, from: DrawDirection): string => {
  switch (from) {
    case 'bottom':
      return `inset(${remaining}% 0% 0% 0%)`;
    case 'left':
      return `inset(0% ${remaining}% 0% 0%)`;
    case 'right':
      return `inset(0% 0% 0% ${remaining}%)`;
    case 'top':
    default:
      return `inset(0% 0% ${remaining}% 0%)`;
  }
};

/**
 * 진행률 0→1 동안 한쪽 방향에서 반대쪽으로 선이 그려지는 `clip-path` 모션 값.
 * 타임라인 진행선, 언더라인 등에 사용한다.
 *
 * @example
 * const clipPath = useLineDraw(progress); // 위 → 아래
 * const clipPath = useLineDraw(progress, { from: 'left' });
 */
export const useLineDraw = (
  progress: MotionValue<number>,
  { input = [0, 1], from = 'top' }: LineDrawOptions = {},
): MotionValue<string> => {
  const remaining = useTransform(progress, input, [100, 0]);
  return useTransform(remaining, (v) => insetFor(v, from));
};
