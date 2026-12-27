import { useCallback, useEffect, useRef, useState } from 'react';
import type { MutableRefObject, RefObject } from 'react';
import {
  useMotionValue,
  useMotionValueEvent,
  useSpring,
  type MotionValue,
} from 'framer-motion';
import { springFast } from '../tokens';

export interface HorizontalScrollActiveOptions {
  /** track 내부에서 카드로 취급할 요소 셀렉터 (예: '[data-gallery-card]') */
  selector: string;
  /** 뷰포트 기준선 비율 (0 = 왼쪽 끝, 0.5 = 중앙, 1 = 오른쪽 끝) */
  at?: number;
}

export interface HorizontalScrollOptions {
  /** 이 진행률까지는 트랙이 움직이지 않는다 (기본 0) */
  lead?: number;
  /** 트랙이 이동할 총 거리(px) 계산. 기본: max(0, scrollWidth - viewportWidth) */
  measureDistance?: (track: HTMLElement, viewportWidth: number) => number;
  /** 섹션 height(px) 계산 (옵션). 반환값은 `size`로 노출된다 */
  measureSize?: (track: HTMLElement, viewportWidth: number) => number;
  /** 뷰포트 기준선에 걸친 카드 index를 추적 (옵션) */
  active?: HorizontalScrollActiveOptions;
  /** 고강성 스프링으로 x를 스무딩 (기본 false) */
  spring?: boolean;
  /** track 안의 img 리사이즈도 재측정 대상에 포함 (기본 true) */
  observeImages?: boolean;
}

export interface HorizontalScrollResult {
  /** 가로 트랙에 붙일 ref */
  trackRef: RefObject<HTMLDivElement>;
  /** 트랙에 적용할 translateX 모션 값 */
  x: MotionValue<number>;
  /** measureSize가 있으면 계산된 높이(px), 없으면 undefined */
  size: number | undefined;
  /** active 옵션이 있을 때 현재 기준선에 걸친 카드 index */
  activeIndex: number;
  /** 현재 계산된 이동 거리(px) */
  distanceRef: MutableRefObject<number>;
  /** 수동 재측정 트리거 */
  measure: () => void;
}

/**
 * "핀 고정 + 가로 스크롤" 패턴을 위한 공통 훅.
 * - progress에 따라 `x = -distance × max(0, p - lead)`로 트랙을 왼쪽으로 이동
 * - track/이미지 ResizeObserver + window resize로 거리·높이 재측정
 * - 옵션으로 활성 카드 index와 섹션 높이까지 함께 계산
 *
 * 레퍼런스의 horizontal-slide-gallery / first-miracle-page를 모두 이 훅으로 조합한다.
 *
 * @example
 * // 1) 텍스트 + 와이드 이미지 (first-miracle)
 * const { trackRef, x } = useHorizontalScroll(progress, {
 *   lead: 0.25,
 *   measureDistance: (track, vw) => Math.max(0, track.scrollWidth - vw / 1.25),
 * });
 *
 * // 2) 카드 갤러리 + 활성 카드 + 섹션 높이
 * const { trackRef, x, activeIndex, size } = useHorizontalScroll(progress, {
 *   lead: 0.1,
 *   active: { selector: '[data-gallery-card]', at: 0.5 },
 *   measureDistance: (track, vw) => Math.max(0, track.scrollWidth + 80 - vw),
 *   measureSize: (track) => Math.max(track.scrollWidth, window.innerHeight * 2),
 * });
 */
export const useHorizontalScroll = (
  progress: MotionValue<number>,
  options: HorizontalScrollOptions = {},
): HorizontalScrollResult => {
  const {
    lead = 0,
    measureDistance,
    measureSize,
    active,
    spring = false,
    observeImages = true,
  } = options;

  const trackRef = useRef<HTMLDivElement>(null);
  const distanceRef = useRef(0);
  const centersRef = useRef<{ center: number; width: number }[]>([]);
  const activeRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [size, setSize] = useState<number | undefined>(undefined);

  // 옵션 콜백/값은 ref로 최신 유지 → measure 콜백 정체성 고정 (RO 재구독 방지)
  const optsRef = useRef({ lead, measureDistance, measureSize, active });
  optsRef.current = { lead, measureDistance, measureSize, active };

  const rawX = useMotionValue(0);
  const sprungX = useSpring(0, springFast);
  const x = spring ? sprungX : rawX;

  const updateActive = useCallback((translateX: number) => {
    const activeOpt = optsRef.current.active;
    if (!activeOpt) return;
    const centers = centersRef.current;
    if (centers.length === 0) return;
    const at = activeOpt.at ?? 0.5;
    const viewportPoint = window.innerWidth * at - translateX;
    let next = 0;
    for (let i = 0; i < centers.length; i += 1) {
      if (viewportPoint >= centers[i].center - centers[i].width / 2) next = i;
    }
    if (next !== activeRef.current) {
      activeRef.current = next;
      setActiveIndex(next);
    }
  }, []);

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const { lead: leadNow, measureDistance: distanceFn, measureSize: sizeFn, active: activeOpt } = optsRef.current;
    const vw = window.innerWidth;

    const distance = distanceFn
      ? Math.max(0, distanceFn(track, vw))
      : Math.max(0, track.scrollWidth - vw);
    distanceRef.current = distance;

    if (sizeFn) {
      const nextSize = sizeFn(track, vw);
      setSize((prev) => (prev !== undefined && Math.abs(prev - nextSize) <= 1 ? prev : nextSize));
    }

    if (activeOpt) {
      const cards = Array.from(track.querySelectorAll<HTMLElement>(activeOpt.selector));
      const styles = getComputedStyle(track);
      const padLeft = parseFloat(styles.paddingLeft) || 0;
      const gap = parseFloat(styles.columnGap || styles.gap) || 0;
      let cursor = padLeft;
      centersRef.current = cards.map((el) => {
        const width = el.offsetWidth;
        const center = cursor + width / 2;
        cursor += width + gap;
        return { center, width };
      });
    }

    const translateX = -distance * Math.max(0, progress.get() - leadNow);
    x.set(translateX);
    updateActive(translateX);
  }, [progress, updateActive, x]);

  useEffect(() => {
    measure();
    const track = trackRef.current;
    if (!track) return;
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    if (observeImages) {
      track.querySelectorAll('img').forEach((img) => observer.observe(img));
    }
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [measure, observeImages]);

  useMotionValueEvent(progress, 'change', (p) => {
    const translateX = -distanceRef.current * Math.max(0, p - optsRef.current.lead);
    x.set(translateX);
    updateActive(translateX);
  });

  return { trackRef, x, size, activeIndex, distanceRef, measure };
};
