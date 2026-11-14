/* One shared "has the visitor subscribed to @TRG_Megamii?" flag.
   Stored in localStorage (per device) and mirrored in memory so every
   component re-renders together the moment it flips. */

import { useSyncExternalStore } from 'react';

export const SUB_KEY = 'ogbaazigar_subscribed';
/* flag written before the brand rename — kept only so it can be carried over */
const LEGACY_SUB_KEY = 'bpmodsyt_subscribed';

const listeners = new Set();

function read() {
  try {
    if (localStorage.getItem(SUB_KEY) === '1') return true;
    if (localStorage.getItem(LEGACY_SUB_KEY) === '1') {
      localStorage.setItem(SUB_KEY, '1');
      localStorage.removeItem(LEGACY_SUB_KEY);
      return true;
    }
  } catch (_) {
    /* private mode / storage blocked — behave like "not subscribed" */
  }
  return false;
}

let snapshot = read();

function emit() {
  snapshot = read();
  listeners.forEach((l) => l());
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Remember, on this device only, that the visitor has subscribed. */
export function markSubscribed() {
  try {
    localStorage.setItem(SUB_KEY, '1');
    localStorage.removeItem(LEGACY_SUB_KEY);
  } catch (_) {}
  emit();
}

/** True once the visitor has confirmed a subscribe (remembered on this device). */
export function useSubscribed() {
  return useSyncExternalStore(
    subscribe,
    () => snapshot,
    () => snapshot,
  );
}
