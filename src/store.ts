import { create } from 'zustand';
import { makeProfile, profileSchema, upgradeProfileRecord } from './core/progress';
import type { Profile } from './core/progress';
import { api } from './api';
export type SaveState = 'idle' | 'pending' | 'saving' | 'saved' | 'error';
type State = {
  profiles: Profile[];
  active: string;
  accountId: string | null;
  version: number;
  saveState: SaveState;
  saveError: string | null;
  storageError: boolean;
  patch: (change: Partial<Profile>) => void;
  hydrate: (profile: Profile, version: number) => void;
  clear: (suspend?: boolean) => void;
  importProgress: (profile: Profile) => void;
};
const preview = makeProfile('Preview learner');
const recovery = new Map<string, { profile: Profile; version: number }>();
const draftKey = (id: string) => `dsa-code-drafts-${id}`;
export function readDraftCache(id: string): Profile['drafts'] | null {
  try {
    const raw = JSON.parse(sessionStorage.getItem(draftKey(id)) ?? 'null');
    if (raw?.accountId !== id) return null;
    const parsed = profileSchema.shape.drafts.safeParse(raw.drafts);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
let mutation = 0,
  epoch = 0,
  timer: ReturnType<typeof setTimeout> | undefined,
  inflight: Promise<void> | undefined;
export const useStore = create<State>((set, get) => ({
  profiles: [preview],
  active: preview.id,
  accountId: null,
  version: 0,
  saveState: 'idle',
  saveError: null,
  storageError: false,
  patch: (change) => {
    const state = get(),
      profile = state.profiles[0];
    set({
      profiles: [{ ...profile, ...change, id: profile.id }],
      saveState: state.accountId ? 'pending' : 'idle',
      saveError: null,
    });
    if (state.accountId) {
      if (change.drafts)
        try {
          sessionStorage.setItem(
            draftKey(state.accountId),
            JSON.stringify({ accountId: state.accountId, drafts: get().profiles[0].drafts }),
          );
        } catch {}
      mutation++;
      clearTimeout(timer);
      timer = setTimeout(() => void flushProgress().catch(() => {}), 700);
    }
  },
  hydrate: (profile, version) => {
    epoch++;
    mutation = 0;
    clearTimeout(timer);
    const pending = recovery.get(profile.id);
    recovery.delete(profile.id);
    const draftCache = readDraftCache(profile.id);
    const cachedDrafts =
      draftCache && JSON.stringify(draftCache) !== JSON.stringify(profile.drafts);
    const restored =
      pending?.profile ??
      (cachedDrafts ? { ...profile, drafts: { ...profile.drafts, ...draftCache } } : profile);
    set({
      profiles: [restored],
      active: profile.id,
      accountId: profile.id,
      version: pending?.version ?? version,
      saveState: pending
        ? pending.version === version
          ? 'pending'
          : 'error'
        : cachedDrafts
          ? 'pending'
          : 'saved',
      saveError:
        pending && pending.version !== version
          ? 'This account changed elsewhere. Export this tab’s unsaved work before reloading.'
          : null,
    });
    if (pending?.version === version || (!pending && cachedDrafts))
      timer = setTimeout(() => void flushProgress().catch(() => {}), 700);
  },
  clear: (suspend = false) => {
    const current = get();
    if (current.accountId) {
      if (suspend && ['pending', 'saving', 'error'].includes(current.saveState))
        recovery.set(current.accountId, { profile: current.profiles[0], version: current.version });
      else {
        recovery.delete(current.accountId);
        try {
          sessionStorage.removeItem(draftKey(current.accountId));
        } catch {}
      }
    }
    epoch++;
    mutation = 0;
    clearTimeout(timer);
    const p = makeProfile('Preview learner');
    set({
      profiles: [p],
      active: p.id,
      accountId: null,
      version: 0,
      saveState: 'idle',
      saveError: null,
    });
    try {
      sessionStorage.removeItem('dsa-timer');
    } catch {}
  },
  importProgress: (profile) => {
    const p = get().profiles[0];
    const attempts = [...p.attempts];
    const signatures = new Set(
      attempts.map((a) => JSON.stringify([a.day, a.date, a.code, a.answers])),
    );
    for (const a of profile.attempts) {
      const key = JSON.stringify([a.day, a.date, a.code, a.answers]);
      if (!signatures.has(key)) {
        attempts.push({ ...a, id: crypto.randomUUID() });
        signatures.add(key);
      }
    }
    const mistakes = [
      ...p.mistakes,
      ...profile.mistakes.filter((m) => !p.mistakes.some((old) => old.id === m.id)),
    ];
    get().patch({
      ...profile,
      id: p.id,
      onboardingComplete: p.onboardingComplete,
      attempts,
      mistakes,
      notes: { ...p.notes, ...profile.notes },
      bookmarks: [...new Set([...p.bookmarks, ...profile.bookmarks])],
      status: { ...profile.status, ...p.status },
      sessions: [
        ...p.sessions,
        ...profile.sessions.filter(
          (s) => !p.sessions.some((old) => old.date === s.date && old.seconds === s.seconds),
        ),
      ],
    });
  },
}));
export async function loadProgress(accountId: string, isCurrent = () => true) {
  const data = await api<{ profile: unknown; version: number }>('/progress');
  const profile = profileSchema.parse(upgradeProfileRecord(data.profile));
  if (profile.id !== accountId)
    throw new Error('This learning record does not belong to your account.');
  if (isCurrent()) useStore.getState().hydrate(profile, data.version);
}
export async function flushProgress(): Promise<void> {
  clearTimeout(timer);
  if (inflight) {
    await inflight;
    if (useStore.getState().saveState === 'pending') return flushProgress();
    return;
  }
  const state = useStore.getState();
  if (!state.accountId || !['pending', 'error'].includes(state.saveState)) return;
  const snapshot = state.profiles[0],
    version = state.version,
    revision = mutation,
    startedEpoch = epoch;
  useStore.setState({ saveState: 'saving', saveError: null });
  inflight = (async () => {
    try {
      const result = await api<{ version: number }>('/progress', {
        method: 'PUT',
        body: { profile: snapshot, version },
      });
      if (epoch !== startedEpoch) return;
      if (mutation === revision)
        try {
          sessionStorage.removeItem(draftKey(snapshot.id));
        } catch {}
      useStore.setState({
        version: result.version,
        saveState: mutation === revision ? 'saved' : 'pending',
      });
    } catch (error) {
      if (epoch === startedEpoch)
        useStore.setState({ saveState: 'error', saveError: (error as Error).message });
      throw error;
    } finally {
      inflight = undefined;
    }
  })();
  await inflight;
  if (useStore.getState().saveState === 'pending') return flushProgress();
}
export const useProfile = () => useStore((s) => s.profiles[0]);
export function legacyProfiles(): Profile[] {
  try {
    const raw = localStorage.getItem('dsa-mastery-lab-v1');
    if (!raw) return [];
    const data = JSON.parse(raw);
    return (data.profiles ?? []).flatMap((p: unknown) => {
      const parsed = profileSchema.safeParse(upgradeProfileRecord(p));
      return parsed.success ? [parsed.data] : [];
    });
  } catch {
    return [];
  }
}
