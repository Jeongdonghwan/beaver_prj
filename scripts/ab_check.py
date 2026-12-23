"""A·B 지역 글(content/ab/<지역 키의 띄어쓰기를 - 로>-<묶음>.json) 점검 — 형식, 묶음 섞임, 같은 동 두 편의 겹침.
   python -I scripts/ab_check.py         # 글(JSON) 기준
   python -I scripts/ab_check.py out     # 빌드된 페이지 <main> 기준 — 공개 판정은 이쪽
같은 동의 두 편이 LIMIT(30%)를 넘으면 그 동은 둘 다 공개하지 않고 다시 쓴다(SITE.md). 겹침 재는 법은 dong_check.py 와 같다."""
import html, json, re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))   # -I 로 돌려도 옆 파일을 읽게
import dong_check as dc
ROOT = dc.ROOT; dc.NSEC, dc.NFAQ = 8, 5
REQ = {1: ['누수탐지', '누수공사', '화장실누수', '천장누수'], 2: ['누수', '누수도배', '누수인테리어', '누수복구', '천장도배']}
OPT = {1: ['욕실누수', '베란다누수', '배관누수', '보일러누수', '싱크대누수', '에어컨누수', '창틀누수', '방수공사', '욕실방수', '화장실방수', '윗집누수', '아랫집누수', '누수수리'],
       2: ['누수원상복구', '천장누수복구', '누수피해복구', '천장원상복구', '누수후도배', '누수보험']}
# 다른 묶음의 작업 이야기 — 들어 있으면 미달. 묶음 1 = 찾아 고치기, 묶음 2 = 되돌리기(철거·건조·도배)
MIX = {1: re.compile(r'도배|인테리어|원상복구|누수복구|피해복구|석고보드|몰딩|퍼티|보험'), 2: re.compile(r'탐지|누수공사|화장실누수|천장누수(?!복구)|욕실누수|베란다누수|배관누수|방수|줄눈')}
TALK = re.compile(r'이 글은|이 글에서는|풀어 갑니다|정리했습니다|정리합니다|적었습니다|살펴보겠습니다|알아보겠습니다')
ab = json.load(open(ROOT / 'data/ab.json', encoding='utf-8'))['place']
flat = lambda d: ' '.join([d.get('h1sub', ''), d['lead'], d.get('summary', '')] + [f"{x['h']} {x['p']}" for x in d['sections']] + [f"{q['q']} {q['a']}" for q in d['faq']])

# 모든 동 글에 똑같이 실리는 칸(작업 비교표·고정 링크·문의 띠·출처 줄)은 data-common 으로 표시해 두고, 다른 동과 견줄 때는 뺀다(composer-patterns §5-7 6번)
COMMON = re.compile(r'(?is)<(section|div|p)\b[^>]*\bdata-common\b.*?</\1>')
def built(out, key, bundle, common=True):
    seg = '/'.join(dc.places[key]['seg'])
    p = Path(out) / ('environ' if ab[key]['a'] == bundle else 'area') / seg / 'index.html'
    if not p.exists(): return None
    m = re.search(r'(?is)<main\b[^>]*>(.*?)</main>', p.read_text(encoding='utf-8'))
    body = m.group(1) if common else COMMON.sub('', m.group(1))
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'(?s)<[^>]+>', ' ', re.sub(r'(?is)<(script|style|svg)\b.*?</\1>', '', body))))

