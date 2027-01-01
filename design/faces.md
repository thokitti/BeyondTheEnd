# Faces

Parent: [overview.md](overview.md) · Related: [character.md](cards/character.md), [character_builder.md](character_builder.md)

The cast for the game: who we have pictures of, and the tags the game uses to pick one. The list lives in `demo/src/faceData.ts`, and this page shows the same content.

**The cast:** 60 people and 24 enemies. ✓ means the picture is made. Browse them in the demo under Library → Faces. The names are only labels for the pictures. A character gets their own name.

---

## Rules

| # | Rule |
|---|------|
| **F1** | **A person's face is used once per game.** A dead person's face does not come back. |
| **F2** | **Builder faces are kept apart.** Nobody the player meets has a face they could have picked. |
| **F3** | **Enemies hide their faces**, so the same picture can be used many times. |
| **F4** | **Leaders show their face** and have a name. A bare face means this one matters. |
| **F5** | **A recruited enemy takes the mask off** and gets a face from the people list. *(idea, not built)* |
| **F6** | **Every face must be easy to tell apart.** Each has one thing to remember them by. |
| **F7** | **Nomads are invented.** Their masks and paint must not copy a real people's sacred or ceremonial dress. |

## Tags

Every tag comes from a fixed list, so the game can search for them and a misspelled tag fails the build.

| Tag | For | Values |
|-----|-----|--------|
| **kind** | all | person, enemy |
| **sex** | people | woman, man |
| **age** | people | youngest and oldest age the face is believable for |
| **role** | people | builder, companion, traveler, trader |
| **fits** | people | the game's own skills, such as repair or medicine. Empty fits anyone |
| **place** | people | any, forest, snow, desert, town, road, bunker, farm, coast |
| **mood** | people | friendly, calm, wary, tough, sad, odd |
| **faction** | enemies | raiders, tech, nomads, mystics |
| **rank** | enemies | scout, fighter, heavy, leader |
| **attack** | enemies | melee, ranged |
| **reusable** | enemies | yes for hidden faces, no for leaders |

Two examples of what the game can ask for:

- *A trader aged about 60 from the desert.*
- *Two raider scouts and a heavy, for an attack on the camp.*

When someone is a good mechanic, the game looks for an unused face that fits **repair**. If none is left, it takes any unused face of the right age and sex.

---

## Character builder (20)

| Face | Age | Role | Fits | Place | Mood | Look |
|------|-----|------|------|-------|------|------|
| anja ✓ | 26–40 | builder | farming | farm | friendly | Freckles, short messy copper hair, half smile |
| amara ✓ | 28–45 | builder | leadership | town | tough | Black, close-cropped hair, scar on the cheek, high collar |
| noor ✓ | 25–40 | builder | diplomacy | desert | calm | Middle Eastern, long dark curls, dark-lined eyes, sand-colored scarf, knowing smile |
| ingrid ✓ | 42–60 | builder | animals | snow | tough | Silver-blonde braid, sun-worn face, sheepskin collar |
| maya ✓ | 25–38 | builder | leadership | any | calm | Olive skin, windblown dark hair, green scarf, determined look |
| rhee ✓ | 28–45 | builder | smithing, repair | town | wary | Korean, black bob, goggles around the neck, sparks |
| kofi ✓ | 26–42 | builder | repair | town | friendly | Black, knitted cap, short beard, wide smile |
| mateo ✓ | 26–42 | builder | driving | road | wary | Latino, wavy black hair, big moustache, driving goggles, suspicious sideways look |
| kenji ✓ | 30–48 | builder | movement | forest | calm | Japanese, topknot, sharp cheekbones, rain |
| erik ✓ | 22–38 | builder | electronics | bunker | wary | Pale and lean, shaved head, broken nose |
| jonah ✓ | 38–58 | builder | shooting, animals | forest | calm | Huge, long red beard, fur collar |
| calder ✓ | 40–60 | builder | electronics, engineering | bunker | odd | Indian, round glasses, big moustache, old radios |
| tuva ✓ | 22–34 | builder | shooting | snow | tough | Sami woman, light brown braids, red knitted cap, wind-burned cheeks, fierce stare |
| ximena ✓ | 28–45 | builder | medicine | town | calm | Mexican woman, round face, black hair in a low bun, small silver nose ring, blood-stained apron strap, tired kind smile |
| odette ✓ | 35–52 | builder | tailoring | town | odd | French woman, pinned-up dark hair with a broad grey streak, dark red scarf, measuring tape, one eyebrow up |
| sefa ✓ | 26–42 | builder | labor, melee | coast | friendly | Broad strong Samoan woman, thick black hair in a big knot, rope over the shoulder, huge laugh |
| viktor ✓ | 38–55 | builder | medicine | bunker | sad | Slavic man, long narrow face, deep eye bags, thin grey-blond hair combed back, stained doctor's collar |
| tavita ✓ | 28–45 | builder | labor, health | coast | friendly | Very big Polynesian man, round cheerful face, short curly hair, tiny flower tucked behind one ear, heavy rain cape |
| desmond ✓ | 40–58 | builder | leadership, diplomacy | town | calm | Dark-skinned Black man, bald, neat white goatee, deep smile lines, worn preacher's collar and long coat |
| rafiq ✓ | 24–38 | builder | scavenging, trading | desert | odd | Slim Bengali man, messy side-parted black hair, too many scarves and bead necklaces |

