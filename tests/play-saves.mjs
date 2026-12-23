// Saves some way into the game, for playtesters who look at parts a new player cannot reach yet:
//   node tests/play-saves.mjs <folder>   writes PreA1.json, A2.json and B2.json for `play-driver.mjs serve --save`
import { writeFileSync, mkdirSync } from 'node:fs';
import { createEmptyCard, fsrs, Rating } from 'ts-fsrs';
import { WORDS } from '../src/content/words.ts';

const dir = process.argv[2], day = 86_400_000, f = fsrs();
mkdirSync(dir, { recursive: true });
const onIsland = WORDS.filter((w) => w.zone);
for (const [placed, zones, questsDone] of [
  ['PreA1', ['harbor', 'village', 'farm'], ['q_arrival', 'q_colours', 'q_fish_stall']],
  ['A2', ['harbor', 'village', 'farm', 'forest'], ['q_arrival', 'q_colours', 'q_fish_stall', 'q_cafe', 'q_recipe', 'q_farm']],
  ['B2', ['harbor', 'village', 'farm', 'forest', 'town', 'lighthouse'], ['q_arrival', 'q_colours', 'q_fish_stall', 'q_cafe', 'q_recipe', 'q_farm', 'q_harvest', 'q_forest']],
]) {
  const awakened = onIsland.filter((w) => zones.includes(w.zone)).map((w) => w.id);
  const cards = Object.fromEntries(awakened.map((id, i) => [id, f.next(createEmptyCard(new Date(Date.now() - 3 * day)), new Date(Date.now() - (1 + (i % 3)) * day), Rating.Good).card]));
  writeFileSync(`${dir}/${placed}.json`, JSON.stringify({
    v: 1, created: Date.now() - 4 * day, name: 'Khách', placed, awakened, questsDone, cards, coins: 120, xp: 900, pos: [0, 24],
    streak: { last: '2000-01-01', days: 3 }, settings: { micAsked: true },
  }));
  console.log(placed, awakened.length, 'words');
}
