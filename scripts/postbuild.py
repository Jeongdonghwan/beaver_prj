"""정적 빌드(out/) 후처리 — next build 뒤, deploy 브랜치 푸시 전에 돌린다. (비버누수인테리어)

  python -I scripts/postbuild.py out [상태파일=data/lastmod.json]

1. 비공개 페이지 지우기: 빌드가 낸 sitemap.xml(공개 값이 true 인 주소만 들어 있다)에 없는 페이지는 out/ 에서 지운다 → 서버에서 404.
2. A 주소(/environ/…) 끝의 / 떼기: Next 가 canonical·og:url 에 붙인 / 를 뗀다(예전 주소는 글자 그대로).
3. 내부 링크 점검: 남은 페이지의 href 가 가리키는 파일이 없으면 멈춘다(비공개 페이지로 가는 링크 0).
4. lastmod = 본문이 실제로 바뀐 날: 페이지 <main> 글자의 해시를 상태 파일(data/lastmod.json, 저장소에 둔다)과 견줘 달라진 날만 오늘로.
   JSON-LD dateModified 도 그 날짜로 맞춘다.
5. 사이트맵: sitemap.xml 한 파일(urlset)에 공개 주소 전부 — 서치어드바이저·서치콘솔에는 이 주소 하나만 제출하면 된다. robots.txt 의 Sitemap 줄도 하나.
   색인 파일(sitemapindex)은 쓰지 않는다 — 2026-11-17 색인 파일로 바꾼 뒤 네이버 노출이 끊긴 일이 있었다.
   묶음별 파일(스킬 기준 1,000~2,000개씩)은 주소가 그만큼 늘면 그때 나눈다.
6. llms.txt(목록·소개 + 같은 지역의 A·B 글을 번갈아, 모두 60줄), .ops.json
"""
import datetime as dt, glob, hashlib, html, json, os, re, sys, urllib.parse
from collections import Counter

for _s in (sys.stdout, sys.stderr):
    try: _s.reconfigure(encoding='utf-8')
    except Exception: pass
CHUNK = 1000
NS = 'http://www.sitemaps.org/schemas/sitemap/0.9'


def local(out, loc):
    p = urllib.parse.unquote(urllib.parse.urlparse(loc).path).strip('/')
    for f in (os.path.join(out, p, 'index.html'), os.path.join(out, p + '.html'), os.path.join(out, p)):
        if os.path.isfile(f): return f


def head(f):
    t = open(f, encoding='utf-8', errors='ignore').read(6000)
    ti, de = re.search(r'<title>(.*?)</title>', t, re.S), re.search(r'<meta name="description" content="([^"]*)"', t)
    return html.unescape(ti.group(1)).strip() if ti else '', html.unescape(de.group(1)) if de else ''


def urlset(entries):
    rows = ''.join(f'<url><loc>{html.escape(u)}</loc><lastmod>{d}</lastmod></url>\n' for u, d in entries)
    return f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="{NS}">\n{rows}</urlset>\n'


def ops(proj, today):
    """전체 제작 수와 남은 일정. 저장소마다 모양이 달라 읽히는 것만 넣는다."""
    o, sched = {}, {}
    try:
        d = json.load(open(os.path.join(proj, 'data', 'drip.json'), encoding='utf-8'))
        sp = json.load(open(os.path.join(proj, 'data', 'site-pages.json'), encoding='utf-8'))
        pages = sp if isinstance(sp, list) else next(v for v in sp.values() if isinstance(v, list))
        o['total_pages'] = len(pages)
        o['launch'] = d.get('launch', '')   # 오픈일 — 대시보드가 '오픈 며칠째'로 쓴다
        launch, ev = dt.date.fromisoformat(d['launch']), d.get('everyDays')
        extra = {x['wave']: x['date'] for x in d.get('extra', [])}
        for w, n in Counter(p.get('wave', 1) for p in pages).items():
            day = extra.get(w) or ((launch + dt.timedelta((w - 1) * ev)).isoformat() if ev and w <= d.get('maxWave', 0) else None)
            if day and day > today: sched.setdefault(day, {})['pages'] = sched.get(day, {}).get('pages', 0) + n
    except Exception: pass
    posts = [f for f in glob.glob(os.path.join(proj, 'content', 'blog', '*.md*')) if not os.path.basename(f).startswith('_')]
    if posts:
        o['total_posts'] = len(posts)
        for f in posts:
            m = re.search(r'^date:\s*["\']?(\d{4}-\d\d-\d\d)', open(f, encoding='utf-8', errors='ignore').read(800), re.M)
            if m and m.group(1) > today: sched.setdefault(m.group(1), {})['posts'] = sched.get(m.group(1), {}).get('posts', 0) + 1
    o['schedule'] = [{'date': k, **v} for k, v in sorted(sched.items())]
    return o


