// "Lạc trong Sương": người lạc tả chỗ mình đứng. Không câu nào được gọi thẳng tên nơi đó,
// và mọi chi tiết phải có thật trên đảo (xem world/landmarks.ts).
import type { Line, SpotId } from './types';

export interface LostPlace {
  name: string;
  /** said up to A2 */
  easy: Line[];
  /** said from B1: longer and less direct */
  hard: Line[];
  /** asked for as a destination */
  want: Line;
}

const l = (en: string, vi: string): Line => ({ en, vi });

export const LOST_PLACES: Partial<Record<SpotId, LostPlace>> = {
  dock: {
    name: 'the dock',
    easy: [l('I can see boats.', 'Mình thấy thuyền.'), l('There is water on the left and on the right.', 'Bên trái và bên phải đều là nước.'), l('There is a big blue gate.', 'Có một cái cổng lớn màu xanh.')],
    hard: [l('I am standing on long wooden boards above the sea.', 'Mình đang đứng trên ván gỗ dài phía trên mặt biển.'), l('A large ship is waiting not far from me.', 'Một con tàu lớn đang đậu không xa.'), l('I walked under a blue gate to get here.', 'Mình đi qua một cái cổng xanh để tới đây.')],
    want: l('I want to go where the boats stop.', 'Mình muốn tới chỗ thuyền cập bến.'),
  },
  fish_stall: {
    name: 'the fish stall',
    easy: [l('I can smell fish.', 'Mình ngửi thấy mùi cá.'), l('A woman is selling things here.', 'Một cô đang bán hàng ở đây.'), l('I can see the sea, and an anchor.', 'Mình thấy biển và một cái mỏ neo.')],
    hard: [l('Someone here is shouting that everything is fresh.', 'Có người đang rao là đồ tươi lắm.'), l('I could buy my dinner, if I had any coins.', 'Mình mua được bữa tối, nếu có xu.'), l('There is an old anchor a few steps away.', 'Cách vài bước có một cái mỏ neo cũ.')],
    want: l('I want to buy something that swims.', 'Mình muốn mua thứ biết bơi.'),
  },
  fountain: {
    name: 'the fountain',
    easy: [l('I can see flowers all around me.', 'Quanh mình toàn là hoa.'), l('There are little flags over my head.', 'Trên đầu có những lá cờ nhỏ.'), l('Water is jumping into the air.', 'Nước đang phun lên trời.')],
    hard: [l('I am in the middle of the busiest square.', 'Mình đang ở giữa quảng trường đông nhất.'), l('Water keeps going up and falling down again.', 'Nước cứ bắn lên rồi rơi xuống.'), l('Somebody has planted flowers in every corner.', 'Góc nào cũng có người trồng hoa.')],
    want: l('I want to see water jump into the air.', 'Mình muốn xem nước phun lên trời.'),
  },
  well: {
    name: 'the well',
    easy: [l('I can see a round wall made of stone.', 'Mình thấy một bức tường tròn bằng đá.'), l('There is water deep down inside it.', 'Dưới sâu bên trong có nước.'), l('It has a little roof.', 'Nó có một cái mái nhỏ.')],
    hard: [l('People used to come here every morning with buckets.', 'Ngày trước sáng nào người ta cũng xách xô tới đây.'), l('If I drop a stone, I hear a splash far below.', 'Thả một hòn đá thì nghe tiếng tõm ở tít dưới.'), l('The stone ring in front of me is older than the houses.', 'Vòng đá trước mặt mình còn cổ hơn mấy ngôi nhà.')],
    want: l('I want to get water from under the ground.', 'Mình muốn lấy nước dưới lòng đất.'),
  },
  cafe: {
    name: 'the café',
    easy: [l('I can smell tea and cake.', 'Mình ngửi thấy mùi trà và bánh.'), l('A kind old woman works here.', 'Một bà cụ hiền làm việc ở đây.'), l('I am very hungry now.', 'Giờ mình đói quá.')],
    hard: [l('Someone inside is calling everyone “dear”.', 'Có người bên trong gọi ai cũng là “con”.'), l('Whatever is baking smells wonderful.', 'Không biết đang nướng gì mà thơm quá.'), l('I would sit down if I were not lost.', 'Không lạc thì mình đã ngồi xuống rồi.')],
    want: l('I want to drink something hot and eat cake.', 'Mình muốn uống gì nóng và ăn bánh.'),
  },
  barn: {
    name: 'the barn',
    easy: [l('I can see a big red building.', 'Mình thấy một toà nhà lớn màu đỏ.'), l('There is dry yellow grass on the ground.', 'Dưới đất có cỏ khô màu vàng.'), l('I can see animals near me.', 'Mình thấy con vật ở gần.')],
    hard: [l('The farmer keeps the tools in the building next to me.', 'Người nông dân cất đồ nghề trong toà nhà cạnh mình.'), l('Round bundles of hay are lying about.', 'Có mấy cuộn rơm tròn nằm rải rác.'), l('Something tall and grey stands behind it.', 'Phía sau nó có một thứ cao màu xám.')],
    want: l('I want to see where the farm keeps its tools.', 'Mình muốn xem nông trại cất đồ nghề ở đâu.'),
  },
  apple_tree: {
    name: 'the apple tree',
    easy: [l('I can see a tree with red fruit.', 'Mình thấy một cái cây quả đỏ.'), l('There are big orange pumpkins near me.', 'Gần mình có mấy quả bí cam to.'), l('I am on the farm.', 'Mình đang ở nông trại.')],
    hard: [l('I could pick my lunch from the branches above me.', 'Mình có thể hái bữa trưa trên cành ngay trên đầu.'), l('Somebody left large pumpkins a short walk away.', 'Ai đó để mấy quả bí to cách đây vài bước.'), l('The fruit up there is red and round.', 'Quả trên kia đỏ và tròn.')],
    want: l('I want to pick some red fruit.', 'Mình muốn hái quả đỏ.'),
  },
  campfire: {
    name: 'the campfire',
    easy: [l('It is warm here.', 'Ở đây ấm.'), l('I can see a small fire.', 'Mình thấy một đống lửa nhỏ.'), l('There are trees all around me.', 'Quanh mình toàn cây.')],
    hard: [l('I have been warming my hands for a while.', 'Mình hơ tay được một lúc rồi.'), l('The smoke goes up between the tall trees.', 'Khói bay lên giữa những cây cao.'), l('Someone who looks after the forest sits here.', 'Người trông rừng hay ngồi ở đây.')],
    want: l('I want to get warm in the forest.', 'Mình muốn sưởi ấm trong rừng.'),
  },
  old_bridge: {
    name: 'the old bridge',
    easy: [l('I can hear water under me.', 'Mình nghe tiếng nước ở dưới.'), l('I am standing on old wood.', 'Mình đang đứng trên gỗ cũ.'), l('I am in the forest.', 'Mình đang ở trong rừng.')],
    hard: [l('The boards make a noise when I move.', 'Mình cử động là ván kêu.'), l('A stream is running below my feet.', 'Một con suối chảy dưới chân mình.'), l('I have not decided which side to walk to.', 'Mình chưa biết nên đi sang bên nào.')],
    want: l('I want to cross the water near the forest.', 'Mình muốn qua khúc nước gần rừng.'),
  },
  library: {
    name: 'the library',
    easy: [l('There are many books here.', 'Ở đây nhiều sách.'), l('People are very quiet here.', 'Mọi người ở đây rất im lặng.'), l('I am in front of a big old building.', 'Mình đứng trước một toà nhà cổ lớn.')],
    hard: [l('A man asked me to speak softly.', 'Một ông bảo mình nói khẽ thôi.'), l('I could borrow something to read, if I had a card.', 'Có thẻ thì mình mượn được thứ để đọc.'), l('Some of the pages in there have turned white.', 'Vài trang trong đó đã trắng chữ.')],
    want: l('I want to borrow a book.', 'Mình muốn mượn sách.'),
  },
  clock_tower: {
    name: 'the clock tower',
    easy: [l('I am under a very tall tower.', 'Mình đứng dưới một toà tháp rất cao.'), l('It has a big round face.', 'Nó có một mặt tròn lớn.'), l('It says a quarter past nine.', 'Nó chỉ chín giờ mười lăm.')],
    hard: [l('The hands above me have not moved all day.', 'Mấy cái kim trên đầu cả ngày không nhúc nhích.'), l('An old man told me to go away.', 'Một ông lão bảo mình đi chỗ khác.'), l('Anyone in town can look up here to check the time.', 'Ai trong phố cũng ngước lên đây xem giờ.')],
    want: l('I want to know what time it is.', 'Mình muốn biết mấy giờ rồi.'),
  },
  lighthouse: {
    name: 'the lighthouse',
    easy: [l('I can see the sea and big rocks.', 'Mình thấy biển và đá lớn.'), l('There is a very tall tower with a light.', 'Có một tháp rất cao có đèn.'), l('The wind is strong here.', 'Ở đây gió mạnh.')],
    hard: [l('At night this place tells ships where the danger is.', 'Ban đêm chỗ này báo cho tàu biết chỗ nguy hiểm.'), l('There is a broken boat among the rocks.', 'Giữa đám đá có một con thuyền vỡ.'), l('I climbed all the way to the far end of the island.', 'Mình leo tới tận đầu kia của đảo.')],
    want: l('I want to see the light that guides ships.', 'Mình muốn xem ngọn đèn dẫn đường cho tàu.'),
  },
};

export const LOST_PEOPLE = ['Mia', 'Leo', 'Nam', 'Ruby', 'Finn', 'Vy', 'Oscar', 'Hana'] as const;
