import { useCallback, useEffect, useMemo, useRef, useState, type UIEvent } from 'react';

type UseVirtualListOptions = {
  itemCount: number;
  itemHeight: number;
  overscan?: number;
  enabled?: boolean;
};

export function useVirtualList({ itemCount, itemHeight, overscan = 6, enabled = true }: UseVirtualListOptions) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(0);
  const scrollFrameRef = useRef<number | null>(null);
  const scrollSnapshotRef = useRef({ scrollTop: 0, viewportHeight: 0 });

  const containerRef = useCallback((node: HTMLDivElement | null) => {
    setContainer(node);

    if (node) {
      setViewportHeight((currentHeight) => (currentHeight === node.clientHeight ? currentHeight : node.clientHeight));
    }
  }, []);

  useEffect(
    () => () => {
      if (scrollFrameRef.current !== null && typeof window !== 'undefined') {
        window.cancelAnimationFrame(scrollFrameRef.current);
      }
    },
    [],
  );

  useEffect(() => {
    if (!container || !enabled || typeof ResizeObserver === 'undefined') {
      return;
    }

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];

      if (entry) {
        setViewportHeight((currentHeight) =>
          currentHeight === entry.contentRect.height ? currentHeight : entry.contentRect.height,
        );
      }
    });

    observer.observe(container);
    return () => observer.disconnect();
  }, [container, enabled]);

  const onScroll = useCallback((event: UIEvent<HTMLDivElement>) => {
    scrollSnapshotRef.current = {
      scrollTop: event.currentTarget.scrollTop,
      viewportHeight: event.currentTarget.clientHeight,
    };

    if (scrollFrameRef.current !== null) {
      return;
    }

    if (typeof window === 'undefined') {
      setScrollTop(scrollSnapshotRef.current.scrollTop);
      setViewportHeight(scrollSnapshotRef.current.viewportHeight);
      return;
    }

    scrollFrameRef.current = window.requestAnimationFrame(() => {
      const snapshot = scrollSnapshotRef.current;
      scrollFrameRef.current = null;
      setScrollTop((currentScrollTop) => (currentScrollTop === snapshot.scrollTop ? currentScrollTop : snapshot.scrollTop));
      setViewportHeight((currentHeight) =>
        currentHeight === snapshot.viewportHeight ? currentHeight : snapshot.viewportHeight,
      );
    });
  }, []);

  return useMemo(() => {
    if (!enabled) {
      return {
        containerRef,
        onScroll,
        startIndex: 0,
        endIndex: itemCount,
        offsetY: 0,
        totalHeight: itemCount * itemHeight,
      };
    }

    const safeViewportHeight = viewportHeight || itemHeight * 20;
    const visibleCount = Math.ceil(safeViewportHeight / itemHeight) + overscan * 2;
    const rawStartIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
    const startIndex = Math.min(rawStartIndex, Math.max(0, itemCount - visibleCount));
    const endIndex = Math.min(itemCount, startIndex + visibleCount);

    return {
      containerRef,
      onScroll,
      startIndex,
      endIndex,
      offsetY: startIndex * itemHeight,
      totalHeight: itemCount * itemHeight,
    };
  }, [containerRef, enabled, itemCount, itemHeight, onScroll, overscan, scrollTop, viewportHeight]);
}
