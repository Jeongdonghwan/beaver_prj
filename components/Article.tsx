import type { Metadata } from 'next';
import { PLACES, CASES, Place, Side, rotate, abDoc, bundleOf, below, label, sideEnc, sideOpen, sidePath } from '../lib/data';
import { BUNDLE, abMeta } from '../lib/meta';
import { HubSummary, AptTable, SOURCE_NOTE } from '../lib/hub';
import { breadcrumbJsonLd, faqJsonLd, itemListJsonLd, serviceJsonLd, webPageJsonLd } from '../lib/jsonld';
import { BRAND, CONTACT, LIST, LIST_NAME, shareMeta } from '../lib/site';
import { Actions, Crumb, Crumbs, JsonLd, PhotoTop, Title } from './Common';

// 지역 글 한 편 — A(/environ/…)와 B(/area/…/)가 같은 화면을 쓰고, 키워드 묶음·글·사진만 다르다.
// 사진: 묶음마다 다른 사진을 쓴다. 그 지역에서 찍은 사진이 아니므로 지역 이름을 붙이지 않는다.
export const PHOTOS: Record<number, string[]> = {
  1: ['b01', 'b02', 'b11', 'b20', 'b21', 'b23', 'b25', 'b26', 'b27', 'b28', 'b33', 'b34', 'b35', 'b36', 'b39'],
  2: ['b03', 'b04', 'b05', 'b06', 'b07', 'b08', 'b09', 'b10', 'b12', 'b13', 'b14', 'b16', 'b17', 'b18', 'b19', 'b24', 'b29', 'b30', 'b31', 'b32', 'b38', 'b40', 'b41', 'b42', 'b43'],
};
// 작업 비교표 — 묶음마다 한 벌. 금액·기간은 넣지 않는다(확인된 값 없음). 근거: source/FACTS.md 의 하는 작업
export const KINDS: Record<number, string[][]> = {
  1: [['누수 원인 확인', '천장이나 벽에 물자국이 생겼는데 어디서 새는지 모를 때', '물이 번진 자리와 위쪽 배관 자리를 살펴 새는 곳을 좁힌다'],
    ['화장실·욕실 누수', '욕실 아래층 천장이 젖거나 욕실 문턱·벽으로 물이 밸 때', '급수 쪽인지 바닥 방수 쪽인지 가린 뒤 그 자리를 고친다'],
    ['배관 누수', '비가 오지 않아도 계속 젖을 때', '급수·난방·보일러 배관과 에어컨 드레인관을 확인한다'],
    ['베란다·창틀 누수', '비가 온 뒤에만 벽이나 천장이 젖을 때', '빗물이 드는 자리를 찾아 막는다'],
    ['욕실 방수·줄눈', '타일 사이나 바닥 가장자리로 물이 스밀 때', '방수층과 줄눈을 다시 한다']],
  2: [['젖은 천장 철거', '석고보드가 물을 먹어 처지거나 얼룩이 번졌을 때', '젖은 부분을 뜯어내고 안쪽을 확인한다'],
    ['건조', '뜯어낸 안쪽과 벽이 아직 젖어 있을 때', '말린 다음에 다음 작업으로 넘어간다'],
    ['석고보드 교체·바탕 정리', '뜯어낸 자리를 다시 막을 때', '새 석고보드를 대고 퍼티로 면을 고른다'],
    ['천장·벽 도배', '벽지가 들뜨거나 얼룩·곰팡이가 남았을 때', '바탕을 정리한 뒤 도배한다'],
    ['몰딩 재시공', '천장을 열면서 몰딩을 떼어 냈을 때', '도배 뒤 몰딩을 다시 단다'],
    ['보험 처리 대행', '일상생활배상책임보험으로 처리하려 할 때', '견적서 같은 서류를 준비하고 보험 처리를 대행한다']],
};
export const FLOW: Record<number, string> = { 1: '원인 확인 · 새는 곳 공사 · 건조', 2: '범위 파악 · 철거 · 곰팡이 제거·건조 · 목공·기초 · 도배·필름·페인트 · 마감' };

function view(P: Place, side: Side) {
  const bundle = bundleOf(P, side);
  return { doc: abDoc(P, side)!, bundle, m: abMeta(P, bundle), words: BUNDLE[bundle], url: sideEnc(P, side) };
}

export function articleMetadata(P: Place, side: Side): Metadata {
  const { m, words, url } = view(P, side);
  const key = `${side === 'A' ? 'environ' : 'area'}-${P.seg.join('-')}`;
  return { ...m, alternates: { canonical: url }, ...shareMeta(key, `${label(P)} ${words[0]} - ${BRAND}`, { title: m.title, description: m.description, url }) };
}

