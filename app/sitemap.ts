import type { MetadataRoute } from 'next';
import { SITE_URL, UPDATED, LIST } from '../lib/site';
import { openPlaces, sideEnc } from '../lib/data';
import { OPEN_KW, kwEnc } from '../lib/kw';

// 공개 값(data/open.json)이 true 인 글만. 여기 없는 페이지는 scripts/postbuild.py 가 out/ 에서 지운다(비공개 = 404).
// lastmod 는 자리표시 — postbuild 가 본문이 실제로 바뀐 날(data/lastmod.json)로 바꾼다
const MOD = new Date(UPDATED);
export default function sitemap(): MetadataRoute.Sitemap {
  const u = (path: string) => ({ url: `${SITE_URL}${path}`, lastModified: MOD });
  return [u('/'), u(LIST.A), u(LIST.B), u('/about/'), ...(['A', 'B'] as const).flatMap((s) => openPlaces(s).map((P) => u(sideEnc(P, s)))), ...OPEN_KW.map((k) => u(kwEnc(k)))];
}
