// nostr-tools sends the CLOSE message asynchronously, after pending subscriptions open.
export async function releaseFeed(
  pool: { destroy(): void } | null,
  subscription: { close(reason?: string): void | Promise<void> } | null,
  reason: string,
) {
  try {
    await subscription?.close(reason);
  } catch {
    // A failed relay can already be offline. Always dispose the rest of the pool.
  } finally {
    pool?.destroy();
  }
}
