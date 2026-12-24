import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { OPEN_KW, getKw } from '../../lib/kw';
import KwPage, { kwMetadata } from '../../components/KwPage';

export const dynamicParams = false;
// 키워드 페이지 /<slug>/ — 글(content/kw)이 있고 공개일(data/kw_open.json)이 적힌 쪽만. 0쪽이면 빌드용 자리표시(_none) — postbuild 가 지운다
export const generateStaticParams = () => (OPEN_KW.length ? OPEN_KW.map((k) => ({ slug: k.slug })) : [{ slug: '_none' }]);

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const k = getKw(params.slug);
  return k ? kwMetadata(k) : {};
}
export default function Page({ params }: { params: { slug: string } }) {
  const k = getKw(params.slug);
  if (!k) notFound();
  return <KwPage k={k} />;
}