def main():
    bad, rows, docs, subs = [], [], {}, {}
    for f in sorted((ROOT / 'content/ab').glob('*.json')):
        key, b = f.stem[:-2].replace('-', ' '), int(f.stem[-1])
        if key not in ab: bad.append(f'{f.name}: 배정표에 없는 지역'); continue
        city, name = dc.places[key]['city'], dc.places[key]['name']
        d = json.load(open(f, encoding='utf-8'))
        dc.KEYS = REQ[b]
        n, e = dc.fmt(key, d)
        if sum(1 for x in d['sections'][:6] if any(x['h'].startswith(f'{name} {k},') for k in OPT[b])) != 6 - len(REQ[b]): e.append('고르는 절 키워드 개수 틀림')
        # REQ[b][b - 1:] — 묶음 2 의 첫 키워드 '누수'는 어느 문장에나 들어가므로 h1sub·질문형 절 검사에서 뺀다
        sub, sm = d.get('h1sub', ''), dc.sents(d.get('summary', ''))
        if not 10 <= len(sub) <= 22 or name in sub or city in sub or any(k in sub for k in REQ[b][b - 1:] + OPT[b]): e.append(f'h1sub 형식 | {sub}')
        if sub in subs: e.append(f'h1sub 중복 | {sub} = {subs[sub]}')
        subs[sub] = f.stem
        if not 3 <= len(sm) <= 4: e.append(f'summary {len(sm)}문장')
        if set(sm) & set(dc.sents(d['lead'] + ' ' + ' '.join(x['p'] for x in d['sections']))): e.append('summary 가 본문 문장을 그대로 옮김')
        if len(d['sections']) == 8:
            qh = d['sections'][6]['h']
            if not qh.endswith('?') or name in qh or city in qh or any(k in qh for k in REQ[b][b - 1:] + OPT[b]): e.append(f'질문형 절 형식 | {qh}')
            if qh in [q['q'] for q in d['faq']]: e.append('질문형 절이 FAQ 와 같음')
        apt = [t['name'] for t in ((dc.places[key].get('apt') or {}).get('top') or []) if t['name'] in flat(d)]
        if apt: e.append(f'단지 이름을 본문에 씀 | {apt}')
        t = TALK.search(flat(d))
        if t: e.append(f'설명투 | {flat(d)[max(0, t.start() - 12):t.end() + 6]}')
        m = MIX[b].search(flat(d))
        if m: e.append(f'다른 묶음 말 | {flat(d)[max(0, m.start() - 12):m.end() + 12]}')
        bad += [f'{key} 묶음{b}: {x}' for x in e]
        docs[key, b] = (n, d)
    print('| 동 | A | B | 글자(묶음1/2) | 두 편 겹침 | 같은 문장 | 판정 |\n|---|---|---|---|---|---|---|')
    over = 0
    for key in sorted({k for k, _ in docs}):
        if (key, 1) not in docs or (key, 2) not in docs: bad.append(f'{key}: 두 편이 다 있지 않음'); continue
        name = dc.places[key]['name']
        t = [built(sys.argv[1], key, b) if len(sys.argv) > 1 else flat(docs[key, b][1]) for b in (1, 2)]
        if None in t: bad.append(f'{key}: 빌드된 페이지 없음'); continue
        g = [dc.grams(re.sub(r'\s', '', x.replace(name, '○'))) for x in t]
        ov = len(g[0] & g[1]) / min(len(g[0]), len(g[1]))
        s = [set(dc.sents(x)) for x in t]
        same = len(s[0] & s[1]) / min(len(s[0]), len(s[1]))
        over += ov > dc.LIMIT
        x = ab[key]
        rows.append(f"| {key} | 묶음{x['a']} | 묶음{3 - x['a']} | {docs[key, 1][0]:,}/{docs[key, 2][0]:,} | {ov:.0%} | {same:.0%} | {'넘음 — 둘 다 빼고 다시 쓰기' if ov > dc.LIMIT else '통과'} |")
    print('\n'.join(rows)); print(f'동 {len(rows)}곳 · 한도 넘음 {over}곳')
    # 같은 묶음의 다른 동끼리 — 동 이름을 ○ 로 바꾼 뒤. 가장 많이 겹치는 상대와 그 값
    print('\n| 글 | 가장 겹치는 같은 묶음 글 | 겹침(공통 칸 뺌) | 같은 문장 | 화면 전체 겹침(참고) | 판정 |\n|---|---|---|---|---|---|')
    norm = lambda t, key: t.replace(dc.places[key]['name'], '○').replace(dc.places[key]['city'], '◇')
    T, W = {}, {}
    for (key, b) in docs:
        t = built(sys.argv[1], key, b, False) if len(sys.argv) > 1 else flat(docs[key, b][1])
        if not t: continue
        T[key, b] = (dc.grams(re.sub(r'\s', '', norm(t, key))), set(dc.sents(norm(t, key))))
        W[key, b] = dc.grams(re.sub(r'\s', '', norm(built(sys.argv[1], key, b), key))) if len(sys.argv) > 1 else T[key, b][0]
    over2 = 0
    for (key, b), (g, s) in sorted(T.items(), key=lambda x: (x[0][1], x[0][0])):
        best = max(((len(g & g2) / min(len(g), len(g2)), len(s & s2) / min(len(s), len(s2)), k2) for (k2, b2), (g2, s2) in T.items() if b2 == b and k2 != key), default=None)
        if not best: continue
        whole = max(len(W[key, b] & w2) / min(len(W[key, b]), len(w2)) for (k2, b2), w2 in W.items() if b2 == b and k2 != key)
        over2 += best[0] > dc.LIMIT
        print(f"| {key} 묶음{b} | {best[2]} | {best[0]:.0%} | {best[1]:.0%} | {whole:.0%} | {'넘음' if best[0] > dc.LIMIT else '통과'} |")
    print(f'같은 묶음 다른 동: 한도 넘음 {over2}편'); over += over2; print('미달', len(bad)); print('\n'.join(bad))
    sys.exit(1 if bad or over else 0)

if __name__ == '__main__': main()
