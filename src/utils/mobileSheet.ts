export type MobileSheetStop = 'peek' | 'half' | 'full';

export function cycleMobileSheetStop(current: MobileSheetStop): MobileSheetStop {
  if (current === 'peek') return 'half';
  if (current === 'half') return 'full';
  return 'peek';
}

export function stepMobileSheetStop(
  current: MobileSheetStop,
  direction: 'up' | 'down'
): MobileSheetStop {
  if (direction === 'up') {
    if (current === 'peek') return 'half';
    return 'full';
  }
  if (current === 'full') return 'half';
  return 'peek';
}

export function resolveSheetDragStop(
  current: MobileSheetStop,
  deltaY: number,
  thresholdPx: number = 36
): MobileSheetStop {
  if (deltaY <= -thresholdPx) {
    return stepMobileSheetStop(current, 'up');
  }
  if (deltaY >= thresholdPx) {
    return stepMobileSheetStop(current, 'down');
  }
  return current;
}

export function resolveSheetStopOnMapInteract(current: MobileSheetStop): MobileSheetStop {
  if (current === 'half') return 'peek';
  return current;
}

export function getMobileCameraBottomPadding(
  stop: MobileSheetStop,
  viewportHeightPx: number = 844
): number {
  const raw = stop === 'peek' ? 116 : stop === 'half' ? 300 : 360;
  const maxSafe = Math.max(48, Math.floor(viewportHeightPx * 0.43));
  return Math.min(raw, maxSafe);
}
