import fs from 'fs';
import path from 'path';
// 키워드 페이지 — data/pages.json(3,000개) 한 개에 한 쪽, 주소 /<키워드의 띄어쓰기를 - 로>/ (2026-12-24 사용자 지시 "키워드 개수만큼").
// 글은 content/kw/<slug>.json(scripts/write_kw.md). 글이 있고 data/kw_open.json 에 공개일이 적힌 쪽만 열린다(scripts/kw_publish.py 가 하루 100개씩 적는다).
import pagesData from '../data/pages.json';
import openData from '../data/kw_open.json';
import { Doc, PLACES, Place, rotate, sideEnc, sideOpen, sidePath } from './data';
import { BRAND, CONTACT } from './site';

export interface Kw { no: number; kw: string; city: string; place: string; unit: string; word: string; mod: string; cat: string; vol: number | string | null; slug: string; cityKey: string; P: Place | null }
const OPENED = openData as Record<string, string>;
export const ALL_KW: Kw[] = (pagesData as unknown as Omit<Kw, 'slug' | 'cityKey' | 'P'>[]).map((p) => {
  const cityKey = p.city.split('(')[0];
  return { ...p, slug: p.kw.replace(/ /g, '-'), cityKey, P: PLACES[p.place] || PLACES[`${cityKey} ${p.place}`] || null };
});
const file = (slug: string) => path.join(process.cwd(), 'content', 'kw', `${slug}.json`);
export const kwDoc = (slug: string): Doc | null => (fs.existsSync(file(slug)) ? JSON.parse(fs.readFileSync(file(slug), 'utf-8')) : null);
export const OPEN_KW = ALL_KW.filter((k) => OPENED[k.slug] && fs.existsSync(file(k.slug)));
export const openedOn = (slug: string) => OPENED[slug];
const bySlug = new Map(OPEN_KW.map((k) => [k.slug, k]));
const dec = (s: string) => { try { return decodeURIComponent(s); } catch { return s; } };
export const getKw = (slug: string) => bySlug.get(dec(slug));
export const kwPath = (k: Kw) => `/${k.slug}/`;
export const kwEnc = (k: Kw) => `/${encodeURIComponent(k.slug)}/`;

// 묶음(작업 비교표·사진·작업 순서를 고르는 데 쓴다): 1 = 새는 곳을 찾아 고치는 일, 2 = 젖은 천장·벽을 되돌리는 일
export const kwBundle = (k: Kw) => (['누수 인테리어', '누수복구', '보험'].includes(k.cat) ? 2 : 1);
const CITY_ADMIN: Record<string, string> = { 용인: '용인시', 오산: '오산시', 동탄: '화성시' };
export const kwArea = (k: Kw) => (k.P ? k.P.admin : k.unit === '구' ? `경기도 ${k.place.replace('용인 ', '용인시 ').replace('화성 ', '화성시 ')}` : `경기도 ${CITY_ADMIN[k.cityKey]} ${k.place}`);

// title = `{키워드} {h1 수식어} | 상호`(40자 이하, 넘으면 상호를 뺀다 — seo-meta). description 45~80자
const FACT: Record<number, string> = { 1: '새는 곳부터 확인합니다.', 2: '말린 뒤 마감합니다.' };
export const kwMeta = (k: Kw, d: Doc) => {
  // 새 형식(2026-12-27 사용자 결정): 글에 desc 가 있으면 title = `키워드, 질문? 답`(h1sub 가 `질문? 답`), description = 그 글이 직접 쓴 desc
  if (d.desc) return { title: `${k.kw}, ${d.h1sub}`, description: d.desc };
  const head = `${k.kw} ${d.h1sub}`;
  const title = `${head} | ${BRAND}`.length <= 40 ? `${head} | ${BRAND}` : head;
  const tail = ` 문의 ${CONTACT.phone} ${BRAND}`;
  const full = `${head}. ${FACT[kwBundle(k)]}${tail}`;
  return { title, description: full.length <= 80 ? full : `${head}.${tail}` };
};

// 관련 링크 세 묶음(열린 쪽만): 같은 곳의 다른 키워드 · 같은 시의 다른 곳 같은 키워드 · 시 단위 같은 낱말
export const kwRelated = (k: Kw) => {
  const same = (x: Kw) => x.word === k.word && x.mod === k.mod && x.slug !== k.slug;
  return {
    samePlace: rotate(OPEN_KW.filter((x) => x.place === k.place && x.slug !== k.slug), k.slug).slice(0, 6),
    near: rotate(OPEN_KW.filter((x) => same(x) && x.cityKey === k.cityKey && x.unit !== '시'), k.slug).slice(0, 8),
    wider: OPEN_KW.filter((x) => x.word === k.word && x.unit === '시' && x.slug !== k.slug).slice(0, 4),
  };
};
// 경로: 홈 › 시 › 동 › 키워드 — 시·동 칸은 그곳의 B 글(/area/…)이 열려 있을 때만 둔다
export const kwCrumbs = (k: Kw) => {
  const city = PLACES[k.cityKey];
  const hub = (P: Place) => (sideOpen(P, 'B') ? [{ name: P.name, path: sideEnc(P, 'B'), href: sidePath(P, 'B') }] : []);
  return [{ name: '홈', path: '/' }, ...hub(city), ...(k.P && k.P.kind === '동' ? hub(k.P) : []), { name: k.kw, path: kwEnc(k) }];
};
