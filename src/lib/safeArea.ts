export const SAFE_AREA_RULES = {
  listBottomMin: 20,
  listBottomInsetFactor: 0.5,
  listBottomExtra: 8,
  floatingBottomMin: 16,
  floatingBottomInsetFactor: 0.5,
  modalTopMin: 24,
  modalTopExtra: 8,
  modalBottomMin: 24,
  modalBottomExtra: 12,
  compactTabInsetMin: 8,
  regularTabInsetMin: 10,
  compactTabBaseHeight: 58,
  regularTabBaseHeight: 64,
} as const;

export function getListBottomPadding(bottomInset: number) {
  return Math.max(
    SAFE_AREA_RULES.listBottomMin,
    Math.round(bottomInset * SAFE_AREA_RULES.listBottomInsetFactor) +
      SAFE_AREA_RULES.listBottomExtra
  );
}

export function getFloatingBottomOffset(bottomInset: number) {
  return Math.max(
    SAFE_AREA_RULES.floatingBottomMin,
    Math.round(bottomInset * SAFE_AREA_RULES.floatingBottomInsetFactor)
  );
}

export function getModalTopPadding(topInset: number) {
  return Math.max(
    SAFE_AREA_RULES.modalTopMin,
    topInset + SAFE_AREA_RULES.modalTopExtra
  );
}

export function getModalBottomPadding(bottomInset: number) {
  return Math.max(
    SAFE_AREA_RULES.modalBottomMin,
    bottomInset + SAFE_AREA_RULES.modalBottomExtra
  );
}

export function getTabBarBottomInset(
  bottomInset: number,
  isCompact: boolean
) {
  return Math.max(
    bottomInset,
    isCompact
      ? SAFE_AREA_RULES.compactTabInsetMin
      : SAFE_AREA_RULES.regularTabInsetMin
  );
}

export function getTabBarHeight(bottomInset: number, isCompact: boolean) {
  const baseHeight = isCompact
    ? SAFE_AREA_RULES.compactTabBaseHeight
    : SAFE_AREA_RULES.regularTabBaseHeight;
  return baseHeight + getTabBarBottomInset(bottomInset, isCompact);
}