def main_text(page):
    m = re.search(r'(?is)<main\b[^>]*>(.*?)</main>', page)
    t = re.sub(r'(?is)<(script|style|svg)\b.*?</\1>', '', m.group(1) if m else page)
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'(?s)<[^>]+>', ' ', t))).strip()


def main(out, state_path):
    # 404 쪽에는 robots 메타가 noindex 하나만 남게 한다(레이아웃 기본값 index,follow 가 같이 찍혀 두 개가 되던 것)
    for f4 in (os.path.join(out, '404.html'), os.path.join(out, '404', 'index.html')):
        if os.path.isfile(f4):
            h4 = open(f4, encoding='utf-8').read()
            open(f4, 'w', encoding='utf-8', newline='').write(re.sub(r'<meta name="robots" content="index[^"]*"/?>', '', h4))
    proj = os.path.dirname(os.path.abspath(out))
    src = open(os.path.join(out, 'sitemap.xml'), encoding='utf-8').read()
    locs = [html.unescape(x.strip()) for x in re.findall(r'<loc>(.*?)</loc>', src, re.S)]
    base = '{0.scheme}://{0.netloc}'.format(urllib.parse.urlparse(locs[0]))
    dirof = lambda loc: urllib.parse.unquote(urllib.parse.urlparse(loc).path).strip('/')
    public = {dirof(l) for l in locs}

    # 1. 비공개 페이지 지우기
    gone = 0
    for root, _, files in os.walk(out, topdown=False):
        rel = os.path.relpath(root, out).replace(os.sep, '/')
        rel = '' if rel == '.' else rel
        if rel.split('/')[0] in ('_next', 'img', 'og', '404'): continue
        if 'index.html' in files and rel not in public:
            for f in ('index.html', 'index.txt'):
                if os.path.exists(os.path.join(root, f)): os.remove(os.path.join(root, f))
            gone += 1
        if root != out and not os.listdir(root): os.rmdir(root)

    # 2. 예전 주소 끝의 / 떼기 + 3. 내부 링크 점검
    old = [l[len(base):] for l in locs if urllib.parse.urlparse(l).path.startswith('/environ/')]
    pages = {l: local(out, l) for l in locs}
    bad = [l for l, f in pages.items() if not f]
    if bad: raise SystemExit(f'sitemap 에 파일 없는 URL: {bad[:5]}')
    texts, dead = {}, set()
    for f in set(pages.values()) | {os.path.join(out, '404.html')}:
        t = t0 = open(f, encoding='utf-8').read()
        for o in old:
            if '?' not in o: t = t.replace(f'{base}{o}/"', f'{base}{o}"')
        if t != t0: open(f, 'w', encoding='utf-8', newline='').write(t)
        texts[f] = t
        for h in set(re.findall(r'<a\b[^>]*\bhref="(/[^"#]*)', t)):
            if not local(out, base + html.unescape(h).split('?')[0]): dead.add(f'{os.path.relpath(f, out)} → {h}')
    if dead: raise SystemExit('공개 페이지에 없는 주소로 가는 링크:\n' + '\n'.join(sorted(dead)[:30]))

    # 4. lastmod = 본문이 실제로 바뀐 날
    state = json.load(open(state_path, encoding='utf-8')) if os.path.exists(state_path) else {}
    today = dt.datetime.now(dt.timezone(dt.timedelta(hours=9))).date().isoformat()  # KST
    new_state, dated, changed = {}, [], 0
    for loc in locs:
        f = pages[loc]; t = texts[f]
        h = hashlib.sha1(main_text(t).encode('utf-8')).hexdigest()[:16]
        prev = state.get(loc)
        date = prev[1] if prev and prev[0] == h else today
        changed += date == today
        new_state[loc] = [h, date]; dated.append((loc, date))
        t2 = re.sub(r'"dateModified":"\d{4}-\d\d-\d\d"', f'"dateModified":"{date}"', t).replace('0000-00-00', date)   # 화면 <time> 도 같은 날짜로
        if t2 != t: open(f, 'w', encoding='utf-8', newline='').write(t2)
    json.dump(new_state, open(state_path, 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=0)

    # 5. 사이트맵 — sitemap.xml 한 파일에 전부(색인 파일·시별 파일 없음)
    for stale in glob.glob(os.path.join(out, 'sitemap-*.xml')): os.remove(stale)
    parts = {'sitemap.xml': dated}
    open(os.path.join(out, 'sitemap.xml'), 'w', encoding='utf-8', newline='\n').write(urlset(dated))
    rb = os.path.join(out, 'robots.txt')
    r = re.sub(r'(?im)^sitemap:.*\n?', '', open(rb, encoding='utf-8').read()).rstrip('\n')
    open(rb, 'w', encoding='utf-8', newline='\n').write(r + f'\nSitemap: {base}/sitemap.xml\n')

    title, desc = head(os.path.join(out, 'index.html'))
    art = lambda l, top: re.match(top + r'/(?!sub0501\.php)', dirof(l))   # 글(목록 쪽이 아닌 것)
    a_, b_ = [l for l in locs if art(l, 'environ')], [l for l in locs if art(l, 'area')]
    etc = [l for l in locs if l not in a_ and l not in b_]
    link = lambda u: f'- [{head(local(out, u))[0] or u}]({u})'
    llms = [f'# {title}', '', f'> {desc}', '', '## 주요 페이지'] + [link(u) for u in (etc + [u for ab in zip(a_, b_) for u in ab] + a_[len(b_):] + b_[len(a_):])[:60]]
    llms += ['', '## 사이트맵'] + [f'- {base}/{n}' for n in parts]
    open(os.path.join(out, 'llms.txt'), 'w', encoding='utf-8', newline='\n').write('\n'.join(llms) + '\n')
    json.dump(ops(proj, today), open(os.path.join(out, '.ops.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    print(f'postbuild: 공개 {len(locs)}쪽 · 지운 비공개 {gone}쪽 · 오늘 바뀐 본문 {changed}쪽 · 사이트맵 ' + ', '.join(f'{n}({len(e)})' for n, e in parts.items()))


def demo():
    import tempfile
    with tempfile.TemporaryDirectory() as d:
        out = os.path.join(d, 'out'); st = os.path.join(d, 's.json')
        def mk(p, body='본문'):
            os.makedirs(os.path.join(out, p), exist_ok=True)
            open(os.path.join(out, p, 'index.html'), 'w', encoding='utf-8').write(
                f'<title>{p or "home"}</title><meta name="description" content="d"><link rel="canonical" href="https://a.kr/{p}/"><main>{body}<a href="/environ/sub0501.php">x</a></main>')
        def build(body='본문'):
            for p in ('', 'environ/sub0501.php', 'environ/용인', 'area/용인/구갈동', 'environ/_none'): mk(p, body if p == 'environ/용인' else '본문')
            open(os.path.join(out, '404.html'), 'w').write('<main>404</main>'); open(os.path.join(out, 'robots.txt'), 'w').write('User-Agent: *\nSitemap: https://a.kr/sitemap.xml\n')
            open(os.path.join(out, 'sitemap.xml'), 'w', encoding='utf-8').write('<urlset>' + ''.join(
                f'<url><loc>https://a.kr/{p}</loc></url>' for p in ('', 'environ/sub0501.php', 'environ/%EC%9A%A9%EC%9D%B8', 'area/%EC%9A%A9%EC%9D%B8/%EA%B5%AC%EA%B0%88%EB%8F%99/')) + '</urlset>')
        build(); main(out, st)
        assert not os.path.exists(os.path.join(out, 'environ/_none'))                                              # 비공개는 지운다
        assert 'href="https://a.kr/environ/sub0501.php"' in open(os.path.join(out, 'environ/sub0501.php/index.html'), encoding='utf-8').read()   # A 주소 / 떼기
        assert open(os.path.join(out, 'sitemap.xml'), encoding='utf-8').read().count('<url>') == 4 and not glob.glob(os.path.join(out, 'sitemap-*.xml'))   # 한 파일에 전부
        assert open(os.path.join(out, 'robots.txt')).read().count('Sitemap:') == 1
        L = open(os.path.join(out, 'llms.txt'), encoding='utf-8').read(); assert L.count('/environ/%') == L.count('/area/%') == 1   # 글은 A·B 같은 수
        s = json.load(open(st, encoding='utf-8')); s = {k: [v[0], '2020-01-01'] for k, v in s.items()}; json.dump(s, open(st, 'w', encoding='utf-8'))
        build('바뀐 본문'); main(out, st)
        s = json.load(open(st, encoding='utf-8'))
        assert s['https://a.kr/environ/%EC%9A%A9%EC%9D%B8'][1] != '2020-01-01' and s['https://a.kr/'][1] == '2020-01-01'   # 바뀐 쪽만 날짜가 오른다
    print('demo ok')


if __name__ == '__main__':
    if len(sys.argv) < 2: demo(); sys.exit()
    main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(os.path.abspath(sys.argv[1])), 'data', 'lastmod.json'))
