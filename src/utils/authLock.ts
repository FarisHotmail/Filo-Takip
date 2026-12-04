import type { EditActor } from '../types/tracking';

const SESSION_UNLOCK_KEY = 'filo_takip_edit_unlocked_v1';
const SESSION_ACTOR_KEY = 'filo_takip_edit_actor_v1';

export function resolveEditActor(input: string): EditActor | null {
  const normalized = input.trim().toUpperCase();
  if (normalized === 'ENLOG') return 'ENLOG';
  if (normalized === 'FASDAT') return 'FASDAT';
  return null;
}

export function verifyEditPin(input: string): boolean {
  return resolveEditActor(input) !== null;
}

export function isSessionUnlocked(): boolean {
  try {
    return window.sessionStorage.getItem(SESSION_UNLOCK_KEY) === '1';
  } catch {
    return false;
  }
}

export function getSessionActor(): EditActor | null {
  try {
    const raw = window.sessionStorage.getItem(SESSION_ACTOR_KEY);
    if (raw === 'ENLOG' || raw === 'FASDAT') return raw;
    return null;
  } catch {
    return null;
  }
}

export function setSessionUnlocked(unlocked: boolean, actor?: EditActor): void {
  try {
    if (unlocked && actor) {
      window.sessionStorage.setItem(SESSION_UNLOCK_KEY, '1');
      window.sessionStorage.setItem(SESSION_ACTOR_KEY, actor);
    } else if (!unlocked) {
      window.sessionStorage.removeItem(SESSION_UNLOCK_KEY);
      window.sessionStorage.removeItem(SESSION_ACTOR_KEY);
    }
  } catch {
    // Ignore storage errors in restricted contexts
  }
}
