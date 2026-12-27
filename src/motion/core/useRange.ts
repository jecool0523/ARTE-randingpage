import { useTransform, type MotionValue } from 'framer-motion';

/**
 * 진행률을 입력 구간(input)에 따라 출력 구간(output)으로 선형 매핑한다.
 * framer-motion `useTransform`을 그대로 감싼 얇은 프리미티브.
 *
 * @example
 * useRange(progress, [0.7, 0.95], [0, 1])   // 페이드인
 * useRange(progress, [0.7, 0.92], [1, 0])   // 페이드아웃
 * useRange(progress, [0, 0.6, 0.7, 1], [1, 1, 0.5, 0]) // 키프레임
 */
export const useRange = (
  progress: MotionValue<number>,
  input: number[],
  output: number[],
): MotionValue<number> => useTransform(progress, input, output);
