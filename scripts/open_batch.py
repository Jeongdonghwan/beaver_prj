"""공개 묶음 켜기 — data/batches.json 의 1~N 묶음 지역(A·B 두 주소)을 data/open.json 에서 true 로.
   python -I scripts/open_batch.py 1     # 오픈일
   python -I scripts/open_batch.py 4     # 전부(로컬에서 100편을 한꺼번에 볼 때도 이것)
끄는 일은 하지 않는다(이미 연 주소는 그대로 둔다)."""
import json, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
n = int(sys.argv[1])
P = json.load(open(ROOT / 'data/places.json', encoding='utf-8'))['places']
bt = json.load(open(ROOT / 'data/batches.json', encoding='utf-8'))['batch']
f = ROOT / 'data/open.json'
op = json.load(open(f, encoding='utf-8')) if f.exists() else {}
keys = [k for b in range(1, n + 1) for k in bt[str(b)]]
for k in keys:
    seg = '/'.join(P[k]['seg'])
    op[f'/environ/{seg}'] = op[f'/area/{seg}/'] = True
json.dump(op, open(f, 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)
print(f'{n}묶음까지 지역 {len(keys)}곳(글 {len(keys) * 2}편) 공개 값 켬')