## Met during play: women (20)

| Face | Age | Role | Fits | Place | Mood | Look |
|------|-----|------|------|-------|------|------|
| greta ✓ | 62–78 | companion | farming | farm | tough | Old German woman, white hair under a headscarf, deep wrinkles, missing tooth, dirt on her chin, piercing blue eyes |
| nkechi ✓ | 30–46 | companion | engineering | bunker | calm | Nigerian woman, long thin braids tied up with copper wire, pencil behind the ear, oil on the forehead |
| birgit ✓ | 45–60 | companion | smithing | town | tough | Heavy-built woman, red burned cheeks, short grey hair, burn scars up the neck, thick leather apron |
| lin ✓ | 18–28 | companion, traveler | electronics | town | odd | Young Chinese woman, bleached uneven hair, headlamp, lollipop stick in the mouth, curious wide eyes |
| safiya ✓ | 50–66 | trader, traveler | trading | desert | wary | Older Somali woman, bright orange headscarf, thin gold earring, calculating narrowed eyes, one finger on her lips |
| marisol ✓ | 30–45 | trader, traveler | driving | road | friendly | Colombian truck driver, big curly hair under a faded cap, sunburned nose, laughing with eyes half closed |
| wren ✓ | 19–30 | traveler | movement | forest | wary | Thin pale young woman, brown hair hacked short, leaves and mud on her cheeks, hood half up, startled look |
| halima ✓ | 35–50 | companion | medicine | desert | calm | North African woman, grey-green eyes, blue headscarf, small chin tattoo, gentle smile |
| dagny ✓ | 28–42 | companion | melee | snow | tough | Tall blonde woman, one side of the head shaved, broken nose healed crooked, fur on one shoulder, cold stare |
| priya ✓ | 32–48 | companion | leadership | town | calm | Indian woman, long black hair with one white lock, straight back, old police jacket with torn-off badges |
| josephine ✓ | 66–80 | traveler | anyone | road | friendly | Very old Black woman, white afro, large cracked glasses, colorful patched shawl, warm toothless smile |
| kateri ✓ | 26–40 | companion | animals | farm | calm | Mohawk woman, long straight black hair, denim jacket with wool collar, a small raven on her shoulder |
| petra ✓ | 36–52 | companion | labor | bunker | sad | Czech miner, coal dust over the whole face with clean rings around the eyes, cracked helmet lamp |
| suri ✓ | 20–32 | traveler | anyone | coast | sad | Indonesian woman, wet dark hair stuck to the face, oversized orange life vest collar, exhausted empty eyes |
| magda ✓ | 40–56 | companion | tailoring | farm | friendly | Plump Polish woman, rosy cheeks, brown curls, measuring tape around the neck, crooked homemade hat |
| ellis ✓ | 30–44 | companion, traveler | scavenging | town | wary | Light brown skin, vitiligo patches around one eye and mouth, short black curls, gas mask pushed up on the forehead |
| roisin ✓ | 24–36 | traveler | diplomacy | road | odd | Irish woman, long wild dark red hair, green eyes, painted stars under one eye, battered top hat |
| hana ✓ | 55–70 | companion | farming, medicine | forest | calm | Older Japanese woman, short white hair, straw hat, dried herbs hanging from the collar, knowing little smile |
| bex ✓ | 25–38 | companion | driving, repair | road | tough | Stocky white woman, buzz cut dyed faded green, thick neck tattoo of a wrench, chewing a toothpick |
| alma ✓ | 48–62 | trader, traveler | trading | coast | sad | Portuguese fisherwoman, salt-grey hair in a net, black shawl, heavy eyelids, small anchor necklace |

