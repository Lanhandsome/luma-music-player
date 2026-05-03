import { useCallback, useEffect, useMemo, useState, type UIEvent } from 'react';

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

  const containerRef = useCallback((node: HTMLDivElement | null) => {
    setContainer(node);

    if (node) {
      setViewportHeight(node.clientHeight);
    }
  }, []);

  useEffect(() => {
    if (!container || !enabled || typeof ResizeObserver === 'undefined') {
      return;
    }

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];

      if (entry) {
        setViewportHeight(entry.contentRect.height);
      }
    });

    observer.observe(container);
    return () => observer.disconnect();
  }, [container, enabled]);

  const onScroll = useCallback((event: UIEvent<HTMLDivElement>) => {
    setScrollTop(event.currentTarget.scrollTop);
    setViewportHeight(event.currentTarget.clientHeight);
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
    const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
    const visibleCount = Math.ceil(safeViewportHeight / itemHeight) + overscan * 2;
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
