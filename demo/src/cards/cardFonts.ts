/** The fonts every painted card uses. */

import { CARD_FONTS } from "../locationData";

let fontsReady: Promise<void> | null = null;

export async function ensureCardFonts(): Promise<void> {
  if (!fontsReady) {
    fontsReady = (async () => {
      const faces = [
        new FontFace(CARD_FONTS.display, `url(${CARD_FONTS.files.display})`, {
          weight: "400",
        }),
        new FontFace(CARD_FONTS.body, `url(${CARD_FONTS.files.bodySemi})`, {
          weight: "600",
        }),
        new FontFace(CARD_FONTS.body, `url(${CARD_FONTS.files.bodyBold})`, {
          weight: "700",
        }),
        new FontFace(CARD_FONTS.body, `url(${CARD_FONTS.files.bodyBlack})`, {
          weight: "900",
        }),
      ];
      const loaded = await Promise.all(faces.map((f) => f.load()));
      for (const face of loaded) document.fonts.add(face);
      await document.fonts.ready;
    })();
  }
  await fontsReady;
}
