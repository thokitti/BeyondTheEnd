// Writes design/faces.md from demo/src/faceData.ts. Run: node _tools/build_faces_doc.cjs
const fs=require('fs');process.chdir(require('path').join(__dirname,'..'));const es=require('../demo/node_modules/esbuild');const m={exports:{}};
new Function('module','exports',es.transformSync(fs.readFileSync('demo/src/faceData.ts','utf8'),{loader:'ts',format:'cjs'}).code)(m,m.exports);const {PERSON_FACES:P,ENEMY_FACES:E,FACES:F}=m.exports;
const n=(a,k)=>a.reduce((o,x)=>{for(const v of [].concat(x[k]))o[v]=(o[v]||0)+1;return o},{});
const ids=F.map(f=>f.id);console.log('people',P.length,'enemies',E.length,'dupes',ids.filter((x,i)=>ids.indexOf(x)!==i),n(P,'sex'),n(P,'roles'),n(P,'mood'),n(P,'place'),n(P,'fits'),n(E,'faction'),n(E,'rank'));
const b=P.filter(p=>p.roles.includes('builder'));console.log('builder',b.length,n(b,'sex'),'made',P.filter(p=>!p.planned).length);
const row=p=>`| ${p.id}${!p.planned?' ✓':''} | ${p.age.join('–')} | ${p.roles.join(', ')} | ${p.fits.join(', ')||'anyone'} | ${p.place} | ${p.mood} | ${p.look} |`;
const tab=a=>`| Face | Age | Role | Fits | Place | Mood | Look |\n|------|-----|------|------|-------|------|------|\n${a.map(row).join('\n')}\n`;
const met=P.filter(p=>!p.roles.includes('builder'));
const lab={raiders:'Raiders',tech:'Tech',nomads:'Nomads',mystics:'Mystics'};
fs.writeFileSync('design/faces.md',`# Faces

Parent: [overview.md](overview.md) · Related: [character.md](cards/character.md), [character_builder.md](character_builder.md)

The cast for the game: who we have pictures of, and the tags the game uses to pick one. The list lives in \`demo/src/faceData.ts\`, and this page shows the same content.

**The cast:** ${P.length} people and ${E.length} enemies. ✓ means the picture is made. Browse them in the demo under Library → Faces. The names are only labels for the pictures. A character gets their own name.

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

## Character builder (${b.length})

${tab(b)}
## Met during play: women (${met.filter(p=>p.sex==='woman').length})

${tab(met.filter(p=>p.sex==='woman'))}
## Met during play: men (${met.filter(p=>p.sex==='man').length})

${tab(met.filter(p=>p.sex==='man'))}
## Enemies (${E.length})

${Object.keys(lab).map(f=>`### ${lab[f]}\n\n| Picture | Rank | Attack | Look |\n|---------|------|--------|------|\n${E.filter(e=>e.faction===f).map(e=>`| ${e.id.split('-')[1]} | ${e.rank} | ${e.attack} | ${e.look} |`).join('\n')}\n`).join('\n')}`);
let o=fs.readFileSync('design/overview.md','utf8');if(!o.includes('(faces.md)')){const nl=o.includes('\r\n')?'\r\n':'\n';o=o.replace(/(\| \[character_builder\.md\][^\r\n]*)/,`$1${nl}| [faces.md](faces.md) | The cast: every face and enemy picture, with the tags the game searches |`);fs.writeFileSync('design/overview.md',o);}
