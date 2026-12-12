import type { MetadataRoute } from 'next';
import { getActiveBoards } from '@/lib/boards-server';

export const dynamic = 'force-dynamic';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://dosisup.vercel.app';

const STATIC_PATHS = [
  '/',
  '/about',
  '/ci',
  '/programs',
  '/events',
  '/membership',
  '/boards',
  '/privacy',
  '/terms',
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = STATIC_PATHS.map((path) => ({
    url: `${BASE_URL}${path}`,
    lastModified: now,
    changeFrequency: path === '/' ? 'daily' : 'weekly',
    priority: path === '/' ? 1 : 0.7,
  }));

  try {
    const boards = await getActiveBoards();
    for (const b of boards) {
      if (b.read_scope !== 'public') continue;
      entries.push({
        url: `${BASE_URL}/boards/${b.slug}`,
        lastModified: now,
        changeFrequency: 'daily',
        priority: 0.7,
      });
    }
  } catch {
    // DB 미연결 시 기본 공개 경로만 반환
  }

  return entries;
}
