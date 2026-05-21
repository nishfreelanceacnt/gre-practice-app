import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/dashboard', '/test/', '/results/'],
    },
    sitemap: 'https://grepractice.study/sitemap.xml',
  };
}
