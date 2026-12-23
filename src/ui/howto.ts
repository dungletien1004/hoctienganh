/** Before a round: what the game is about, one worked example, how hard it should be. The full rules come before the first go, then on request. */
import { ABOUT, easeOf, setEase, type Ease, type GameId } from '../game/daily';
import { h, modal, type Child } from './dom';
import { level, type Ctx } from './context';
import { levelIndex } from '../learning/proficiency';
import { LEVEL_NAMES } from './panels';
import { momoPicture } from './momo';

interface How {
  goal: string;
  steps: readonly string[];
  /** when it is won and when it is over, in one line */
  end: string;
  /** one right move, laid out the way the game lays it out */
  example: () => Child[];
}

const vi = (text: string) => h('small', { class: 'vi' }, text);
const chip = (text: string, cls = '') => h('span', { class: `demo-chip ${cls}` }, text);
const row = (...items: Child[]) => h('div', { class: 'demo-row' }, ...items);
const said = (en: string, mean: string) => h('div', { class: 'demo-said' }, h('b', {}, `🔊 “${en}”`), vi(mean));
const then = (...items: Child[]) => h('div', { class: 'demo-then' }, '👉 ', ...items);

/** the goal, then what to do */
export const HOW: Partial<Record<GameId, How>> = {
  guest: { goal: 'Chọn giúp vị khách mới 3 thứ: món ăn uống, chỗ đi, việc để làm.', steps: ['🧭 Đến gặp Captain Marlo ở bến.', '❓ Hỏi khách thích gì, rồi chọn thứ hợp ý và ghép câu để mời.', '🚶 Đủ 3 thứ thì dẫn khách tới chỗ đã chọn.'],
    end: '🏆 Thắng: khách nhận đủ 3 lời mời và tới nơi. Khách lắc đầu 3 lần thì được ít thưởng hơn.', example: () => [said('I would like something cold.', 'Tôi muốn thứ gì đó mát lạnh.'), row(chip('🍵 trà nóng'), chip('🍨 kem lạnh ✓', 'yes')), vi('cold = lạnh, nên mời kem.')] },
  mystery: { goal: 'Tìm ra ai đã lấy món đồ.', steps: ['🧭 Gặp Pip để nghe chuyện gì xảy ra.', '❓ Hỏi những người có dấu ❓ trên đầu. Lời họ nói được ghi vào 📒 Sổ.', '👉 Quay lại Pip, chọn người khớp với manh mối 🧩.'],
    end: '🏆 Thắng: chỉ đúng người. Được đoán 2 lần.', example: () => [said('The thief was in the café.', 'Kẻ lấy đồ đã ở quán cà phê.'), row(chip('Rosa: “I was on the farm.”'), chip('Suri: “I was in the café.” ✓', 'yes')), vi('Suri ở quán cà phê: khớp với manh mối.')] },
  radio: { goal: 'Làm theo mọi việc đài nhờ, đúng thứ tự.', steps: ['🔊 Nghe bản tin. Chưa rõ thì bấm 📄 Chữ để đọc.', '🚶 Làm từng việc trên đảo: đi tới một chỗ, gặp một người, hoặc chạm một vật.', '💡 Không biết đi đâu thì bấm Chỉ đường.'],
    end: '🏆 Xong khi làm hết các việc. Không có thua.', example: () => [said('First, go to the café.', 'Đầu tiên, đi tới quán cà phê.'), then('đi tới ☕ quán cà phê', chip('✓', 'yes'))] },
  secret: { goal: 'Tìm ra một từ tiếng Anh.', steps: ['⌨️ Gõ một từ có đúng số chữ cái, rồi bấm Gửi.', '🟩 đúng chữ, đúng chỗ. 🟨 có chữ này nhưng ở chỗ khác. ⬜ không có chữ này.', '💡 Dựa vào màu để thử từ tiếp theo.'],
    end: '🏆 Thắng: ra đúng từ trước khi hết lượt.', example: () => [vi('Từ cần tìm: 🐱 con mèo'),
      h('div', { class: 'guess' }, h('span', { class: 'tile hit' }, 'c'), h('span', { class: 'tile near' }, 't'), h('span', { class: 'tile miss' }, 'o')), vi('c đúng chỗ, t có nhưng sai chỗ, o không có.'),
      h('div', { class: 'guess' }, ...[...'cat'].map((l) => h('span', { class: 'tile hit' }, l))), vi('cat = con mèo ✓')] },
  pairs: { goal: 'Tìm 6 cặp thẻ đi với nhau.', steps: ['👀 Đầu ván các thẻ đều mở: nhớ chỗ của chúng.', '👆 Chạm 2 thẻ để lật.', '✅ Đúng cặp thì thẻ ở lại, sai thì thẻ úp xuống.'],
    end: '🏆 Xong khi đủ 6 cặp. Không giới hạn giờ, không có thua.', example: () => [h('div', { class: 'demo-cards' }, h('span', { class: 'card solved' }, 'cat'), h('span', { class: 'card' }, '❔'), h('span', { class: 'card solved' }, 'con mèo')), vi('cat = con mèo: một cặp.')] },
  order: { goal: 'Xếp các từ thành câu đúng, 5 câu.', steps: ['👀 Đọc nghĩa của câu.', '👆 Chạm từng từ theo đúng thứ tự. Chạm lại để gỡ ra.', '✅ Bấm Kiểm tra. Sai lần đầu thì phần đúng được giữ lại.'],
    end: '🏆 Thắng: đúng từ 3 câu trở lên.', example: () => [vi('Con mèo của tôi màu đen.'), row(chip('black'), chip('My'), chip('is'), chip('cat')), then(chip('My', 'yes'), chip('cat', 'yes'), chip('is', 'yes'), chip('black', 'yes'))] },
  dictation: { goal: 'Nghe và ghi lại 5 câu tiếng Anh.', steps: ['🔊 Bấm loa để nghe, nghe lại bao nhiêu lần cũng được.', '🐢 Nhanh quá thì bấm Từng từ.', '⌨️ Ghi điều bạn nghe được. Sai lần đầu thì được sửa.'],
    end: '🏆 Thắng: đúng từ 3 câu trở lên.', example: () => [said('I see a cat.', 'Tôi thấy một con mèo.'), h('div', {}, 'I see a ', chip('_____')), then(chip('cat ✓', 'yes'), chip('hat'))] },
  groups: { goal: 'Chia 16 từ thành 4 nhóm, mỗi nhóm 4 từ cùng loại.', steps: ['👆 Chạm 4 từ bạn nghĩ là cùng loại.', '✅ Bấm Kiểm tra. Sai thì game nói bạn đã đúng mấy từ.', '💡 Sai vài lần sẽ có thêm gợi ý.'],
    end: '🏆 Thắng: đủ 4 nhóm. Sai 4 lần thì hết lượt.', example: () => [row(chip('cat', 'yes'), chip('dog', 'yes'), chip('red'), chip('bird', 'yes'), chip('fish', 'yes')), vi('cat, dog, bird, fish = con vật. red = màu đỏ, ở nhóm khác.')] },
  market: { goal: 'Mua đủ các món trong danh sách bằng số xu trong túi 👛.', steps: ['👆 Chạm món đang có dấu 👉.', '🔊 Hỏi giá, nghe rồi chọn đúng con số.', '💬 Mua luôn, hoặc trả giá thấp hơn một chút cho đủ tiền.'],
    end: '🏆 Thắng: mua đủ cả danh sách.', example: () => [said('It is nine coins.', 'Giá 9 xu.'), row(chip('7'), chip('9 ✓', 'yes'), chip('10')), then(chip('Will you take seven coins?')), vi('Bạn trả 7 xu được không? Người bán có thể gật đầu.')] },
  kitchen: { goal: 'Lấy nguyên liệu và nấu món Nana dạy.', steps: ['🔊 Nghe Nana đọc công thức. Bấm 📄 Chữ để đọc.', '🧺 Đi quanh đảo, chạm từng món theo đúng thứ tự. Bấm 💡 Chỉ đường nếu không thấy.', '👩‍🍳 Mang về quán cà phê, rồi chọn các bước nấu theo lời Nana.'],
    end: '🏆 Xong khi món ăn nấu xong. Không có thua.', example: () => [said('First, get two eggs.', 'Đầu tiên, lấy hai quả trứng.'), then(chip('🥚 egg'), chip('🥚 egg ✓', 'yes'))] },
  journal: { goal: 'Viết một câu tiếng Anh về chính bạn.', steps: ['🔊 Đọc câu hỏi.', '🧩 Chọn từ, ghép mảnh hoặc tự gõ câu trả lời.', '👀 Bí thì bấm Câu mẫu.'],
    end: '🏆 Xong khi câu của bạn được ghi vào nhật ký. Không có thua.', example: () => [said('What colour do you like?', 'Bạn thích màu gì?'), h('div', {}, 'I like ', chip('blue', 'yes'), '.'), vi('Tôi thích màu xanh dương.')] },
  lost: { goal: 'Tìm người bị lạc và đưa họ đến nơi họ muốn.', steps: ['🔊 Nghe họ tả những gì họ nhìn thấy.', '📣 Đi tới chỗ giống lời tả rồi bấm Gọi ở đây.', '🚶 Chọn đúng nơi họ muốn đến, rồi dẫn họ theo mũi tên.'],
    end: '🏆 Thắng: đưa họ tới nơi. Gọi sai chỗ nhiều lần thì hết lượt.', example: () => [said('I can see boats and the sea.', 'Tôi thấy thuyền và biển.'), then('⛵ bến cảng: đến đó rồi bấm', chip('📣 Gọi ở đây', 'yes'))] },
  store: { goal: 'Lấy đúng món Rosa cần trong kho.', steps: ['🔊 Nghe hoặc đọc lời Rosa nhờ.', '🔎 Để ý từ nhỏ đứng trước đồ vật.', '👆 Chạm món đó rồi bấm Đưa.'],
    end: '🏆 Thắng: đúng từ 6 trong 8 lần.', example: () => [row(chip('a bucket', 'yes'), '= một cái xô, cái nào cũng được'), row(chip('the bucket', 'yes'), '= đúng cái xô vừa nói tới')] },
  gate: { goal: 'Cho đúng người lên phà.', steps: ['📜 Đọc luật của chuyến này.', '👆 Chạm vào mọi người được phép lên.', '⛴️ Mở cổng. Mỗi chuyến được mở 2 lần.'],
    end: '🏆 Thắng: đúng từ 3 trong 4 chuyến.', example: () => [said('No hats, please.', 'Xin đừng đội mũ.'), row(chip('👒 có mũ ✋'), chip('🙂 không mũ ✓', 'yes'))] },
  lamp: { goal: 'Tìm đúng lúc trong buổi chiều mà mọi câu đều đúng.', steps: ['📖 Đọc các câu tiếng Anh.', '🏮 Vặn đèn để thời gian chạy tới hoặc lui, và nhìn cảnh thay đổi.', '🔥 Khi mọi câu cùng đúng với cảnh thì thắp đèn.'],
    end: '🏆 Thắng: thắp đúng hơn nửa số buổi. Mỗi buổi được thắp 2 lần.', example: () => [said('Nana is making a cake.', 'Nana đang làm bánh.'), row(chip('🥚🥣 chưa làm'), chip('👩‍🍳🥣 đang làm ✓', 'yes'), chip('🎂 đã xong'))] },
  momo: { goal: 'Ra lệnh bằng tiếng Anh để Momo làm cho giống tranh.', steps: ['🖼️ Xem tranh: vật nào phải nằm ở đâu.', '💬 Ghép hoặc viết câu lệnh cho Momo.', '🦜 Momo làm đúng từng chữ. Chưa giống thì ra lệnh tiếp.'],
    end: '🏆 Xong khi mọi vật nằm đúng như tranh. Càng ít câu càng nhiều sao.', example: () => [row(chip('Put'), chip('the fish', 'yes'), chip('under', 'yes'), chip('the bench', 'yes')), vi('Đặt con cá ở dưới ghế dài.'), momoPicture([{ id: 'fish', icon: '🐟', noun: 'fish', vi: 'con cá' }], { fish: { prep: 'under', place: 'bench' } }, 'bench', ['bench', 'tree'])] },
  messenger: { goal: 'Mang 3 lời nhắn từ người này sang người kia.', steps: ['👂 Đến gặp người gửi và nhớ lời họ nói.', '🚶 Đi theo mũi tên tới người nhận.', '💬 Kể lại lời đó: đổi “tôi” thành “anh ấy, cô ấy”.'],
    end: '🏆 Thắng: đưa đúng phần lớn lời nhắn.', example: () => [said('I am tired.', 'Tom nói: Tôi mệt.'), then(chip('Tom said he was tired.', 'yes')), vi('Tom nói là anh ấy mệt.')] },
  tact: { goal: 'Chọn câu nói lịch sự, hợp với người đối diện.', steps: ['🎯 Đọc xem bạn cần đạt điều gì.', '💬 Câu nào cũng đúng ngữ pháp. Hãy chọn câu nghe hợp nhất.', '😊 Nhìn khuôn mặt để biết họ vui hay buồn.'],
    end: '🏆 Thắng: cuối chuyện người kia vui (😊).', example: () => [said('Would you like some tea?', 'Dùng chút trà nhé?'), row(chip('Yes, please. 😊', 'yes'), chip('Yes. 😐'), chip('I want juice. 😒')), vi('“Please” làm câu trả lời lễ phép.')] },
};

