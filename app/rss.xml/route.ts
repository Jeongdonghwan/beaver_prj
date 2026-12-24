// out/rss.xml — 네이버 서치어드바이저 제출용. site-launch RSS 표준: 글 없는 사이트 = 페이지 앞 50개·본문 전체
import { SITE_URL, SITE_NAME, AREAS, UPDATED } from '../../lib/site';
import { ALL, Doc, abDoc, bundleOf, sideEnc, sideOpen } from '../../lib/data';
import { abMeta } from '../../lib/meta';
import { OPEN_KW, kwDoc, kwEnc, kwMeta, openedOn } from '../../lib/kw';

export const dynamic = 'force-static';
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const item = (title: string, link: string, desc: string) => `<item><title>${esc(title)}</title><link>${link}</link><description>${esc(desc)}</description><guid isPermaLink="true">${link}</guid><pubDate>${new Date(`${UPDATED}T09:00:00+09:00`).toUTCString()}</pubDate></item>`;

export function GET() {
  // 본문 전체 = 화면 순서대로 도입 → 핵심 요약 → 번호 절 → FAQ(질문+답)
  const body = (d: Doc) => [d.lead, '핵심 요약', d.summary, ...d.sections.flatMap((x) => [x.h, x.p]), ...d.faq.flatMap((x) => [x.q, x.a])].join('\n');
  // 같은 지역의 A·B 를 번갈아 — 50편이면 A 25 · B 25
  // 키워드 글은 새로 열린 날 순서로 앞에(하루 100편씩 열린다) — 모두 합쳐 50편
  const kws = [...OPEN_KW].sort((a, b) => openedOn(b.slug).localeCompare(openedOn(a.slug))).slice(0, 50).map((k) => item(kwMeta(k, kwDoc(k.slug)!).title, `${SITE_URL}${kwEnc(k)}`, body(kwDoc(k.slug)!)));
  const items = [...kws, ...ALL.flatMap((P) => (['A', 'B'] as const).filter((s) => sideOpen(P, s)).map((s) => item(abMeta(P, bundleOf(P, s)).title, `${SITE_URL}${sideEnc(P, s)}`, body(abDoc(P, s)!))))].slice(0, 50);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>${esc(SITE_NAME)}</title><link>${SITE_URL}/</link><description>${esc(`${AREAS.join('·')} 누수탐지·누수공사·누수복구·누수도배 ${SITE_NAME}`)}</description><language>ko</language>
${items.join('\n')}
</channel></rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
