"""키워드 글 발행 순서 → data/kw_queue.json (slug 목록).   python -I scripts/kw_queue.py
순서: ① A·B 지역 글이 없는 곳(생활권·구 13곳) ② A·B 글이 있는 시·생활권(용인·오산·동탄·기흥·세교) ③ A·B 글이 있는 동·읍면
(②③은 A·B 글과 같은 검색어라 뒤로 — SITE.md). 묶음 안에서는 검색수 큰 것 먼저, 같으면 pages.json 순서."""
import json
P = json.load(open('data/pages.json', encoding='utf-8'))
places = json.load(open('data/places.json', encoding='utf-8'))['places']
slug = lambda p: p['kw'].replace(' ', '-')
def key(p):
    c = p['city'].split('(')[0]
    return next((k for k in (p['place'], f"{c} {p['place']}") if k in places), None)
def tier(p):
    k = key(p)
    return 1 if not k else 2 if places[k]['kind'] == '시' or k in ('용인 기흥', '오산 세교') else 3
vol = lambda p: p['vol'] if isinstance(p['vol'], int) else 5 if p['vol'] else 0
q = sorted(P, key=lambda p: (tier(p), -vol(p), p['no']))
if __name__ == '__main__':
    import collections
    assert len({slug(p) for p in P}) == len(P), '같은 slug'
    json.dump([slug(p) for p in q], open('data/kw_queue.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print(len(q), collections.Counter(tier(p) for p in q))
