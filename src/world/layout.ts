import { LEVELS, type Level, type SpotId, type ZoneId } from '../content/types';

export const ISLAND_RADIUS = 86;

export interface Zone { x: number; z: number; r: number; en: string; vi: string; need: number; level: Level; ground: number; }

export const ZONE_INFO: Record<ZoneId, Zone> = {
  harbor:     { x: 0,   z: 60,  r: 22, en: 'Harbour',    vi: 'Bến cảng',    need: 0,  level: 'PreA1', ground: 0xd9c08a },
  village:    { x: 0,   z: 17,  r: 21, en: 'Village',    vi: 'Làng',        need: 5,  level: 'A1',    ground: 0x8fc15c },
  farm:       { x: -44, z: 20,  r: 21, en: 'Farm',       vi: 'Nông trại',   need: 14, level: 'A2',    ground: 0xb7b94f },
  forest:     { x: 44,  z: 10,  r: 23, en: 'Forest',     vi: 'Rừng',        need: 26, level: 'B1',    ground: 0x4f9457 },
  town:       { x: -22, z: -34, r: 25, en: 'Old Town',   vi: 'Phố cổ',      need: 40, level: 'B1',    ground: 0xb9ad9a },
  lighthouse: { x: 32,  z: -48, r: 24, en: 'Lighthouse', vi: 'Hải đăng',    need: 56, level: 'C1',    ground: 0x8aa58f },
};

export const SPOT_POS: Record<SpotId, [number, number]> = {
  dock: [0, 72], boat: [10, 81], harbor_crates: [-11, 65], fish_stall: [12, 56],
  fountain: [0, 17], market_stall: [12, 22], cafe: [-13, 11], red_house: [-13, 29], blue_house: [13, 6], bench: [6, 29], well: [-4, 3],
  garden: [-41, 27], barn: [-53, 13], apple_tree: [-35, 11],
  forest_gate: [25, 15], campfire: [43, 8], old_bridge: [55, -3], pond: [46, 25],
  library: [-33, -30], clock_tower: [-16, -38], town_hall: [-30, -49],
  lighthouse: [39, -59], cliff: [49, -44], stone_circle: [21, -47],
};

export function zoneAt(x: number, z: number): ZoneId | null {
  for (const id of Object.keys(ZONE_INFO) as ZoneId[]) {
    const c = ZONE_INFO[id];
    if (Math.hypot(x - c.x, z - c.z) < c.r) return id;
  }
  return null;
}

/** A zone opens by restoring words on the island, or by testing in at its level. */
/** Words a tested player is taken to know: what the zones open to them would have asked for. */
const credit = (placed: Level | null) => (placed === null ? 0 : Math.max(0, ...Object.values(ZONE_INFO).filter((z) => LEVELS.indexOf(z.level) <= LEVELS.indexOf(placed)).map((z) => z.need)));

/** How many more words have to be woken before the zone opens; 0 when it is open. */
export const wordsTo = (id: ZoneId, awakened: number, placed: Level | null) => Math.max(0, ZONE_INFO[id].need - credit(placed) - awakened);

export const zoneUnlocked = (id: ZoneId, awakened: number, placed: Level | null) => wordsTo(id, awakened, placed) === 0;
