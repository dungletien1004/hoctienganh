/** Echo Radio: the morning bulletin, a list of things to go and do in order. */
import type { Line, SpotId } from '../content/types';
import { seeded, shuffled } from './daily';

export type Task =
  | { kind: 'go'; spot: SpotId; name: string; riddle?: string }
  | { kind: 'talk'; npc: string; name: string }
  | { kind: 'touch'; wordId: string; name: string; vi?: string };

export interface Bulletin {
  tasks: Task[];
  lines: Line[];
  /** for each task, the line of the bulletin that asks for it */
  said: Line[];
  /** every place, person and thing named, the slips too: what is left out when the bulletin is read with gaps */
  names: string[];
}

export interface Reach {
  /** `riddle` says what the place is for instead of what it is called; used from B2 */
  places: { spot: SpotId; name: string; riddle?: string }[];
  npcs: { id: string; name: string }[];
  /** awakened words that stand in an open zone */
  things: { id: string; en: string; vi?: string }[];
}

const OPENER: Line = { en: 'Good morning, island! Here is today’s news.', vi: 'Chào buổi sáng, đảo ơi! Đây là bản tin hôm nay.' };
const LINKS = [['First', 'Đầu tiên'], ['Then', 'Sau đó'], ['After that', 'Tiếp theo'], ['Finally', 'Cuối cùng']];

export const PLACE_VI: Partial<Record<SpotId, string>> = {
  library: 'toà nhà thư viện', well: 'cái giếng', fountain: 'đài phun nước', cafe: 'quán cà phê', barn: 'nhà kho', campfire: 'đống lửa trại',
  old_bridge: 'cây cầu cũ', clock_tower: 'tháp đồng hồ', lighthouse: 'ngọn hải đăng', fish_stall: 'sạp cá', dock: 'bến thuyền', apple_tree: 'cây táo',
};

/** what a task is about, in both languages */
export const about = (t: Task): [string, string] =>
  t.kind === 'go' ? [t.riddle ?? t.name, PLACE_VI[t.spot] ?? t.name] : t.kind === 'talk' ? [t.name, t.name] : [`the ${t.name}`, t.vi ?? `“${t.name}”`];
const VERB = { go: ['go to', 'đi tới'], talk: ['say hello to', 'chào'], touch: ['find', 'tìm'] } as const;

/** The announcer gets something wrong and puts it right. `a` is the slip, `b` what is really wanted. */
const SLIPS: Record<Task['kind'], ((a: string, b: string, aVi: string, bVi: string) => [string, string])[]> = {
  go: [
    (a, b, av, bv) => [`go to ${a}. No, sorry, not ${a}: go to ${b}.`, `đi tới ${av}. À xin lỗi, không phải ${av}: đi tới ${bv}.`],
    (a, b, av, bv) => [`go to ${a}. Oh, it says here they are painting ${a} today. Go to ${b} instead.`, `đi tới ${av}. Ồ, ở đây ghi hôm nay người ta sơn lại ${av}. Hãy đi tới ${bv} thay thế.`],
    (a, b, av, bv) => [`go to ${b}, not to ${a}. I said ${a} yesterday, and I was wrong.`, `đi tới ${bv}, đừng tới ${av}. Hôm qua tôi nói ${av}, là tôi nhầm.`],
  ],
  talk: [
    (a, b, av, bv) => [`say hello to ${a}. No, wait, ${a} is asleep. Say hello to ${b} instead.`, `chào ${av}. À khoan, ${av} đang ngủ. Hãy chào ${bv} thay thế.`],
    (a, b, av, bv) => [`say hello to ${b}. Not to ${a}: ${a} is busy this morning.`, `chào ${bv}. Đừng chào ${av}: sáng nay ${av} bận.`],
  ],
  touch: [
    (a, b, av, bv) => [`find ${a}. Sorry, I can’t read my own writing. It says ${b}, not ${a}.`, `tìm ${av}. Xin lỗi, tôi không đọc nổi chữ mình viết. Đây là ${bv}, không phải ${av}.`],
    (a, b, av, bv) => [`find ${b}. You may leave ${a} where it is.`, `tìm ${bv}. Còn ${av} thì cứ để yên đó.`],
  ],
};

