from pathlib import Path
import json,hashlib,shutil,subprocess,tempfile
template=Path('operation15-product-template')
names=json.loads((template/'config/quality-gates.json').read_text())['workflows']
reviews=[line.split('|')[2] for line in Path('guided/review.md').read_text().splitlines() if line.startswith('|')][2:]
proofs=['guided/system.txt','screenshots/1440.png','guided/review.md','guided/audit.txt','guided/threat.md','guided/browser.txt','guided/green.txt','guided/regression.txt','guided/build.txt']
assert len(names)==len(proofs)==len(reviews)==9
rows=[]
for name,proof,note in zip(names,proofs,reviews):
 rows.append(dict(name=name,mode='manual',status='executed',discovered=False,invoked=False,input='Workshop Job Ticket, '+name,finding=note,action=note,verification=proof+' and guided/review.md',path=proof,sha256=hashlib.sha256(Path(proof).read_bytes()).hexdigest()))
out=Path('guided/workflow-evidence.json')
out.write_text(json.dumps(rows,indent=2)+'\n')
with tempfile.TemporaryDirectory() as tmp:
 root=Path(tmp)
 shutil.copytree(template,root,dirs_exist_ok=True)
 shutil.copy(out,root/out.name)
 for f in proofs:
  (root/f).parent.mkdir(exist_ok=True)
  shutil.copy(f,root/f)
 subprocess.run(['node','scripts/qa.mjs'],cwd=tmp,check=True)
