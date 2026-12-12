import { beforeEach, describe, expect, it, vi } from 'vitest';
const mocks = vi.hoisted(() => ({ getSession: vi.fn(), getUser: vi.fn(), syncPlan: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { auth: { getSession: mocks.getSession, getUser: mocks.getUser } } }));
vi.mock('./cloud-sync', () => ({ syncPlan: mocks.syncPlan }));
import { savePlan } from './storage';
import type { WorkoutPlan } from './workout-generator';
const plan = { title: 'Treino', description: '', days: [], daysPerWeek: 3 } as WorkoutPlan;
beforeEach(() => { localStorage.clear(); vi.clearAllMocks(); });
describe('local saves use session ownership without repeated network identity reads', () => {
  it('saves locally and syncs only the current account', async () => {
    mocks.getSession.mockResolvedValue({ data: { session: { user: { id: 'account-a' } } } });
    savePlan(plan);
    await vi.waitFor(() => expect(mocks.syncPlan).toHaveBeenCalledWith(plan, 'account-a'));
    expect(mocks.getUser).not.toHaveBeenCalled();
    expect(JSON.parse(localStorage.getItem('fitforge_plan') || '{}').title).toBe('Treino');
  });
  it('never sends guest data to the account', async () => {
    localStorage.setItem('fitforge_guest_mode', '1');
    savePlan(plan);
    await new Promise(resolve => setTimeout(resolve, 10));
    expect(mocks.getSession).not.toHaveBeenCalled();
    expect(mocks.syncPlan).not.toHaveBeenCalled();
  });
  it('cancels a queued save when the account changes', async () => {
    mocks.getSession.mockResolvedValueOnce({ data: { session: { user: { id: 'account-a' } } } })
      .mockResolvedValueOnce({ data: { session: { user: { id: 'account-b' } } } });
    savePlan(plan);
    await vi.waitFor(() => expect(mocks.getSession).toHaveBeenCalledTimes(2));
    expect(mocks.syncPlan).not.toHaveBeenCalled();
  });
});
