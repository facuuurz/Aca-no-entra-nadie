"""Paquete estático reproducible sin dependencias de terceros."""
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
from hashlib import sha256

root = Path(__file__).resolve().parents[1]
files = [root / name for name in ('index.html','ui.css','creditos.txt','portada.jpg','sw.js','manifest.webmanifest','archivos.json')]
for folder in ('assets','vendor','js'):
    files.extend(p for p in (root / folder).rglob('*') if p.is_file())
out = root / 'dist' / 'guardia.zip'
out.parent.mkdir(exist_ok=True)
with ZipFile(out,'w') as archive:
    for path in sorted(files):
        if path.is_symlink() or not path.resolve().is_relative_to(root):
            raise ValueError(path)
        info = ZipInfo(path.relative_to(root).as_posix())
        info.create_system = 3
        info.external_attr = 0o100644 << 16
        archive.writestr(info, path.read_bytes(), compress_type=ZIP_DEFLATED, compresslevel=9)
with ZipFile(out) as archive:
    if archive.testzip() is not None:
        raise ValueError('CRC')
print(sha256(out.read_bytes()).hexdigest(), len(files), out.stat().st_size)
