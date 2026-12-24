// 홈 — 문장은 source/FACTS.md 의 사실(블로그에서 확인된 작업·순서·영업 지역)과 업종 공통 지식만. 금액·보증·경력·영업 시간 표현 없음.
import { Place, Side, bundleOf, label, openPlaces, sideEnc, sidePath } from '../lib/data';
import { BUNDLE } from '../lib/meta';
import { BRAND, CONTACT, LIST, LIST_NAME } from '../lib/site';
import { faqJsonLd, itemListJsonLd } from '../lib/jsonld';
import { Actions, CaseImg, IconArrow, JsonLd, PhotoTop, pickPhoto } from './Common';
import { KINDS } from './Article';

export const FAQ = [
  { q: '새는 곳을 못 찾았는데 도배부터 해도 되나요?', a: '권하지 않습니다. 새는 곳이 그대로면 새로 바른 벽지가 다시 젖습니다. 원인을 확인하고 젖은 자리를 말린 다음에 도배하는 순서로 합니다.' },
  { q: '누수탐지부터 도배까지 한 곳에서 하나요?', a: '네, 원인 확인부터 철거, 곰팡이 제거와 건조, 목공과 기초 작업, 도배·필름·페인트 마감까지 이어서 합니다. 공정마다 업체를 따로 부르지 않아도 됩니다.' },
  { q: '비용은 언제 알 수 있나요?', a: '현장을 확인한 뒤에 안내합니다. 새는 자리, 뜯어내야 하는 범위, 다시 도배할 면적에 따라 달라지기 때문입니다. 작업은 금액을 들으신 다음에 시작합니다.' },
  { q: '보험 처리도 맡길 수 있나요?', a: '네, 보험 처리 대행도 합니다. 일상생활배상책임보험으로 처리할 때 견적서 같은 서류를 준비합니다. 보상이 되는지와 금액은 가입하신 보험사가 정합니다.' },
  { q: '어느 지역까지 방문하나요?', a: '동탄, 수원, 용인, 오산에서 작업합니다. 동네별 페이지는 용인·오산·동탄부터 싣고 있습니다.' },
];
const FLOW = [
  ['원인 확인', '물이 번진 자리와 위쪽 배관 자리를 살펴 새는 곳을 찾습니다.'],
  ['범위 파악', '젖은 자리가 어디까지 번졌는지 보고 뜯어낼 범위를 정합니다.'],
  ['철거', '물을 먹은 석고보드와 벽지를 뜯어냅니다.'],
  ['곰팡이 제거·건조', '곰팡이를 걷어 내고 안쪽이 마를 때까지 말립니다.'],
  ['목공·기초 작업', '목공으로 틀을 잡고 새 석고보드와 퍼티로 면을 고릅니다.'],
  ['도배·필름·페인트', '자리에 맞춰 도배, 필름, 페인트로 마감합니다.'],
  ['마감 작업', '몰딩을 다시 달고 이음매와 마감 상태를 함께 확인합니다.'],
];
// 작업 순서 7단계와 보험 처리 대행은 업체가 보내 준 내용(2026-12-24)
// 띠에 흐르는 작업 이름 — 두 묶음의 말에서(중복 없이)
const MARQ = ['누수탐지', '누수공사', '화장실누수', '천장누수', '누수도배', '누수복구', '천장도배'].filter((t) => [...BUNDLE[1], ...BUNDLE[2]].includes(t));
const tops = (side: Side) => openPlaces(side).filter((P) => P.kind === '시' || P.name === '기흥' || P.name === '세교');

