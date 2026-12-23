// 사이트 설정 — 연락처·도메인은 이 파일만 고치면 전 페이지에 반영된다.
// 근거: source/FACTS.md (블로그 60편·사업자등록 내용, 2026-12-23). 가격·보증·경력·영업 시간은 확인하지 않아 적지 않는다.
// 사업장 주소는 집 주소라 사이트 어디에도 넣지 않는다(사용자가 정하기 전까지). 예전 상호는 쓰지 않는다.

export const SITE_URL = process.env.SITE_URL || 'https://www.koreaclean.co.kr'; // 대표 주소는 www
// 두 목록 — A 목록은 이 도메인에 남아 있는 예전 주소를 글자 그대로 쓴다(.php 까지, 끝에 / 없음). 링크는 <a> 로만(Next Link 는 / 를 붙인다)
export const LIST = { A: '/environ/sub0501.php', B: '/area/' } as const;
export const LIST_NAME = { A: '지역 찾기', B: '동네별 누수' } as const;
export const BRAND = '비버누수인테리어';
export const SITE_NAME = BRAND;

export const CONTACT = { phone: '010-6480-2922' };
export const BUSINESS = { name: BRAND, owner: '최혜민', regNo: '202-57-00954' };

// 영업 지역 — 블로그 안내 이미지의 "동탄 · 수원 · 용인 · 오산". 먼저 여는 글은 용인·오산·동탄
export const AREAS = ['용인', '오산', '동탄', '수원'];

export const UPDATED = '2026-12-23'; // 본문 개정일 — 실제 lastmod 는 scripts/postbuild.py 가 본문 해시로 정한다

export const tel = `tel:${CONTACT.phone.replace(/[^0-9]/g, '')}`;

// og·트위터 카드: public/og/<key>.jpg (scripts/make_og.py 로 생성)
export const shareMeta = (key: string, alt: string, o: { title?: string; description?: string; url?: string } = {}) => {
  const images = [{ url: `${SITE_URL}/og/${encodeURIComponent(key)}.jpg`, width: 1200, height: 630, alt }];
  return {
    openGraph: { type: 'website' as const, siteName: BRAND, locale: 'ko_KR', ...o, images },
    twitter: { card: 'summary_large_image' as const, title: o.title, description: o.description, images },
  };
};

// 서치어드바이저(네이버)·서치콘솔(구글) 소유확인 — content 값만. 배포할 때 받는다
export const NAVER_VERIFY = '9db8514bbfc534857eff14874ad14bd46a0a5fa6';
export const GOOGLE_VERIFY = 'r84gV0QqjNjkad6BKX1H7r6yrlfm1phP9-l6IN4Jc3M';
