"""비버누수인테리어 — 먼저 여는 지역 50곳(시·생활권 5 + 동·읍면 45) + 공공데이터 → data/places.json, data/ab.json, data/batches.json
  python -I scripts/build_places.py
출처: 행정안전부 주민등록 세대 2026.09.30(data/raw/mois_…csv) · K-apt 단지 기본정보 2026.10.26(data/raw/kapt_…xlsx) — hasu911_prj 와 같은 파일.
지역 50곳(2026-12-23 사용자 확정): 용인·오산·동탄·기흥·세교 + 키워드 파일의 동·읍면 47곳에서 세교동·동탄동을 뺀 45곳(생활권 세교·동탄 글과 같은 곳이라 뺐다).
세대: 행정동 이름에서 숫자를 뗀 것이 동 이름과 같으면 합친다(죽전1·2·3동 → 죽전동). 법정동뿐인 곳(동탄의 반송동 등)은 세대 자료가 없다(None).
단지: K-apt 의 읍면·법정동 이름이 그 동 이름과 같은 단지.
A·B 배정(a = A 주소 /environ 쪽 묶음, B 는 3-a): 큰 키워드가 한쪽에 몰리지 않게 용인·오산 a=2, 동탄·기흥·세교 a=1, 동은 시마다 번갈아. 확정한 뒤에는 바꾸지 않는다."""
import csv, json, re, sys, warnings
from collections import Counter
from pathlib import Path
import openpyxl
warnings.filterwarnings('ignore'); sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parent.parent
num = lambda v: int(float(v)) if str(v or '').replace('.', '', 1).isdigit() else 0
def clean(name):
    n = re.sub(r'\s*입주자대표회의$', '', re.sub(r'\s+', ' ', str(name)).strip())
    return re.sub(r'\s*아파트$', '', re.sub(r'\s*\([^)]*\)\s*', ' ', n).strip().replace(',', '·'))
ws = openpyxl.load_workbook(ROOT / 'data/raw/kapt_basic_20261026.xlsx', read_only=True)['sheet1']; ws.reset_dimensions()
it = ws.iter_rows(values_only=True); next(it); head = next(it)
APT = [dict(sgg=(r['시군구'] or '').replace(' ', ''), area=r['읍면'] or r['동리'] or '', name=clean(r['단지명']), year=num(str(r['사용승인일'] or '')[:4]), hh=num(r['세대수']),
            floor=num(r['최고층수(건축물대장상)']) or num(r['최고층수']))
       for r in (dict(zip(head, x)) for x in it) if r['단지명'] and num(str(r['사용승인일'] or '')[:4]) and (r['시도'] if '시도' in r else '경기도') in ('경기도', None, '')]
MOIS = [r for r in csv.DictReader(open(ROOT / 'data/raw/mois_households_20260930.csv', encoding='cp949')) if r['읍면동명'] and r['시도명'] == '경기도']
base = lambda n: re.sub(r'\d+동$', '동', n)
def households(rows):
    if not rows: return None
    t = sum(int(r['전체세대수']) for r in rows)
    return dict(total=t, one=round(sum(int(r['1인세대']) for r in rows) * 100 / t), family=round(sum(int(r['3인세대']) + int(r['4인세대']) for r in rows) * 100 / t), units=[r['읍면동명'] for r in rows])
def summary(a):
    if not a: return None
    a = sorted(a, key=lambda x: -x['hh'])
    return dict(count=len(a), hh=sum(x['hh'] for x in a), oldest=min(x['year'] for x in a), newest=max(x['year'] for x in a), since2015=sum(x['year'] >= 2015 for x in a),
                before2005=sum(x['year'] < 2005 for x in a), maxFloor=max(x['floor'] for x in a), top=[dict(name=x['name'], year=x['year'], hh=x['hh'], floor=x['floor'], dong=x['area']) for x in a[:6]])
SGG = {'용인': '용인시', '오산': '오산시', '동탄': '화성시동탄구'}   # 시군구명에서 공백을 뺀 앞부분
mois = lambda c: [r for r in MOIS if r['시군구명'].replace(' ', '').startswith(SGG[c])]
APTSGG = {'용인': '용인', '오산': '오산시', '동탄': '화성동탄구'}   # K-apt 는 '용인기흥구'·'화성동탄구' 처럼 '시'를 뺀 표기
apts = lambda c: [a for a in APT if a['sgg'].startswith(APTSGG[c])]
P = {}
def add(key, name, city, kind, admin, off, m, a, seg):
    P[key] = dict(key=key, name=name, city=city, kind=kind, parent='' if kind == '시' else city, admin=admin, off=off, note='읍·면' if name[-1] in '읍면' else '', seg=seg, apt=summary(a), hh=households(m))
