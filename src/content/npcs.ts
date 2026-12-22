import type { Npc } from './types';

export const NPCS: Npc[] = [
  {
    id: 'n_marlo', name: 'Captain Marlo', roleVi: 'Lão lái phà', spot: 'dock',
    personality: 'Ít nói, cộc nhưng ấm áp. Nói câu ngắn, chậm. Giấu một chuyện về chuyến phà đêm mười năm trước.',
    greet: { en: 'Hello, young one.', vi: 'Chào cháu.' },
    look: { skin: '#c98e66', hair: '#d9d9d9', top: '#24476b', bottom: '#3a3a3a', hat: 'cap' },
  },
  {
    id: 'n_pip', name: 'Pip', roleVi: 'Cậu bé nhặt màu', spot: 'harbor_crates',
    personality: 'Lanh chanh, tò mò, hay đặt câu hỏi. Mơ làm thám tử. Vẽ mọi thứ vào cuốn sổ nhỏ.',
    greet: { en: 'Hi! Are you new here?', vi: 'Chào! Bạn mới đến hả?' },
    look: { skin: '#e8b48c', hair: '#5a3215', top: '#e2574c', bottom: '#2f5d8a', hat: 'cap' },
  },
  {
    id: 'n_suri', name: 'Suri', roleVi: 'Cô bán cá', spot: 'fish_stall',
    personality: 'Hoạt bát, nói to, tính toán nhanh, hay bớt giá cho người chịu nói tiếng Anh.',
    greet: { en: 'Fresh fish! Good morning!', vi: 'Cá tươi đây! Chào buổi sáng!' },
    look: { skin: '#a8714c', hair: '#1c1a1a', top: '#1f9e89', bottom: '#4b3a2a', hat: 'bun' },
  },
  {
    id: 'n_nana', name: 'Nana Bo', roleVi: 'Chủ quán cà phê', spot: 'cafe',
    personality: 'Hiền hậu, hay cho ăn, hay quên từ. Gọi mọi người là "dear". Nhớ mọi chuyện qua mùi bánh.',
    greet: { en: 'Come in, dear. Sit down.', vi: 'Vào đi con. Ngồi xuống nào.' },
    look: { skin: '#f0c8a4', hair: '#b8b8c0', top: '#b5577a', bottom: '#5b4a68', hat: 'bun' },
  },
  {
    id: 'n_rosa', name: 'Rosa', roleVi: 'Nông dân', spot: 'garden',
    personality: 'Thực tế, nhanh tay, nói thẳng. Thương con vật hơn thương người, nhưng không thú nhận.',
    greet: { en: 'Good, more hands! Can you help me?', vi: 'Tốt, thêm người làm! Giúp một tay được không?' },
    look: { skin: '#b97a50', hair: '#3b2314', top: '#6a8f3c', bottom: '#6b4f2f', hat: 'straw' },
  },
  {
    id: 'n_fern', name: 'Fern', roleVi: 'Người gác rừng', spot: 'campfire',
    personality: 'Trầm tĩnh, quan sát kỹ, thích câu đố. Không tin điều gì khi chưa thấy dấu vết.',
    greet: { en: 'Shh. Listen to the forest first.', vi: 'Suỵt. Hãy nghe rừng trước đã.' },
    look: { skin: '#8d5a3b', hair: '#20150e', top: '#2f5b3f', bottom: '#4a4132', hat: 'cap' },
  },
  {
    id: 'n_quill', name: 'Mr. Quill', roleVi: 'Thủ thư', spot: 'library',
    personality: 'Cầu kỳ, mê ngữ pháp, hay chữa lỗi người khác rồi xin lỗi. Giữ những trang sách đã trắng chữ.',
    greet: { en: 'Welcome. Please speak softly, though not too softly.', vi: 'Xin mời. Nói khẽ thôi, nhưng đừng khẽ quá.' },
    look: { skin: '#e6bd99', hair: '#4a4a4a', top: '#6b3e2e', bottom: '#2e2e3a' },
  },
  {
    id: 'n_odile', name: 'Mayor Odile', roleVi: 'Thị trưởng', spot: 'town_hall',
    personality: 'Chỉn chu, thận trọng, sợ làm dân hoang mang nên hay giấu tin xấu. Bị thuyết phục bằng lý lẽ.',
    greet: { en: 'I have five minutes. What can I do for you?', vi: 'Tôi có năm phút. Tôi giúp gì được?' },
    look: { skin: '#7a4a32', hair: '#14100e', top: '#4a3b78', bottom: '#22202c', hat: 'bun' },
  },
  {
    id: 'n_bram', name: 'Old Bram', roleVi: 'Thợ đồng hồ', spot: 'clock_tower',
    personality: 'Lầm lì, khéo tay. Đã tự tay dừng đồng hồ tháp lúc 9:15 và chưa cho ai biết vì sao.',
    greet: { en: 'The clock is not broken. Go away.', vi: 'Đồng hồ không hỏng. Đi đi.' },
    look: { skin: '#d6a57e', hair: '#eeeeee', top: '#5c5c52', bottom: '#33302b', hat: 'wizard' },
  },
  {
    id: 'n_ione', name: 'Ione', roleVi: 'Người giữ hải đăng', spot: 'lighthouse',
    personality: 'Sắc sảo, kiêu hãnh, cô độc. Từng nói năng rất đẹp, giờ chọn từng chữ vì sợ lời mình làm đau người khác.',
    greet: { en: 'Choose your words carefully. They last longer than you think.', vi: 'Hãy chọn lời cẩn thận. Chúng ở lại lâu hơn bạn tưởng.' },
    look: { skin: '#dcae8c', hair: '#6e6e78', top: '#1e3a4c', bottom: '#14202a' },
  },
];
