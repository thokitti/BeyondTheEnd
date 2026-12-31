/**
 * Every face in the game, with tags the game can search — design/faces.md.
 * Tags come from fixed lists, so a misspelled tag fails the build.
 * `look` is what the picture is made from. Mark a face `planned` until it has one.
 */

import type { CharacterSkillId } from "./characterData";

/** Where a person can turn up. `builder` faces are never met by chance. */
export type FaceRole = "builder" | "companion" | "traveler" | "trader";
export type FacePlace = "any" | "forest" | "snow" | "desert" | "town" | "road" | "bunker" | "farm" | "coast";
export type FaceMood = "friendly" | "calm" | "wary" | "tough" | "sad" | "odd";
export type EnemyFaction = "raiders" | "tech" | "nomads" | "mystics";
export type EnemyRank = "scout" | "fighter" | "heavy" | "leader";

export type PersonFace = {
  kind: "person";
  id: string;
  sex: "woman" | "man";
  /** Ages this face is believable for. */
  age: readonly [number, number];
  roles: readonly FaceRole[];
  /** Skills the picture hints at. Empty fits anyone. */
  fits: readonly CharacterSkillId[];
  place: FacePlace;
  mood: FaceMood;
  look: string;
  /** Written down, but no picture yet. */
  planned?: true;
};

export type EnemyFace = {
  kind: "enemy";
  id: string;
  faction: EnemyFaction;
  rank: EnemyRank;
  attack: "melee" | "ranged";
  /** Hidden faces can be used many times. A bare face is one named person. */
  reusable: boolean;
  look: string;
  /** Written down, but no picture yet. */
  planned?: true;
};

export type Face = PersonFace | EnemyFace;

export function faceSrc(face: Face): string {
  return face.kind === "enemy"
    ? `/art/characters/enemies/${face.id}.webp`
    : `/art/characters/portraits/${face.id}-wide.webp`;
}

const B: FaceRole[] = ["builder"];
const C: FaceRole[] = ["companion"];
const CT: FaceRole[] = ["companion", "traveler"];
const T: FaceRole[] = ["traveler"];
const TR: FaceRole[] = ["trader", "traveler"];

const person = (
  id: string,
  sex: PersonFace["sex"],
  age: PersonFace["age"],
  roles: PersonFace["roles"],
  fits: PersonFace["fits"],
  place: FacePlace,
  mood: FaceMood,
  look: string,
): PersonFace => ({ kind: "person", id, sex, age, roles, fits, place, mood, look });

const enemy = (
  faction: EnemyFaction,
  name: string,
  rank: EnemyRank,
  attack: EnemyFace["attack"],
  look: string,
): EnemyFace => ({
  kind: "enemy",
  id: `${faction}-${name}`,
  faction,
  rank,
  attack,
  reusable: rank !== "leader",
  look,
});

