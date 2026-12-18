import { WritableSignal } from '@angular/core';

type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K];
};

function deepMerge<T>(target: T, patch: DeepPartial<T>): T {
  const result = { ...target } as Record<string, unknown>;

  for (const key in patch) {
    const value = patch[key] as unknown;
    if (value !== undefined && typeof value === 'object' && value !== null && !Array.isArray(value)) {
      result[key] = deepMerge((target as Record<string, unknown>)[key], value as DeepPartial<unknown>);
    } else if (value !== undefined) {
      result[key] = value;
    }
  }

  return result as T;
}

/** Holds a feature state in a signal: the signal form of the feature is built on it. */
export abstract class GenericFormStateService<T extends object> {
  protected abstract readonly _state: WritableSignal<T>;

  get state() {
    return this._state.asReadonly();
  }

  set(patch: DeepPartial<T>) {
    this._state.update((s) => deepMerge(s, patch));
  }
}
