import type { MetadataRoute } from 'next';
import { SITE_URL } from '../lib/site';

// Sitemap 줄은 sitemap.xml 하나(scripts/postbuild.py 가 다시 쓴다)
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: '*', allow: '/', disallow: ['/*?_rsc=', '/*/index.txt'] }], sitemap: `${SITE_URL}/sitemap.xml` };
}
