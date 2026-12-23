/** One afternoon at the harbour: things that begin, go on for a while, and are finished. */
export type Form = 'future' | 'now' | 'past' | 'just' | 'notYet' | 'about' | 'over';

export interface Act {
  who: string;
  whoVi: string;
  /** the work itself: "làm bánh" */
  doingVi: string;
  /** what can be seen before, during and after */
  before: string; during: string; after: string;
  forms: Partial<Record<Form, string>>;
  formsVi: Partial<Record<Form, string>>;
}

/** Written out whole, never assembled, so that no irregular verb can come out wrong. */
type Row = [who: string, whoVi: string, frames: [string, string, string], ing: string, base: string, past: string, participle: string, vi: string];
const ROWS: Row[] = [
  ['The ferry', 'Phà', ['⛴️', '⛴️💨', '🌊'], 'leaving', 'leave', 'left', 'left', 'rời bến'],
  ['Nana', 'Nana', ['🥚🥣', '👩‍🍳🥣', '🎂'], 'making a cake', 'make a cake', 'made a cake', 'made a cake', 'làm bánh'],
  ['Pip', 'Pip', ['🚪🪣', '👦🖌️', '🚪✨'], 'painting the door', 'paint the door', 'painted the door', 'painted the door', 'sơn cửa'],
  ['Suri', 'Suri', ['🐟🐟🐟', '👩🐟📦', '📦📦'], 'packing the fish', 'pack the fish', 'packed the fish', 'packed the fish', 'đóng thùng cá'],
  ['Rosa', 'Rosa', ['🌳🍎', '👩‍🌾🍎', '🧺🍎'], 'picking the apples', 'pick the apples', 'picked the apples', 'picked the apples', 'hái táo'],
  ['Fern', 'Fern', ['🪵🪵', '👩🪵💨', '🔥'], 'building a fire', 'build a fire', 'built a fire', 'built a fire', 'nhóm lửa'],
  ['Mr. Quill', 'Thầy Quill', ['📄🖋️', '👨‍🏫✍️', '✉️'], 'writing a letter', 'write a letter', 'wrote a letter', 'written a letter', 'viết thư'],
  ['Old Bram', 'Cụ Bram', ['🕰️❌', '👴🔧', '🕰️✅'], 'repairing the clock', 'repair the clock', 'repaired the clock', 'repaired the clock', 'sửa đồng hồ'],
  ['The cat', 'Con mèo', ['🥛', '🐈🥛', '🐈💤'], 'drinking the milk', 'drink the milk', 'drank the milk', 'drunk the milk', 'uống sữa'],
];

export const ACTS: Act[] = ROWS.map(([who, whoVi, [before, during, after], ing, base, past, participle, vi]) => ({
  who, whoVi, doingVi: vi, before, during, after,
  forms: {
    future: `is going to ${base}`, now: `is ${ing}`, past, just: `has just ${participle}`, notYet: `hasn’t ${participle} yet`, about: `is about to ${base}`,
    // a ferry does not go on leaving for half an hour
    ...(who === 'The ferry' ? {} : { over: `has been ${ing} for over half an hour` }),
  },
  formsVi: {
    future: `sắp ${vi}`, now: `đang ${vi}`, past: `đã ${vi} xong`, just: `vừa mới ${vi} xong`, notYet: `vẫn chưa ${vi} xong`, about: `chuẩn bị ${vi} ngay`, over: `đã ${vi} hơn nửa tiếng và vẫn đang làm`,
  },
}));

export const WHY: Record<Form, string> = {
  future: '“is going to” là việc chưa bắt đầu.',
  now: '“is …-ing” là việc đang diễn ra: đã bắt đầu và chưa xong.',
  past: 'Quá khứ đơn: việc đã xong hẳn.',
  just: '“has just …” là vừa xong, trong trò này là trong vòng 20 phút.',
  notYet: '“hasn’t … yet” là tới lúc này vẫn chưa xong, có thể đang làm hoặc chưa bắt đầu.',
  about: '“is about to” là sắp ngay, trong trò này là trong vòng 20 phút tới.',
  over: '“has been …-ing for” là bắt đầu từ trước và bây giờ vẫn đang làm.',
};
