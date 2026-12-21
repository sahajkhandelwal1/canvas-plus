// Excerpt from Canvas Plus (simplified for the showcase). © Sahaj Khandelwal. All rights reserved.
//
// Share in-flight requests, then briefly reuse successful results when the
// student returns to a course. Failures are evicted so the next call retries,
// and partial results are never cached.

const CACHE_MS = 60_000

export function createCache(signal) {
  const cache = new Map()

  return function load(key, fetchData) {
    if (signal.aborted) return Promise.reject(signal.reason)

    const cached = cache.get(key)
    if (cached && cached.expires > Date.now()) return cached.promise

    // Expires "never" while in flight, so concurrent callers share one request.
    const entry = { expires: Infinity }
    entry.promise = fetchData().then(
      (data) => {
        entry.expires = data?.partial ? 0 : Date.now() + CACHE_MS
        return data
      },
      (error) => {
        cache.delete(key)
        throw error
      },
    )
    cache.set(key, entry)
    return entry.promise
  }
}
