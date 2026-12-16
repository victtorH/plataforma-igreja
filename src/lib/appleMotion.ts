/**
 * Apple Design Fluid Motion primitives (WWDC Designing Fluid Interfaces).
 * Critically damped springs by default (bounce: 0), momentum projection for gestures,
 * and soft rubber-band resistance at boundaries.
 */

export const APPLE_SPRING = {
  type: 'spring' as const,
  bounce: 0,
  duration: 0.38,
};

export const APPLE_SPRING_SNAPPY = {
  type: 'spring' as const,
  bounce: 0,
  duration: 0.3,
};

export const APPLE_MOMENTUM_SPRING = {
  type: 'spring' as const,
  bounce: 0.14,
  duration: 0.42,
};

/**
 * Apple's exponential-decay momentum projection function.
 * Projects where a gesture will naturally come to rest from release velocity (px/s).
 */
export function projectMomentum(initialVelocity: number, decelerationRate = 0.992): number {
  return ((initialVelocity / 1000) * decelerationRate) / (1 - decelerationRate);
}

/**
 * Progressive rubber-band resistance past a boundary.
 */
export function rubberband(overshoot: number, dimension: number, constant = 0.55): number {
  if (dimension <= 0) return 0;
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}

export const APPLE_SHEET_SPRING = {
  type: 'spring' as const,
  bounce: 0,
  duration: 0.34,
};

/**
 * Determines target slide index after a horizontal drag using offset + projected momentum.
 */
export function resolveSwipeSlide(
  currentIndex: number,
  slideCount: number,
  dragOffsetX: number,
  velocityX: number,
  thresholdPx = 70
): number {
  if (slideCount <= 1) return 0;
  const projected = dragOffsetX + projectMomentum(velocityX, 0.99);
  if (projected <= -thresholdPx) {
    return (currentIndex + 1) % slideCount;
  }
  if (projected >= thresholdPx) {
    return (currentIndex - 1 + slideCount) % slideCount;
  }
  return currentIndex;
}

/**
 * Determines whether a downward drag/flick on an Apple-style bottom sheet should dismiss it,
 * combining live drag distance with Apple exponential-decay momentum projection.
 */
export function shouldDismissSheet(
  dragOffsetY: number,
  velocityY: number,
  thresholdPx = 110
): boolean {
  if (dragOffsetY < 0 && velocityY <= 0) return false;
  const projectedY = dragOffsetY + projectMomentum(Math.max(0, velocityY), 0.99);
  return dragOffsetY >= thresholdPx || projectedY >= thresholdPx;
}

/**
 * Pure keyboard navigation resolver for horizontal tablists and carousels.
 * Returns the next normalized index (or null when key is not a navigation key).
 */
export function resolveKeyboardIndex(
  key: string,
  currentIndex: number,
  itemCount: number,
  wrap = true
): number | null {
  if (itemCount <= 1) return null;
  if (key === 'ArrowRight') {
    if (wrap) return (currentIndex + 1) % itemCount;
    return Math.min(itemCount - 1, currentIndex + 1);
  }
  if (key === 'ArrowLeft') {
    if (wrap) return (currentIndex - 1 + itemCount) % itemCount;
    return Math.max(0, currentIndex - 1);
  }
  if (key === 'Home') return 0;
  if (key === 'End') return itemCount - 1;
  return null;
}

export interface DeckCardVisualState {
  scale: number;
  y: number;
  opacity: number;
  zIndex: number;
}

/**
 * Computes circular depth offset for a card inside a layered Apple Today deck.
 * 0 = active foreground card, 1 = next card peeking behind, 2 = rear card.
 */
export function getDeckSlot(cardIndex: number, activeIndex: number, totalCount: number): number {
  if (totalCount <= 0) return 0;
  return (((cardIndex - activeIndex) % totalCount) + totalCount) % totalCount;
}

/**
 * Maps stack depth to physical scale, vertical peek offset, opacity, and z-index.
 * Paired with top-center transformOrigin ('50% 0%') so each rear layer peeks cleanly above the front card.
 */
export function getDeckCardVisualState(depth: number): DeckCardVisualState {
  if (depth <= 0) {
    return { scale: 1, y: 0, opacity: 1, zIndex: 30 };
  }
  if (depth === 1) {
    return { scale: 0.94, y: -26, opacity: 0.98, zIndex: 20 };
  }
  if (depth === 2) {
    return { scale: 0.88, y: -48, opacity: 0.92, zIndex: 10 };
  }
  return { scale: 0.84, y: -58, opacity: 0, zIndex: 0 };
}

/**
 * Maps horizontal drag offset to subtle directional rotation (Apple Design §8: hint in gesture direction).
 */
export function resolveDeckDragTilt(dragOffsetX: number, maxAngle = 5): number {
  const raw = dragOffsetX * 0.028;
  return Math.max(-maxAngle, Math.min(maxAngle, raw));
}