export default function Article({ P, side }: { P: Place; side: Side }) {
  const { doc, bundle, m, words, url } = view(P, side);
  const up = PLACES[P.city];
  const kw = label(P);
  const near = below(P, side);
  const pool = rotate(CASES.filter((k) => PHOTOS[bundle].includes(k.id)), P.key);
  const other: Side = side === 'A' ? 'B' : 'A';
  const pair = sideOpen(P, other) ? { href: sidePath(P, other), words: BUNDLE[3 - bundle] } : null;
  // 경로: 홈 › 목록 › 시 › 곳 — 시 칸은 그 시의 글(아래 곳들의 링크가 있다). 시 글이 닫혀 있으면 그 칸은 두지 않는다
  const crumbs: Crumb[] = [{ name: '홈', path: '/' }, { name: LIST_NAME[side], path: LIST[side] },
    ...(P.kind === '동' && sideOpen(up, side) ? [{ name: up.name, path: sideEnc(up, side), href: sidePath(up, side) }] : []),
    { name: P.name, path: url }];

  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd(crumbs),
        webPageJsonLd({ name: m.title, description: m.description, path: url }),
        serviceJsonLd({ name: `${kw} ${words[0]}`, type: words.slice(0, 3).join('·'), description: m.description, path: url, area: P.admin }),
        faqJsonLd(doc.faq),
        itemListJsonLd([...near.map((d) => ({ name: `${label(d)} ${words[0]}`, path: sideEnc(d, side) })), { name: LIST_NAME.A, path: LIST.A }, { name: LIST_NAME.B, path: LIST.B }]),
      ]} />
      <PhotoTop photo={pool[0].id}>
        <Crumbs items={crumbs} />
        <h1 className="page-title"><span><Title t={m.title.replace(` | ${BRAND}`, '')} em={kw} /></span>{' '}<span className="hero-sub">{doc.h1sub}</span></h1>
        <p className="page-lead">{doc.lead}</p>
        <Actions />
      </PhotoTop>

      <section className="sec dark" data-reveal><div className="w">
        <h2><em>{kw}</em> {words[0]} 핵심 요약</h2>
        <p className="desc">{doc.summary}</p>
        <dl className="cells four">{[['하는 작업', words.join(' · ')], ['작업 순서', FLOW[bundle]], ['지역', P.admin], ['비용·문의', `현장 확인 뒤 안내 · 전화 ${CONTACT.phone}`]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </div></section>

      <div className="sec"><div className="w">
        <article className="read">
          {doc.sections.map((x) => <section key={x.h} data-reveal><h2>{x.h}</h2><p>{x.p}</p></section>)}
          {pair && <p className="ray-pair">함께 보기 <a href={pair.href}>{kw} {pair.words.slice(0, 3).join('·')}</a></p>}
        </article>
      </div></div>

      <section className="sec pale" data-common=""><div className="w">
        <h2><em>{words[0]}</em> 작업 비교</h2>
        <table className="rows"><thead><tr><th>작업</th><th>이럴 때</th><th>하는 일</th></tr></thead>
          <tbody>{KINDS[bundle].map((r) => <tr key={r[0]}><th>{r[0]}</th><td>{r[1]}</td><td>{r[2]}</td></tr>)}</tbody></table>
      </div></section>

      {bundle === 1 && <section className="sec"><div className="w">
        <h2><em>{P.name}</em> 세대와 건물</h2>
        <HubSummary P={P} />
        {P.apt && <AptTable P={P} />}
        <p className="x-updated" data-common="">{SOURCE_NOTE}</p>
      </div></section>}

      <div className={`sec${bundle === 1 ? ' tight' : ''}`}><div className="w">
        <div className="shots">
          {pool.slice(1, 4).map((k) => (
            <figure key={k.id} data-reveal>
              <div className="ph"><img src={`/img/${k.id}.webp`} alt={`${BRAND} 작업 사진 - ${k.space}`} loading="lazy" width={k.w} height={k.h} /></div>
              <figcaption><b>{k.space}</b></figcaption>
            </figure>
          ))}
        </div>
        <p className="x-updated" data-common="">{`${BRAND}가 다른 현장에서 찍은 작업 사진입니다.`}</p>
        <p className="x-updated">최종 수정 <time dateTime="0000-00-00">0000-00-00</time></p>
      </div></div>

      <section className="sec pale" id="faq"><div className="w fq">
        <h2><em>{kw}</em> {words[0]} 자주 묻는 질문</h2>
        <div className="faq">{doc.faq.map((f) => <details key={f.q} open data-reveal><summary>{f.q}</summary><p>{f.a}</p></details>)}</div>
      </div></section>

      <section className="sec"><div className="w">
        <h2><em>{P.name}</em>에서 이어서 보기</h2>
        <div className="related">
          {near.length > 0 && <div><h3>{P.kind === '시' ? `${P.name} 동네별 ${words[0]}` : `${up.name}의 다른 동네`}</h3><ul className="lines">{near.map((d) => <li key={d.key}><a href={sidePath(d, side)}>{label(d)} {words[0]}</a></li>)}</ul></div>}
          <div data-common=""><h3>지역 목록</h3><ul className="lines">
            <li><a href={LIST.A}>{LIST_NAME.A}</a></li>
            <li><a href={LIST.B}>{LIST_NAME.B}</a></li>
            <li><a href="/">{BRAND} 홈</a></li>
          </ul></div>
        </div>
      </div></section>

      <section className="end" data-common="">
        <i className="orb a" aria-hidden="true" /><i className="orb b" aria-hidden="true" />
        <div className="w" data-reveal>
          <h2>{P.name} 작업 문의</h2>
          <p>전화로 젖은 자리와 언제부터 그랬는지 알려 주세요. 현장을 확인한 다음 작업 방법과 금액을 말씀드립니다.</p>
          <Actions />
        </div>
      </section>
    </main>
  );
}
