// title·description — seo-meta 규칙: 지역 + 검색되는 말(키워드 엑셀의 단어만). 글 title ≤40자, 목록·홈 title 36~40자, description 72~80자.
import { Place, label, region } from './data';
import { BRAND, CONTACT } from './site';

// 앞에서부터 들어가는 단어를 넣되(hi 이하), lo 에 못 미치면 남은 단어 가운데 맞는 것을 더 넣는다
function fill(head: string, words: string[], tail: string, lo: number, hi: number, min: number): string {
  let best = '';
  for (let skip = 0; skip < 6; skip++) {
    const ws: string[] = [];
    const len = () => `${head} ${ws.join('·')}${tail}`.length;
    words.forEach((w, i) => { if (i >= min && i < min + skip) return; ws.push(w); if (len() > hi) ws.pop(); });
    const s = `${head} ${ws.join('·')}${tail}`;
    if (ws.length >= min && s.length > best.length) best = s;
    if (best.length >= lo) break;
  }
  return best;
}
export const desc = (regions: string, words: string[], fact: string) => fill(regions, words, `. ${fact} 문의 ${CONTACT.phone} ${BRAND}`, 72, 80, 3);
// 메타 키워드: 상호 맨 앞, 쉼표+띄어쓰기, 전체 76자 이하 — 넘치면 검색어를 뒤에서부터 뺀다
export const kwJoin = (words: string[], regions: string[]) => { const w = [...words]; let s = ''; do { s = [BRAND, ...w, ...regions].join(', '); w.pop(); } while (s.length > 76 && w.length); return s; };

// 키워드 묶음(2026-12-23 확정) — 묶음 1 = 새는 곳을 찾아 고치는 일, 묶음 2 = 젖은 천장·벽을 되돌리는 일. title 에는 앞 3개
export const BUNDLE: Record<number, string[]> = {
  1: ['누수탐지', '누수공사', '화장실누수', '천장누수'],
  2: ['누수', '누수도배', '누수인테리어', '누수복구', '천장도배'],
};
const MORE: Record<number, string[]> = { 1: ['욕실누수', '베란다누수', '배관누수', '방수공사'], 2: ['누수원상복구', '천장누수복구', '누수보험'] };
const FACT: Record<number, string> = { 1: '새는 곳부터 확인합니다.', 2: '말린 뒤 도배로 마감합니다.' };
export const abMeta = (P: Place, bundle: number) => {
  const ws = BUNDLE[bundle];
  return { title: `${label(P)} ${ws.slice(0, 3).join('·')} | ${BRAND}`,
    description: desc(region(P), [...ws, ...MORE[bundle]], FACT[bundle]),
    keywords: kwJoin([...ws, ...MORE[bundle], ...BUNDLE[3 - bundle]], [...new Set([P.city, P.name])]) };
};
