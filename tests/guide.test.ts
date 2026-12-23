import { describe, expect, it } from 'vitest';
import { momoSays, type Moment } from '../src/ui/guide';
import { lost, newNudge } from '../src/game/nudge';

const at = (m: Partial<Moment>): Moment => ({ moved: true, touch: false, button: null, target: null, metres: 0, walking: false, choosing: false, ...m });

describe('the first steps', () => {
  it('teaches walking first, then the way, then the button', () => {
    expect(momoSays(at({ moved: false, target: 'Captain Marlo' }))!.text).toContain('Bấm chuột xuống đất');
    expect(momoSays(at({ moved: false, touch: true }))!.text).toContain('Chạm xuống đất');
    expect(momoSays(at({ target: 'Captain Marlo' }))).toMatchObject({ glow: 'go' });
    expect(momoSays(at({ target: 'Captain Marlo', button: '💬 Nói chuyện' }))).toMatchObject({ glow: 'button' });
  });
  it('says nothing when there is nothing to do', () => expect(momoSays(at({}))).toBeNull());
});

describe('noticing that somebody is lost', () => {
  it('waits while they get closer and helps once when they do not', () => {
    const n = newNudge();
    for (let d = 60; d > 20; d -= 4) expect(lost(n, 'boat', d, 5, 25)).toBe(false);
    expect(Array.from({ length: 10 }, () => lost(n, 'boat', 24, 5, 25)).filter(Boolean)).toHaveLength(1);
    expect(n.on).toBe(true);
  });
  it('starts again for another place', () => {
    const n = newNudge();
    for (let i = 0; i < 6; i++) lost(n, 'boat', 30, 5, 25);
    expect(lost(n, 'dock', 30, 5, 25)).toBe(false);
    expect(n.on).toBe(false);
  });
});
