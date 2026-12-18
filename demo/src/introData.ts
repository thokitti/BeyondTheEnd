export type IntroCard = {
  id: string;
  title: string;
  year?: string;
  image: string;
  text: string;
};

/** Curated intro sequence assembled from Old/intro-story-cards-summary. */
export const INTRO_CARDS: IntroCard[] = [
  {
    id: "story.intro.01-discovery",
    title: "The Discovery",
    year: "2034",
    image: "/intro/01-discovery.webp",
    text: `It began as any other night at the observatory—quiet, serene, and routine. Beneath a canopy of stars, two scientists worked, cataloging celestial objects and calibrating their instruments.

Then, the anomaly appeared. A faint but unmistakable signature on the monitor—a colossal asteroid, larger than anything previously recorded, cutting a precise path through space. The systems, designed to flag threats, began flashing red.

“What is this?” one whispered, their voice trembling. The other stared in silence, calculating, recalculating. The asteroid, dubbed Helios 7, wasn’t passing by. It was headed straight for Earth.

The weight of the discovery pressed down on them. The world remained blissfully unaware, but in that moment, everything had changed.`,
  },
  {
    id: "story.intro.02-cover-up",
    title: "The Global Cover-Up",
    year: "2035",
    image: "/intro/02-cover-up.webp",
    text: `When the truth reached the highest levels of power, the response was swift—and silent. Leaders of the world's largest nations convened behind closed doors, forming the Directive for Observation of Threats and Terrestrial Impacts (DOTTI). Their mission was simple: prevent the collapse of society before it even began.

Massive resources were funneled into classified projects: underground bunkers, deep-space observation stations, and experimental weapon systems. Public budgets were slashed with vague excuses. Those who asked too many questions disappeared into obscurity.

The world continued turning, oblivious to the storm brewing above. For DOTTI, secrecy wasn’t just a strategy—it was survival.

But cracks were already forming. Secrets have a way of leaking, and time was running out.`,
  },
  {
    id: "story.intro.03-public-awareness",
    title: "Public Awareness",
    year: "2042",
    image: "/intro/03-public-awareness.webp",
    text: `For years, the secret held. Whispers of massive spending, underground projects, and unusual military activity were dismissed as conspiracy theories. But in 2042, a whistleblower released classified documents to the public, confirming humanity’s worst fear: an asteroid was on a collision course with Earth.

Within hours, chaos erupted. News outlets broadcast grim predictions; social media became a storm of anger, fear, and denial. Governments scrambled to control the narrative, but it was too late.

Riots broke out as people demanded answers. Food supplies were hoarded, cities burned, and trust in authority crumbled.

The coalition had worked to keep society intact, but the truth shattered it in a single day.`,
  },
  {
    id: "story.intro.04-desperate-measures",
    title: "Desperate Measures",
    year: "2043",
    image: "/intro/04-desperate-measures.webp",
    text: `In the face of mounting panic, world leaders turned to the only option left: destruction. The brightest minds from across the globe collaborated on a desperate mission, codenamed Operation Skybreaker. The plan? Use nuclear weapons to shatter the asteroid into smaller fragments that might burn up in the atmosphere or miss Earth entirely.

As the launch date approached, the world watched with bated breath. Space agencies, private companies, and militaries mobilized in unison, launching rockets carrying humanity’s last hope.

But when the detonations occurred, they failed to deliver salvation. Instead of vaporizing the asteroid, the explosions split it into three massive fragments—each on a collision course with Earth.

Hope turned to despair. The clock to impact was no longer years but months.`,
  },
  {
    id: "story.intro.05-impact",
    title: "The Impact",
    year: "2043",
    image: "/intro/05-impact.webp",
    text: `The sky burned red as the first fragment tore through the atmosphere, a blazing harbinger of destruction. Its impact in the Pacific Ocean unleashed tsunamis hundreds of meters high, swallowing coastlines and entire nations in hours.

The second fragment struck near the Ring of Fire, igniting a chain reaction of volcanic eruptions that darkened the skies with ash and soot. Sunlight disappeared, temperatures plummeted, and a nuclear winter began.

The final fragment slammed into the heart of Eurasia, carving a crater that could be seen from orbit. The shockwaves shattered cities and sent ripples of destruction across continents.

Earth’s surface was forever scarred, its balance broken. Humanity’s survival hung by a thread, and the world entered its darkest chapter.`,
  },
  {
    id: "story.intro.06-aftermath",
    title: "The Aftermath",
    year: "2044",
    image: "/intro/06-aftermath.webp",
    text: `The impacts were only the beginning. The Pacific tsunami erased entire coastlines, consuming millions in its wake. Volcanic eruptions filled the atmosphere with ash and soot, blocking sunlight and plunging the Earth into a bitter winter.

The final blow was the shockwaves—entire cities reduced to rubble, farmlands rendered barren, and the delicate balance of the biosphere shattered. Crops withered, temperatures plummeted, and food supplies dwindled to nothing.

Survivors banded together in pockets of desperation, but disease, starvation, and violence took their toll. Within a year, the human population had been reduced to a fraction of what it once was.

The world as it was had ended. In its place was a wasteland where survival was the only goal.`,
  },
  {
    id: "story.intro.07-long-winter",
    title: "The Long Winter",
    year: "2044–2054",
    image: "/intro/07-long-winter.webp",
    text: `The ash clouds spread quickly, blotting out the sun and plunging the planet into a deep, relentless winter. Crops failed, rivers froze, and temperatures dropped to levels unseen in millennia.

For ten years, the Earth was trapped in darkness, its ecosystems collapsing under the weight of cold and famine. Entire species vanished, and the remnants of humanity dwindled to isolated enclaves, struggling to survive in a world where food, warmth, and light were luxuries of the past.

The Long Winter reshaped the planet, erasing borders and civilizations. What remained was a fractured, barren Earth, where survival required adaptation, ingenuity, and unyielding resolve.`,
  },
  {
    id: "story.intro.08-rise-of-factions",
    title: "The Rise of Factions",
    year: "2055",
    image: "/intro/08-factions.webp",
    text: `Out of the frozen wastelands, humanity began to reassemble—not as nations or governments, but as factions. Each group clung to its own beliefs, values, and resources, shaping its identity to survive the new world.

Some turned to technology, scavenging and repurposing remnants of the old world, creating crude machines to reclaim lost knowledge. Others embraced primal instincts, becoming nomadic tribes that roamed the wastelands, hunting and scavenging to survive.

Mysticism emerged in some enclaves, blending ancient myths with the trauma of the apocalypse. These groups believed the asteroid fragments carried divine purpose, shaping rituals around their remnants.

The factions clashed over resources, territory, and ideology, but survival remained the ultimate goal. The stage was set for a fractured, unpredictable future, where alliances and enmities defined life in the new world.`,
  },
  {
    id: "story.intro.09-forgotten-past",
    title: "The Forgotten Past",
    year: "2060",
    image: "/intro/09-forgotten-past.webp",
    text: `The world may have ended, but its secrets endured. Whispers of hidden bunkers, advanced technologies, and remnants of the old world spread like wildfire among the factions. Maps scrawled on scraps of paper and half-forgotten coordinates became the most coveted possessions.

Some sought the past to rebuild, hoping to unlock the technologies that once sustained humanity. Others saw it as power, a means to dominate the shattered remains of civilization.

Explorers ventured into the ruins of cities, facing dangers from both the environment and rival factions. Stories of success and tragedy fueled the hunt, as fragments of the past began to reshape the future.

The past was no longer a memory; it was a treasure map, and the race to uncover its secrets would define the next era.`,
  },
  {
    id: "story.intro.10-new-dawn",
    title: "A New Dawn",
    year: "2063",
    image: "/intro/10-new-dawn.webp",
    text: `The darkness began to lift. For the first time in decades, sunlight pierced the ash-filled skies, casting long shadows over the shattered remains of Earth. The world was far from healed, but there was hope in its desolation.

Survivors who endured The Long Winter emerged, battered but resolute. Scattered communities began to rebuild, forging alliances—or enemies—among the factions that now defined humanity.

Your story begins here, in a fragile new era. Whether you’ll lead your people to rebuild, explore the mysteries of the past, or dominate this fractured world is up to you. The choices you make will determine whether this is truly a new dawn—or the last light of humanity.`,
  },
];
