type CacheEntry = { expiresAt: number; value: unknown };

const CACHE_TTL_MS = 30_000;
const MAX_CACHE_ENTRIES = 256;

class ReadCache {
  private readonly entries = new Map<string, CacheEntry>();
  private readonly pending = new Map<string, Promise<unknown>>();
  private generation = 0;

  async getOrLoad<T>(key: string, load: () => Promise<T>): Promise<T> {
    const cached = this.entries.get(key);
    if (cached && cached.expiresAt > Date.now()) {
      this.entries.delete(key);
      this.entries.set(key, cached);
      return cached.value as T;
    }
    if (cached) this.entries.delete(key);

    const pending = this.pending.get(key);
    if (pending) return pending as Promise<T>;

    const requestGeneration = this.generation;
    const request = load().then((value) => {
      if (requestGeneration === this.generation) {
        this.entries.set(key, { value, expiresAt: Date.now() + CACHE_TTL_MS });
        if (this.entries.size > MAX_CACHE_ENTRIES) {
          const oldestKey = this.entries.keys().next().value;
          if (oldestKey !== undefined) this.entries.delete(oldestKey);
        }
      }
      return value;
    }).finally(() => {
      if (this.pending.get(key) === request) this.pending.delete(key);
    });

    this.pending.set(key, request);
    return request;
  }

  clear() {
    this.generation += 1;
    this.entries.clear();
    this.pending.clear();
  }
}

declare global {
  // Keep read results and in-flight DB requests across Next dev hot reloads.
  var tourismReadCache: ReadCache | undefined;
}

const readCache = globalThis.tourismReadCache ??= new ReadCache();

export function getCachedRead<T>(key: string, load: () => Promise<T>) {
  return readCache.getOrLoad(key, load);
}

export function invalidateCachedReads() {
  readCache.clear();
}
