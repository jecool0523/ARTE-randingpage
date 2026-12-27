import { useEffect, useMemo, useState } from 'react';

/**
 * 이미지 프리로더 (레퍼런스의 .ine-image-loading-screen 방식).
 * 모든 이미지를 new Image() + decode() 로 미리 읽고 진행률을 반환한다.
 */
export const useImagePreloader = (urls: string[]) => {
  const unique = useMemo(() => Array.from(new Set(urls)), [urls]);
  const [settled, setSettled] = useState(0);
  const [failed, setFailed] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    setSettled(0);
    setFailed([]);
    if (unique.length === 0) return;

    unique.forEach((url) => {
      const img = new Image();
      let counted = false;
      const done = (isError: boolean) => {
        if (cancelled || counted) return;
        counted = true;
        setSettled((n) => n + 1);
        if (isError) {
          setFailed((prev) => [...prev, url]);
          console.warn('[ARTE] 이미지 프리로드 실패:', url);
        }
      };
      img.onload = () => {
        if (typeof img.decode === 'function') {
          img.decode().then(
            () => done(false),
            () => done(false),
          );
        } else {
          done(false);
        }
      };
      img.onerror = () => done(true);
      img.src = url;
    });

    return () => {
      cancelled = true;
    };
  }, [unique]);

  const total = unique.length;
  const progress = total === 0 ? 1 : Math.min(1, settled / total);
  return { ready: total === 0 || settled >= total, progress, total, settled, failed };
};
