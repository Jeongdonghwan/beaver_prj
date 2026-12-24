"""페이지별 og 이미지(1200x630 JPEG) → public/og/<key>.jpg  (home, environ-sub0501.php, area, environ-<칸-칸>, area-<칸-칸>)
   python -I scripts/make_og.py           # 없는 것만 생성
   python -I scripts/make_og.py --force   # 전부 다시
배경 = 현장 사진(public/img/b*.webp) 어둡게, 글자 = 굵은 한글 키워드.
네이버는 og 이미지를 가운데 정사각형으로 잘라 보여 주므로 글자는 가운데 630px 안쪽에 둔다.
"""
import json, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageEnhance

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public' / 'og'
W, H = 1200, 630
SAFE_L, SAFE_W = 300, 600  # 가운데 정사각형(285~915) 안쪽
BRAND, PHONE = '비버누수인테리어', '010-6480-2922'  # lib/site.ts 와 맞출 것
NAVY, ACCENT = (15, 31, 61), (120, 170, 255)  # globals.css --navy · 강조(밝게)
# 윈도우는 맑은 고딕, 리눅스(예약 작업)는 Noto CJK — fonts-noto-cjk 패키지
_FONTS = [(r'C:\Windows\Fonts\malgunbd.ttf', r'C:\Windows\Fonts\malgun.ttf'),
          ('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc', '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'),
          ('/usr/share/fonts/google-noto-cjk/NotoSansCJK-Bold.ttc', '/usr/share/fonts/google-noto-cjk/NotoSansCJK-Regular.ttc')]
BOLD, REG = next((f for f in _FONTS if Path(f[0]).exists()), _FONTS[0])


def fnv(s):  # lib/data.ts hash 와 같은 FNV-1a
    h = 2166136261
    for ch in s:
        h = ((h ^ ord(ch)) * 16777619) & 0xFFFFFFFF
    return h


def base(path):
    im = Image.open(path).convert('RGB')
    s = max(W / im.width, H / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    l, t = (im.width - W) // 2, (im.height - H) // 2
    im = ImageEnhance.Brightness(im.crop((l, t, l + W, t + H))).enhance(0.38)
    return Image.blend(im, Image.new('RGB', (W, H), NAVY), 0.35)


def wrap(d, text, font, maxw):
    lines, cur = [], ''
    for w in text.split():
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=font) <= maxw:
            cur = t
        else:
            lines.append(cur); cur = w
    return lines + [cur] if cur else lines


def render(bases, key, title, sub):
    im = bases[fnv(key) % len(bases)].copy()
    d = ImageDraw.Draw(im)
    size = 76
    while True:
        f = ImageFont.truetype(BOLD, size)
        lines = wrap(d, title, f, SAFE_W)
        if (len(lines) <= 3 and all(d.textlength(x, font=f) <= SAFE_W for x in lines)) or size <= 40:
            break
        size -= 4
    y = 300 - len(lines) * size * 0.62
    d.rectangle((SAFE_L, y - 34, SAFE_L + 70, y - 26), fill=ACCENT)
    for ln in lines:
        d.text((SAFE_L, y), ln, font=f, fill='white'); y += size * 1.2
    d.text((SAFE_L, y + 14), sub, font=ImageFont.truetype(REG, 28), fill=(214, 226, 236))
    d.text((SAFE_L, 540), f'{BRAND}  ·  {PHONE}', font=ImageFont.truetype(BOLD, 28), fill=ACCENT)
    im.save(OUT / f'{key}.jpg', 'JPEG', quality=72, optimize=True, progressive=True)


def main():
    force = '--force' in sys.argv
    OUT.mkdir(parents=True, exist_ok=True)
    places = json.loads((ROOT / 'data' / 'places.json').read_text(encoding='utf-8'))['places']
    ab = json.loads((ROOT / 'data' / 'ab.json').read_text(encoding='utf-8'))['place']
    W3 = {1: '누수탐지·누수공사', 2: '누수복구·누수도배'}   # 묶음 대표 키워드(lib/meta.ts BUNDLE)
    label = lambda P: P['name'] if P['kind'] == '시' else f"{P['city']} {P['name']}"
    jobs = [('home', '누수탐지·누수공사·누수복구', '용인 · 오산 · 동탄 · 수원'),
            ('environ-sub0501.php', '지역 찾기', '용인 · 오산 · 동탄 누수탐지'),
            ('area', '동네별 누수', '용인 · 오산 · 동탄 누수복구'),
            ('about', '비버누수인테리어 소개', '누수탐지 · 누수공사 · 누수복구')]
    for k, P in places.items():
        seg = '-'.join(P['seg']); a = ab[k]['a']
        jobs += [(f'environ-{seg}', f'{label(P)} {W3[a]}', P['admin']), (f'area-{seg}', f'{label(P)} {W3[3 - a]}', P['admin'])]
    # 키워드 페이지 — 공개일이 적힌 쪽만(data/kw_open.json)
    kw_open = json.loads((ROOT / 'data' / 'kw_open.json').read_text(encoding='utf-8'))
    for p in json.loads((ROOT / 'data' / 'pages.json').read_text(encoding='utf-8')):
        slug = p['kw'].replace(' ', '-')
        if slug in kw_open: jobs.append((slug, p['kw'], f"{p['city'].split('(')[0]} · {p['cat']}"))
    jobs = [j for j in jobs if force or not (OUT / f'{j[0]}.jpg').exists()]
    skip = {'b09'}   # 세로 사진
    bases = [base(p) for p in sorted((ROOT / 'public' / 'img').glob('b*.webp')) if p.stem not in skip and p.stem in {c['id'] for c in json.loads((ROOT / 'data' / 'cases.json').read_text(encoding='utf-8'))['cases']}] if jobs else []
    assert not jobs or bases, 'og 배경 사진(public/img/b*.webp) 없음'
    for key, title, sub in jobs: render(bases, key, title, sub)
    print('생성', len(jobs))


if __name__ == '__main__':
    assert fnv('a') == 0xE40C292C  # FNV-1a 기준값
    main()
