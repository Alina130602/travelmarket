export async function retry<T>(
  fn: () => Promise<T>,
  options: { attempts?: number; delayMs?: number; label?: string } = {},
): Promise<T> {
  const attempts = options.attempts ?? 10;
  const delayMs = options.delayMs ?? 1000;
  const label = options.label ?? 'operation';

  let lastError: unknown;

  for (let i = 1; i <= attempts; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (i === attempts) break;
      const message =
        error instanceof Error ? error.message : String(error);
      console.warn(
        `[retry] ${label} failed (${i}/${attempts}): ${message}. Retry in ${delayMs}ms…`,
      );
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }

  throw lastError;
}