/** `lv` is the level index, 0 for Pre-A1. */
export function makeBulletin(day: string, lv: number, reach: Reach): Bulletin {
  const rand = seeded(`radio:${day}`);
  const count = lv === 0 ? 2 : lv < 3 ? 3 : 4;
  const all: Task[][] = [
    shuffled(reach.places, rand).map((p) => ({ kind: 'go', spot: p.spot, name: p.name, ...(lv >= 4 && p.riddle ? { riddle: p.riddle } : {}) })),
    shuffled(reach.npcs, rand).map((n) => ({ kind: 'talk', npc: n.id, name: n.name })),
    shuffled(reach.things, rand).map((w) => ({ kind: 'touch', wordId: w.id, name: w.en, vi: w.vi })),
  ];
  const tasks: Task[] = [];
  // one of each kind in turn, so the walk is never three of the same errand; which kind comes first changes with the day
  const from = Math.floor(rand() * 3);
  for (let i = 0; tasks.length < count && i < 12; i++) {
    const next = all[(from + i) % 3].shift();
    if (next) tasks.push(next);
  }
  // from A2 the announcer gets one thing wrong, from B2 two: any line, any kind, put right in different ways
  const slips = new Map<number, Task>();
  for (const i of shuffled(tasks.map((_, k) => k), rand)) {
    if (slips.size >= (lv < 2 ? 0 : lv < 4 ? 1 : 2)) break;
    const other = all[['go', 'talk', 'touch'].indexOf(tasks[i].kind)].shift();
    if (other) slips.set(i, other);
  }
  // from B1 the last two may be told backwards
  const flip = lv >= 3 && tasks.length >= 3 && rand() < 0.5 && !slips.has(tasks.length - 1) && !slips.has(tasks.length - 2) ? tasks.length - 2 : -1;
  const lines: Line[] = [], said: Line[] = [];
  tasks.forEach((t, i) => {
    if (i === flip + 1 && flip >= 0) return;
    const link = i === tasks.length - 1 && i > 0 ? LINKS[3] : LINKS[Math.min(i, 2)];
    const [en, vi] = about(t), [doEn, doVi] = VERB[t.kind], wrong = slips.get(i);
    let line = { en: `${link[0]}, ${doEn} ${en}.`, vi: `${link[1]}, ${doVi} ${vi}.` };
    if (i === flip) {
      const last = tasks[i + 1], [bEn, bVi] = about(last), [bDo, bDoVi] = VERB[last.kind];
      line = { en: `Finally, ${bDo} ${bEn}, but before you do that, ${doEn} ${en}.`, vi: `Cuối cùng, ${bDoVi} ${bVi}, nhưng trước đó hãy ${doVi} ${vi}.` };
      said.push(line);
    } else if (wrong) {
      // the slip goes by its plain name: two riddles in one sentence are only long, not harder
      const [aEn, aVi] = about(wrong.kind === 'go' ? { ...wrong, riddle: undefined } : wrong), list = SLIPS[t.kind];
      const [e, v] = list[Math.floor(rand() * list.length)](aEn, en, aVi, vi);
      line = { en: `${link[0]}, ${e}`, vi: `${link[1]}, ${v}` };
    }
    said.push(line);
    lines.push(line);
  });
  const names = [...tasks, ...slips.values()].flatMap((t) => (t.kind === 'go' ? [t.riddle ?? t.name, t.name] : [about(t)[0]]));
  return { tasks, lines: [OPENER, ...lines], said, names: [...new Set(names)].sort((a, b) => b.length - a.length) };
}
