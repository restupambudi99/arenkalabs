// Daftar field publik eksplisit: metadata pengguna/revisi tidak ikut keluar.
export function publicEntries(entries) {
  return entries.filter(({ data }) => data.status === 'published').map(({ id, data }) => ({
    id,
    slug: typeof data.slug === 'string' ? data.slug : id,
    title: typeof data.title === 'string' ? data.title : '',
    summary: typeof data.summary === 'string' ? data.summary : '',
    category: typeof data.category === 'string' ? data.category : '',
    body: typeof data.body === 'string' ? data.body : '',
  }));
}
