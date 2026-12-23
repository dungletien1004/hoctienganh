/** Marlo's boarding rules. `misread` is who a reader would let on who missed the hard part of the sentence. */
export const TOPS = ['red', 'blue', 'green', 'yellow'] as const;
export const THINGS = ['bag', 'box', 'fish', 'basket'] as const;
export type Top = (typeof TOPS)[number];
export type Carry = (typeof THINGS)[number];
export const TOP_VI: Record<Top, string> = { red: 'đỏ', blue: 'xanh dương', green: 'xanh lá', yellow: 'vàng' };
export const CARRY_VI: Record<Carry, string> = { bag: 'túi', box: 'hộp', fish: 'cá', basket: 'giỏ' };
const MANY: Record<Carry, string> = { bag: 'bags', box: 'boxes', fish: 'fish', basket: 'baskets' };

export interface Traveller { top: Top; hat: boolean; carry: Carry | null; ticket: boolean }
type Test = (v: Traveller) => boolean;
export interface Rule { /** the kind of rule, whatever colour or thing it is about */ key?: string; point: string; en: string; vi: string; test: Test; misread: Test }

/** Five bands: Pre-A1, A1, A2, B1, B2 and up. Within a band the later rule is the harder one. */
export function rulesFor(band: number, c: Top, t: Carry): Rule[] {
  const cv = TOP_VI[c], tv = CARRY_VI[t];
  const bands: Rule[][] = [
    [
      { point: 'imperative', en: 'No hats, please.', vi: 'Xin đừng đội mũ.', test: (v) => !v.hat, misread: (v) => v.hat },
      { point: 'quantifier', en: `Only people in ${c} can come.`, vi: `Chỉ người mặc áo ${cv} được lên.`, test: (v) => v.top === c, misread: () => true },
      { point: 'imperative', en: `No ${MANY[t]}, please.`, vi: `Xin đừng mang ${tv}.`, test: (v) => v.carry !== t, misread: (v) => v.carry === t },
      { point: 'have', en: 'You need a ticket.', vi: 'Bạn cần có vé.', test: (v) => v.ticket, misread: (v) => !v.ticket },
      { point: 'have', en: 'You need a hat.', vi: 'Bạn cần có mũ.', test: (v) => v.hat, misread: (v) => !v.hat },
      { point: 'can', en: `People with a ${t} can come.`, vi: `Người mang ${tv} được lên.`, test: (v) => v.carry === t, misread: (v) => v.carry !== t },
    ],
    [
      { point: 'can', en: 'People with hats can’t come.', vi: 'Người đội mũ không được lên.', test: (v) => !v.hat, misread: (v) => v.hat },
      { point: 'must', en: 'You must have a ticket.', vi: 'Bạn phải có vé.', test: (v) => v.ticket, misread: () => true },
      { point: 'conjunction', en: `You need a ${c} shirt or a ${t}.`, vi: `Bạn cần áo ${cv} hoặc ${tv}.`, test: (v) => v.top === c || v.carry === t, misread: (v) => v.top === c && v.carry === t },
      { point: 'conjunction', en: 'You need a hat and a ticket.', vi: 'Bạn cần có cả mũ và vé.', test: (v) => v.hat && v.ticket, misread: (v) => v.hat || v.ticket },
      { point: 'can', en: `You can’t bring a ${t}.`, vi: `Bạn không được mang ${tv}.`, test: (v) => v.carry !== t, misread: (v) => v.carry === t },
      { point: 'can', en: `People in ${c} can’t come.`, vi: `Người mặc áo ${cv} không được lên.`, test: (v) => v.top !== c, misread: (v) => v.top === c },
    ],
    [
      { point: 'relative', en: `People who are carrying a ${t} can’t come.`, vi: `Người đang mang ${tv} không được lên.`, test: (v) => v.carry !== t, misread: (v) => v.carry === t },
      { point: 'quantifier', en: `Everyone except people in ${c} can come.`, vi: `Mọi người, trừ người mặc áo ${cv}, được lên.`, test: (v) => v.top !== c, misread: (v) => v.top === c },
      { point: 'have-to', en: 'You don’t have to take off your hat, but you must have a ticket.', vi: 'Không cần bỏ mũ, nhưng phải có vé.', test: (v) => v.ticket, misread: (v) => !v.hat && v.ticket },
      { point: 'conditional', en: `If you are wearing ${c}, you must wear a hat too.`, vi: `Nếu bạn mặc áo ${cv} thì cũng phải đội mũ.`, test: (v) => v.top !== c || v.hat, misread: (v) => v.top === c && v.hat },
      { point: 'conditional', en: `You only need a ticket if you are carrying a ${t}.`, vi: `Chỉ khi mang ${tv} bạn mới cần vé.`, test: (v) => v.carry !== t || v.ticket, misread: (v) => v.ticket },
    ],
    [
      { point: 'relative', en: `Anyone who isn’t wearing ${c} can come.`, vi: `Bất cứ ai không mặc màu ${cv} đều được lên.`, test: (v) => v.top !== c, misread: (v) => v.top === c },
      { point: 'conjunction', en: `People with neither a hat nor a ${c} shirt can come.`, vi: `Người không đội mũ và cũng không mặc áo ${cv} được lên.`, test: (v) => !v.hat && v.top !== c, misread: (v) => v.hat || v.top === c },
      { point: 'unless', en: `You can’t bring a ${t} unless you have a ticket.`, vi: `Không được mang ${tv}, trừ khi có vé.`, test: (v) => v.carry !== t || v.ticket, misread: (v) => v.carry !== t || !v.ticket },
      { point: 'conjunction', en: `You can come with either a ticket or a ${t}, but not with both.`, vi: `Được lên nếu có vé hoặc có ${tv}, nhưng không được có cả hai.`, test: (v) => v.ticket !== (v.carry === t), misread: (v) => v.ticket || v.carry === t },
    ],
    [
      { point: 'conjunction', en: 'Nobody may board without either a hat or a ticket.', vi: 'Không ai được lên nếu không có mũ hoặc vé.', test: (v) => v.hat || v.ticket, misread: (v) => v.hat && v.ticket },
      { point: 'relative', en: `Anyone whose shirt is not ${c} is welcome aboard.`, vi: `Bất cứ ai có áo không phải màu ${cv} đều được chào đón.`, test: (v) => v.top !== c, misread: (v) => v.top === c },
      { point: 'conditional', en: `You may bring a ${t} aboard as long as you have a ticket.`, vi: `Được mang ${tv} lên, miễn là có vé.`, test: (v) => v.carry !== t || v.ticket, misread: (v) => v.carry === t && v.ticket },
      { point: 'conditional', en: `Hats are allowed, provided that they are worn with a ${c} shirt.`, vi: `Được đội mũ, với điều kiện mặc cùng áo ${cv}.`, test: (v) => !v.hat || v.top === c, misread: (v) => v.hat && v.top === c },
      { point: 'unless', en: `Unless you are carrying a ${t}, you will need a hat.`, vi: `Trừ khi đang mang ${tv}, bạn sẽ cần có mũ.`, test: (v) => v.carry === t || v.hat, misread: (v) => v.carry !== t || v.hat },
    ],
  ];
  return bands[band].map((r, i) => ({ ...r, key: `${band}:${i}` }));
}
