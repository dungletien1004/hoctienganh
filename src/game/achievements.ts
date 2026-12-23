import { ZONES } from '../content/types';
import { WORDS } from '../content/words';
import type { SaveData } from '../core/save';
import { stage } from '../learning/srs';
import { ZONE_INFO } from '../world/layout';

export interface Badge { id: string; icon: string; name: string; how: string; done: (s: SaveData) => boolean; }

const strong = (s: SaveData) => Object.keys(s.cards).filter((id) => stage(s.cards, id) >= 3).length;
const count = (id: string, icon: string, name: string, how: string, get: (s: SaveData) => number, need: number): Badge =>
  ({ id, icon, name, how, done: (s) => get(s) >= need });

export const BADGES: Badge[] = [
  count('word1', '🌱', 'Từ đầu tiên', 'Đánh thức 1 từ', (s) => s.awakened.length, 1),
  count('word10', '🌿', 'Người gọi màu', 'Đánh thức 10 từ', (s) => s.awakened.length, 10),
  count('word40', '🌳', 'Người giữ chữ', 'Đánh thức 40 từ', (s) => s.awakened.length, 40),
  count('quest1', '📜', 'Người được việc', 'Xong 1 nhiệm vụ', (s) => s.questsDone.length, 1),
  count('quest10', '🏅', 'Bạn của làng', 'Xong 10 nhiệm vụ', (s) => s.questsDone.length, 10),
  count('job5', '🍽️', 'Nhân viên chăm chỉ', 'Làm 5 ca việc', (s) => s.shifts, 5),
  count('job25', '👔', 'Quản lý ca', 'Làm 25 ca việc', (s) => s.shifts, 25),
  count('page1', '📄', 'Người đọc', 'Tìm và đọc 1 trang sách thất lạc', (s) => s.pages.length, 1),
  count('page12', '📚', 'Người chép sử', 'Sưu tầm 12 trang', (s) => s.pages.length, 12),
  count('day3', '📆', 'Đều đặn', 'Ghé đảo 3 ngày', (s) => s.streak.days, 3),
  count('day30', '🗓️', 'Cư dân', 'Ghé đảo 30 ngày', (s) => s.streak.days, 30),
  count('memory20', '🧠', 'Nhớ lâu', '20 mục nhớ vững (ôn cách ngày)', strong, 20),
  count('memory100', '💎', 'Trí nhớ ngọc', '100 mục nhớ vững', strong, 100),
  ...ZONES.map((z): Badge => ({ id: `boss_${z}`, icon: '🛡️', name: `Giải phóng ${ZONE_INFO[z].vi}`, how: `Đánh thức phần lớn từ ở ${ZONE_INFO[z].vi} rồi thắng Sương Chúa`, done: (s) => s.badges.includes(`boss_${z}`) })),
  ...ZONES.map((z): Badge => ({ id: `gold_${z}`, icon: '🌟', name: `${ZONE_INFO[z].vi} rực rỡ`, how: `Nhớ vững mọi từ ở ${ZONE_INFO[z].vi} (ôn cách ngày)`,
    done: (s) => WORDS.every((w) => w.zone !== z || stage(s.cards, w.id) >= 3) })),
];

/** Adds newly earned badges to the save and returns them. */
export function award(s: SaveData): Badge[] {
  const fresh = BADGES.filter((b) => !s.badges.includes(b.id) && b.done(s));
  s.badges.push(...fresh.map((b) => b.id));
  return fresh;
}