export const PERSON_FACES: PersonFace[] = [
  // Builder
  person("anja", "woman", [26, 40], B, ["farming"], "farm", "friendly", "Freckles, short messy copper hair, half smile"),
  person("amara", "woman", [28, 45], B, ["leadership"], "town", "tough", "Black, close-cropped hair, scar on the cheek, high collar"),
  person("noor", "woman", [25, 40], B, ["diplomacy"], "desert", "calm", "Middle Eastern, long dark curls, dark-lined eyes, sand-colored scarf, knowing smile"),
  person("ingrid", "woman", [42, 60], B, ["animals"], "snow", "tough", "Silver-blonde braid, sun-worn face, sheepskin collar"),
  person("maya", "woman", [25, 38], B, ["leadership"], "any", "calm", "Olive skin, windblown dark hair, green scarf, determined look"),
  person("rhee", "woman", [28, 45], B, ["smithing", "repair"], "town", "wary", "Korean, black bob, goggles around the neck, sparks"),
  person("kofi", "man", [26, 42], B, ["repair"], "town", "friendly", "Black, knitted cap, short beard, wide smile"),
  person("mateo", "man", [26, 42], B, ["driving"], "road", "wary", "Latino, wavy black hair, big moustache, driving goggles, suspicious sideways look"),
  person("kenji", "man", [30, 48], B, ["movement"], "forest", "calm", "Japanese, topknot, sharp cheekbones, rain"),
  person("erik", "man", [22, 38], B, ["electronics"], "bunker", "wary", "Pale and lean, shaved head, broken nose"),
  person("jonah", "man", [38, 58], B, ["shooting", "animals"], "forest", "calm", "Huge, long red beard, fur collar"),
  person("calder", "man", [40, 60], B, ["electronics", "engineering"], "bunker", "odd", "Indian, round glasses, big moustache, old radios"),
  person("tuva", "woman", [22, 34], B, ["shooting"], "snow", "tough", "Sami woman, light brown braids, red knitted cap, wind-burned cheeks, fierce stare"),
  person("ximena", "woman", [28, 45], B, ["medicine"], "town", "calm", "Mexican woman, round face, black hair in a low bun, small silver nose ring, blood-stained apron strap, tired kind smile"),
  person("odette", "woman", [35, 52], B, ["tailoring"], "town", "odd", "French woman, pinned-up dark hair with a broad grey streak, dark red scarf, measuring tape, one eyebrow up"),
  person("sefa", "woman", [26, 42], B, ["labor", "melee"], "coast", "friendly", "Broad strong Samoan woman, thick black hair in a big knot, rope over the shoulder, huge laugh"),
  person("viktor", "man", [38, 55], B, ["medicine"], "bunker", "sad", "Slavic man, long narrow face, deep eye bags, thin grey-blond hair combed back, stained doctor's collar"),
  person("tavita", "man", [28, 45], B, ["labor", "health"], "coast", "friendly", "Very big Polynesian man, round cheerful face, short curly hair, tiny flower tucked behind one ear, heavy rain cape"),
  person("desmond", "man", [40, 58], B, ["leadership", "diplomacy"], "town", "calm", "Dark-skinned Black man, bald, neat white goatee, deep smile lines, worn preacher's collar and long coat"),
  person("rafiq", "man", [24, 38], B, ["scavenging", "trading"], "desert", "odd", "Slim Bengali man, messy side-parted black hair, too many scarves and bead necklaces"),
  // Met during play, women
  person("greta", "woman", [62, 78], C, ["farming"], "farm", "tough", "Old German woman, white hair under a headscarf, deep wrinkles, missing tooth, dirt on her chin, piercing blue eyes"),
  person("nkechi", "woman", [30, 46], C, ["engineering"], "bunker", "calm", "Nigerian woman, long thin braids tied up with copper wire, pencil behind the ear, oil on the forehead"),
  person("birgit", "woman", [45, 60], C, ["smithing"], "town", "tough", "Heavy-built woman, red burned cheeks, short grey hair, burn scars up the neck, thick leather apron"),
  person("lin", "woman", [18, 28], CT, ["electronics"], "town", "odd", "Young Chinese woman, bleached uneven hair, headlamp, lollipop stick in the mouth, curious wide eyes"),
  person("safiya", "woman", [50, 66], TR, ["trading"], "desert", "wary", "Older Somali woman, bright orange headscarf, thin gold earring, calculating narrowed eyes, one finger on her lips"),
  person("marisol", "woman", [30, 45], TR, ["driving"], "road", "friendly", "Colombian truck driver, big curly hair under a faded cap, sunburned nose, laughing with eyes half closed"),
  person("wren", "woman", [19, 30], T, ["movement"], "forest", "wary", "Thin pale young woman, brown hair hacked short, leaves and mud on her cheeks, hood half up, startled look"),
  person("halima", "woman", [35, 50], C, ["medicine"], "desert", "calm", "North African woman, grey-green eyes, blue headscarf, small chin tattoo, gentle smile"),
  person("dagny", "woman", [28, 42], C, ["melee"], "snow", "tough", "Tall blonde woman, one side of the head shaved, broken nose healed crooked, fur on one shoulder, cold stare"),
  person("priya", "woman", [32, 48], C, ["leadership"], "town", "calm", "Indian woman, long black hair with one white lock, straight back, old police jacket with torn-off badges"),
  person("josephine", "woman", [66, 80], T, [], "road", "friendly", "Very old Black woman, white afro, large cracked glasses, colorful patched shawl, warm toothless smile"),
  person("kateri", "woman", [26, 40], C, ["animals"], "farm", "calm", "Mohawk woman, long straight black hair, denim jacket with wool collar, a small raven on her shoulder"),
  person("petra", "woman", [36, 52], C, ["labor"], "bunker", "sad", "Czech miner, coal dust over the whole face with clean rings around the eyes, cracked helmet lamp"),
  person("suri", "woman", [20, 32], T, [], "coast", "sad", "Indonesian woman, wet dark hair stuck to the face, oversized orange life vest collar, exhausted empty eyes"),
  person("magda", "woman", [40, 56], C, ["tailoring"], "farm", "friendly", "Plump Polish woman, rosy cheeks, brown curls, measuring tape around the neck, crooked homemade hat"),
  person("ellis", "woman", [30, 44], CT, ["scavenging"], "town", "wary", "Light brown skin, vitiligo patches around one eye and mouth, short black curls, gas mask pushed up on the forehead"),
  person("roisin", "woman", [24, 36], T, ["diplomacy"], "road", "odd", "Irish woman, long wild dark red hair, green eyes, painted stars under one eye, battered top hat"),
  person("hana", "woman", [55, 70], C, ["farming", "medicine"], "forest", "calm", "Older Japanese woman, short white hair, straw hat, dried herbs hanging from the collar, knowing little smile"),
  person("bex", "woman", [25, 38], C, ["driving", "repair"], "road", "tough", "Stocky white woman, buzz cut dyed faded green, thick neck tattoo of a wrench, chewing a toothpick"),
  person("alma", "woman", [48, 62], TR, ["trading"], "coast", "sad", "Portuguese fisherwoman, salt-grey hair in a net, black shawl, heavy eyelids, small anchor necklace"),
  // Met during play, men
  person("otis", "man", [64, 80], C, ["repair"], "town", "friendly", "Old Black man, white moustache, flat cap, one milky blind eye, amused smile"),
  person("lars", "man", [45, 62], C, ["farming"], "farm", "calm", "Danish farmer, long thinning blond hair, round red nose, patched wool sweater, friendly smile"),
  person("bao", "man", [35, 50], C, ["labor"], "town", "friendly", "Round-faced Vietnamese cook, sweatband, double chin, steam around him, huge laugh"),
  person("dimitri", "man", [38, 54], C, ["melee"], "bunker", "tough", "Thick-necked Greek wrestler, black beard, cloth cap, heavy scowl"),
  person("yusuf", "man", [58, 74], TR, ["trading", "diplomacy"], "desert", "calm", "Old Turkish man, long white beard, embroidered cap, prayer beads around the neck, patient eyes"),
  person("pike", "man", [20, 30], CT, ["scavenging"], "town", "odd", "Skinny man in his early twenties, big ears, acne scars, bent swimming goggles on the head, chipped front tooth"),
  person("samuel", "man", [30, 46], C, ["medicine"], "road", "sad", "Ethiopian man, fine features, short beard, faded army medic jacket without symbols, bandage around the head"),
  person("ansel", "man", [50, 66], C, ["engineering"], "bunker", "odd", "Swiss man, wild white hair standing out to the sides, magnifier glass over one eye, burnt eyebrows"),
  person("tomasz", "man", [26, 40], C, ["shooting"], "forest", "wary", "Polish man, mud stripes on the face, short brown beard, eyepatch, rifle sling over the shoulder"),
  person("cheveyo", "man", [44, 60], C, ["animals", "movement"], "desert", "calm", "Hopi man, grey-streaked long hair with a cloth headband, turquoise earring, sun-lined face"),
  person("rowan", "man", [22, 34], T, ["diplomacy"], "road", "friendly", "Handsome mixed-race man, shoulder-length dreadlocks, broken guitar neck over the shoulder, charming smile"),
  person("igor", "man", [55, 70], C, ["labor"], "snow", "tough", "Siberian man, huge grey beard full of frost, fur hat with ear flaps, one cheek scarred by frostbite"),
  person("felix", "man", [32, 48], TR, ["trading"], "town", "odd", "Pale thin man, combed black hair, moustache, patched purple velvet jacket and bow tie, salesman smile"),
  person("hassan", "man", [30, 44], C, ["smithing"], "desert", "tough", "Iraqi blacksmith, shaved head, thick black beard with singed ends, sweat, orange forge light"),
  person("moss", "man", [60, 76], T, [], "forest", "odd", "Old hermit, tangled grey-green beard with twigs in it, tiny eyes, moss on the hood, suspicious squint"),
  person("diego", "man", [36, 52], C, ["driving"], "road", "wary", "Chilean man, pockmarked face, aviator sunglasses with one missing lens, leather cap"),
  person("arlo", "man", [24, 36], T, ["electronics"], "coast", "sad", "Man with albinism, white hair and lashes, dark round sun goggles hanging loose, burned lips"),
  person("mustafa", "man", [40, 56], C, ["tailoring"], "town", "friendly", "Heavy Egyptian man, trimmed grey beard, colorful thread spools on a cord, soft gentle eyes"),
  person("grady", "man", [48, 64], C, ["leadership", "shooting"], "farm", "tough", "Weathered ex-sheriff, long grey horseshoe moustache, wide-brimmed hat, cigar stump, half his ear missing"),
  person("jin", "man", [20, 32], CT, ["movement"], "town", "friendly", "Young Korean man, dyed orange hair growing out black, plaster over the nose, fingerless gloves on the collar, cheeky grin"),
];