export function Home() {
  const lists: [Side, Place[]][] = [['A', tops('A')], ['B', tops('B')]];
  return (
    <main>
      <JsonLd data={[
        faqJsonLd(FAQ),
        itemListJsonLd([{ name: LIST_NAME.A, path: LIST.A }, { name: LIST_NAME.B, path: LIST.B }, ...lists.flatMap(([s, ps]) => ps.map((P) => ({ name: `${label(P)} ${BUNDLE[bundleOf(P, s)][0]}`, path: sideEnc(P, s) })))]),
      ]} />
      <PhotoTop photo={pickPhoto('home')} className="big" side={
        <div className="cluster">
          <div className="cd c-flow"><div className="fl d2"><b>작업 순서</b><ol>{FLOW.map(([t]) => <li key={t}>{t}</li>)}</ol></div></div>
          <div className="cd c-ph p1"><div className="fl"><CaseImg id={pickPhoto('home')} lazy={false} /></div></div>
          <div className="cd c-ph p2"><div className="fl d3"><CaseImg id="b01" lazy={false} /></div></div>
        </div>}>
        <h1 className="page-title"><span>용인·오산·동탄 <em>누수탐지</em>·<wbr />누수공사</span>{' '}<span className="hero-sub">새는 곳 확인부터 천장 복구·도배까지</span></h1>
        <p className="page-lead">천장이나 벽이 젖었다면 새는 곳부터 확인합니다. {BRAND}는 원인 확인, 젖은 천장 철거와 건조, 석고보드·도배 마감을 이어서 합니다.</p>
        <Actions />
      </PhotoTop>
      {/* 흐르는 띠 — 실제 하는 작업 이름(lib/meta.ts BUNDLE)만 */}
      <div className="marq" aria-hidden="true"><div className="tr">
        {[0, 1, 2].flatMap((n) => MARQ.map((t) => <span key={t + n}>{t}</span>))}
      </div></div>

      <section className="sec" data-reveal><div className="w">
        <h2>누수탐지·누수복구 <em>핵심 요약</em></h2>
        <p className="desc">물자국이 보이면 먼저 어디서 새는지 확인하고, 새는 곳을 고친 뒤 젖은 자리를 말립니다. 그다음 목공과 석고보드·퍼티로 바탕을 잡고 도배·필름·페인트로 마감합니다. 보험 처리 대행도 합니다. 비용은 현장을 확인한 뒤 안내합니다.</p>
        <dl className="cells four">{[['하는 작업', '누수탐지 · 누수공사 · 누수복구 · 누수도배 · 보험 처리 대행'], ['작업 순서', '원인 확인 · 범위 파악 · 철거 · 곰팡이 제거·건조 · 목공·기초 · 도배·필름·페인트 · 마감'], ['지역', '동탄 · 수원 · 용인 · 오산'], ['비용·문의', `현장 확인 뒤 안내 · 전화 ${CONTACT.phone}`]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </div></section>

      <section className="sec pale" id="find"><div className="w">
        <h2><em>누수탐지·누수공사</em> — 새는 곳을 찾아 고치는 작업</h2>
        <table className="rows"><thead><tr><th>작업</th><th>이럴 때</th><th>하는 일</th></tr></thead>
          <tbody>{KINDS[1].map((r) => <tr key={r[0]}><th>{r[0]}</th><td>{r[1]}</td><td>{r[2]}</td></tr>)}</tbody></table>
      </div></section>
      <section className="sec dark" id="restore"><div className="w">
        <h2><em>누수복구·누수도배</em> — 젖은 천장과 벽을 되돌리는 작업</h2>
        <table className="rows"><thead><tr><th>작업</th><th>이럴 때</th><th>하는 일</th></tr></thead>
          <tbody>{KINDS[2].map((r) => <tr key={r[0]}><th>{r[0]}</th><td>{r[1]}</td><td>{r[2]}</td></tr>)}</tbody></table>
      </div></section>

      <section className="sec" id="flow"><div className="w">
        <h2>작업 순서</h2>
        <ol className="steps">{FLOW.map(([t, d], i) => <li key={t} className="st"><h3><span className="n">{i + 1}.</span> {t}</h3><p>{d}</p></li>)}</ol>
        <div className="shots">
          {['b11', 'b29', 'b05'].map((id) => <figure key={id} data-reveal><div className="ph"><CaseImg id={id} /></div></figure>)}
        </div>
        <p className="x-updated">{BRAND}가 현장에서 찍은 작업 사진입니다. 천장을 열어 확인하는 모습, 새 석고보드와 퍼티 작업, 마감 뒤 천장.</p>
      </div></section>

      {lists.map(([s, ps]) => (
        <section key={s} className={`sec${s === 'A' ? ' pale' : ''}`}><div className="w">
          <h2><em>{LIST_NAME[s]}</em> — {s === 'A' ? '용인·오산·동탄 지역별 글' : '동네별 누수 글'}</h2>
          <ul className="qs">
            {ps.map((P) => <li key={P.key}><a className="q" href={sidePath(P, s)}><span className="cv" /><span className="t">{label(P)} {BUNDLE[bundleOf(P, s)].slice(0, 2).join('·')}</span><span className="go"><IconArrow /></span></a></li>)}
            <li><a className="q" href={LIST[s]}><span className="cv" /><span className="t">{LIST_NAME[s]} 전체 목록</span><span className="go"><IconArrow /></span></a></li>
          </ul>
        </div></section>
      ))}

      <section className="sec pale" id="faq"><div className="w fq">
        <h2>누수탐지·누수복구 자주 묻는 질문</h2>
        <div className="faq">{FAQ.map((f) => <details key={f.q} open data-reveal><summary>{f.q}</summary><p>{f.a}</p></details>)}</div>
      </div></section>

      <section className="end">
        <i className="orb a" aria-hidden="true" /><i className="orb b" aria-hidden="true" />
        <div className="w" data-reveal>
          <h2>누수 작업 문의</h2>
          <p>전화나 문자로 젖은 자리와 언제부터 그랬는지 알려 주세요. 문자로는 젖은 자리 사진을 보내셔도 됩니다. 현장을 확인한 다음 작업 방법과 금액을 말씀드립니다.</p>
          <Actions />
        </div>
      </section>
    </main>
  );
}
