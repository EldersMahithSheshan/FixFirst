from pathlib import Path
import zipfile,hashlib
paths=['index.html','paper.css','rules.js','ticket.js','sw.js','manifest.webmanifest','mark.svg']
with zipfile.ZipFile('Workshop.zip','w') as z:
 for name in paths+['LICENSE','START.txt']:
  data=(Path('app',name) if name in paths else Path(name)).read_bytes()
  z.writestr(zipfile.ZipInfo(name),data,compress_type=zipfile.ZIP_DEFLATED)
  print(hashlib.sha256(data).hexdigest(),name)
print(hashlib.sha256(Path('Workshop.zip').read_bytes()).hexdigest(),'Workshop.zip')
