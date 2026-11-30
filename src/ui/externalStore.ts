import { useSyncExternalStore } from 'react';

/** A small observable state object for the UI: a snapshot, partial updates, listeners and a React hook. */
export interface ExternalStore<T> {
  get: () => T;
  /** merges `patch` into a new snapshot and notifies every listener */
  set: (patch: Partial<T>) => void;
  subscribe: (listener: () => void) => () => void;
  /** React hook: re-renders on every change */
  use: () => T;
}

export function externalStore<T extends object>(initial: T): ExternalStore<T> {
  let state = initial;
  const listeners = new Set<() => void>();
  const get = (): T => state;
  const subscribe = (l: () => void): (() => void) => { listeners.add(l); return () => listeners.delete(l); };
  return {
    get,
    set(patch) { state = { ...state, ...patch }; listeners.forEach((l) => l()); },
    subscribe,
    use: () => useSyncExternalStore(subscribe, get),
  };
}
