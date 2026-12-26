from pathlib import Path
import re
base = Path('/opt/data/projects/itest/itest-frontend/plugins/device-traceability/frontend/')
summaries = [
 '/opt/data/profiles/itest-frontend/cache/delegation/subagent-summary-0-20261221_231157_491573.txt',
 '/opt/data/profiles/itest-frontend/cache/delegation/subagent-summary-1-20261221_231157_542501.txt',
]
pairs = {}
for sf in summaries:
    text = Path(sf).read_text()
    current_file = 'views/DeviceTraceabilityView.vue'
    for line in text.splitlines():
        if not line.startswith('|'):
            continue
        parts = [p.strip() for p in line.split('|')]
        if len(parts) < 5:
            continue
        # task1: Dòng|gốc|Anh  (3 cols) -> len(parts)=5
        # task2: File|Dòng|gốc|Anh (4 cols) -> len(parts)=6
        if len(parts) >= 6 and '.vue' in parts[1]:
            fname = parts[1].replace('`','').strip()
            if '.vue' in fname and '/' not in fname:
                fname = 'components/' + fname
            src = parts[3].replace('`','').strip()
            dst = parts[4].replace('`','').strip()
        else:
            fname = current_file
            src = parts[2].replace('`','').strip()
            dst = parts[3].replace('`','').strip()
        if not src or not dst or src == dst:
            continue
        if src in ('-','pcs','Item','SO','WA','item','items','active','N/A','*','#','°C','%','±','≤ 1.0°C','≤ 5.0%','PASS','FAIL','NONE','PASS: ','Config PASS: ','WA','pcs','devices'):
            continue
        if 'giữ' in dst or '*(' in dst:
            continue
        pairs.setdefault(fname, []).append((src,dst))

for fname, ps in pairs.items():
    p = base / fname
    if not p.exists():
        print('MISSING FILE', fname); continue
    s = p.read_text(); done = miss = 0
    for a,b in ps:
        if a in s:
            s = s.replace(a,b); done += 1
        else:
            miss += 1
    p.write_text(s)
    print(fname, 'applied', done, 'miss', miss, 'total', len(ps))
