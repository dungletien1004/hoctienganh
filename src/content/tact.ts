/** Every reply here is good English. What differs is how it lands: that is what the player has to hear. */
import type { Level } from './types';

/** `mood` is how the listener takes it: 2 well, 0 it passes, -2 badly. */
export interface Reply { text: string; mood: 2 | 0 | -2; answer: string }
export interface Turn { say: string; replies: Reply[]; why: string }
export interface Scene { id: string; level: Level; npc: string; goal: string; turns: Turn[]; good: string; bad: string }

/** [what they say, [good, their answer], [flat, their answer], [bad, their answer], why] */
type T = [string, [string, string], [string, string], [string, string], string];
const scene = (id: string, level: Level, npc: string, goal: string, turns: T[], good: string, bad: string): Scene => ({
  id, level, npc, goal, good, bad,
  turns: turns.map(([say, g, f, b, why]) => ({ say, why, replies: [{ text: g[0], mood: 2, answer: g[1] }, { text: f[0], mood: 0, answer: f[1] }, { text: b[0], mood: -2, answer: b[1] }] })),
});

export const SCENES: Scene[] = [
  scene('late', 'A2', 'n_marlo', 'Bạn tới trễ. Hãy làm bác Marlo bớt giận.', [
    ['You are late.', ['I’m so sorry, Captain.', 'Hm. All right.'], ['Yes, I am.', 'I can see that.'], ['So what?', 'So the ferry waited for you!'], '“I’m so sorry” nhận lỗi; “So what?” là “thì sao”, rất hỗn.'],
    ['What happened?', ['I got lost, but I ran all the way.', 'You ran? Sit down, then.'], ['I don’t know.', 'You don’t know?'], ['It’s not your business.', 'It is my ferry.'], 'Nói lý do ngắn gọn cho thấy bạn tôn trọng người chờ.'],
    ['We must leave now. Can you help?', ['Of course. What can I do?', 'Take that rope. Thank you.'], ['OK.', 'Good. The rope.'], ['Do it yourself.', 'I am seventy years old!'], '“Of course. What can I do?” vừa đồng ý vừa chủ động.'],
    ['Next time, be on time.', ['I will. Thank you for waiting.', 'You are welcome, young one.'], ['Maybe.', 'Not maybe.'], ['Stop talking about it.', 'I will stop the ferry instead.'], 'Cảm ơn vì đã chờ khép lại chuyện một cách đẹp.'],
  ], 'Come and stand by me. The view is better here.', 'Sit at the back, please.'),
  scene('gift', 'A2', 'n_nana', 'Nana mời món bạn không ăn được. Từ chối mà bà vẫn vui.', [
    ['I made fish pie for you, dear!', ['It smells lovely, Nana!', 'I started at six o’clock.'], ['Oh. Fish.', 'Yes, fish, dear.'], ['I hate fish.', 'Oh… I see.'], 'Khen điều thật (mùi thơm) trước khi nói chuyện khó.'],
    ['Have a big piece!', ['Thank you, but I’m afraid I can’t eat fish.', 'Oh! You should have told me, dear.'], ['No, thank you.', 'No? Not even a little?'], ['No. I don’t want it.', 'You don’t have to shout.'], '“I’m afraid I can’t…” là cách từ chối mềm, không phải là sợ.'],
    ['Then what can I give you?', ['Could I have some tea, please?', 'Of course you could!'], ['Tea.', 'Tea… please?'], ['Something better.', 'Better than my pie?'], '“Could I have…, please?” lịch sự hơn nói trống một từ.'],
    ['Shall I give the pie to Marlo?', ['What a good idea! He’ll love it.', 'He will, won’t he?'], ['If you want.', 'I suppose so.'], ['He eats anything.', 'He has good taste!'], 'Khen ý của bà và nghĩ cho người thứ ba.'],
  ], 'Come back tomorrow. I’ll make something with apples!', 'I’ll just… put this away.'),
  scene('complain', 'B1', 'n_suri', 'Cá bạn mua hôm qua bị hỏng. Đòi đổi mà không mất lòng.', [
    ['Morning! Back so soon?', ['Morning, Suri. I’ve got a small problem, if you have a minute.', 'For you? Two minutes.'], ['There is a problem with the fish.', 'What problem?'], ['You sold me rubbish.', 'Excuse me?!'], 'Mở đầu nhẹ cho người ta thời gian chuẩn bị.'],
    ['What’s wrong with it?', ['It seems the fish wasn’t quite fresh yesterday.', 'Really? Let me see.'], ['It smells bad.', 'All fish smells.'], ['You should be ashamed.', 'I get up at four for this!'], '“It seems… wasn’t quite…” nói về con cá, không buộc tội người bán.'],
    ['It was very hot yesterday. Did you leave it in the sun?', ['I don’t think so, but I might have. Could we find a solution?', 'Well, that’s fair of you.'], ['No, I didn’t.', 'Are you sure?'], ['Don’t try to blame me.', 'I only asked!'], '“I might have” thừa nhận có thể mình sai, nên người kia cũng nhường.'],
    ['I could give you another one.', ['That would be great. I really appreciate it.', 'And a lemon, for the trouble.'], ['Fine.', 'Here you are.'], ['That’s the least you can do.', 'The least? Hmph.'], '“The least you can do” nghe như mỉa mai.'],
  ], 'You know how to complain nicely. I wish everybody did!', 'Next, please!'),
  scene('no', 'B1', 'n_pip', 'Pip nhờ bạn nói dối giúp. Từ chối mà vẫn là bạn.', [
    ['Can you tell Nana that the cat ate the cake?', ['I’d rather not, Pip. What really happened?', 'Um. It wasn’t the cat.'], ['No.', 'Why not?'], ['You’re a liar.', 'I am not! Well…'], '“I’d rather not” từ chối việc, không chê người.'],
    ['It was me. She’ll be so angry!', ['I know how you feel. I’ve been there too.', 'Really? You?'], ['Probably.', 'That doesn’t help.'], ['It serves you right.', 'I thought you were my friend.'], '“It serves you right” là “đáng đời”.'],
    ['What should I do?', ['Why don’t you tell her before she finds out?', 'Before… that’s clever.'], ['Say sorry.', 'Just “sorry”?'], ['You must confess immediately.', 'You sound like the Mayor.'], '“Why don’t you…?” là gợi ý; “you must” là ra lệnh.'],
    ['Will you come with me?', ['Sure. I’ll be right beside you.', 'Then I’m not scared. Much.'], ['If I have time.', 'You don’t want to.'], ['You’re not a baby.', 'Forget it, then.'], 'Người đang sợ cần nghe rằng mình không đi một mình.'],
  ], 'She laughed! She said the cake was for me anyway!', 'I’ll ask the cat to help me instead.'),
  scene('disagree', 'B2', 'n_quill', 'Bạn thấy thầy Quill nhớ nhầm năm. Hãy chỉ ra thật khéo.', [
    ['The library was founded in 1890, as everybody knows.', ['That’s interesting. I may be mistaken, but doesn’t the stone say 1880?', 'The stone? Does it?'], ['It was 1880.', 'I beg your pardon?'], ['Actually, you’re wrong.', 'I have been librarian for forty years!'], '“I may be mistaken, but…” cho người kia đường lui.'],
    ['I have always taught 1890.', ['It’s an easy one to mix up; the new wing was built in 1890.', 'The new wing! Of course.'], ['Then it has always been wrong.', 'That is rather blunt.'], ['Forty years of bad teaching, then.', 'I think you should leave.'], 'Đưa ra lý do vì sao dễ nhầm giúp người ta giữ thể diện.'],
    ['How embarrassing. What will people think?', ['I should think they’d admire you for correcting it.', 'Do you really suppose so?'], ['They won’t notice.', 'That is hardly a comfort.'], ['They’ll laugh, obviously.', 'Obviously.'], '“I should think…” ở đây là phỏng đoán lịch sự, không phải “nên”.'],
    ['Perhaps I ought to write a small notice.', ['I’d be glad to help with it, if that’s any use.', 'It would be of great use.'], ['Perhaps.', 'Hm.'], ['About time.', 'I shall write it alone.'], '“If that’s any use” đề nghị giúp mà không áp đặt.'],
  ], 'You have a rare gift: one enjoys being corrected by you.', 'Good day. Mind the door.'),
  scene('budget', 'B2', 'n_odile', 'Xin Thị trưởng tiền sửa cầu, khi ngân sách đang eo hẹp.', [
    ['I’m afraid there is no money left this year.', ['I understand things are tight. Might I explain why it can’t wait?', 'Briefly, yes.'], ['But the bridge is broken.', 'So are many things.'], ['You always say that.', 'Because it is always true.'], 'Công nhận khó khăn của người nghe trước, rồi mới xin.'],
    ['Go on.', ['If a board gives way, the repair will cost far more than the boards.', 'How much more, roughly?'], ['It’s dangerous.', 'Everyone says that about everything.'], ['Someone will die and it’ll be your fault.', 'I will not be threatened.'], 'Nói bằng lợi ích của người quyết định, không doạ.'],
    ['Suppose I found half the amount.', ['That would be a real start. The rest we could raise ourselves.', 'You would do that?'], ['Half isn’t enough.', 'It is what there is.'], ['Half? Is that a joke?', 'I do not joke about money.'], 'Nhận phần nhượng bộ rồi góp phần còn lại: đó là thương lượng.'],
    ['I would need it in writing.', ['You’ll have it on your desk by tomorrow morning.', 'I like people who finish sentences with a time.'], ['OK, I’ll write something.', 'Something?'], ['Don’t you trust me?', 'I trust paper.'], 'Hứa kèm thời hạn cụ thể thuyết phục hơn hứa chung.'],
  ], 'Half from the town, half from you. Bring me that paper.', 'My five minutes are over.'),
  scene('grief', 'C1', 'n_bram', 'Cụ Bram nhắc tới người vợ đã mất. Hãy ở bên cụ bằng lời.', [
    ['She wound this clock every morning. I can’t bring myself to touch it.', ['You needn’t. It can wait for as long as you like.', 'Nobody has ever said that to me.'], ['I’m sorry for your loss.', 'Thank you. People say that.'], ['You really ought to move on.', 'Ought I, indeed.'], 'Câu chia buồn khuôn sáo không sai, nhưng lời nói đúng vào điều cụ vừa kể mới chạm tới cụ.'],
    ['People have stopped mentioning her name.', ['I’d love to hear about her, if you feel like talking.', 'She sang while she worked. Badly.'], ['Perhaps they’re afraid of upsetting you.', 'Perhaps they are.'], ['It has been years, after all.', 'Six. And four months.'], '“If you feel like talking” mở cửa mà không ép.'],
    ['I dare say I’m being a foolish old man.', ['Not in the least. It sounds as though you were lucky.', 'We were. We were.'], ['No, no.', 'You are kind to say so.'], ['Well, a little.', 'I see.'], '“I dare say” là “chắc là”; đừng hùa theo lời cụ tự chê.'],
    ['Would you… hold the lamp while I open the case?', ['Gladly. Take all the time you need.', 'Steady, now. There.'], ['Sure, where do I stand?', 'There. To the left.'], ['Finally!', 'On second thoughts, leave it.'], '“Finally!” biến sự can đảm của cụ thành sự chậm chạp.'],
  ], 'Listen. She is keeping time again.', 'Another day, perhaps. Goodnight.'),
  scene('credit', 'C1', 'n_ione', 'Ione khen bạn trước mọi người về việc của người khác.', [
    ['Everyone, this is the one who saved the harbour light!', ['That’s generous of you, though I can hardly take the credit.', 'Oh? Whose is it, then?'], ['Thank you.', 'You are too modest.'], ['Yes, it was all me.', 'Was it? How interesting.'], '“I can hardly take the credit” nhận lời khen mà vẫn nói thật.'],
    ['You are not going to tell me it was luck.', ['Fern spotted the fault; all I did was carry the ladder.', 'Fern never said a word about it.'], ['Partly.', 'And the other part?'], ['Fern only helped a bit.', 'She tells it differently.'], 'Nêu rõ ai làm gì; “all I did was…” hạ phần mình xuống một cách tự nhiên.'],
    ['Why did nobody tell me sooner?', ['I suspect she didn’t want to seem to be boasting.', 'That does sound like her.'], ['Nobody asked.', 'I am asking now.'], ['You don’t exactly make it easy.', 'I beg your pardon?'], '“I suspect…” phỏng đoán nhẹ nhàng, không trách Ione.'],
    ['Then I have thanked the wrong person.', ['Not wrong, just incomplete. Shall we go and find her?', 'Incomplete. I shall steal that word.'], ['It’s fine.', 'It is not, quite.'], ['You do that a lot.', 'Do I.'], '“Not wrong, just incomplete” sửa ý mà vẫn giữ thể diện cho người nói.'],
  ], 'It takes some confidence to give praise away. Well done.', 'The evening has turned rather cold.'),
];
