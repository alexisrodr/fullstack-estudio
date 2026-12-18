import { sleep } from './sleep.js';

export interface FetchWithRetryOptions {
  retries?: number;
  timeoutMs?: number;
  backoffMs?: number;
}

class HttpError extends Error {
  constructor(
    public readonly status: number,
    public readonly retryable: boolean,
  ) {
    super(`HTTP ${status}`);
    this.name = 'HttpError';
  }
}

export async function fetchWithRetry<T = unknown>(
  url: string,
  { retries = 3, timeoutMs = 3000, backoffMs = 300 }: FetchWithRetryOptions = {},
): Promise<T> {
  const maxAttempts = retries + 1;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const res = await fetch(url, { signal: controller.signal });
      if (res.ok) return (await res.json()) as T;

      // 4xx no se reintenta
      throw new HttpError(res.status, res.status >= 500);
    } catch (e) {
      if (e instanceof HttpError && !e.retryable) throw e;
      lastError = e;
    } finally {
      clearTimeout(timer);
    }

    if (attempt < maxAttempts) {
      await sleep(backoffMs * 2 ** (attempt - 1)); // 300, 600, 1200...
    }
  }

  const causa =
    lastError instanceof Error
      ? lastError.name === 'AbortError'
        ? 'timeout'
        : lastError.message
      : String(lastError);

  throw new Error(`Falló tras ${maxAttempts} intentos: ${causa}`, { cause: lastError });
}