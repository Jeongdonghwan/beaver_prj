"""하루치 키워드 글 열기 — data/kw_queue.json 순서로, 글이 있고 점검(kw_check)을 통과한 것만 N개에 오늘 날짜를 적는다(data/kw_open.json).
   python -I scripts/kw_publish.py [N=100] [--date YYYY-MM-DD] [--dry]
같은 날 두 번 돌려도 그날 N개를 넘기지 않는다. 재고가 모자라면 있는 만큼만 연다."""
import json, sys
from datetime import datetime, timedelta, timezone
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import kw_check
ROOT = kw_check.ROOT

def pick(queue, opened, ok, today, n):
    left = n - sum(1 for d in opened.values() if d == today)
    return [s for s in queue if s not in opened and s in ok][:max(0, left)]

if __name__ == '__main__':
    assert pick(['a', 'b', 'c', 'd'], {'a': '2026-01-01'}, {'b', 'd'}, '2026-01-02', 5) == ['b', 'd']
    assert pick(['a', 'b', 'c'], {'a': '2026-01-02'}, {'b', 'c'}, '2026-01-02', 2) == ['b']   # 같은 날 다시 돌려도 N개까지만
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    n = int(args[0]) if args else 100
    today = sys.argv[sys.argv.index('--date') + 1] if '--date' in sys.argv else (datetime.now(timezone.utc) + timedelta(hours=9)).strftime('%Y-%m-%d')
    queue = json.load(open(ROOT / 'data/kw_queue.json', encoding='utf-8'))
    f = ROOT / 'data/kw_open.json'; opened = json.load(open(f, encoding='utf-8'))
    ok, bad, _ = kw_check.run()
    new = pick(queue, opened, set(ok), today, n)
    if '--dry' not in sys.argv:
        opened.update({s: today for s in new})
        json.dump(opened, open(f, 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=0)
    print(f'{today} 새로 연 글 {len(new)} · 모두 {len(opened) + (len(new) if "--dry" in sys.argv else 0)} · 통과한 재고 {len([s for s in ok if s not in opened and s not in new])} · 미달 {len(bad)}')