## Met during play: men (20)

| Face | Age | Role | Fits | Place | Mood | Look |
|------|-----|------|------|-------|------|------|
| otis ✓ | 64–80 | companion | repair | town | friendly | Old Black man, white moustache, flat cap, one milky blind eye, amused smile |
| lars ✓ | 45–62 | companion | farming | farm | calm | Danish farmer, long thinning blond hair, round red nose, patched wool sweater, friendly smile |
| bao ✓ | 35–50 | companion | labor | town | friendly | Round-faced Vietnamese cook, sweatband, double chin, steam around him, huge laugh |
| dimitri ✓ | 38–54 | companion | melee | bunker | tough | Thick-necked Greek wrestler, black beard, cloth cap, heavy scowl |
| yusuf ✓ | 58–74 | trader, traveler | trading, diplomacy | desert | calm | Old Turkish man, long white beard, embroidered cap, prayer beads around the neck, patient eyes |
| pike ✓ | 20–30 | companion, traveler | scavenging | town | odd | Skinny man in his early twenties, big ears, acne scars, bent swimming goggles on the head, chipped front tooth |
| samuel ✓ | 30–46 | companion | medicine | road | sad | Ethiopian man, fine features, short beard, faded army medic jacket without symbols, bandage around the head |
| ansel ✓ | 50–66 | companion | engineering | bunker | odd | Swiss man, wild white hair standing out to the sides, magnifier glass over one eye, burnt eyebrows |
| tomasz ✓ | 26–40 | companion | shooting | forest | wary | Polish man, mud stripes on the face, short brown beard, eyepatch, rifle sling over the shoulder |
| cheveyo ✓ | 44–60 | companion | animals, movement | desert | calm | Hopi man, grey-streaked long hair with a cloth headband, turquoise earring, sun-lined face |
| rowan ✓ | 22–34 | traveler | diplomacy | road | friendly | Handsome mixed-race man, shoulder-length dreadlocks, broken guitar neck over the shoulder, charming smile |
| igor ✓ | 55–70 | companion | labor | snow | tough | Siberian man, huge grey beard full of frost, fur hat with ear flaps, one cheek scarred by frostbite |
| felix ✓ | 32–48 | trader, traveler | trading | town | odd | Pale thin man, combed black hair, moustache, patched purple velvet jacket and bow tie, salesman smile |
| hassan ✓ | 30–44 | companion | smithing | desert | tough | Iraqi blacksmith, shaved head, thick black beard with singed ends, sweat, orange forge light |
| moss ✓ | 60–76 | traveler | anyone | forest | odd | Old hermit, tangled grey-green beard with twigs in it, tiny eyes, moss on the hood, suspicious squint |
| diego ✓ | 36–52 | companion | driving | road | wary | Chilean man, pockmarked face, aviator sunglasses with one missing lens, leather cap |
| arlo ✓ | 24–36 | traveler | electronics | coast | sad | Man with albinism, white hair and lashes, dark round sun goggles hanging loose, burned lips |
| mustafa ✓ | 40–56 | companion | tailoring | town | friendly | Heavy Egyptian man, trimmed grey beard, colorful thread spools on a cord, soft gentle eyes |
| grady ✓ | 48–64 | companion | leadership, shooting | farm | tough | Weathered ex-sheriff, long grey horseshoe moustache, wide-brimmed hat, cigar stump, half his ear missing |
| jin ✓ | 20–32 | companion, traveler | movement | town | friendly | Young Korean man, dyed orange hair growing out black, plaster over the nose, fingerless gloves on the collar, cheeky grin |

