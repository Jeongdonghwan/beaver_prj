import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { bySeg, openPlaces, sideOpen } from '../../../lib/data';
import Article, { articleMetadata } from '../../../components/Article';

export const dynamicParams = false;
// A 주소. 공개 값이 true 이고 글이 있는 곳만 만든다. 0곳이면 빌드용 자리표시(_none) — postbuild 가 지운다
export const generateStaticParams = () => { const xs = openPlaces('A').map((P) => ({ seg: P.seg })); return xs.length ? xs : [{ seg: ['_none'] }]; };
const find = (seg: string[]) => { const P = bySeg(seg); return P && sideOpen(P, 'A') ? P : undefined; };

export function generateMetadata({ params }: { params: { seg: string[] } }): Metadata {
  const P = find(params.seg);
  return P ? articleMetadata(P, 'A') : {};
}
export default function Page({ params }: { params: { seg: string[] } }) {
  const P = find(params.seg);
  if (!P) notFound();
  return <Article P={P} side="A" />;
}
