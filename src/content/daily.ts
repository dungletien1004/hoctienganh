import type { Level } from './types';

// Trò "Xếp nhóm" hằng ngày: 16 từ, 4 nhóm. Không từ nào được hợp hai nhóm trong cùng câu đố.
// Id đã phát hành thì không đổi; câu đố mới thêm với số tiếp theo của cấp đó.
export interface GroupPuzzle {
  id: string;
  level: Level;
  groups: { en: string; vi: string; words: [string, string, string, string] }[];
}

/** Meanings of the easy puzzle words that the island does not teach: up to A1 every card says what it is. */
export const BASKET_VI: Record<string, string> = {
  desk: 'bàn học', grape: 'quả nho', doll: 'búp bê', kite: 'con diều', robot: 'người máy', shoe: 'chiếc giày', lion: 'sư tử', tiger: 'con hổ', monkey: 'con khỉ', zebra: 'ngựa vằn', arm: 'cánh tay', toe: 'ngón chân',
  sunny: 'có nắng', rainy: 'có mưa', windy: 'có gió', cloudy: 'nhiều mây', garage: 'nhà để xe', knee: 'đầu gối', finger: 'ngón tay', onion: 'củ hành', cucumber: 'dưa chuột', bank: 'ngân hàng', park: 'công viên', sock: 'chiếc tất', skirt: 'chân váy', scarf: 'khăn quàng',
  supper: 'bữa khuya', football: 'bóng đá', tennis: 'quần vợt', golf: 'đánh gôn', rugby: 'bóng bầu dục', sofa: 'ghế sô-pha', wardrobe: 'tủ quần áo', shelf: 'cái kệ', shark: 'cá mập', whale: 'cá voi', crab: 'con cua', octopus: 'bạch tuộc',
  fork: 'cái nĩa', knife: 'con dao', ant: 'con kiến', fly: 'con ruồi', butterfly: 'con bướm', train: 'tàu hoả', plane: 'máy bay', taxi: 'xe taxi', ship: 'tàu thuỷ', piano: 'đàn piano', guitar: 'đàn ghi-ta', drum: 'cái trống', violin: 'đàn vĩ cầm', goat: 'con dê',
  maths: 'môn toán', history: 'môn lịch sử', art: 'môn mỹ thuật', science: 'môn khoa học', lake: 'cái hồ', wake: 'thức dậy', wash: 'rửa, giặt', purple: 'màu tím', twenty: 'hai mươi', thirty: 'ba mươi', forty: 'bốn mươi', uncle: 'chú, bác trai', aunt: 'cô, dì', cousin: 'anh chị em họ', grandma: 'bà',
  soap: 'xà phòng', towel: 'cái khăn tắm', toothbrush: 'bàn chải răng', shampoo: 'dầu gội', pear: 'quả lê', peach: 'quả đào', melon: 'quả dưa', circle: 'hình tròn', square: 'hình vuông', triangle: 'hình tam giác', warm: 'ấm', cool: 'mát',
};

