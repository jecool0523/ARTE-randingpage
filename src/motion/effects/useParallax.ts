import { useRef } from 'react';
import { useTransform, type MotionValue } from 'framer-motion';

export interface ParallaxYOptions {
  /** 전체 이동량 계수 (기본 0.5) */
  strength?: number;
  /** 진행률 1에서 기준으로 삼는 뷰포트 비율 (기본 0.5 → innerHeight / 2) */
  viewportFactor?: number;
  /** 속도 배수. 고정값 또는 [min, max] 난수(마운트 시 1회 고정) */
  speed?: number | [number, number];
}

/**
 * 진행률 0→1 동안 위로 부유하는 Y 패럴랙스 모션 값.
 * `speed`를 범위로 주면 마운트 시 한 번만 난수를 뽑아 사진마다 다른 속도가 된다.
 * (창 크기는 마운트 시점의 innerHeight 기준)
 *
 * @example
 * const y = useParallaxY(progress);                     // 기본: -p * vh/2 * 0.5 * speed
 * const y = useParallaxY(progress, { speed: 0.8 });     // 고정 속도
 */
export const useParallaxY = (
  progress: MotionValue<number>,
  { strength = 0.5, viewportFactor = 0.5, speed = [0.35, 1] }: ParallaxYOptions = {},
): MotionValue<number> => {
  const speedRef = useRef<number | null>(null);
  if (speedRef.current === null) {
    speedRef.current = typeof speed === 'number' ? speed : speed[0] + Math.random() * (speed[1] - speed[0]);
  }
  const multiplier = speedRef.current;

  return useTransform(
    progress,
    (p) => -p * (window.innerHeight * viewportFactor) * strength * multiplier,
  );
};
