export async function isSetupComplete(database: Pick<D1Database, 'prepare'>): Promise<boolean> {
  try {
    const row = await database.prepare(
      "SELECT value FROM options WHERE name = 'emdash:setup_complete' AND EXISTS (SELECT 1 FROM users WHERE disabled = 0)"
    ).first<{ value: string }>();
    return !!row && [true, 'true'].includes(JSON.parse(row.value));
  } catch {
    // Database baru atau tidak tersedia tidak boleh membuka setup publik.
    return false;
  }
}

export async function matchesBootstrapToken(provided?: string, expected?: string): Promise<boolean> {
  if (!provided || !expected || provided.length > 256) return false;
  const digest = async (value: string) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)));
  const [a, b] = await Promise.all([digest(provided), digest(expected)]);
  let difference = 0;
  for (let i = 0; i < a.length; i++) difference |= a[i] ^ b[i];
  return difference === 0;
}
