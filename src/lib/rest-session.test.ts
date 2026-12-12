import { describe, expect, it } from 'vitest';
import { secondsLeft, startRest, readRest, REST_KEY } from './rest-session';
describe('rest across interruptions', () => {
  it('counts elapsed background time rather than counting interval ticks', () => {
    expect(secondsLeft({ id: 1, duration: '180s', deadline: 180000, remaining: 180, running: true }, 120000)).toBe(60);
  });
  it('never becomes negative after returning late', () => {
    expect(secondsLeft({ id: 1, duration: '60s', deadline: 60000, remaining: 60, running: true }, 90000)).toBe(0);
  });
  it('preserves paused time', () => {
    expect(secondsLeft({ id: 1, duration: '60s', deadline: 60000, remaining: 25, running: false }, 90000)).toBe(25);
  });
  it('restores the saved rest after a remount', () => {
    localStorage.removeItem(REST_KEY);
    const state = startRest('180s');
    expect(readRest()).toEqual(state);
    expect(state.remaining).toBe(180);
  });
});
