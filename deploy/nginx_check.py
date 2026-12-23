"""python -I deploy/nginx_check.py out — nginx-koreaclean.conf 의 location 규칙을 손으로 옮겨 사이트맵 주소와 대조한다.
nginx 를 돌리는 것이 아니라 '읽은 결론'이다. conf 의 규칙을 바꾸면 rule() 도 같이 고친다."""
import collections, html, os, re, sys, urllib.parse
sys.stdout.reconfigure(encoding='utf-8')
OUT = sys.argv[1]
isf = lambda p: os.path.isfile(OUT + p)
isd = lambda p: os.path.isdir(OUT + p)


def rule(p):
    """(location, 상태, 내는 파일 또는 옮겨 갈 주소)"""
    tf = lambda name, *cand: next(((name, 200, c) for c in cand if isf(c)), (name, 404, '/404.html'))
    for a in ('/_next/', '/img/', '/og/'):
        if p.startswith(a): return tf('^~ ' + a, p)
    if p.startswith('/environ/'):
        m = re.match(r'^(/environ/.+)/$', p)
        return ('^~ /environ/', 301, m.group(1)) if m else tf('^~ /environ/', p, p + '/index.html')
    if p == '/area': return ('= /area', 301, '/area/')
    if p.startswith('/area/'):
        m = re.match(r'^(/area/(?:[^/]+/)*[^/.]+)$', p)
        return ('^~ /area/', 301, m.group(1) + '/') if m else tf('^~ /area/', p, p + 'index.html')
    if isf(p): return ('/', 200, p)
    if isd(p): return ('/', 200, p + 'index.html') if p.endswith('/') and isf(p + 'index.html') else ('/', 301, p + '/') if not p.endswith('/') else ('/', 403, '')
    return tf('/', p + '.html')


locs = [html.unescape(x) for x in re.findall(r'<loc>(.*?)</loc>', open(os.path.join(OUT, 'sitemap.xml'), encoding='utf-8').read())]
by, bad = collections.Counter(), []
for loc in locs:
    p = urllib.parse.unquote(urllib.parse.urlparse(loc).path)
    name, code, f = rule(p)
    by[name] += 1
    canon = re.search(r'<link rel="canonical" href="([^"]*)"', open(OUT + f, encoding='utf-8').read()) if code == 200 else None
    if code != 200 or not canon or html.unescape(canon.group(1)) != loc: bad.append((p, '200·canonical', code, f))
    flip = p[:-1] if p.endswith('/') else p + '/'          # 끝 / 를 뒤집은 주소는 301 로 원래 주소에
    if p != '/' and rule(flip)[1:] != (301, p): bad.append((flip, '301', *rule(flip)[1:]))
    txt = p.rstrip('/') + '/index.txt'                      # Next 화면 전환 요청(…/index.txt?_rsc=)
    if rule(txt)[1] != 200: bad.append((txt, 'index.txt', *rule(txt)[1:]))
for p, want in (('/nothing', 404), ('/environ/없는곳', 404), ('/area/없는곳/', 404), ('/area', 301), ('/about', 301), ('/robots.txt', 200), ('/rss.xml', 200), ('/llms.txt', 200), ('/404.html', 200)):
    if rule(p)[1] != want: bad.append((p, want, *rule(p)[1:]))
print(f'사이트맵 주소 {len(locs)} · 규칙별', dict(by), f'· 안 맞는 것 {len(bad)}')
for b in bad[:20]: print('  ', b)
sys.exit(1 if bad else 0)
