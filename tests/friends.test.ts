import { describe, expect, it } from 'vitest';
import { NPCS } from '../src/content/npcs';
import { QUESTS } from '../src/content/quests';
import { STORIES } from '../src/content/stories';
import { migrate, newSave } from '../src/core/save';
import { HOST, STORY_AT, hasNews, friendship, storiesOf } from '../src/game/friends';

describe('friendship with the islanders', () => {
  it('gives everyone three stories and somebody to play with', () => {
    for (const n of NPCS) {
      expect(STORIES.filter((s) => s.npc === n.id)).toHaveLength(STORY_AT.length);
      expect(Object.values(HOST)).toContain(n.id);
    }
    expect(new Set(STORIES.map((s) => s.id)).size).toBe(STORIES.length);
    for (const s of STORIES) {
      expect(new Set(s.options).size).toBe(3);
      expect(s.lines.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('opens stories one at a time as games and quests are done', () => {
    const s = newSave(), quests = QUESTS.filter((q) => q.npc === 'n_nana');
    expect(storiesOf(s, 'n_nana', QUESTS)).toEqual({ open: [], next: 2 });
    s.questsDone.push(quests[0].id);
    expect(storiesOf(s, 'n_nana', QUESTS).open).toHaveLength(1);
    expect(hasNews(s, 'n_nana', QUESTS)).toBe(true);
    s.friends.read.push('nana_1');
    expect(hasNews(s, 'n_nana', QUESTS)).toBe(false);
    s.friends.games.n_nana = 7;
    expect(friendship(s, 'n_nana', QUESTS)).toBe(9);
    expect(storiesOf(s, 'n_nana', QUESTS).next).toBeNull();
    expect(storiesOf(s, 'n_pip', QUESTS).open).toHaveLength(0);
  });

  it('reads saves from before friendships existed', () => {
    const old = JSON.parse(JSON.stringify(newSave()));
    delete old.friends;
    expect(migrate(old)!.friends).toEqual({ games: {}, read: [] });
  });
});
