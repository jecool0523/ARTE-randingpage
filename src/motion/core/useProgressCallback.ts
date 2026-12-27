import { useRef } from 'react';
import { useMotionValueEvent, type MotionValue } from 'framer-motion';

/**
 * 진행률이 바뀔 때마다 콜백을 실행한다 (스타일이 아닌 부수효과용).
 * - 영상/오디오를 씬 구간 밖에서 정지
 * - 특정 구간 진입 시 분석 이벤트 전송 등
 * 콜백은 ref로 최신 유지되므로 인라인 함수를 넘겨도 재구독되지 않는다.
 *
 * @example
 * useProgressCallback(progress, (p) => {
 *   if (p <= 0 || p >= 1) videoRef.current?.pause();
 * });
 */
export const useProgressCallback = (
  progress: MotionValue<number>,
  callback: (progress: number) => void,
): void => {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  useMotionValueEvent(progress, 'change', (p) => {
    callbackRef.current(p);
  });
};
