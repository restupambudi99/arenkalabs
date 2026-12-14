import { getLiveCollection } from 'astro:content';
import { publicEntries } from './editorial.mjs';

export async function readEditorial() {
  // Jangan pakai getEmDashCollection: helper tersebut meminta draftRevisions
  // ketika editor sedang dalam edit mode. Loader langsung hanya membaca live.
  const read = async (type: 'templates' | 'guides') => {
    const result = await getLiveCollection('_emdash', {
      type, status: 'published', limit: 100, orderBy: { created_at: 'desc' },
    });
    if (result.error) throw result.error;
    return publicEntries(result.entries);
  };
  const [templates, guides] = await Promise.all([read('templates'), read('guides')]);
  return { version: 1, templates, guides, limitPerCollection: 100 };
}
