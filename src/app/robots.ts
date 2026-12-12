import type { MetadataRoute } from 'next';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://dosisup.vercel.app';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/intranet', '/intranet/', '/mypage', '/login', '/signup'],
    },
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
