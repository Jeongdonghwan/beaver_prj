"""키워드 글(content/kw/<slug>.json) 점검 — 형식·쓰지 않는 말·글끼리 같은 문장.   python -I scripts/kw_check.py [slug ...]
통과한 글만 scripts/kw_publish.py 가 연다. slug 를 주면 그 글의 미달만 보여 준다(점검은 전체를 본다).
기준(scripts/write_kw.md): 절 7~8(질문형 1~2)·키워드 소제목 2개 이하·문단 4~6문장·FAQ 5·1,700자 이상·키워드 20회 이하·같은 문장 30% 이하."""
import json, re, sys
from collections import defaultdict
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
BRAND, PHONE = '비버누수인테리어', '010-6480-2922'
BAN = re.compile(r'24시|당일|야간|주말|보증|A/S|무상|무료|환불|0원|만원|만 원|%|최저|1위|경력|후기|출발|많이 찾|문의가 많|자주 갑|열화상|청음|가스 탐지|수앤수|카톡|카카오')
TALK = re.compile(r'이 글은|이 글에서는|풀어 갑니다|정리했습니다|정리합니다|적었습니다|살펴보겠습니다|알아보겠습니다')
CONJ = re.compile(r'^(그래서|그래도|그럴 때|그다음|그러면|반대로|다만|이때|이럴 때|또한)')
sents = lambda t: [x.strip() for x in re.split(r'(?<=[.?!])\s+', t) if len(x.strip()) > 8]

