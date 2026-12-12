export const REST_KEY = 'fitforge_rest_session';
export interface RestSession { id: number; duration: string; deadline: number; remaining: number; running: boolean }
export function secondsLeft(session: RestSession, now = Date.now()) {
  return session.running ? Math.max(0, Math.ceil((session.deadline - now) / 1000)) : session.remaining;
}
export function readRest(): RestSession | null {
  try {
    const value = JSON.parse(localStorage.getItem(REST_KEY) || 'null');
    return value && typeof value.deadline === 'number' && typeof value.remaining === 'number' && typeof value.duration === 'string' && typeof value.id === 'number' ? value : null;
  } catch { return null; }
}
export function startRest(duration: string): RestSession {
  const remaining = Math.max(1, parseInt(duration, 10) || 60);
  const state = { id: Date.now(), duration, remaining, running: true, deadline: Date.now() + remaining * 1000 };
  localStorage.setItem(REST_KEY, JSON.stringify(state));
  return state;
}
