let boldText = true;
/** Theme / rules size in cqw. */
export const CARD_CONTENT_SIZE_DEFAULT = 6;
let contentSizeCqw = CARD_CONTENT_SIZE_DEFAULT;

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
