// "Lạc trong Sương": người lạc tả chỗ mình đứng. Không câu nào được gọi thẳng tên nơi đó,
// và mọi chi tiết phải có thật trên đảo (xem world/landmarks.ts và world.ts).
import type { Line, SpotId } from './types';

/** One way of describing a place. The first line holds the detail that is true nowhere else: it is the one quoted after a wrong call. */
export type Telling = [Line, Line, Line];

export interface LostPlace {
  name: string;
  vi: string;
  /** said up to A2; taken in turn, so that a place is never described twice in the same words */
  easy: Telling[];
  /** said from B1: longer and less direct */
  hard: Telling[];
  /** asked for as a destination */
  want: Line;
}

const t = (...x: [string, string, string, string, string, string]): Telling => [{ en: x[0], vi: x[1] }, { en: x[2], vi: x[3] }, { en: x[4], vi: x[5] }];
const l = (en: string, vi: string): Line => ({ en, vi });

export const LOST_PLACES: Partial<Record<SpotId, LostPlace>> = {
  dock: {
    name: 'the dock', vi: 'bến thuyền',
    easy: [
      t('There is a big blue gate.', 'Có một cái cổng lớn màu xanh dương.', 'I can see boats.', 'Mình thấy thuyền.', 'There is water on the left and on the right.', 'Bên trái và bên phải đều là nước.'),
      t('I am with an old captain.', 'Mình đứng cạnh một bác thuyền trưởng già.', 'His ferry stops here.', 'Phà của bác dừng ở đây.', 'I can see a gold fish up high.', 'Mình thấy một con cá vàng ở trên cao.'),
      t('I can walk on the wood and look at the sea.', 'Mình đi trên ván gỗ và ngắm biển được.', 'There is a ship with red and white sails.', 'Có một con tàu buồm đỏ trắng.', 'I hear the water under the wood.', 'Mình nghe tiếng nước dưới ván gỗ.'),
    ],
    hard: [
      t('I am standing on long wooden boards above the sea.', 'Mình đang đứng trên ván gỗ dài phía trên mặt biển.', 'A large ship is waiting not far from me.', 'Một con tàu lớn đang đậu không xa.', 'There is a blue gate at the end, over the water.', 'Cuối đường có một cái cổng xanh dương, ngay trên mặt nước.'),
      t('A man in a cap told me the next crossing is in an hour.', 'Một ông đội mũ bảo mình một tiếng nữa mới có chuyến qua biển.', 'He says little, and he keeps watching the tide.', 'Ông ấy ít nói, và cứ nhìn thuỷ triều.', 'If I took ten steps forward, I’d get my feet wet.', 'Bước thêm mười bước là ướt chân.'),
      t('This must be where everyone arrives, because the island ends here.', 'Chắc ai tới đảo cũng lên bờ ở đây, vì hết đảo rồi.', 'A golden fish is hanging above the way out to sea.', 'Một con cá vàng treo trên lối ra biển.', 'Someone has built a sandcastle nearby and left it.', 'Gần đây ai đó xây lâu đài cát rồi bỏ đấy.'),
    ],
    want: l('I want to go where the boats stop.', 'Mình muốn tới chỗ thuyền cập bến.'),
  },
  fish_stall: {
    name: 'the fish stall', vi: 'sạp cá',
    easy: [
      t('I can smell fish.', 'Mình ngửi thấy mùi cá.', 'A woman is selling things here.', 'Một cô đang bán hàng ở đây.', 'I can see the sea, and an anchor.', 'Mình thấy biển và một cái mỏ neo.'),
      t('A woman says: “Two for ten coins!”', 'Một cô nói: “Hai con mười xu!”', 'She has a green shirt.', 'Cô ấy mặc áo xanh lá.', 'I can see brown barrels.', 'Mình thấy mấy cái thùng gỗ nâu.'),
      t('You can buy dinner from the sea here.', 'Ở đây mua được bữa tối từ biển.', 'There is ice on the table.', 'Trên bàn có đá lạnh.', 'I am near the beach.', 'Mình ở gần bãi biển.'),
    ],
    hard: [
      t('Someone here is shouting that everything is fresh.', 'Có người đang rao là đồ tươi lắm.', 'I could buy my dinner, if I had any coins.', 'Mình mua được bữa tối, nếu có xu.', 'There is an old anchor a few steps away.', 'Cách vài bước có một cái mỏ neo cũ.'),
      t('She offered me a better price because I spoke English.', 'Cô ấy bớt giá cho mình vì mình nói tiếng Anh.', 'Whatever she sells was swimming this morning.', 'Thứ cô ấy bán sáng nay còn đang bơi.', 'My clothes are going to smell for days.', 'Quần áo mình chắc ám mùi mấy ngày.'),
      t('Every cat in the village would love to be lost here.', 'Con mèo nào trong làng cũng mong được lạc tới đây.', 'There are barrels piled up next to a warehouse.', 'Có thùng gỗ chất đống cạnh một nhà kho.', 'The seller counts faster than I can listen.', 'Người bán đếm nhanh hơn mình nghe kịp.'),
    ],
    want: l('I want to buy something that swims.', 'Mình muốn mua thứ biết bơi.'),
  },
  // nobody is ever lost here (there is only water to stand in), so one telling is enough
  fountain: {
    name: 'the fountain', vi: 'đài phun nước',
    easy: [t('Water is jumping into the air.', 'Nước đang phun lên trời.', 'I can see flowers all around me.', 'Quanh mình toàn là hoa.', 'There are little flags over my head.', 'Trên đầu có những lá cờ nhỏ.')],
    hard: [t('Water keeps going up and falling down again.', 'Nước cứ bắn lên rồi rơi xuống.', 'I am in the middle of the busiest square.', 'Mình đang ở giữa quảng trường đông nhất.', 'Somebody has planted flowers in every corner.', 'Góc nào cũng có người trồng hoa.')],
    want: l('I want to see water jump into the air.', 'Mình muốn xem nước phun lên trời.'),
  },
  well: {
    name: 'the well', vi: 'cái giếng',
    easy: [
      t('I can see a round wall made of stone.', 'Mình thấy một bức tường tròn bằng đá.', 'There is water deep down inside it.', 'Dưới sâu bên trong có nước.', 'It has a little roof.', 'Nó có một cái mái nhỏ.'),
      t('I look down into a dark hole.', 'Mình nhìn xuống một cái lỗ tối.', 'I say “hello” and I hear “hello”.', 'Mình nói “hello” thì nghe lại “hello”.', 'I am in the village.', 'Mình đang ở trong làng.'),
      t('People get water here with a rope.', 'Người ta lấy nước ở đây bằng dây thừng.', 'The water is under the ground.', 'Nước ở dưới lòng đất.', 'The stones are old and grey.', 'Mấy hòn đá cũ và xám.'),
    ],
    hard: [
      t('If I drop a stone, I hear a splash far below.', 'Thả một hòn đá thì nghe tiếng tõm ở tít dưới.', 'People used to come here every morning with buckets.', 'Ngày trước sáng nào người ta cũng xách xô tới đây.', 'The stone ring in front of me is older than the houses.', 'Vòng đá trước mặt mình còn cổ hơn mấy ngôi nhà.'),
      t('My own voice came back to me from under the ground.', 'Tiếng của chính mình vọng lên từ dưới đất.', 'I threw in a coin and made a wish to be found.', 'Mình ném một đồng xu xuống và ước được tìm thấy.', 'It has a roof, but nobody could live in it.', 'Nó có mái, nhưng chẳng ai ở trong đó được.'),
      t('Before there were taps, this was the busiest place in the village.', 'Hồi chưa có vòi nước, đây là chỗ đông nhất làng.', 'You would need a long rope to reach the bottom.', 'Phải có dây thật dài mới chạm tới đáy.', 'I was told not to lean over the edge.', 'Người ta dặn mình đừng nghiêng người qua mép.'),
    ],
    want: l('I want to get water from under the ground.', 'Mình muốn lấy nước dưới lòng đất.'),
  },
  cafe: {
    name: 'the café', vi: 'quán cà phê',
    easy: [
      t('I can smell tea and cake.', 'Mình ngửi thấy mùi trà và bánh.', 'A kind old woman works here.', 'Một bà cụ hiền làm việc ở đây.', 'I am very hungry now.', 'Giờ mình đói quá.'),
      t('An old woman says: “Sit down, dear.”', 'Một bà cụ nói: “Ngồi xuống đi con.”', 'She has soup today.', 'Hôm nay bà có súp.', 'The house has a purple roof.', 'Ngôi nhà có mái màu tím.'),
      t('People eat and drink here.', 'Người ta ăn uống ở đây.', 'I can hear cups and spoons.', 'Mình nghe tiếng cốc và thìa.', 'It is a big house in the village.', 'Đó là một ngôi nhà lớn trong làng.'),
    ],
    hard: [
      t('Whatever is baking in there smells wonderful.', 'Không biết đang nướng gì mà thơm quá.', 'Someone inside is calling everyone “dear”.', 'Có người bên trong gọi ai cũng là “con”.', 'I would sit down if I were not lost.', 'Không lạc thì mình đã ngồi xuống rồi.'),
      t('I was given a slice of something sweet before I could say a word.', 'Mình chưa kịp nói gì đã được đưa một lát bánh ngọt.', 'She forgot what it was called, but she remembered the recipe.', 'Bà quên tên món, nhưng nhớ công thức.', 'The roof is purple, if that helps.', 'Mái nhà màu tím, không biết có giúp được gì không.'),
      t('Nobody leaves this place hungry, they say.', 'Người ta bảo chẳng ai rời chỗ này mà còn đói.', 'There is steam on the windows.', 'Hơi nước bám đầy cửa sổ.', 'I can hear a kettle, and two people talking about the weather.', 'Mình nghe tiếng ấm nước, và hai người nói chuyện thời tiết.'),
    ],
    want: l('I want to drink something hot and eat cake.', 'Mình muốn uống gì nóng và ăn bánh.'),
  },
  barn: {
    name: 'the barn', vi: 'nhà kho',
    easy: [
      t('I can see a big red building.', 'Mình thấy một toà nhà lớn màu đỏ.', 'There is dry yellow grass on the ground.', 'Dưới đất có cỏ khô màu vàng.', 'I am on the farm.', 'Mình đang ở nông trại.'),
      t('The farmer puts dry grass in this house.', 'Bác nông dân để cỏ khô trong nhà này.', 'It has big doors.', 'Nó có cửa lớn.', 'I can see a windmill.', 'Mình thấy một cái cối xay gió.'),
      t('Nobody sleeps in this big house.', 'Không ai ngủ trong ngôi nhà lớn này.', 'The farm things are inside.', 'Đồ của nông trại ở bên trong.', 'There is a tall grey tower next to it, with a red top.', 'Cạnh đó có một cái tháp xám cao, chóp đỏ.'),
    ],
    hard: [
      t('The farmer keeps the tools in the building next to me.', 'Người nông dân cất đồ nghề trong toà nhà cạnh mình.', 'Round bundles of hay are lying about.', 'Có mấy cuộn rơm tròn nằm rải rác.', 'Something tall and grey stands behind it.', 'Phía sau nó có một thứ cao màu xám.'),
      t('When it rains, this is where they bring the hay.', 'Trời mưa thì người ta mang rơm vào đây.', 'The doors are wide enough for a cart.', 'Cửa rộng đủ cho một cái xe kéo.', 'I can see the sails of a windmill turning.', 'Mình thấy cánh cối xay gió đang quay.'),
      t('It is the largest building on the farm, and nobody lives in it.', 'Đây là toà nhà lớn nhất nông trại, mà không ai ở.', 'I keep finding straw in my hair.', 'Mình cứ thấy rơm dính trên tóc.', 'It was painted red so that it could be seen from far away.', 'Nó được sơn đỏ để từ xa cũng nhìn thấy.'),
    ],
    want: l('I want to see where the farm keeps its tools.', 'Mình muốn xem nông trại cất đồ nghề ở đâu.'),
  },
  apple_tree: {
    name: 'the apple tree', vi: 'cây táo',
    easy: [
      t('I can see a tree with red fruit.', 'Mình thấy một cái cây quả đỏ.', 'There are big orange pumpkins near me.', 'Gần mình có mấy quả bí cam to.', 'I am on the farm.', 'Mình đang ở nông trại.'),
      t('I can eat the fruit over my head.', 'Mình ăn được quả ở ngay trên đầu.', 'It is red and sweet.', 'Nó đỏ và ngọt.', 'I am under a green tree.', 'Mình ở dưới một cái cây xanh.'),
      t('Something red fell on my head!', 'Có gì đỏ đỏ rơi trúng đầu mình!', 'It is a fruit. I am eating it now.', 'Là một quả. Mình đang ăn nó.', 'There are pumpkins on the ground.', 'Dưới đất có bí đỏ.'),
    ],
    hard: [
      t('I could pick my lunch from the branches above me.', 'Mình có thể hái bữa trưa trên cành ngay trên đầu.', 'Somebody left large pumpkins a short walk away.', 'Ai đó để mấy quả bí to cách đây vài bước.', 'The fruit up there is red and round.', 'Quả trên kia đỏ và tròn.'),
      t('One a day keeps the doctor away, and there must be a hundred here.', 'Người ta nói mỗi ngày một quả thì khỏi gặp bác sĩ, mà ở đây phải cả trăm quả.', 'I am sitting in the only shade on this side of the farm.', 'Mình ngồi ở bóng râm duy nhất phía này nông trại.', 'If the wind blows, I’ll have to cover my head.', 'Gió mà thổi thì mình phải che đầu.'),
      t('Whoever makes the pies on this island must get the filling here.', 'Ai làm bánh nướng trên đảo này chắc lấy nhân ở đây.', 'I climbed one branch, but I still couldn’t see the road.', 'Mình trèo một cành rồi mà vẫn không thấy đường.', 'Orange pumpkins are growing right beside it.', 'Bí cam mọc ngay bên cạnh.'),
    ],
    want: l('I want to pick some red fruit.', 'Mình muốn hái quả đỏ.'),
  },
  campfire: {
    name: 'the campfire', vi: 'đống lửa trại',
    easy: [
      t('I can see a small fire.', 'Mình thấy một đống lửa nhỏ.', 'It is warm here.', 'Ở đây ấm.', 'There are trees all around me.', 'Quanh mình toàn cây.'),
      t('My hands are warm now.', 'Tay mình ấm rồi.', 'It is red and yellow, and very hot.', 'Nó đỏ và vàng, rất nóng.', 'A quiet woman sits here with me.', 'Một cô ít nói ngồi đây với mình.'),
      t('Don’t touch it! It is hot.', 'Đừng chạm vào! Nó nóng đấy.', 'We can cook fish on it.', 'Nướng cá trên đó được.', 'I am in the forest.', 'Mình đang ở trong rừng.'),
    ],
    hard: [
      t('I have been warming my hands for a while.', 'Mình hơ tay được một lúc rồi.', 'The smoke goes up between the tall trees.', 'Khói bay lên giữa những cây cao.', 'Someone who looks after the forest sits here.', 'Người trông rừng hay ngồi ở đây.'),
      t('Somebody has to keep adding wood, or it will go out.', 'Phải có người thêm củi, không thì tắt mất.', 'She told me to be quiet and listen to the trees.', 'Cô ấy bảo mình im lặng nghe cây rừng.', 'My face is hot, and my back is cold.', 'Mặt thì nóng, lưng thì lạnh.'),
      t('It is the only bright thing in the forest at night.', 'Ban đêm trong rừng chỉ chỗ này sáng.', 'We were about to tell ghost stories.', 'Tụi mình sắp kể chuyện ma.', 'My jacket smells of smoke already.', 'Áo khoác mình đã ám mùi khói.'),
    ],
    want: l('I want to get warm in the forest.', 'Mình muốn sưởi ấm trong rừng.'),
  },
  old_bridge: {
    name: 'the old bridge', vi: 'cây cầu cũ',
    easy: [
      t('I am standing on old wood, over the ground.', 'Mình đang đứng trên gỗ cũ, cao hơn mặt đất.', 'I can walk to the other side.', 'Mình đi sang bên kia được.', 'I am in the forest.', 'Mình đang ở trong rừng.'),
      t('One side is here, and one side is there.', 'Một bên ở đây, một bên ở kia.', 'I am in the middle.', 'Mình ở giữa.', 'I can see a big red mushroom.', 'Mình thấy một cây nấm đỏ to.'),
      t('The wood says “crack, crack” when I walk.', 'Mình đi thì gỗ kêu “cót két”.', 'It is old, but it is strong.', 'Nó cũ, nhưng chắc.', 'You use it to cross.', 'Người ta dùng nó để đi qua.'),
    ],
    hard: [
      t('The boards make a noise when I move.', 'Mình cử động là ván kêu.', 'It is higher in the middle than at the ends.', 'Ở giữa thì cao hơn hai đầu.', 'I have not decided which side to walk to.', 'Mình chưa biết nên đi sang bên nào.'),
      t('I wouldn’t bring a horse across this.', 'Có ngựa thì mình cũng chẳng dám dắt qua đây.', 'It joins two parts of the forest.', 'Nó nối hai phần của khu rừng.', 'A giant mushroom is growing near one end.', 'Gần một đầu có cây nấm khổng lồ.'),
      t('People built this so that they wouldn’t have to go the long way round.', 'Người ta dựng cái này để khỏi phải đi vòng.', 'There is a rail, but I don’t trust it.', 'Có tay vịn, nhưng mình không tin nó lắm.', 'I am between one bank and the other.', 'Mình đang ở giữa bờ này và bờ kia.'),
    ],
    want: l('I want to cross the water near the forest.', 'Mình muốn qua khúc nước gần rừng.'),
  },
  library: {
    name: 'the library', vi: 'thư viện',
    easy: [
      t('There are many books here.', 'Ở đây nhiều sách.', 'People are very quiet here.', 'Mọi người ở đây rất im lặng.', 'I am in front of a big old building.', 'Mình đứng trước một toà nhà cổ lớn.'),
      t('A man says: “Shh! People are reading.”', 'Một ông nói: “Suỵt! Người ta đang đọc.”', 'He gives me a book.', 'Ông ấy đưa mình một cuốn sách.', 'I am in the old town.', 'Mình đang ở phố cổ.'),
      t('You can read here all day.', 'Ở đây đọc cả ngày cũng được.', 'You take a book home, and then you bring it back.', 'Bạn mang sách về nhà, rồi mang trả.', 'I can see pink flowers.', 'Mình thấy hoa màu hồng.'),
    ],
    hard: [
      t('I could borrow something to read, if I had a card.', 'Có thẻ thì mình mượn được thứ để đọc.', 'A man asked me to speak softly.', 'Một ông bảo mình nói khẽ thôi.', 'Some of the pages in there have turned white.', 'Vài trang trong đó đã trắng chữ.'),
      t('I was corrected on my grammar before I had finished my question.', 'Mình chưa hỏi xong đã bị sửa ngữ pháp.', 'He apologised, and then he did it again.', 'Ông ấy xin lỗi, rồi lại sửa tiếp.', 'There are more stories in that building than people on this island.', 'Trong toà nhà đó nhiều truyện hơn cả số người trên đảo.'),
      t('If you are late bringing something back here, you pay a coin.', 'Trả đồ trễ ở đây là phải nộp một xu.', 'The quietest people in town seem to meet here.', 'Hình như người ít nói nhất phố đều tụ ở đây.', 'The front of the building has tall columns.', 'Mặt trước toà nhà có cột cao.'),
    ],
    want: l('I want to borrow a book.', 'Mình muốn mượn sách.'),
  },
  clock_tower: {
    name: 'the clock tower', vi: 'tháp đồng hồ',
    easy: [
      t('It says a quarter past nine.', 'Nó chỉ chín giờ mười lăm.', 'I am under a very tall tower.', 'Mình đứng dưới một toà tháp rất cao.', 'It has a big round face.', 'Nó có một mặt tròn lớn.'),
      t('I look up and I see the time.', 'Mình ngước lên thì thấy giờ.', 'But the time is wrong!', 'Nhưng giờ sai rồi!', 'An old man says: “Go away.”', 'Một ông lão nói: “Đi đi.”'),
      t('I can see two long hands, but no arms.', 'Mình thấy hai cái kim dài, như tay mà không có cánh tay.', 'They do not move.', 'Chúng không nhúc nhích.', 'I am in the old town.', 'Mình đang ở phố cổ.'),
    ],
    hard: [
      t('The hands above me have not moved all day.', 'Mấy cái kim trên đầu cả ngày không nhúc nhích.', 'An old man told me to go away.', 'Một ông lão bảo mình đi chỗ khác.', 'Anyone in town can look up here to check the time.', 'Ai trong phố cũng ngước lên đây xem giờ.'),
      t('It is right twice a day, which is better than nothing.', 'Mỗi ngày nó đúng được hai lần, còn hơn không.', 'The man below says it isn’t broken, but he won’t explain.', 'Ông đứng dưới bảo nó không hỏng, mà không chịu giải thích.', 'Tall, narrow houses stand a little way off.', 'Cách đó một quãng là mấy ngôi nhà cao, hẹp.'),
      t('I have been here an hour, and it is still a quarter past nine.', 'Mình ở đây một tiếng rồi mà vẫn chín giờ mười lăm.', 'I keep waiting for a bell that never rings.', 'Mình cứ chờ một hồi chuông mà nó chẳng bao giờ kêu.', 'If it fell, half the old town would be under it.', 'Nó mà đổ thì nửa phố cổ nằm bên dưới.'),
    ],
    want: l('I want to know what time it is.', 'Mình muốn biết mấy giờ rồi.'),
  },
  lighthouse: {
    name: 'the lighthouse', vi: 'ngọn hải đăng',
    easy: [
      t('There is a very tall tower with a light.', 'Có một tháp rất cao có đèn.', 'I can see the sea and big rocks.', 'Mình thấy biển và đá lớn.', 'The wind is strong here.', 'Ở đây gió mạnh.'),
      t('At night, ships look for this light.', 'Ban đêm, tàu thuyền tìm ánh đèn này.', 'It is far from the village.', 'Nó ở xa làng.', 'I can see a broken ship.', 'Mình thấy một con tàu vỡ.'),
      t('A woman lives here with a big lamp.', 'Một cô sống ở đây với một cái đèn lớn.', 'It is red and white.', 'Nó màu đỏ và trắng.', 'The sea is on three sides.', 'Ba phía đều là biển.'),
    ],
    hard: [
      t('At night this place tells ships where the danger is.', 'Ban đêm chỗ này báo cho tàu biết chỗ nguy hiểm.', 'There is a broken boat among the rocks.', 'Giữa đám đá có một con thuyền vỡ.', 'I climbed all the way to the far end of the island.', 'Mình leo tới tận đầu kia của đảo.'),
      t('Its keeper hardly speaks, and she weighs every word.', 'Người giữ nơi này rất ít nói, và cân nhắc từng chữ.', 'Without it, there would be more wrecks down there.', 'Không có nó thì dưới kia còn nhiều xác tàu hơn.', 'I can taste salt on my lips.', 'Mình nếm thấy vị muối trên môi.'),
      t('Sailors have been grateful for this place on many stormy nights.', 'Biết bao đêm bão, dân đi biển đã biết ơn nơi này.', 'I counted the stairs until I lost my breath.', 'Mình đếm bậc thang tới lúc hết hơi.', 'Any further and I would have to swim.', 'Đi thêm nữa thì phải bơi.'),
    ],
    want: l('I want to see the light that guides ships.', 'Mình muốn xem ngọn đèn dẫn đường cho tàu.'),
  },
};

export const LOST_PEOPLE = ['Mia', 'Leo', 'Nam', 'Ruby', 'Finn', 'Vy', 'Oscar', 'Hana'] as const;
