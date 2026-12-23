// 지역 요약(공공자료) — 표와 단지 목록. 숫자는 data/places.json(scripts/build_places.py)
import { Place, PLACES } from './data';

const num = (n: number) => n.toLocaleString('ko-KR');
export function HubSummary({ P }: { P: Place }) {
  const up = PLACES[P.city];
  const rows: [string, string][] = [
    ['행정구역', P.admin],
    ...(P.hh ? [['주민등록 세대', `${num(P.hh.total)}세대`], ['1인 세대', `${P.hh.one}%`], ['3·4인 세대', `${P.hh.family}%`]] as [string, string][] : []),
    ['아파트 단지', P.apt ? `${num(P.apt.count)}곳 · ${num(P.apt.hh)}세대` : up?.apt && up.key !== P.key ? `${up.off} 전체 ${num(up.apt.count)}곳` : 'K-apt 등록 단지 없음'],
    ...(P.apt ? [['사용승인', `${P.apt.oldest}~${P.apt.newest}년`] as [string, string]] : []),
  ];
  return <dl className="cells">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
}
export function AptTable({ P }: { P: Place }) {
  if (!P.apt) return null;
  return (
    <div className="card"><table className="apt-table">
      <thead><tr><th>단지</th><th>사용승인</th><th>세대</th><th>최고 층</th></tr></thead>
      <tbody>{P.apt.top.map((a) => <tr key={a.name + a.year}><td>{a.name}{P.kind === '시' && a.dong ? ` (${a.dong})` : ''}</td><td>{a.year}년</td><td>{num(a.hh)}</td><td>{a.floor}층</td></tr>)}</tbody>
    </table></div>
  );
}
export const SOURCE_NOTE = '세대 수: 행정안전부 주민등록 세대 현황(2026년 9월) · 아파트: K-apt 공동주택관리정보시스템 단지 기본정보(2026년 10월)';
