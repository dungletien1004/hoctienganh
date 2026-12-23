/**
 * Minimal pairs for sounds Vietnamese speakers commonly confuse, mostly final consonants,
 * which Vietnamese either lacks or does not release.
 */
export interface Pair { a: string; b: string; aVi: string; bVi: string; focus: string; tipVi: string;
  /** 1: plain to hear. 2: takes attention. 3: only the length of the vowel gives it away, and a computer voice hardly does it */
  ease: 1 | 2 | 3 }

const set = (focus: string, ease: 1 | 2 | 3, tipVi: string, list: [string, string, string, string][]): Pair[] =>
  list.map(([a, aVi, b, bVi]) => ({ a, aVi, b, bVi, focus, ease, tipVi }));

export const PAIRS: Pair[] = [
  ...set('s-z', 3, 'Âm cuối /s/ chỉ có hơi; /z/ làm rung cổ họng và nguyên âm trước nó dài hơn.', [
    ['rice', 'gạo, cơm', 'rise', 'tăng lên'], ['ice', 'nước đá', 'eyes', 'đôi mắt'], ['bus', 'xe buýt', 'buzz', 'tiếng vo ve'],
  ]),
  ...set('t-d', 3, 'Trước /d/ nguyên âm kéo dài hơn; trước /t/ nguyên âm ngắn và ngắt gọn.', [
    ['bat', 'con dơi', 'bad', 'xấu'], ['seat', 'chỗ ngồi', 'seed', 'hạt giống'], ['cart', 'xe đẩy', 'card', 'tấm thẻ'],
  ]),
  ...set('k-g', 3, 'Âm /g/ làm rung cổ họng, nguyên âm trước nó dài hơn /k/.', [
    ['back', 'phía sau', 'bag', 'cái túi'], ['pick', 'chọn', 'pig', 'con lợn'], ['lock', 'ổ khoá', 'log', 'khúc gỗ'],
  ]),
  ...set('final', 1, 'Đừng bỏ âm cuối: có hay không có phụ âm cuối là hai từ khác nhau.', [
    ['bee', 'con ong', 'beef', 'thịt bò'], ['tea', 'trà', 'team', 'đội'], ['car', 'ô tô', 'card', 'tấm thẻ'], ['buy', 'mua', 'bike', 'xe đạp'],
  ]),
  ...set('p-b', 1, '/p/ bật hơi mạnh, tay để trước miệng thấy gió; /b/ gần như không có hơi.', [
    ['pear', 'quả lê', 'bear', 'con gấu'], ['pin', 'cái ghim', 'bin', 'thùng rác'], ['pack', 'đóng gói', 'back', 'phía sau'],
  ]),
  ...set('sh-s', 1, '/ʃ/ (sh) tròn môi, nghe như “suỵt”; /s/ môi dẹt, hơi sắc hơn.', [
    ['she', 'cô ấy', 'see', 'nhìn thấy'], ['shell', 'vỏ sò', 'sell', 'bán'], ['shine', 'toả sáng', 'sign', 'biển hiệu'],
  ]),
  ...set('vowel', 2, '/ɪ/ ngắn và thả lỏng; /iː/ dài, môi kéo ngang.', [
    ['ship', 'con tàu', 'sheep', 'con cừu'], ['sit', 'ngồi', 'seat', 'chỗ ngồi'], ['fill', 'đổ đầy', 'feel', 'cảm thấy'], ['live', 'sống', 'leave', 'rời đi'],
  ]),
];
