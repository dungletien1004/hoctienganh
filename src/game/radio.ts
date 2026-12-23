/** Echo Radio: the morning bulletin, a list of things to go and do in order. */
import type { Line, SpotId } from '../content/types';
import { seeded, shuffled } from './daily';

export type Task =
  | { kind: 'go'; spot: SpotId; name: string }
  | { kind: 'talk'; npc: string; name: string }
  | { kind: 'touch'; wordId: string; name: string; vi?: string };

export interface Bulletin { tasks: Task[]; lines: Line[] }

export interface Reach {
  places: { spot: SpotId; name: string }[];
  npcs: { id: string; name: string }[];
  /** awakened words that stand in an open zone */
  things: { id: string; en: string; vi?: string }[];
}

const OPENER: Line = { en: 'Good morning, island! Here is today’s news.', vi: 'Chào buổi sáng, đảo ơi! Đây là bản tin hôm nay.' };
const LINKS = [['First', 'Đầu tiên'], ['Then', 'Sau đó'], ['After that', 'Tiếp theo'], ['Finally', 'Cuối cùng']];

const PLACE_VI: Partial<Record<SpotId, string>> = {
  library: 'thư viện', well: 'cái giếng', fountain: 'đài phun nước', cafe: 'quán cà phê', barn: 'nhà kho', campfire: 'đống lửa trại',
  old_bridge: 'cây cầu cũ', clock_tower: 'tháp đồng hồ', lighthouse: 'ngọn hải đăng', fish_stall: 'sạp cá', dock: 'bến thuyền', apple_tree: 'cây táo',
};

const act = (t: Task): [string, string] =>
  t.kind === 'go' ? [`go to ${t.name}`, `đi tới ${PLACE_VI[t.spot] ?? t.name}`]
  : t.kind === 'talk' ? [`say hello to ${t.name}`, `chào ${t.name}`]
  : [`find the ${t.name}`, `tìm ${t.vi ?? `“${t.name}”`}`];

/** `lv` is the level index, 0 for Pre-A1. */
export function makeBulletin(day: string, lv: number, reach: Reach): Bulletin {
  const rand = seeded(`radio:${day}`);
  const count = lv === 0 ? 2 : lv < 3 ? 3 : 4;
  const all: Task[][] = [
    shuffled(reach.places, rand).map((p) => ({ kind: 'go', spot: p.spot, name: p.name })),
    shuffled(reach.npcs, rand).map((n) => ({ kind: 'talk', npc: n.id, name: n.name })),
    shuffled(reach.things, rand).map((w) => ({ kind: 'touch', wordId: w.id, name: w.en, vi: w.vi })),
  ];
  const tasks: Task[] = [];
  // take one of each kind in turn, so the walk is never three of the same errand
  for (let i = 0; tasks.length < count && i < 12; i++) {
    const next = all[i % 3].shift();
    if (next) tasks.push(next);
  }
  // from A2 the announcer corrects themselves about one place
  const wrong = lv >= 2 ? all[0][0] : undefined;
  const fix = wrong ? tasks.findIndex((t) => t.kind === 'go') : -1;
  const lines = tasks.map((t, i) => {
    const link = i === tasks.length - 1 && i > 0 ? LINKS[3] : LINKS[Math.min(i, 2)];
    const [en, vi] = act(t);
    if (i === fix && wrong) return { en: `${link[0]}, go to ${wrong.name}. No, sorry, not ${wrong.name}: go to ${t.name}.`, vi: `${link[1]}, đi tới ${wrong.name}. À xin lỗi, không phải: ${vi}.` };
    return { en: `${link[0]}, ${en}.`, vi: `${link[1]}, ${vi}.` };
  });
  return { tasks, lines: [OPENER, ...lines] };
}
