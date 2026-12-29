let boldText = true;
/** Theme / rules size in cqw. */
export const CARD_CONTENT_SIZE_DEFAULT = 6;
/** Extra inset under the Item art divider so content text sits off the frame bar. */
export const ITEM_CONTENT_TOP_INSET_CQW = 2.2;
let contentSizeCqw = CARD_CONTENT_SIZE_DEFAULT;

export function itemContentTopInset(faceWidth: number): number {
  return (ITEM_CONTENT_TOP_INSET_CQW * faceWidth) / 100;
}

/** Top of a vertically centered content block inside a rules field. */
export function cardContentBlockTop(
  field: { top: number; bottom: number },
  lineCount: number,
  lineHeight: number,
  pad = 0,
): number {
  const innerTop = field.top + pad;
  const innerH = field.bottom - field.top - pad * 2;
  const blockH = Math.max(0, lineCount) * lineHeight;
  return innerTop + Math.max(0, (innerH - blockH) / 2);
}

export function cardBoldText(): boolean {
  return boldText;
}

export function cardContentSizeCqw(): number {
  return contentSizeCqw;
}

export function resetCardTextStyle(): void {
  boldText = true;
  contentSizeCqw = CARD_CONTENT_SIZE_DEFAULT;
}
