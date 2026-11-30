from pathlib import Path
import json, hashlib
ROOT=Path(__file__).resolve().parents[1]
source=ROOT/'reference/Chayula_Character_Planner_V10.7.html'
base=source.read_text(encoding='utf-8')
anchor='const B107='
ref=json.JSONDecoder().raw_decode(base[base.index(anchor)+len(anchor):])[0]['reference']['state']['T']
assert len(ref)==114 and len(set(ref))==114
panel=(ROOT/'src/atlas-panel.html').read_text(encoding='utf-8')
js=(ROOT/'src/atlas-audit.js').read_text(encoding='utf-8')
paths=(ROOT/'src/graph-pathfinder.js').read_text(encoding='utf-8')
audit='\n'.join((ROOT/'src'/name).read_text(encoding='utf-8') for name in ('combat-audit.js','combat-audit-panel.js'))
assert '</script' not in (js+paths+audit).lower()
output=ROOT/'Chayula_Character_Planner_V11.0.html'
output.write_text(base+'\n'+panel+'\n<script>window.CHAYULA_V92_REFERENCE='+json.dumps(ref)+';\n'+paths+'\n'+js+'\n'+audit+'\n</script>\n',encoding='utf-8')
print(output.name,hashlib.sha256(output.read_bytes()).hexdigest())
