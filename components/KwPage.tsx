import type { Metadata } from 'next';
// 키워드 페이지 한 쪽 — 레이 구조(composer-patterns §5-4): 경로 → h1(키워드+수식어) → 도입 → 핵심 요약 → 번호 절 → 작업 비교표 → 사진 → FAQ → 관련 링크 3묶음 → 문의
import { CASES, rotate } from '../lib/data';
import { Kw, kwArea, kwBundle, kwCrumbs, kwDoc, kwEnc, kwMeta, kwPath, kwRelated } from '../lib/kw';
import { kwJoin } from '../lib/meta';
import { breadcrumbJsonLd, faqJsonLd, itemListJsonLd, serviceJsonLd, webPageJsonLd } from '../lib/jsonld';
import { BRAND, CONTACT, LIST, LIST_NAME, shareMeta } from '../lib/site';
import { Actions, Crumbs, JsonLd, PhotoTop, Title } from './Common';
import { FLOW, KINDS, PHOTOS } from './Article';

export function kwMetadata(k: Kw): Metadata {
  const m = kwMeta(k, kwDoc(k.slug)!), url = kwEnc(k);
  return { ...m, keywords: kwJoin([k.kw, k.word, k.cat], [...new Set([k.cityKey, k.place])]), alternates: { canonical: url },
    ...shareMeta(k.slug, `${k.kw} - ${BRAND}`, { title: m.title, description: m.description, url }) };
}

export default function KwPage({ k }: { k: Kw }) {
  const doc = kwDoc(k.slug)!, m = kwMeta(k, doc), url = kwEnc(k), bundle = kwBundle(k);
  const crumbs = kwCrumbs(k), rel = kwRelated(k);
  const pool = rotate(CASES.filter((c) => PHOTOS[bundle].includes(c.id)), k.slug);
  const groups = [
    { h: `${k.place} 다른 작업`, items: rel.samePlace },
    { h: `${k.cityKey}의 다른 동네`, items: rel.near },
    { h: `시 단위 ${k.word}`, items: rel.wider },
  ].filter((g) => g.items.length);
  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd(crumbs),
        webPageJsonLd({ name: m.title, description: m.description, path: url }),
        serviceJsonLd({ name: k.kw, type: k.word, description: m.description, path: url, area: kwArea(k) }),
        faqJsonLd(doc.faq),
        itemListJsonLd([...groups.flatMap((g) => g.items).map((x) => ({ name: x.kw, path: kwEnc(x) })), { name: LIST_NAME.A, path: LIST.A }, { name: LIST_NAME.B, path: LIST.B }]),
      ]} />
      <PhotoTop photo={pool[0].id}>
        <Crumbs items={crumbs} />
        <h1 className="page-title"><span><Title t={k.kw} em={k.place} /></span>{' '}<span className="hero-sub">{doc.h1sub}</span></h1>
        <p className="page-lead">{doc.lead}</p>
        <Actions />
      </PhotoTop>

      <section className="sec dark" data-reveal><div className="w">
        <h2><em>{k.kw}</em> 핵심 요약</h2>
        <p className="desc">{doc.summary}</p>
        <dl className="cells four">{[['찾는 작업', k.word], ['작업 순서', FLOW[bundle]], ['지역', kwArea(k)], ['비용·문의', `현장 확인 뒤 안내 · 전화 ${CONTACT.phone}`]].map(([t, v]) => <div key={t}><dt>{t}</dt><dd>{v}</dd></div>)}</dl>
      </div></section>

      <div className="sec"><div className="w">
        <article className="read">
          {doc.sections.map((x) => <section key={x.h} data-reveal><h2>{x.h}</h2><p>{x.p}</p></section>)}
        </article>
      </div></div>

      <section className="sec pale" data-common=""><div className="w">
        <h2><em>{bundle === 1 ? '누수탐지·누수공사' : '누수복구·누수도배'}</em> 작업 비교</h2>
        <table className="rows"><thead><tr><th>작업</th><th>이럴 때</th><th>하는 일</th></tr></thead>
          <tbody>{KINDS[bundle].map((r) => <tr key={r[0]}><th>{r[0]}</th><td>{r[1]}</td><td>{r[2]}</td></tr>)}</tbody></table>
      </div></section>

      <div className="sec"><div className="w">
        <div className="shots">
          {pool.slice(1, 4).map((c) => (
            <figure key={c.id} data-reveal>
              <div className="ph"><img src={`/img/${c.id}.webp`} alt={`${BRAND} 작업 사진 - ${c.space}`} loading="lazy" width={c.w} height={c.h} /></div>
              <figcaption><b>{c.space}</b></figcaption>
            </figure>
          ))}
        </div>
        <p className="x-updated" data-common="">{`${BRAND}가 다른 현장에서 찍은 작업 사진입니다.`}</p>
        <p className="x-updated">최종 수정 <time dateTime="0000-00-00">0000-00-00</time></p>
      </div></div>

      <section className="sec pale" id="faq"><div className="w fq">
        <h2><em>{k.kw}</em> 자주 묻는 질문</h2>
        <div className="faq">{doc.faq.map((f) => <details key={f.q} open data-reveal><summary>{f.q}</summary><p>{f.a}</p></details>)}</div>
      </div></section>

      <section className="sec"><div className="w">
        <h2><em>{k.place}</em>에서 이어서 보기</h2>
        <div className="related">
          {groups.map((g) => <div key={g.h}><h3>{g.h}</h3><ul className="lines">{g.items.map((x) => <li key={x.slug}><a href={kwPath(x)}>{x.kw}</a></li>)}</ul></div>)}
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
          <h2>{k.place} 작업 문의</h2>
          <p>전화나 문자로 젖은 자리와 언제부터 그랬는지 알려 주세요. 현장을 확인한 다음 작업 방법과 금액을 말씀드립니다.</p>
          <Actions />
        </div>
      </section>
    </main>
  );
}