def run():
    pages = {p['kw'].replace(' ', '-'): p for p in json.load(open(ROOT / 'data/pages.json', encoding='utf-8'))}
    bad = defaultdict(list); S = {}; first = {}; subs = {}; descs = {}; news = set()   # news: 새 형식 글 — 같은 문장 20% 이하(스킬 §5-7 10번)
    for f in sorted((ROOT / 'content/kw').glob('*.json')):
        slug = f.stem; p = pages.get(slug)
        if not p: bad[slug].append('pages.json 에 없는 slug'); continue
        try:
            d = json.loads(f.read_text(encoding='utf-8')); kw = p['kw']
            sub, lead, summ, secs, faq = d['h1sub'], d['lead'], d['summary'], d['sections'], d['faq']
            assert all(isinstance(x['h'], str) and isinstance(x['p'], str) for x in secs) and all(isinstance(x['q'], str) and isinstance(x['a'], str) for x in faq)
        except Exception as e:
            bad[slug].append(f'형식 오류 {type(e).__name__}'); continue
        b = bad[slug].append
        if not sub or sub in subs: b(f"h1 수식어 없음·중복 '{sub}' ↔ {subs.get(sub)}")
        subs.setdefault(sub, slug)
        new = 'desc' in d   # 새 형식(2026-12-27): title = `키워드, 질문? 답` 40자 이하 · desc 직접 씀 · 절 4~7
        if new:
            news.add(slug)
            if len(f'{kw}, {sub}') > 40: b(f'제목 {len(kw) + 2 + len(sub)}자(40자 이하: 키워드, 질문? 답)')
            if not re.fullmatch(r'[^?]{4,}\? [^?]{4,}', sub): b(f"h1sub 는 '질문? 답' 꼴 | {sub}")
            desc = d['desc']
            if desc in descs: b(f'description 중복 ↔ {descs[desc]}')
            descs.setdefault(desc, slug)
            if BRAND in desc or PHONE in desc: b('description 에 상호·전화(직접 쓴 답 문장만)')
        else:
            if len(f'{kw} {sub}') > 29: b(f'제목 {len(kw) + 1 + len(sub)}자(29자 이하: 키워드+빈칸+수식어)')
            desc = f'{kw} {sub}. 문의 {PHONE} {BRAND}'
        if not 45 <= len(desc) <= 80: b(f'description {len(desc)}자')
        if not (4 if new else 7) <= len(secs) <= (7 if new else 8): b(f'절 {len(secs)}개')
        if len({x['h'] for x in secs}) != len(secs): b('소제목 중복')
        if sum(kw in x['h'] for x in secs) > 2: b('키워드 소제목 2개 초과')
        if kw not in secs[0]['h'] or kw not in secs[-1]['h']: b('첫 절·마지막 절 소제목에 키워드 없음')
        qh = sum(x['h'].endswith('?') for x in secs)
        if not 1 <= qh <= (3 if new else 2): b(f'질문형 절 {qh}개')
        if not ((3 if new else 5) <= len(faq) <= 5) or len({q['q'] for q in faq}) != len(faq): b(f'FAQ {len(faq)}개')  # 새 형식 3~5 (2026-12-28 사용자 결정)
        for q in faq:
            ss = re.split(r'(?<=[.?!])\s+', q['a'])
            if len(ss[0]) < 14: b(f"답 첫 문장 짧음 | {q['q']}")
            if len(sents(q['a'])) < 3: b(f"답 3문장 미만 | {q['q']}")
        for x in secs:
            ss = sents(x['p'])
            if not 4 <= len(ss) <= 6: b(f"문단 {len(ss)}문장 | {x['h']}")
            if ss and CONJ.match(ss[0]): b(f"접속어로 시작 | {x['h']}")
            ends = defaultdict(int)
            for t in ss: ends[re.sub(r'[.?!]$', '', t).split(' ')[-1]] += 1
            for e, c in ends.items():
                if c >= 3: b(f"같은 끝맺음 3회 '{e}' | {x['h']}")
        body = ' '.join([lead, summ] + [x['p'] for x in secs] + [q['a'] for q in faq])
        every = ' '.join([sub, d.get('desc', ''), body] + [x['h'] for x in secs] + [q['q'] for q in faq])
        n = len(re.sub(r'\s', '', body))
        if n < (1300 if new else 1700): b(f'글자 {n}')  # 새 형식 1,300자
        kn = ' '.join([summ] + [f"{x['h']} {x['p']}" for x in secs] + [f"{q['q']} {q['a']}" for q in faq]).count(kw)
        if kn > 20: b(f'키워드 {kn}회')
        if kw not in summ: b('summary 에 키워드 없음')
        m = BAN.search(every) or TALK.search(every)
        if m: b(f'쓰지 않는 말 | {every[max(0, m.start() - 12):m.end() + 12]}')
        if re.search(r'\d[\d,]*\s*원', every): b('금액 숫자')
        ps = sents(body)
        if len(set(ps)) != len(ps): b(f'한 글 안 같은 문장 | {next(x for i, x in enumerate(ps) if x in ps[:i])}')
        S[slug] = set(sents(body.replace(kw, '○').replace(p['place'], '○')))
        first[slug] = (sents(lead.replace(p['place'], '○')) or [''])[0]
    # 글끼리: 같은 문장 30% 이하(작은 쪽 기준) — 문장 → 글 색인으로 겹치는 쌍만 센다
    idx = defaultdict(list)
    for slug, ss in S.items():
        for s in ss: idx[s].append(slug)
    pair = defaultdict(int)
    for s, xs in idx.items():
        for i in range(len(xs)):
            for k in range(i + 1, len(xs)): pair[(xs[i], xs[k])] += 1
    mx = 0
    for (a, c), n in pair.items():
        r = n / max(1, min(len(S[a]), len(S[c]))); mx = max(mx, r)
        if r > (0.2 if a in news and c in news else 0.3): bad[a].append(f'같은 문장 {r:.0%} ↔ {c}'); bad[c].append(f'같은 문장 {r:.0%} ↔ {a}')
    seen = {}
    for slug, f1 in first.items():
        if f1 in seen: bad[slug].append(f'도입 첫 문장 같음 ↔ {seen[f1]}'); bad[seen[f1]].append(f'도입 첫 문장 같음 ↔ {slug}')
        seen.setdefault(f1, slug)
    bad = {k: v for k, v in bad.items() if v}
    return sorted(set(S) - set(bad)), bad, mx

if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    ok, bad, mx = run()
    mine = set(sys.argv[1:])
    for slug, v in bad.items():
        if not mine or slug in mine: print(f'{slug}:\n  ' + '\n  '.join(v))
    print(f'글 {len(ok) + len(bad)}편 · 통과 {len(ok)} · 미달 {len(bad)} · 쌍 최대 같은 문장 {mx:.0%}')
    sys.exit(1 if (bad if not mine else mine & set(bad)) else 0)
