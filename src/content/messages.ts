/** Messages to carry from one islander to another, and how each is passed on. */
import type { Level } from './types';

export interface Message { id: string; level: Level; from: string; to: string; said: string; saidVi: string; told: string; toldVi: string; why: string }

/** [level, from, to, what was said, Vietnamese, how it is passed on, Vietnamese, the change to notice] */
type Row = [Level, string, string, string, string, string, string, string];
const ROWS: Row[] = [
  ['A1', 'n_suri', 'n_marlo', 'I have ten fish.', 'Tôi có mười con cá.', 'She has ten fish.', 'Cô ấy có mười con cá.', 'I have → she has'],
  ['A1', 'n_marlo', 'n_pip', 'I am on my boat.', 'Bác đang ở trên thuyền.', 'He is on his boat.', 'Bác ấy đang ở trên thuyền của bác ấy.', 'I am, my → he is, his'],
  ['A1', 'n_pip', 'n_suri', 'I like your hat.', 'Cháu thích mũ của cô.', 'He likes your hat.', 'Cậu ấy thích mũ của cô.', 'I like → he likes'],
  ['A1', 'n_nana', 'n_pip', 'I need two eggs.', 'Bà cần hai quả trứng.', 'She needs two eggs.', 'Bà ấy cần hai quả trứng.', 'I need → she needs'],
  ['A1', 'n_suri', 'n_nana', 'My shop is open.', 'Cửa hàng của tôi đang mở.', 'Her shop is open.', 'Cửa hàng của cô ấy đang mở.', 'my → her'],
  ['A1', 'n_marlo', 'n_nana', 'I want some tea.', 'Tôi muốn uống trà.', 'He wants some tea.', 'Bác ấy muốn uống trà.', 'I want → he wants'],
  ['A2', 'n_nana', 'n_marlo', 'Please come to dinner tonight.', 'Tối nay mời ông tới ăn cơm.', 'She wants you to come to dinner tonight.', 'Bà ấy muốn ông tới ăn tối nay.', 'lời mời → wants you to'],
  ['A2', 'n_marlo', 'n_suri', 'Don’t leave your boxes on the dock.', 'Đừng để thùng trên bến.', 'He asked you not to leave your boxes on the dock.', 'Bác ấy bảo cô đừng để thùng trên bến.', 'Don’t … → asked you not to …'],
  ['A2', 'n_pip', 'n_nana', 'Can I have a piece of cake?', 'Cháu xin một miếng bánh được không?', 'He wants to have a piece of cake.', 'Cậu ấy muốn ăn một miếng bánh.', 'Can I …? → he wants to …'],
  ['A2', 'n_suri', 'n_pip', 'Bring me my notebook, please.', 'Mang giúp cô cuốn sổ nhé.', 'She asked you to bring her notebook.', 'Cô ấy nhờ cậu mang sổ của cô ấy tới.', 'my → her; lời nhờ → asked you to'],
  ['A2', 'n_marlo', 'n_pip', 'Wait for me at the fountain.', 'Đợi bác ở đài phun nước.', 'He told you to wait for him at the fountain.', 'Bác ấy bảo cậu đợi bác ấy ở đài phun nước.', 'me → him; mệnh lệnh → told you to'],
  ['A2', 'n_nana', 'n_suri', 'Don’t work too late.', 'Đừng làm việc khuya quá.', 'She told you not to work too late.', 'Bà ấy bảo cô đừng làm khuya quá.', 'Don’t … → told you not to …'],
  ['B1', 'n_marlo', 'n_nana', 'I can’t come because the ferry is late.', 'Tôi không tới được vì phà trễ.', 'He said he couldn’t come because the ferry was late.', 'Bác ấy nói không tới được vì phà trễ.', 'can’t → couldn’t; is → was'],
  ['B1', 'n_suri', 'n_pip', 'I will teach you to count faster tomorrow.', 'Mai cô sẽ dạy cháu tính nhanh hơn.', 'She said she would teach you to count faster the next day.', 'Cô ấy nói hôm sau sẽ dạy cậu tính nhanh hơn.', 'will → would; tomorrow → the next day'],
  ['B1', 'n_pip', 'n_marlo', 'I have found your old compass.', 'Cháu tìm thấy la bàn cũ của bác rồi.', 'He said he had found your old compass.', 'Cậu ấy nói đã tìm thấy la bàn cũ của bác.', 'have found → had found'],
  ['B1', 'n_nana', 'n_suri', 'I am making your favourite soup.', 'Bà đang nấu món canh cháu thích.', 'She said she was making your favourite soup.', 'Bà ấy nói đang nấu món canh cô thích.', 'am making → was making'],
  ['B1', 'n_marlo', 'n_suri', 'I may sail earlier if the wind changes.', 'Nếu gió đổi thì tôi có thể nhổ neo sớm.', 'He said he might sail earlier if the wind changed.', 'Bác ấy nói có thể nhổ neo sớm nếu gió đổi.', 'may → might; changes → changed'],
  ['B1', 'n_suri', 'n_nana', 'I didn’t sleep well last night.', 'Đêm qua cháu ngủ không ngon.', 'She said she hadn’t slept well the night before.', 'Cô ấy nói đêm trước ngủ không ngon.', 'didn’t sleep → hadn’t slept; last night → the night before'],
  ['B2', 'n_pip', 'n_nana', 'Where did you hide the biscuits?', 'Bà giấu bánh quy ở đâu?', 'He asked where you had hidden the biscuits.', 'Cậu ấy hỏi bà đã giấu bánh quy ở đâu.', 'câu hỏi gián tiếp không đảo: where you had hidden'],
  ['B2', 'n_marlo', 'n_suri', 'Are you still angry with me?', 'Cô còn giận tôi không?', 'He wondered whether you were still angry with him.', 'Bác ấy băn khoăn không biết cô còn giận bác ấy không.', 'câu hỏi có/không → whether; me → him'],
  ['B2', 'n_suri', 'n_marlo', 'You should have told me about the storm.', 'Đáng lẽ bác phải báo cho tôi về cơn bão.', 'She felt you should have told her about the storm.', 'Cô ấy cho rằng đáng lẽ bác phải báo cho cô ấy về cơn bão.', 'should have giữ nguyên; me → her'],
  ['B2', 'n_nana', 'n_pip', 'I’m sorry I shouted at you.', 'Bà xin lỗi vì đã quát cháu.', 'She apologised for shouting at you.', 'Bà ấy xin lỗi vì đã quát cậu.', 'I’m sorry I … → apologised for …-ing'],
  ['B2', 'n_suri', 'n_pip', 'I didn’t take your kite!', 'Cô không lấy diều của cháu!', 'She denied taking your kite.', 'Cô ấy phủ nhận chuyện lấy diều của cậu.', 'I didn’t … → denied …-ing'],
  ['B2', 'n_marlo', 'n_nana', 'Why don’t we repair the roof together?', 'Hay mình cùng sửa mái nhà?', 'He suggested repairing the roof together.', 'Bác ấy gợi ý cùng nhau sửa mái nhà.', 'Why don’t we …? → suggested …-ing'],
];

export const MESSAGES: Message[] = ROWS.map(([level, from, to, said, saidVi, told, toldVi, why], i) => ({ id: `msg_${String(i + 1).padStart(2, '0')}`, level, from, to, said, saidVi, told, toldVi, why }));
