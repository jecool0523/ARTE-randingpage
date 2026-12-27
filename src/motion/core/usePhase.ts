import { useState } from 'react';
import { useMotionValueEvent, type MotionValue } from 'framer-motion';

const phaseOf = (p: number, thresholds: readonly number[]): number => {
  let count = 0;
  for (const threshold of thresholds) {
    if (p > threshold) count += 1;
  }
  return count;
};

/**
 * 진행률이 thresholds를 "초과"할 때마다 단계가 1씩 증가한다 (0 .. thresholds.length).
 * 값이 실제로 바뀔 때만 리렌더링된다.
 *
 * @example
 * usePhase(progress, [0, 0.3, 0.6]) // p>0 → 1, p>0.3 → 2, p>0.6 → 3
 */
export const usePhase = (progress: MotionValue<number>, thresholds: readonly number[]): number => {
  const [phase, setPhase] = useState(() => phaseOf(progress.get(), thresholds));

  useMotionValueEvent(progress, 'change', (p) => {
    const next = phaseOf(p, thresholds);
    setPhase((prev) => (prev === next ? prev : next));
  });

  return phase;
};

/** 진행률이 threshold를 넘으면 true, 되돌아가면 false */
export const useTrigger = (progress: MotionValue<number>, threshold: number): boolean =>
  usePhase(progress, [threshold]) > 0;

export interface ActiveRangeOptions {
  /** 구간 시작 (기본 0) */
  min?: number;
  /** 구간 끝 (기본 1) */
  max?: number;
  /** min 경계를 포함할지 (기본 false → p > min) */
  includeMin?: boolean;
  /** max 경계를 포함할지 (기본 false → p < max) */
  includeMax?: boolean;
}

/**
 * 진행률이 특정 구간 안에 있는 동안만 true.
 * 고정 레이어/영상의 표시·재생 on/off 스위치로 사용한다.
 *
 * @example
 * useActiveRange(progress, { min: 0, max: 0.96 }) // 0 < p < 0.96
 * useActiveRange(progress, { min: 0, max: 1 })     // 0 < p < 1 (씬 구간 안)
 */
export const useActiveRange = (
  progress: MotionValue<number>,
  { min = 0, max = 1, includeMin = false, includeMax = false }: ActiveRangeOptions = {},
): boolean => {
  const test = (p: number) =>
    (includeMin ? p >= min : p > min) && (includeMax ? p <= max : p < max);
  const [active, setActive] = useState(() => test(progress.get()));

  useMotionValueEvent(progress, 'change', (p) => {
    const next = test(p);
    setActive((prev) => (prev === next ? prev : next));
  });

  return active;
};
