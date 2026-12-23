import type { Metadata } from 'next';
import { ALL, Place, Side, bundleOf, label, openPlaces, sideEnc, sideOpen, sidePath } from '../lib/data';
import { BUNDLE, kwJoin } from '../lib/meta';
import { SOURCE_NOTE } from '../lib/hub';
import { breadcrumbJsonLd, itemListJsonLd, webPageJsonLd } from '../lib/jsonld';
import { AREAS, BRAND, CONTACT, LIST, LIST_NAME, shareMeta } from '../lib/site';
import { Actions, Crumbs, JsonLd, PhotoTop, Title, pickPhoto } from './Common';

// 두 목록 — A(/environ/sub0501.php, 예전 주소 그대로) "지역 찾기", B(/area/) "동네별 누수". 시·생활권별로 그 아래 곳을 늘어놓는다. 열린 글만 링크
const T = { A: `용인·오산·동탄 누수업체·누수탐지·화장실누수·천장누수 | ${BRAND}`, B: `용인·오산·동탄 누수·누수도배·누수인테리어·천장도배 | ${BRAND}` };
const D = {
  A: `용인·오산·동탄 누수업체·누수탐지·누수공사·화장실누수·천장누수·욕실누수. 시·동별로 찾기. 문의 ${CONTACT.phone} ${BRAND}`,
  B: `용인·오산·동탄 누수·누수도배·누수인테리어·누수복구·천장도배·누수원상복구. 동네별로 보기. 문의 ${CONTACT.phone} ${BRAND}`,
};
const H1 = { A: '지역 찾기 — 용인·오산·동탄 누수업체·누수탐지', B: '동네별 누수 — 용인·오산·동탄 누수복구·누수도배' };
const key = { A: 'environ-sub0501.php', B: 'area' };
export const listMetadata = (side: Side): Metadata => ({
  title: T[side], description: D[side],
  keywords: kwJoin(['누수탐지', '누수공사', '누수복구', '누수도배', '천장누수', '화장실누수', '누수인테리어', '천장도배', '욕실누수', '배관누수'], [...AREAS]),
  alternates: { canonical: LIST[side] },
  ...shareMeta(key[side], `${BRAND} ${LIST_NAME[side]}`, { title: T[side], description: D[side], url: LIST[side] }),
});
const num = (n: number) => n.toLocaleString('ko-KR');
// 열린 글(공개 값 true + 글 있음)만 링크, 아니면 글자만 — 비공개 페이지는 404 라 링크를 걸지 않는다. A 주소는 / 를 붙이지 않으려고 Next Link 대신 <a>
const Go = ({ P, side, children }: { P: Place; side: Side; children: React.ReactNode }) => (sideOpen(P, side) ? <a href={sidePath(P, side)}>{children}</a> : <span>{children}</span>);
const words = (P: Place, side: Side) => BUNDLE[bundleOf(P, side)].slice(0, 3).join('·');

export default function ListPage({ side }: { side: Side }) {
  const crumbs = [{ name: '홈', path: '/' }, { name: LIST_NAME[side], path: LIST[side] }];
  const other: Side = side === 'A' ? 'B' : 'A';
  const cities = ALL.filter((P) => P.kind === '시');
  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd(crumbs),
        webPageJsonLd({ name: T[side], description: D[side], path: LIST[side] }),
        itemListJsonLd(openPlaces(side).map((P) => ({ name: `${label(P)} ${words(P, side)}`, path: sideEnc(P, side) }))),
      ]} />
      <PhotoTop photo={pickPhoto(side)}>
        <Crumbs items={crumbs} />
        <h1 className="page-title"><Title t={H1[side]} em={LIST_NAME[side]} /></h1>
        <p className="page-lead">{side === 'A'
          ? `${BRAND}가 작업하는 용인·오산·동탄의 시와 동을 모았습니다. 곳을 고르면 그 동네의 누수 글로 이어집니다.`
          : `용인·오산·동탄의 동네마다 누수 글을 한 편씩 두었습니다. 사는 동네를 골라 보세요.`}</p>
        <Actions />
      </PhotoTop>
      {cities.map((C, i) => { const kids = ALL.filter((P) => P.city === C.key && P.kind === '동'); return (
        <section key={C.key} className={`sec${i % 2 ? ' pale' : ''}`}><div className="w">
          <h2><Go P={C} side={side}><Title t={`${C.name} ${words(C, side)}`} /></Go></h2>
          <p className="desc">{C.admin}{C.hh ? ` · 주민등록 ${num(C.hh.total)}세대` : ''}{C.apt ? ` · K-apt 등록 아파트 ${num(C.apt.count)}곳(사용승인 ${C.apt.oldest}~${C.apt.newest}년)` : ''}</p>
          <ul className="lines two">
            {kids.map((P) => <li key={P.key}><Go P={P} side={side}>{label(P)} {words(P, side)}</Go></li>)}
          </ul>
        </div></section>
      ); })}
      <section className={`sec${cities.length % 2 ? ' pale' : ''}`}><div className="w">
        <h2>함께 보기</h2>
        <ul className="lines two">
          <li><a href={LIST[other]}>{LIST_NAME[other]}</a></li>
          <li><a href="/">{BRAND} 홈</a></li>
        </ul>
        <p className="x-updated">{SOURCE_NOTE}</p>
      </div></section>
    </main>
  );
}
