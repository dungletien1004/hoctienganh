/** "Cách chơi": the rules of each game in three short steps. Shown before the first go, then kept behind a ❔ button. */
import type { GameId } from '../game/daily';
import { h, modal } from './dom';
import type { Ctx } from './context';

/** the goal, then what to do */
export const HOW: Partial<Record<GameId, { goal: string; steps: readonly string[] }>> = {
  guest: { goal: 'Chọn giúp vị khách mới 3 thứ: món ăn uống, chỗ đi, việc để làm.', steps: ['🧭 Đến gặp Captain Marlo ở bến.', '❓ Hỏi khách thích gì, rồi chọn thứ hợp ý và ghép câu để mời.', '🚶 Đủ 3 thứ thì dẫn khách tới chỗ đã chọn.'] },
  mystery: { goal: 'Tìm ra ai đã lấy món đồ.', steps: ['🧭 Gặp Pip để nghe chuyện gì xảy ra.', '❓ Hỏi ít nhất 2 người có dấu ❓ trên đầu, và cả người làm chứng nếu có. Lời họ nói được ghi vào 📒 Sổ.', '👉 Quay lại Pip, chọn người khớp với manh mối 🧩. Được đoán 2 lần.'] },
  radio: { goal: 'Làm theo mọi việc đài nhờ, đúng thứ tự.', steps: ['🔊 Nghe bản tin. Chưa rõ thì bấm 📄 Chữ để đọc.', '🚶 Làm từng việc trên đảo: đi tới một chỗ, gặp một người, hoặc chạm một vật.', '💡 Không biết đi đâu thì bấm Chỉ đường.'] },
  secret: { goal: 'Đoán một từ tiếng Anh trong 6 lượt.', steps: ['⌨️ Gõ một từ bất kỳ có đúng số chữ cái, rồi bấm Gửi.', '🟩 đúng chữ, đúng chỗ. 🟨 có chữ này nhưng ở chỗ khác. ⬜ không có chữ này.', '💡 Dựa vào màu để đoán tiếp. Còn 3 lượt thì có nghĩa tiếng Việt.'] },
  pairs: { goal: 'Tìm 6 cặp: từ tiếng Anh và nghĩa của nó.', steps: ['👆 Chạm 2 thẻ để lật.', '✅ Đúng cặp thì thẻ ở lại, sai thì thẻ úp xuống.', '🧠 Nhớ chỗ từng thẻ để tốn ít lượt hơn.'] },
  order: { goal: 'Xếp các từ thành câu đúng, 5 câu.', steps: ['👀 Đọc nghĩa tiếng Việt của câu.', '👆 Chạm từng từ theo đúng thứ tự. Chạm lại để gỡ ra.', '🔁 Mỗi câu được thử 2 lần.'] },
  dictation: { goal: 'Nghe và gõ lại 5 câu tiếng Anh.', steps: ['🔊 Bấm loa để nghe, nghe lại bao nhiêu lần cũng được.', '🐢 Nhanh quá thì bấm Từng từ.', '⌨️ Gõ cả câu rồi bấm Gửi. Không cần dấu câu.'] },
  groups: { goal: 'Chia 16 từ thành 4 nhóm, mỗi nhóm 4 từ cùng loại.', steps: ['🧺 Ví dụ: cat, dog, bird, fish đều là con vật.', '👆 Chạm 4 từ bạn nghĩ là cùng loại.', '🔁 Sai 4 lần thì hết lượt.'] },
  market: { goal: 'Mua đủ các món trong danh sách bằng số xu trong túi 👛.', steps: ['👆 Chạm món đang có dấu 👉.', '🔊 Hỏi giá, nghe rồi chọn đúng con số.', '💬 Mua luôn, trả giá thấp hơn, hoặc bỏ qua.'] },
  kitchen: { goal: 'Lấy nguyên liệu và nấu món Nana dạy.', steps: ['🔊 Nghe Nana đọc công thức. Bấm 📄 Chữ để đọc.', '🧺 Đi quanh đảo, chạm từng món theo đúng thứ tự. Bấm 💡 Chỉ đường nếu không thấy.', '👩‍🍳 Mang về quán cà phê, rồi chọn các bước nấu theo lời Nana.'] },
  journal: { goal: 'Viết một câu tiếng Anh về chính bạn.', steps: ['🔊 Đọc câu hỏi.', '🧩 Ghép các mảnh hoặc tự gõ câu trả lời. Không có đáp án sai về ý.', '👀 Bí thì bấm Câu mẫu.'] },
  lost: { goal: 'Tìm người bị lạc và đưa họ đến nơi họ muốn.', steps: ['🔊 Nghe họ tả những gì họ nhìn thấy.', '📣 Đi tới chỗ giống lời tả rồi bấm Gọi ở đây.', '🚶 Chọn đúng nơi họ muốn đến, rồi dẫn họ theo mũi tên.'] },
  store: { goal: 'Lấy đúng món Rosa cần trong kho.', steps: ['🔊 Nghe hoặc đọc lời Rosa nhờ.', '🔎 Để ý từ đứng trước đồ vật: “a” là cái nào cũng được, “the” là đúng cái đã nói tới.', '👆 Chạm món đó.'] },
  gate: { goal: 'Cho đúng người lên phà.', steps: ['📜 Đọc luật của chuyến này.', '👆 Chạm vào mọi người được phép lên.', '⛴️ Mở cổng. Mỗi chuyến được mở 2 lần.'] },
  lamp: { goal: 'Tìm đúng lúc trong buổi chiều mà mọi câu đều đúng.', steps: ['📖 Đọc các câu tiếng Anh.', '🏮 Vặn đèn để thời gian chạy tới hoặc lui, và nhìn cảnh thay đổi.', '🔥 Khi mọi câu cùng đúng với cảnh thì thắp đèn.'] },
  momo: { goal: 'Ra lệnh bằng tiếng Anh để Momo làm cho giống tranh.', steps: ['🖼️ Xem tranh: vật nào phải nằm ở đâu.', '💬 Viết hoặc ghép câu lệnh cho Momo.', '🦜 Momo làm đúng từng chữ. Chưa giống thì ra lệnh tiếp.'] },
  messenger: { goal: 'Mang 3 lời nhắn từ người này sang người kia.', steps: ['👂 Đến gặp người gửi và nhớ lời họ nói.', '🚶 Đi theo mũi tên tới người nhận.', '💬 Kể lại: “I am tired” thành “Tom said he was tired”.'] },
  tact: { goal: 'Chọn câu nói lịch sự, hợp với người đối diện.', steps: ['🎯 Đọc xem bạn cần đạt điều gì.', '💬 Câu nào cũng đúng ngữ pháp. Hãy chọn câu nghe hợp nhất.', '😊 Nhìn khuôn mặt để biết họ vui hay buồn.'] },
};

/** these open with their own words of welcome, so the card would say everything twice (so do the race and the tower, which have no card) */
const OWN: ReadonlySet<GameId> = new Set<GameId>(['store', 'gate', 'lamp', 'momo']);

function card(id: GameId, button: string, go: () => void) {
  const { goal, steps } = HOW[id]!;
  const m = modal('❔ Cách chơi');
  m.el.classList.add('howto');
  m.body.append(h('p', { class: 'prompt' }, `🎯 ${goal}`), h('ol', {}, ...steps.map((s) => h('li', {}, s))),
    h('button', { class: 'primary', onclick: () => { m.close(); go(); } }, button));
}

/** Start a game, after its rules when it has never been opened. */
export function withRules(c: Ctx, id: GameId, start: () => void) {
  if (!HOW[id] || OWN.has(id) || c.save.games.known.includes(id)) return start();
  card(id, 'Bắt đầu →', () => {
    c.save.games.known.push(id);
    c.commit();
    start();
  });
}

export const rulesButton = (id: GameId) =>
  h('button', { class: 'ghost small rules', 'aria-label': 'Cách chơi', title: 'Cách chơi', onclick: () => card(id, 'Đã hiểu', () => {}) }, '❔');