add('용인', '용인', '용인', '시', '경기도 용인시', '용인시', mois('용인'), apts('용인'), ['용인'])
add('오산', '오산', '오산', '시', '경기도 오산시', '오산시', mois('오산'), apts('오산'), ['오산'])
add('동탄', '동탄', '동탄', '시', '경기도 화성시 동탄구', '화성시 동탄구', mois('동탄'), apts('동탄'), ['동탄'])
add('용인 기흥', '기흥', '용인', '동', '경기도 용인시 기흥구', '용인시', [r for r in mois('용인') if '기흥구' in r['시군구명']], [a for a in apts('용인') if '기흥구' in a['sgg']], ['용인', '기흥'])
add('오산 세교', '세교', '오산', '동', '경기도 오산시 세교동 일대', '오산시', [r for r in mois('오산') if base(r['읍면동명']) == '세교동'], [a for a in apts('오산') if a['area'] == '세교동'], ['오산', '세교'])
rows = list(openpyxl.load_workbook(next((ROOT / 'keywords').glob('*.xlsx')), read_only=True).worksheets[0].iter_rows(min_row=2, values_only=True))
dongs = []
for r in rows:
    c = '동탄' if r[2].startswith('동탄') else r[2]
    if r[4] == '동·읍면' and (c, r[3]) not in dongs and r[3] not in ('세교동', '동탄동'): dongs.append((c, r[3]))
assert len(dongs) == 45, len(dongs)
for c, d in dongs:
    m = [r for r in mois(c) if base(r['읍면동명']) == d]
    gu = m[0]['시군구명'] if m else {'용인': '용인시', '오산': '오산시', '동탄': '화성시 동탄구'}[c]
    add(f'{c} {d}', d, c, '동', f'경기도 {gu} {d}', P[c]['off'], m, [a for a in apts(c) if a['area'] == d], [c, d])
assert len(P) == 50
json.dump({'_source': '행정안전부 주민등록 세대 2026.09.30 · K-apt 단지 기본정보 2026.10.26', 'cityOrder': ['용인', '오산', '동탄'], 'places': P}, open(ROOT / 'data/places.json', 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=0)
# A·B 배정 — 이미 있으면 다시 만들지 않는다(확정 뒤 고정)
abf = ROOT / 'data/ab.json'
if not abf.exists():
    ab = {'용인': 2, '오산': 2, '동탄': 1, '용인 기흥': 1, '오산 세교': 1}
    for c in ('용인', '오산', '동탄'):
        for i, k in enumerate(sorted(k for k in P if k not in ab and P[k]['city'] == c)): ab[k] = 1 + (i + (c == '오산')) % 2
    json.dump({'_': 'a = A 주소(/environ/…) 글의 키워드 묶음, B(/area/…)는 3-a. 2026-12-23 확정, 바꾸지 않는다', 'place': {k: {'a': v} for k, v in ab.items()}}, open(abf, 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)
ab = json.load(open(abf, encoding='utf-8'))['place']
btf = ROOT / 'data/batches.json'
if not btf.exists():
    big = ['용인', '오산', '동탄', '용인 기흥', '오산 세교']
    rest = sorted((k for k in P if k not in big), key=lambda k: (ab[k]['a'], P[k]['city'], k))
    bt = {'1': big + rest[0::4][:8]}
    left = [k for k in rest if k not in bt['1']]
    for i, n in enumerate((13, 12, 12)): bt[str(i + 2)] = left[i::3][:n]
    got = [k for v in bt.values() for k in v]; extra = [k for k in rest if k not in got]
    for k in extra: min(('2', '3', '4'), key=lambda b: len(bt[b])) and bt[min(('2', '3', '4'), key=lambda b: len(bt[b]) - (13 if b == '2' else 12))].append(k)
    assert sorted(k for v in bt.values() for k in v) == sorted(P), [len(v) for v in bt.values()]
    json.dump({'_': '공개 묶음 — 오픈일·2일·4일·6일 뒤. 같은 지역의 A·B 는 같은 묶음', 'batch': bt}, open(btf, 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)
bt = json.load(open(btf, encoding='utf-8'))['batch']
print('A=묶음1', sum(v['a'] == 1 for v in ab.values()), 'A=묶음2', sum(v['a'] == 2 for v in ab.values()), '| 묶음별', {b: (len(v), dict(Counter(P[k]['city'] for k in v)), dict(Counter(ab[k]['a'] for k in v))) for b, v in bt.items()})
print('세대 자료 없음', [k for k, p in P.items() if not p['hh']]); print('단지 없음', [k for k, p in P.items() if not p['apt']])
for k in ('용인', '오산', '동탄', '용인 기흥', '오산 세교', '용인 구갈동', '동탄 반송동'): print(k, P[k]['admin'], P[k]['hh'] and P[k]['hh']['total'], P[k]['apt'] and (P[k]['apt']['count'], P[k]['apt']['oldest'], P[k]['apt']['newest']))