const EASE: [Ease, string, string][] = [[-1, '🌱 Dễ', 'Dễ hơn một bậc, thêm trợ giúp, không giục giờ.'], [0, 'Vừa sức', 'Đúng trình độ của bạn.'], [1, '🌶️ Khó', 'Khó hơn một bậc.']];

/** Easier, as it comes, or harder: for this game, until the game is closed. */
export function easeRow(c: Ctx, id: GameId): HTMLElement {
  const box = h('div', { class: 'ease' });
  const draw = () => box.replaceChildren(
    h('div', { class: 'ease-row', role: 'group', 'aria-label': 'Độ khó' }, ...EASE.map(([e, name]) => h('button', { class: `ease-btn${easeOf(id) === e ? ' on' : ''}`, 'aria-pressed': String(easeOf(id) === e), onclick: () => { setEase(c.save.games, id, e); draw(); } }, name))),
    // said on the list as well: the two must not contradict each other
    h('small', { class: 'hint' }, easeOf(id) === 0 && levelIndex(ABOUT[id].from) > levelIndex(level(c)) ? `Trò này hợp từ mức ${LEVEL_NAMES[ABOUT[id].from]}, hơi cao so với bạn. Chọn 🌱 Dễ để có thêm trợ giúp.` : EASE.find(([e]) => e === easeOf(id))![2]));
  draw();
  return box;
}

