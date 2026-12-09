'use client';

import React, { useCallback, useRef, useState } from 'react';

interface SwipeDownDismissOptions {
  disabled?: boolean;
  thresholdPx?: number;
}

/**
 * Cử chỉ vuốt xuống để đóng (Swipe-down to dismiss) cho Bottom Sheet & Fullscreen Drawer:
 * - Gắn vào vùng Drag Handle + Thanh tiêu đề để không bao giờ xung đột với cuộn danh sách bên trong.
 * - Phản hồi theo ngón tay thời gian thực (0 độ trễ), tự bật lại mượt nếu thả tay chưa đủ ngưỡng,
 *   và tôn trọng tốc độ hất nhanh (flick velocity) chuẩn iOS/Android.
 */
export function useSwipeDownDismiss(
  onDismiss: () => void,
  options: SwipeDownDismissOptions = {}
) {
  const { disabled = false, thresholdPx = 68 } = options;
  const [dragOffsetY, setDragOffsetY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const startYRef = useRef<number | null>(null);
  const startXRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const activeDragRef = useRef<boolean>(false);
  const latestDeltaYRef = useRef<number>(0);

  const resetDrag = useCallback(() => {
    startYRef.current = null;
    startXRef.current = null;
    activeDragRef.current = false;
    latestDeltaYRef.current = 0;
    setIsDragging(false);
    setDragOffsetY(0);
  }, []);

  const onTouchStart = useCallback(
    (e: React.TouchEvent) => {
      if (disabled || e.touches.length !== 1) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('input, textarea, select')) return;
      const touch = e.touches[0];
      startYRef.current = touch.clientY;
      startXRef.current = touch.clientX;
      startTimeRef.current = Date.now();
      activeDragRef.current = false;
      latestDeltaYRef.current = 0;
    },
    [disabled]
  );

  const onTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (disabled || startYRef.current === null || startXRef.current === null) return;
      const touch = e.touches[0];
      if (!touch) return;
      const dy = touch.clientY - startYRef.current;
      const dx = touch.clientX - startXRef.current;

      if (!activeDragRef.current) {
        if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy)) {
          // Horizontal gesture -> abort swipe-down tracking
          startYRef.current = null;
          startXRef.current = null;
          return;
        }
        if (dy > 8 && dy > Math.abs(dx) * 1.15) {
          activeDragRef.current = true;
          setIsDragging(true);
        } else {
          return;
        }
      }

      const clamped = Math.max(0, dy);
      latestDeltaYRef.current = clamped;
      setDragOffsetY(clamped);
    },
    [disabled]
  );

  const onTouchEnd = useCallback(() => {
    if (!activeDragRef.current) {
      startYRef.current = null;
      startXRef.current = null;
      return;
    }
    const dy = latestDeltaYRef.current;
    const elapsed = Math.max(1, Date.now() - startTimeRef.current);
    const velocity = dy / elapsed; // px per ms

    resetDrag();
    if (dy >= thresholdPx || (dy >= 28 && velocity >= 0.55)) {
      onDismiss();
    }
  }, [onDismiss, resetDrag, thresholdPx]);

  const sheetMotionStyle: React.CSSProperties =
    dragOffsetY > 0
      ? {
          transform: `translate3d(0, ${Math.round(dragOffsetY)}px, 0)`,
          transition: isDragging ? 'none' : 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1)'
        }
      : {
          transition: isDragging ? 'none' : 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1)'
        };

  return {
    sheetMotionStyle,
    swipeHandleProps: {
      onTouchStart,
      onTouchMove,
      onTouchEnd,
      onTouchCancel: resetDrag
    }
  };
}
