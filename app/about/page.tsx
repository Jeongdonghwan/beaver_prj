import type { Metadata } from 'next';
import { breadcrumbJsonLd, webPageJsonLd } from '../../lib/jsonld';
import { BRAND, BUSINESS, CONTACT, LIST, LIST_NAME, shareMeta, tel } from '../../lib/site';
import { kwJoin } from '../../lib/meta';
import { Actions, Crumbs, IconArrow, JsonLd, PhotoTop, Title, pickPhoto } from '../../components/Common';
import { KINDS } from '../../components/Article';

// 소개 — source/FACTS.md 에서 확인된 것만. 사업장 주소·가격·보증·경력은 적지 않는다
const T = `용인·오산·동탄·수원 누수탐지·누수공사·누수복구 업체 | ${BRAND}`;
const D = `${BRAND}는 동탄·수원·용인·오산에서 누수탐지·누수공사·누수복구·누수도배·천장도배를 하는 업체입니다. 문의 ${CONTACT.phone}`;
export const metadata: Metadata = {
  title: T, description: D,
  keywords: kwJoin(['누수업체', '누수탐지', '누수공사', '누수복구', '누수도배', '천장누수', '화장실누수', '누수인테리어', '천장도배', '욕실누수', '배관누수'], ['동탄', '수원', '용인', '오산']),
  alternates: { canonical: '/about/' },
  ...shareMeta('about', `${BRAND} 소개`, { title: T, description: D, url: '/about/' }),
};
const crumbs = [{ name: '홈', path: '/' }, { name: '소개', path: '/about/' }];

export default function About() {
  return (
    <main>
      <JsonLd data={[breadcrumbJsonLd(crumbs), webPageJsonLd({ name: T, description: D, path: '/about/' })]} />
      <PhotoTop photo={pickPhoto('about')}>
        <Crumbs items={crumbs} />
        <h1 className="page-title"><Title t={`${BRAND} 소개 — 누수탐지·누수공사·누수복구 업체`} em={BRAND} /></h1>
        <p className="page-lead">{BRAND}는 동탄·수원·용인·오산에서 누수 원인 확인부터 젖은 천장 철거, 건조, 석고보드와 도배 마감까지 이어서 작업합니다.</p>
        <Actions />
      </PhotoTop>
      <section className="sec pale"><div className="w fq">
        <h2>사업자 정보</h2>
        <div className="card"><table className="apt-table"><tbody>
          <tr><th>상호</th><td>{BUSINESS.name}</td></tr>
          <tr><th>대표</th><td>{BUSINESS.owner}</td></tr>
          <tr><th>사업자등록번호</th><td>{BUSINESS.regNo}</td></tr>
          <tr><th>전화</th><td><a href={tel}>{CONTACT.phone}</a></td></tr>
          <tr><th>작업 지역</th><td>동탄 · 수원 · 용인 · 오산</td></tr>
        </tbody></table></div>
      </div></section>
      <section className="sec"><div className="w">
        <h2>하는 작업</h2>
        <table className="rows two"><thead><tr><th>작업</th><th>이럴 때</th></tr></thead>
          <tbody>{[...KINDS[1], ...KINDS[2]].map((r) => <tr key={r[0]}><th>{r[0]}</th><td>{r[1]}</td></tr>)}</tbody></table>
      </div></section>
      <section className="sec dark"><div className="w fq">
        <h2>작업을 맡기는 순서</h2>
        <p className="desc">전화로 젖은 자리와 언제부터 그랬는지, 건물이 아파트인지 빌라인지 알려 주시면 됩니다. 현장에서 새는 곳과 젖은 범위를 확인한 다음 작업 방법과 금액을 말씀드리고, 동의하시면 작업을 시작합니다. 금액은 새는 자리와 뜯어내는 범위, 다시 도배할 면적에 따라 달라져서 현장을 보기 전에는 정하지 않습니다.</p>
      </div></section>
      <section className="sec"><div className="w">
        <h2>지역별 글</h2>
        <ul className="qs">
          <li><a className="q" href={LIST.A}><span className="cv" /><span className="t">{LIST_NAME.A}</span><span className="go"><IconArrow /></span></a></li>
          <li><a className="q" href={LIST.B}><span className="cv" /><span className="t">{LIST_NAME.B}</span><span className="go"><IconArrow /></span></a></li>
        </ul>
      </div></section>
    </main>
  );
}