const rules = ({ goal, steps, end, example }: How, choice: Child = '') => [h('p', { class: 'prompt' }, `🎯 ${goal}`), choice, h('ol', {}, ...steps.map((s) => h('li', {}, s))),
  h('div', { class: 'demo' }, h('b', {}, 'Ví dụ'), ...example()), h('p', { class: 'demo-end' }, end)];

/** The screen before a round: with its rules when the game has never been opened, otherwise only the goal and the choice of difficulty. */
export function withRules(c: Ctx, id: GameId, start: () => void) {
  const how = HOW[id];
  // a round left half done is simply gone on with
  if (!how || c.save.games.rounds[`at:${id}`]) return start();
  const m = modal(ABOUT[id].name);
  m.el.classList.add('howto');
  const go = h('div', { class: 'howto-go' }, h('button', { class: 'primary', onclick: () => {
    m.close();
    if (!c.save.games.known.includes(id)) c.save.games.known.push(id);
    c.commit();
    start();
  } }, 'Bắt đầu →'));
  const full = () => m.body.replaceChildren(...rules(how, easeRow(c, id)).filter((x): x is HTMLElement => !!x), go);
  if (!c.save.games.known.includes(id)) return full();
  m.body.replaceChildren(h('p', { class: 'prompt' }, `🎯 ${how.goal}`), easeRow(c, id), h('button', { class: 'ghost small mid', onclick: full }, '❔ Xem lại cách chơi và ví dụ'), go);
}

export const rulesButton = (id: GameId) =>
  h('button', { class: 'ghost small rules', title: 'Cách chơi', 'aria-label': 'Cách chơi', onclick: () => {
    const m = modal(`❔ Cách chơi: ${ABOUT[id].name}`);
    m.el.classList.add('howto');
    m.body.append(...rules(HOW[id]!).filter((x): x is HTMLElement => !!x), h('div', { class: 'howto-go' }, h('button', { class: 'primary', onclick: m.close }, 'Đã hiểu')));
  } }, '❔', h('span', {}, ' Cách chơi'));

/** True the first time a game that opens with a practice round is played; asking counts as having had it. */
export function needsTrial(c: Ctx, id: GameId): boolean {
  if (c.save.games.known.includes(`demo:${id}`)) return false;
  c.save.games.known.push(`demo:${id}`);
  c.commit();
  return true;
}
/** Head of a practice round: nothing in it is counted, and it can be left at once. */
export const trialHead = (skip: () => void) => h('div', { class: 'trial-head' }, h('b', {}, '🧪 Lượt mẫu · không tính điểm'), h('button', { class: 'ghost small', onclick: skip }, 'Bỏ qua lượt mẫu'));