## Enemies (24)

The story has three factions — [quest_road.md](quest_road.md#factions). Raiders are the **Loud Boys**, tech is **Meridian Solutions**, and nomads and mystics together are the **Ashborn Covenant**. The tags keep their old names.

### Raiders

| Picture | Rank | Attack | Look |
|---------|------|--------|------|
| goggles | scout | ranged | Dirt bike goggles and a bandana with painted teeth, spiked hair |
| sack | scout | melee | Burlap sack mask with two uneven eye holes and rope around the neck |
| hazard | fighter | melee | Mask cut from a road sign, black and yellow warning stripes, tally marks, chains over the shoulder |
| gasmask | fighter | ranged | Old rubber gas mask with a red lens, ammunition belt, hood |
| welder | heavy | melee | Huge man in a welding mask with a grin cut into it, car-door shoulder armor |
| boss | leader | melee | Bare face: woman in her forties, half her face burned, crown of forks, terrible calm smile |

### Tech

| Picture | Rank | Attack | Look |
|---------|------|--------|------|
| visor | scout | ranged | Closed black helmet with a thin line of cyan light, cables at the neck |
| lenses | scout | ranged | Three mismatched camera lenses instead of eyes on a stitched leather mask |
| respirator | fighter | ranged | White cracked hazmat hood, twin filters, glowing blue tubes |
| faceplate | fighter | melee | Riveted steel faceplate with one amber lamp eye, wires into the collar |
| diver | heavy | ranged | Massive old diving helmet turned into powered armor, light inside, steam |
| boss | leader | ranged | Bare face: thin older man, metal in the jaw, one glowing cyan eye, white coat with a high collar |

### Nomads

| Picture | Rank | Attack | Look |
|---------|------|--------|------|
| paint | scout | ranged | Face hidden behind thick black and white mud paint and a scarf, only the eyes visible, feathered hood |
| bird | scout | ranged | Bird skull mask with ragged black cloth, quiver behind the shoulder |
| wolf | fighter | melee | Wolf pelt hood pulled low over a leather half mask, bone teeth |
| bark | fighter | melee | Mask of cracked tree bark tied with red cord, moss and ash |
| stag | heavy | melee | Giant in a stag skull helmet with broken antlers, bear fur shoulders |
| boss | leader | melee | Bare face: old woman with ash-white hair to the shoulders, red handprint painted over the mouth, wolf-fur cloak |

### Mystics

| Picture | Rank | Attack | Look |
|---------|------|--------|------|
| veil | scout | melee | Long dark blue cloth over the whole head, a small glowing blue stone on the forehead |
| hood | scout | ranged | Deep hood with only blackness and two faint blue reflections inside |
| porcelain | fighter | melee | Cracked white porcelain mask without a mouth, gold cracks, grey robe |
| candles | fighter | melee | Wax-covered mask with burnt-out candles on the crown, dripping wax |
| stone | heavy | melee | Hulking figure in a rough helmet of black meteor rock with glowing blue cracks |
| boss | leader | ranged | Bare face: beautiful ageless person, shaved head, blue glowing veins around the eyes, serene smile |
