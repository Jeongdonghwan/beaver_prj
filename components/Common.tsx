// 공통 UI — 이모지 없이 선 아이콘. 사진은 업체 블로그의 현장 사진(data/cases.json)만 쓴다.
import { Fragment } from 'react';
import { BRAND, CONTACT, BUSINESS, UPDATED, LIST, LIST_NAME, tel } from '../lib/site';
export const sms = tel.replace('tel:', 'sms:');
import { CASES } from '../lib/data';

export const JsonLd = ({ data }: { data: object | object[] }) => (
  <>{(Array.isArray(data) ? data : [data]).map((d, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(d).replace(/</g, '\\u003c') }} />)}</>
);

export const Svg = ({ d, size = 18 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
export const IconPhone = () => <Svg d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />;
export const IconArrow = () => <Svg d="M5 12h14M13 6l6 6-6 6" size={16} />;
export const IconChat = () => <Svg d="M21 11.5a8.4 8.4 0 0 1-9 8.3 9.6 9.6 0 0 1-3.3-.6L3 21l1.6-4.5A8 8 0 0 1 3 11.5a8.4 8.4 0 0 1 9-8.3 8.4 8.4 0 0 1 9 8.3z" />;

// 버튼은 전화와 문자(같은 번호 sms: — 손님이 자기 문자 앱에서 사진을 붙여 보낸다. 사이트가 받는 정보는 없다). 2026-12-24 사용자 지시. 문의 폼·분석 도구 없음
export const HeroCta = () => (
  <div className="hero-cta">
    <a className="hc-call" href={tel}><span className="hc-ico"><IconPhone /></span><span><small>전화 문의</small><b>{CONTACT.phone}</b></span></a>
    <a className="hc-sms" href={sms}><span className="hc-ico"><IconChat /></span><span><small>문자로</small><b>사진 상담</b></span></a>
  </div>
);
export const Actions = ({ children }: { children?: React.ReactNode }) => <div className="actions"><HeroCta />{children}</div>;

// 사진 alt 는 보이는 것만(촬영 지역은 모른다)
export const CaseImg = ({ id, className, lazy = true }: { id: string; className?: string; lazy?: boolean }) => {
  const k = CASES.find((x) => x.id === id);
  if (!k) return null;
  return <img src={`/img/${id}.webp`} className={className} alt={`${BRAND} 작업 사진 - ${k.space}`} width={k.w} height={k.h} loading={lazy ? 'lazy' : undefined} />;
};
// 페이지 최상단 사진 — 목록·홈은 고정, 나머지는 씨앗 해시로
const FIXED: Record<string, string> = { home: 'b04', A: 'b01', B: 'b05', about: 'b29', '404': 'b08' };
export const pickPhoto = (seed: string) => {
  if (FIXED[seed]) return FIXED[seed];
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return CASES[h % CASES.length].id;
};
// 맨 위 파란 히어로 — 왼쪽 글, 오른쪽에 기울어 떠 있는 카드(기본은 그 쪽의 작업 사진 한 장)
export const PhotoTop = ({ photo, children, className = '', side }: { photo: string; children: React.ReactNode; className?: string; side?: React.ReactNode }) => (
  <section className={`hero ${className}`}>
    <i className="orb a" aria-hidden="true" /><i className="orb b" aria-hidden="true" /><i className="ring" aria-hidden="true" />
    <div className="w">
      <div>{children}</div>
      {side || <div className="cluster one"><div className="cd c-ph"><div className="fl"><CaseImg id={photo} lazy={false} /></div></div></div>}
    </div>
  </section>
);
// 제목 글자는 그대로 두고, 가운뎃점 뒤에 줄바꿈 자리(wbr)만 주고 em 부분만 색을 바꾼다
const Dots = ({ t }: { t: string }) => {
  const xs = t.split('·');
  // 가운뎃점은 앞 낱말에 붙여(줄 첫머리에 점이 오지 않게) 그 뒤에서만 줄을 바꾼다
  return <>{xs.map((x, i) => { if (i === xs.length - 1) return <Fragment key={i}>{x}</Fragment>; const k = x.lastIndexOf(' ') + 1; return <Fragment key={i}>{x.slice(0, k)}<span className="nb">{x.slice(k)}·</span><wbr /></Fragment>; })}</>;
};
export const Title = ({ t, em }: { t: string; em?: string }) => {
  const i = em ? t.indexOf(em) : -1;
  return i < 0 ? <Dots t={t} /> : <><Dots t={t.slice(0, i)} /><em><Dots t={em!} /></em><Dots t={t.slice(i + em!.length)} /></>;
};

// 경로 — 화면과 JSON-LD(breadcrumbJsonLd)가 같은 배열을 쓴다(§5-8). 마지막 칸은 글자만
export type Crumb = { name: string; path: string; href?: string };
export const Crumbs = ({ items }: { items: Crumb[] }) => (
  <nav className="crumbs" aria-label="경로">
    {items.map((c, i) => <span key={c.path} className="crumb">{i > 0 && <i aria-hidden="true">›</i>}{i < items.length - 1 ? <a href={c.href || c.path}>{c.name}</a> : <b>{c.name}</b>}</span>)}
  </nav>
);

// 로고 표식: 물방울 — 받은 로고 파일이 없어 새로 그렸다. 업체 로고를 받으면 바꾼다
export const LogoMark = () => (
  <svg className="logo-img" width="40" height="40" viewBox="0 0 64 64" role="img" aria-label={`${BRAND} 로고`}>
    <rect width="64" height="64" rx="15" fill="#2347f5" />
    <path d="M32 5.5c11.5 12.5 19 21.5 19 32a19 19 0 0 1-38 0C13 27 20.5 18 32 5.5z" fill="#fff" />
    <path d="M32 25.5 42.5 34v12h-21V34z" fill="#2347f5" stroke="#2347f5" strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M28.5 47.5V38.5h7v9z" fill="#fff" />
  </svg>
);

const NAV = [[LIST.A, LIST_NAME.A], [LIST.B, LIST_NAME.B]] as const;
// 메뉴에 더한 것(2026-12-23 사용자 지시 "GNB 메뉴를 늘려 달라") — 새 페이지를 만들지 않고 메인의 구역과 소개 페이지로 간다. 좁은 화면에서는 알약 아래 한 줄(.gnb-m)로
const NAV_X = [['/#find', '누수탐지·공사'], ['/#restore', '누수복구·도배'], ['/#flow', '작업 순서'], ['/#faq', '자주 묻는 질문'], ['/about/', '소개']] as const;

export const Header = () => (
  <header className="hd">
    <div className="in">
      <a href="/" className="logo" aria-label={`${BRAND} 홈`}>
        <LogoMark />
        <b>{BRAND}</b><small>누수탐지 · 누수공사 · 누수복구</small>
      </a>
      <nav aria-label="주 메뉴">
        {NAV.map(([h, t]) => <a key={h} href={h}>{t}</a>)}
        {NAV_X.map(([h, t]) => <a key={h} href={h} className="x">{t}</a>)}
        <a href={tel} className="cta" aria-label={`전화 ${CONTACT.phone}`}><IconPhone /><span>{CONTACT.phone}</span></a>
      </nav>
    </div>
    <div className="gnb-m" role="navigation" aria-label="주 메뉴 더 보기">{NAV_X.map(([h, t]) => <a key={h} href={h}>{t}</a>)}</div>
  </header>
);

export const Footer = () => (
  <footer className="site-footer">
    <div className="w foot-grid">
      <div>
        <strong className="foot-brand">{BRAND}</strong>
        <p>누수탐지 · 누수공사 · 화장실누수 · 천장누수 · 누수복구 · 누수도배</p>
        <p>{NAV.map(([h, t]) => <span key={h}><a href={h}>{t}</a> · </span>)}<a href="/about/">소개</a> · <a href="/rss.xml">RSS</a></p>
      </div>
      <ul className="foot-info">
        <li><span>상호</span>{BUSINESS.name}</li>
        <li><span>대표</span>{BUSINESS.owner} · 사업자등록번호 {BUSINESS.regNo}</li>
        <li><span>전화</span><a href={tel}>{CONTACT.phone}</a></li>
        <li><span>지역</span>동탄 · 수원 · 용인 · 오산</li>
      </ul>
    </div>
    <div className="w foot-bottom">© {UPDATED.slice(0, 4)} {BRAND}</div>
  </footer>
);

// 하단 고정 바 — 맨 위와 같은 전화 버튼
export const StickyBar = () => <div className="sticky-bar"><HeroCta /></div>;
