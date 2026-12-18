from pathlib import Path
import re,zipfile
files={'index.html','ticket.js','paper.css','rules.js','mark.svg','sw.js','manifest.webmanifest','LICENSE','START.txt'}
with zipfile.ZipFile('Workshop.zip') as z:
 assert set(z.namelist())==files and len(z.namelist())==len(files)
 for f in sorted(files):
  data=z.read(f)
  assert data==(Path(f) if f in ['LICENSE','START.txt'] else Path('app',f)).read_bytes()
  assert not re.search(rb'BEGIN [A-Z ]*PRIVATE KEY|gh[pousr]_[A-Za-z0-9]{25}|AKIA[A-Z0-9]{16}|sk-[a-zA-Z0-9]{32}|Operation 15|InvoiceChase|OP15-',data,re.I)
  assert not re.search(rb'innerHTML|eval\(|document.write|importScripts\(|require\(|@import',data)
  print(f,len(data),'bytes verified')
 assert b'MIT License' in z.read('LICENSE') and b'Mahith Sheshan' in z.read('LICENSE')
print('Exact allowlist, MIT attribution, limited credential patterns and dangerous sink checks OK. No external runtime dependencies. Not Gitleaks or a registry audit.')