export const GROUP_PUZZLES: GroupPuzzle[] = [
  {
    id: 'gp_prea1_01',
    level: 'PreA1',
    groups: [
      { en: 'Animals', vi: 'Con vật', words: ['cat', 'dog', 'cow', 'pig'] },
      { en: 'Colours', vi: 'Màu sắc', words: ['red', 'blue', 'green', 'black'] },
      { en: 'Parts of the body', vi: 'Bộ phận cơ thể', words: ['hand', 'nose', 'ear', 'leg'] },
      { en: 'School things', vi: 'Đồ dùng học tập', words: ['pen', 'book', 'desk', 'bag'] },
    ],
  },
  {
    id: 'gp_prea1_02',
    level: 'PreA1',
    groups: [
      { en: 'Numbers', vi: 'Số đếm', words: ['one', 'two', 'three', 'four'] },
      { en: 'Fruit', vi: 'Trái cây', words: ['apple', 'banana', 'mango', 'grape'] },
      { en: 'Family', vi: 'Gia đình', words: ['mum', 'dad', 'sister', 'brother'] },
      { en: 'Toys', vi: 'Đồ chơi', words: ['ball', 'doll', 'kite', 'robot'] },
    ],
  },
  {
    id: 'gp_prea1_03',
    level: 'PreA1',
    groups: [
      { en: 'Food', vi: 'Thức ăn', words: ['rice', 'bread', 'egg', 'cake'] },
      { en: 'Clothes', vi: 'Quần áo', words: ['hat', 'shirt', 'dress', 'shoe'] },
      { en: 'Things at home', vi: 'Đồ trong nhà', words: ['door', 'window', 'bed', 'chair'] },
      { en: 'Vehicles', vi: 'Xe cộ, tàu thuyền', words: ['car', 'bus', 'bike', 'boat'] },
    ],
  },
  {
    id: 'gp_prea1_04',
    level: 'PreA1',
    groups: [
      { en: 'Wild animals', vi: 'Thú hoang dã', words: ['lion', 'tiger', 'monkey', 'zebra'] },
      { en: 'Drinks', vi: 'Đồ uống', words: ['water', 'milk', 'juice', 'tea'] },
      { en: 'Actions', vi: 'Hành động', words: ['run', 'jump', 'swim', 'sing'] },
      { en: 'Parts of the body', vi: 'Bộ phận cơ thể', words: ['head', 'arm', 'eye', 'toe'] },
    ],
  },
  {
    id: 'gp_a1_01',
    level: 'A1',
    groups: [
      { en: 'Weather', vi: 'Thời tiết', words: ['sunny', 'rainy', 'windy', 'cloudy'] },
      { en: 'Parts of a house', vi: 'Các khu trong nhà', words: ['kitchen', 'bathroom', 'bedroom', 'garage'] },
      { en: 'Jobs', vi: 'Nghề nghiệp', words: ['teacher', 'doctor', 'farmer', 'driver'] },
      { en: 'Parts of the body', vi: 'Bộ phận cơ thể', words: ['mouth', 'knee', 'foot', 'finger'] },
    ],
  },
  {
    id: 'gp_a1_02',
    level: 'A1',
    groups: [
      { en: 'Vegetables', vi: 'Rau củ', words: ['carrot', 'potato', 'onion', 'cucumber'] },
      { en: 'Places in town', vi: 'Địa điểm trong phố', words: ['bank', 'park', 'school', 'museum'] },
      { en: 'Clothes', vi: 'Quần áo', words: ['coat', 'sock', 'skirt', 'scarf'] },
      { en: 'Feelings', vi: 'Cảm xúc', words: ['happy', 'sad', 'angry', 'tired'] },
    ],
  },
  {
    id: 'gp_a1_03',
    level: 'A1',
    groups: [
      { en: 'Meals', vi: 'Bữa ăn', words: ['breakfast', 'lunch', 'dinner', 'supper'] },
      { en: 'Sports', vi: 'Môn thể thao', words: ['football', 'tennis', 'golf', 'rugby'] },
      { en: 'Furniture', vi: 'Đồ nội thất', words: ['table', 'sofa', 'wardrobe', 'shelf'] },
      { en: 'Sea animals', vi: 'Động vật biển', words: ['shark', 'whale', 'crab', 'octopus'] },
    ],
  },
  {
    id: 'gp_a1_04',
    level: 'A1',
    groups: [
      { en: 'On the dinner table', vi: 'Đồ trên bàn ăn', words: ['spoon', 'fork', 'knife', 'plate'] },
      { en: 'Insects', vi: 'Côn trùng', words: ['ant', 'bee', 'fly', 'butterfly'] },
      { en: 'Size and length', vi: 'Kích thước, độ dài', words: ['big', 'small', 'long', 'short'] },
      { en: 'Ways to travel', vi: 'Phương tiện đi xa', words: ['train', 'plane', 'taxi', 'ship'] },
    ],
  },
  {
    id: 'gp_a1_05',
    level: 'A1',
    groups: [
      { en: 'Musical instruments', vi: 'Nhạc cụ', words: ['piano', 'guitar', 'drum', 'violin'] },
      { en: 'Farm animals', vi: 'Vật nuôi nông trại', words: ['horse', 'sheep', 'goat', 'duck'] },
      { en: 'School subjects', vi: 'Môn học', words: ['maths', 'history', 'art', 'science'] },
      { en: 'In nature', vi: 'Thiên nhiên', words: ['river', 'mountain', 'forest', 'lake'] },
    ],
  },
  {
    id: 'gp_a1_06',
    level: 'A1',
    groups: [
      { en: 'Daily routine verbs', vi: 'Động từ sinh hoạt', words: ['wake', 'wash', 'eat', 'sleep'] },
      { en: 'Colours', vi: 'Màu sắc', words: ['yellow', 'purple', 'pink', 'brown'] },
      { en: 'Tens', vi: 'Số tròn chục', words: ['ten', 'twenty', 'thirty', 'forty'] },
      { en: 'Relatives', vi: 'Họ hàng', words: ['uncle', 'aunt', 'cousin', 'grandma'] },
    ],
  },
  {
    id: 'gp_a1_07',
    level: 'A1',
    groups: [
      { en: 'In the bathroom', vi: 'Đồ trong phòng tắm', words: ['soap', 'towel', 'toothbrush', 'shampoo'] },
      { en: 'Fruit', vi: 'Trái cây', words: ['lemon', 'pear', 'peach', 'melon'] },
      { en: 'Shapes', vi: 'Hình khối', words: ['circle', 'square', 'triangle', 'star'] },
      { en: 'Temperature', vi: 'Nhiệt độ', words: ['hot', 'cold', 'warm', 'cool'] },
    ],
  },
  {
    id: 'gp_a2_01',
    level: 'A2',
    groups: [
      { en: 'At the airport', vi: 'Ở sân bay', words: ['passport', 'ticket', 'luggage', 'gate'] },
      { en: 'Health problems', vi: 'Vấn đề sức khỏe', words: ['cough', 'fever', 'headache', 'toothache'] },
      { en: 'Money verbs', vi: 'Động từ về tiền', words: ['buy', 'sell', 'pay', 'spend'] },
      { en: 'Landscapes', vi: 'Cảnh quan', words: ['beach', 'desert', 'island', 'valley'] },
    ],
  },
  {
    id: 'gp_a2_02',
    level: 'A2',
    groups: [
      { en: 'Personality', vi: 'Tính cách', words: ['kind', 'shy', 'funny', 'lazy'] },
      { en: 'Ways to cook', vi: 'Cách nấu', words: ['boil', 'fry', 'bake', 'grill'] },
      { en: 'Computer equipment', vi: 'Thiết bị máy tính', words: ['screen', 'keyboard', 'mouse', 'laptop'] },
      { en: 'Days around now', vi: 'Ngày quanh hiện tại', words: ['yesterday', 'today', 'tomorrow', 'tonight'] },
    ],
  },
  {
    id: 'gp_a2_03',
    level: 'A2',
    groups: [
      { en: 'Prepositions of place', vi: 'Giới từ chỉ vị trí', words: ['under', 'above', 'behind', 'between'] },
      { en: 'Materials', vi: 'Chất liệu', words: ['wood', 'glass', 'metal', 'plastic'] },
      { en: 'Jobs', vi: 'Nghề nghiệp', words: ['nurse', 'pilot', 'chef', 'dentist'] },
      { en: 'How often', vi: 'Tần suất', words: ['always', 'usually', 'sometimes', 'never'] },
    ],
  },
  {
    id: 'gp_a2_04',
    level: 'A2',
    groups: [
      { en: 'Containers', vi: 'Đồ đựng', words: ['bottle', 'jar', 'box', 'can'] },
      { en: 'At a hotel', vi: 'Ở khách sạn', words: ['reception', 'key', 'guest', 'lift'] },
      { en: 'Past tense verbs', vi: 'Động từ quá khứ', words: ['went', 'saw', 'took', 'made'] },
      { en: 'Camping things', vi: 'Đồ cắm trại', words: ['tent', 'torch', 'map', 'rope'] },
    ],
  },
  {
    id: 'gp_a2_05',
    level: 'A2',
    groups: [
      { en: 'Tools', vi: 'Dụng cụ', words: ['hammer', 'nail', 'drill', 'ladder'] },
      { en: 'Things you post', vi: 'Đồ gửi bưu điện', words: ['envelope', 'stamp', 'letter', 'parcel'] },
      { en: 'Organs', vi: 'Nội tạng', words: ['heart', 'brain', 'lung', 'stomach'] },
      { en: 'Ways to move', vi: 'Cách di chuyển', words: ['climb', 'crawl', 'dive', 'skate'] },
    ],
  },
  {
    id: 'gp_a2_06',
    level: 'A2',
    groups: [
      { en: 'Grand buildings', vi: 'Công trình lớn', words: ['castle', 'temple', 'palace', 'tower'] },
      { en: 'Natural disasters', vi: 'Thiên tai', words: ['storm', 'flood', 'earthquake', 'drought'] },
      { en: 'Animal sounds', vi: 'Tiếng con vật', words: ['bark', 'meow', 'moo', 'roar'] },
      { en: 'Shopping words', vi: 'Từ về mua sắm', words: ['price', 'sale', 'receipt', 'discount'] },
    ],
  },
  {
    id: 'gp_b1_01',
    level: 'B1',
    groups: [
      { en: 'Feelings', vi: 'Cảm xúc', words: ['anxious', 'proud', 'jealous', 'relieved'] },
      { en: 'Environment', vi: 'Môi trường', words: ['pollution', 'recycling', 'waste', 'energy'] },
      { en: 'Getting a job', vi: 'Xin việc', words: ['interview', 'salary', 'contract', 'applicant'] },
      { en: 'Kinds of thieves', vi: 'Các loại kẻ trộm cướp', words: ['thief', 'burglar', 'robber', 'pickpocket'] },
    ],
  },
  {
    id: 'gp_b1_02',
    level: 'B1',
    groups: [
      { en: 'Ways to speak', vi: 'Cách nói', words: ['whisper', 'shout', 'mutter', 'complain'] },
      { en: 'Ways to walk', vi: 'Cách đi', words: ['stroll', 'march', 'wander', 'limp'] },
      { en: 'Ways to look', vi: 'Cách nhìn', words: ['stare', 'glance', 'peek', 'gaze'] },
      { en: 'Ways to laugh or smile', vi: 'Cách cười', words: ['giggle', 'chuckle', 'grin', 'smirk'] },
    ],
  },
  {
    id: 'gp_b1_03',
    level: 'B1',
    groups: [
      { en: 'sun + ___', vi: 'sun + ___', words: ['flower', 'set', 'glasses', 'burn'] },
      { en: 'book + ___', vi: 'book + ___', words: ['shop', 'case', 'mark', 'worm'] },
      { en: 'rain + ___', vi: 'rain + ___', words: ['bow', 'coat', 'forest', 'water'] },
      { en: 'snow + ___', vi: 'snow + ___', words: ['man', 'ball', 'flake', 'board'] },
    ],
  },
  {
    id: 'gp_b1_04',
    level: 'B1',
    groups: [
      { en: 'Travel', vi: 'Du lịch', words: ['itinerary', 'accommodation', 'destination', 'souvenir'] },
      { en: 'Illness and healing', vi: 'Bệnh và hồi phục', words: ['symptom', 'injury', 'treatment', 'recovery'] },
      { en: 'At university', vi: 'Ở đại học', words: ['lecture', 'tuition', 'scholarship', 'assignment'] },
      { en: 'Weather words', vi: 'Từ về thời tiết', words: ['forecast', 'breeze', 'drizzle', 'fog'] },
    ],
  },
  {
    id: 'gp_b1_05',
    level: 'B1',
    groups: [
      { en: 'Very big', vi: 'Rất to', words: ['huge', 'enormous', 'massive', 'vast'] },
      { en: 'Small', vi: 'Nhỏ', words: ['tiny', 'little', 'miniature', 'compact'] },
      { en: 'Very good', vi: 'Rất tốt', words: ['superb', 'excellent', 'brilliant', 'fantastic'] },
      { en: 'Very bad', vi: 'Rất tệ', words: ['awful', 'terrible', 'dreadful', 'horrible'] },
    ],
  },
  {
    id: 'gp_b1_06',
    level: 'B1',
    groups: [
      { en: 'News media', vi: 'Báo chí', words: ['headline', 'article', 'journalist', 'broadcast'] },
      { en: 'Borrowing money', vi: 'Vay mượn', words: ['loan', 'mortgage', 'interest', 'debt'] },
      { en: 'Gardening', vi: 'Làm vườn', words: ['soil', 'seed', 'root', 'weed'] },
      { en: 'Kitchen appliances', vi: 'Thiết bị nhà bếp', words: ['oven', 'fridge', 'kettle', 'toaster'] },
    ],
  },
  {
    id: 'gp_b2_01',
    level: 'B2',
    groups: [
      { en: 'In court', vi: 'Ở tòa án', words: ['verdict', 'jury', 'witness', 'defendant'] },
      { en: 'Business', vi: 'Kinh doanh', words: ['merger', 'revenue', 'shareholder', 'invoice'] },
      { en: 'Science', vi: 'Khoa học', words: ['hypothesis', 'experiment', 'molecule', 'gravity'] },
      { en: 'Art', vi: 'Mỹ thuật', words: ['sculpture', 'portrait', 'canvas', 'gallery'] },
    ],
  },
  {
    id: 'gp_b2_02',
    level: 'B2',
    groups: [
      { en: 'Go up sharply', vi: 'Tăng mạnh', words: ['soar', 'surge', 'rocket', 'climb'] },
      { en: 'Go down', vi: 'Giảm', words: ['plunge', 'plummet', 'slump', 'dwindle'] },
      { en: 'Stay, continue', vi: 'Còn lại, kéo dài', words: ['remain', 'persist', 'linger', 'endure'] },
      { en: 'Keep changing', vi: 'Thay đổi liên tục', words: ['fluctuate', 'vary', 'waver', 'oscillate'] },
    ],
  },
  {
    id: 'gp_b2_03',
    level: 'B2',
    groups: [
      { en: 'Silent k', vi: 'Chữ k câm', words: ['knee', 'knife', 'knock', 'knot'] },
      { en: 'Silent b', vi: 'Chữ b câm', words: ['lamb', 'thumb', 'comb', 'crumb'] },
      { en: 'Silent w', vi: 'Chữ w câm', words: ['write', 'wrist', 'wrong', 'wrap'] },
      { en: 'Silent l', vi: 'Chữ l câm', words: ['calm', 'half', 'talk', 'walk'] },
    ],
  },
  {
    id: 'gp_c1_01',
    level: 'C1',
    groups: [
      { en: 'Talking a lot', vi: 'Nói nhiều', words: ['loquacious', 'garrulous', 'chatty', 'verbose'] },
      { en: 'Careful with money', vi: 'Tằn tiện, keo kiệt', words: ['miserly', 'frugal', 'thrifty', 'stingy'] },
      { en: 'Not changing your mind', vi: 'Bướng bỉnh', words: ['obstinate', 'headstrong', 'adamant', 'stubborn'] },
      { en: 'Lacking confidence', vi: 'Rụt rè', words: ['bashful', 'meek', 'diffident', 'timid'] },
    ],
  },
  {
    id: 'gp_c1_02',
    level: 'C1',
    groups: [
      { en: 'Praise', vi: 'Khen ngợi', words: ['laud', 'extol', 'commend', 'applaud'] },
      { en: 'Criticise', vi: 'Khiển trách', words: ['rebuke', 'chide', 'berate', 'censure'] },
      { en: 'Deceive', vi: 'Lừa gạt', words: ['dupe', 'swindle', 'hoodwink', 'beguile'] },
      { en: 'Calm someone down', vi: 'Xoa dịu', words: ['placate', 'appease', 'mollify', 'pacify'] },
    ],
  },
  {
    id: 'gp_c2_01',
    level: 'C2',
    groups: [
      { en: 'Lasting a short time', vi: 'Chóng qua', words: ['ephemeral', 'transient', 'fleeting', 'evanescent'] },
      { en: 'Hard to understand', vi: 'Khó hiểu, uyên áo', words: ['abstruse', 'recondite', 'arcane', 'esoteric'] },
      { en: 'Eager to fight', vi: 'Hung hăng', words: ['truculent', 'bellicose', 'pugnacious', 'belligerent'] },
      { en: 'Too eager to please', vi: 'Xu nịnh', words: ['obsequious', 'sycophantic', 'servile', 'fawning'] },
    ],
  },
  {
    id: 'gp_c2_02',
    level: 'C2',
    groups: [
      { en: 'Groups of animals: a ___', vi: 'Danh từ chỉ bầy (sư tử, quạ, cú, ngỗng)', words: ['pride', 'murder', 'parliament', 'gaggle'] },
      { en: 'Named after a person', vi: 'Đặt theo tên người', words: ['sandwich', 'boycott', 'silhouette', 'cardigan'] },
      { en: 'From Japanese', vi: 'Gốc tiếng Nhật', words: ['tsunami', 'karaoke', 'origami', 'bonsai'] },
      { en: 'Read the same backwards', vi: 'Đọc xuôi ngược như nhau', words: ['level', 'radar', 'civic', 'kayak'] },
    ],
  },
];