export const ENEMY_FACES: EnemyFace[] = [
  enemy("raiders", "goggles", "scout", "ranged", "Dirt bike goggles and a bandana with painted teeth, spiked hair"),
  enemy("raiders", "sack", "scout", "melee", "Burlap sack mask with two uneven eye holes and rope around the neck"),
  enemy("raiders", "hazard", "fighter", "melee", "Mask cut from a road sign, black and yellow warning stripes, tally marks, chains over the shoulder"),
  enemy("raiders", "gasmask", "fighter", "ranged", "Old rubber gas mask with a red lens, ammunition belt, hood"),
  enemy("raiders", "welder", "heavy", "melee", "Huge man in a welding mask with a grin cut into it, car-door shoulder armor"),
  enemy("raiders", "boss", "leader", "melee", "Bare face: woman in her forties, half her face burned, crown of forks, terrible calm smile"),
  enemy("tech", "visor", "scout", "ranged", "Closed black helmet with a thin line of cyan light, cables at the neck"),
  enemy("tech", "lenses", "scout", "ranged", "Three mismatched camera lenses instead of eyes on a stitched leather mask"),
  enemy("tech", "respirator", "fighter", "ranged", "White cracked hazmat hood, twin filters, glowing blue tubes"),
  enemy("tech", "faceplate", "fighter", "melee", "Riveted steel faceplate with one amber lamp eye, wires into the collar"),
  enemy("tech", "diver", "heavy", "ranged", "Massive old diving helmet turned into powered armor, light inside, steam"),
  enemy("tech", "boss", "leader", "ranged", "Bare face: thin older man, metal in the jaw, one glowing cyan eye, white coat with a high collar"),
  enemy("nomads", "paint", "scout", "ranged", "Face hidden behind thick black and white mud paint and a scarf, only the eyes visible, feathered hood"),
  enemy("nomads", "bird", "scout", "ranged", "Bird skull mask with ragged black cloth, quiver behind the shoulder"),
  enemy("nomads", "wolf", "fighter", "melee", "Wolf pelt hood pulled low over a leather half mask, bone teeth"),
  enemy("nomads", "bark", "fighter", "melee", "Mask of cracked tree bark tied with red cord, moss and ash"),
  enemy("nomads", "stag", "heavy", "melee", "Giant in a stag skull helmet with broken antlers, bear fur shoulders"),
  enemy("nomads", "boss", "leader", "melee", "Bare face: old woman with ash-white hair to the shoulders, red handprint painted over the mouth, wolf-fur cloak"),
  enemy("mystics", "veil", "scout", "melee", "Long dark blue cloth over the whole head, a small glowing blue stone on the forehead"),
  enemy("mystics", "hood", "scout", "ranged", "Deep hood with only blackness and two faint blue reflections inside"),
  enemy("mystics", "porcelain", "fighter", "melee", "Cracked white porcelain mask without a mouth, gold cracks, grey robe"),
  enemy("mystics", "candles", "fighter", "melee", "Wax-covered mask with burnt-out candles on the crown, dripping wax"),
  enemy("mystics", "stone", "heavy", "melee", "Hulking figure in a rough helmet of black meteor rock with glowing blue cracks"),
  enemy("mystics", "boss", "leader", "ranged", "Bare face: beautiful ageless person, shaved head, blue glowing veins around the eyes, serene smile"),
];

export const FACES: Face[] = [...PERSON_FACES, ...ENEMY_FACES];
