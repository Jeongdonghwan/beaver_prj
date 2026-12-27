import fs from 'fs';
import path from 'path';
// 데이터 로더 — places.json(지역 50곳: 시·생활권 5 + 동·읍면 45), ab.json(A·B 묶음 배정), open.json(공개 값), cases.json(사진). 빌드 전용.
import placesData from '../data/places.json';
import casesData from '../data/cases.json';
import openData from '../data/open.json';
import abData from '../data/ab.json';

export interface Apt { count: number; hh: number; oldest: number; newest: number; since2015: number; before2005: number; maxFloor: number;
  top: { name: string; year: number; hh: number; floor: number; dong: string }[] }
export interface HH { total: number; one: number; family: number; units: string[] }
// seg = 주소 칸(['용인'], ['용인','기흥'], ['용인','구갈동']). kind '시' = 용인·오산·동탄(그 아래 곳들의 허브를 겸한다)
export interface Place { key: string; name: string; city: string; kind: '시' | '동'; parent: string; admin: string; off: string; note: string; seg: string[]; apt: Apt | null; hh: HH | null }
export interface Case { id: string; space: string; w: number; h: number }
export interface Doc { h1sub: string; desc?: string; summary: string; lead: string; sections: { h: string; p: string }[]; faq: { q: string; a: string }[] }

export const PLACES = placesData.places as unknown as Record<string, Place>;
export const ALL = Object.values(PLACES);
export const CASES = casesData.cases as Case[];
// 공개 여부 값(data/open.json) — 주소마다 true/false. true 인 것만 빌드·링크·사이트맵에 들어간다. 홈과 두 목록은 늘 공개
const OPEN = openData as Record<string, boolean>;
export const pub = (p: string) => OPEN[p] === true;

// 같은 지역에 글 두 편. A = /environ/<칸…>(끝 / 없음), B = /area/<칸…>/. data/ab.json 의 a = A 쪽 키워드 묶음(1|2), B 는 반대 묶음.
// 글은 content/ab/<지역 키의 띄어쓰기를 - 로>-<묶음>.json
export type Side = 'A' | 'B';
const AB = (abData as unknown as { place: Record<string, { a: number }> }).place;
export const bundleOf = (P: Place, side: Side) => (side === 'A' ? AB[P.key].a : 3 - AB[P.key].a);
export const sidePath = (P: Place, side: Side) => (side === 'A' ? `/environ/${P.seg.join('/')}` : `/area/${P.seg.join('/')}/`);
export const sideEnc = (P: Place, side: Side) => { const s = P.seg.map(encodeURIComponent).join('/'); return side === 'A' ? `/environ/${s}` : `/area/${s}/`; };
export const abDoc = (P: Place, side: Side): Doc | null => {
  const f = path.join(process.cwd(), 'content', 'ab', `${P.key.replace(/ /g, '-')}-${bundleOf(P, side)}.json`);
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf-8')) : null;
};
export const sideOpen = (P: Place, side: Side) => pub(sidePath(P, side)) && !!abDoc(P, side);
export const openPlaces = (side: Side) => ALL.filter((P) => sideOpen(P, side));
const dec = (s: string) => { try { return decodeURIComponent(s); } catch { return s; } };
export const bySeg = (seg: string[]) => ALL.find((P) => P.seg.join('/') === seg.map(dec).join('/'));
// 글에 쓰는 지역 이름("용인", "용인 기흥", "용인 구갈동")과 행정구역("용인시 기흥구 구갈동")
export const label = (P: Place) => (P.kind === '시' ? P.name : `${P.city} ${P.name}`);
export const region = (P: Place) => P.admin.replace('경기도 ', '').replace(' 일대', '');

const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h;
};
export const rotate = <T,>(arr: T[], seed: string): T[] => {
  if (!arr.length) return arr;
  const k = hash(`beaver::${seed}`) % arr.length;
  return [...arr.slice(k), ...arr.slice(0, k)];
};
// 이어서 볼 곳 — 시 글은 그 시의 열린 곳 전부(허브), 동 글은 같은 시의 다른 열린 곳 n개
export const below = (P: Place, side: Side, n = 8) => {
  const xs = openPlaces(side).filter((x) => x.city === P.city && x.kind === '동' && x.key !== P.key);
  return P.kind === '시' ? xs : rotate(xs, P.key).slice(0, n);
};
