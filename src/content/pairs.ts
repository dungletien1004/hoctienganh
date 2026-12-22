/**
 * Minimal pairs for sounds Vietnamese speakers commonly confuse, mostly final consonants,
 * which Vietnamese either lacks or does not release.
 */
export interface Pair { a: string; b: string; aVi: string; bVi: string; focus: string; tipVi: string; }

const set = (focus: string, tipVi: string, list: [string, string, string, string][]): Pair[] =>
  list.map(([a, aVi, b, bVi]) => ({ a, aVi, b, bVi, focus, tipVi }));

export const PAIRS: Pair[] = [
  ...set('s-z', 'Âm cuối /s/ chỉ có hơi; /z/ làm rung cổ họng và nguyên âm trước nó dài hơn.', [
    ['rice', 'gạo, cơm', 'rise', 'tăng lên'], ['ice', 'nước đá', 'eyes', 'đôi mắt'], ['bus', 'xe buýt', 'buzz', 'tiếng vo ve'],
  ]),
  ...set('t-d', 'Trước /d/ nguyên âm kéo dài hơn; trước /t/ nguyên âm ngắn và ngắt gọn.', [
    ['bat', 'con dơi', 'bad', 'xấu'], ['seat', 'chỗ ngồi', 'seed', 'hạt giống'], ['cart', 'xe đẩy', 'card', 'tấm thẻ'],
  ]),
  ...set('k-g', 'Âm /g/ làm rung cổ họng, nguyên âm trước nó dài hơn /k/.', [
    ['back', 'phía sau', 'bag', 'cái túi'], ['pick', 'chọn', 'pig', 'con lợn'], ['lock', 'ổ khoá', 'log', 'khúc gỗ'],
  ]),
  ...set('final', 'Đừng bỏ âm cuối: có hay không có phụ âm cuối là hai từ khác nhau.', [
    ['bee', 'con ong', 'beef', 'thịt bò'], ['tea', 'trà', 'team', 'đội'], ['car', 'ô tô', 'card', 'tấm thẻ'], ['boa', 'con trăn', 'boat', 'con thuyền'],
  ]),
  ...set('vowel', '/ɪ/ ngắn và thả lỏng; /iː/ dài, môi kéo ngang.', [
    ['ship', 'con tàu', 'sheep', 'con cừu'], ['sit', 'ngồi', 'seat', 'chỗ ngồi'], ['fill', 'đổ đầy', 'feel', 'cảm thấy'], ['live', 'sống', 'leave', 'rời đi'],
  ]),
];
