import type { Metadata } from 'next';
import { Home } from '../components/Home';
import { BRAND, CONTACT, AREAS, shareMeta } from '../lib/site';
import { kwJoin } from '../lib/meta';

// 홈 title·description — seo-meta 규칙: 검색되는 말(키워드 엑셀의 월 검색수) + 영업 지역. title 36~40자, description 72~80자
const T = `용인·오산·동탄 누수탐지·누수공사·누수도배·누수복구 | ${BRAND}`;
const D = `용인·오산·동탄·수원 누수탐지·누수공사·화장실누수·천장누수·누수도배·누수복구·천장도배. 문의 ${CONTACT.phone} ${BRAND}`;
export const metadata: Metadata = {
  title: T, description: D,
  keywords: kwJoin(['누수탐지', '누수공사', '누수복구', '누수도배', '천장누수', '화장실누수', '누수인테리어', '천장도배', '욕실누수', '배관누수'], [...AREAS]),
  alternates: { canonical: '/' },
  ...shareMeta('home', `${BRAND} - 누수탐지·누수공사·누수복구`, { title: T, description: D, url: '/' }),
};
export default function Page() { return <Home />; }
